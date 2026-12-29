import http from 'node:http';
import { spawn } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { setTimeout as pausa } from 'node:timers/promises';
import { Juego } from './juego.js';
import { crearSargento } from './sargento.js';
import { CIERRE, elegir } from './contenido.js';

const ruta = (f) => new URL(f, import.meta.url);
try { process.loadEnvFile(ruta('.env')); } catch (e) { if (e.code !== 'ENOENT') throw e; }
const demo = process.argv.includes('--demo');
const usuario = (process.env.TIKTOK_USER ?? '').trim().replace(/^@/, '');
if (!demo && !usuario) {
  console.error('Falta TIKTOK_USER en el archivo .env. Para probar sin TikTok: npm run demo');
  process.exit(1);
}
const config = JSON.parse(readFileSync(ruta('config.json'), 'utf8'));
let guardado = {};
if (!demo) try { guardado = JSON.parse(readFileSync(ruta('progreso.json'), 'utf8')); } catch { /* primera vez */ }
const juego = new Juego(config, guardado);
const sargento = crearSargento(process.env.MODELO || 'claude-opus-5-6');
const ritmo = demo ? Number(process.env.RITMO) || 1 : 1; // solo para pruebas aceleradas
const esperar = (ms) => pausa(ms / ritmo);

const JS = 'text/javascript', M = 'node_modules/';
const ARCHIVOS = {
  '/': ['public/index.html', 'text/html; charset=utf-8'],
  '/app.js': ['public/app.js', JS], '/escena.js': ['public/escena.js', JS], '/personajes.js': ['public/personajes.js', JS],
  '/three/three.module.js': [M + 'three/build/three.module.js', JS], '/three/three.core.js': [M + 'three/build/three.core.js', JS],
  '/titulo.woff2': [M + '@fontsource/bungee/files/bungee-latin-400-normal.woff2', 'font/woff2'],
  '/texto.woff2': [M + '@fontsource/baloo-2/files/baloo-2-latin-700-normal.woff2', 'font/woff2'],
};
const archivo = (camino) => {
  if (Object.hasOwn(ARCHIVOS, camino)) return ARCHIVOS[camino];
  const extra = camino.match(/^\/three\/((?:geometries|environments|utils)\/\w+\.js)$/)?.[1];
  return extra && [`${M}three/examples/jsm/${extra}`, JS];
};
// Ventana propia, vertical y sin barras. Las opciones evitan que se congele cuando otra ventana la tapa
function abrirVentana(direccion) {
  const e = process.env;
  const nav = [e.ProgramFiles, e['ProgramFiles(x86)'], e.LOCALAPPDATA].filter(Boolean)
    .flatMap((d) => [`${d}\\Google\\Chrome\\Application\\chrome.exe`, `${d}\\Microsoft\\Edge\\Application\\msedge.exe`]).find((f) => existsSync(f));
  if (!nav) return spawn('cmd', ['/c', 'start', '', direccion]);
  spawn(nav, [`--app=${direccion}/#ventana`, `--user-data-dir=${e.LOCALAPPDATA}\\juego-tiktok-live`, '--window-size=576,1000', '--window-position=20,10', '--no-first-run', '--no-default-browser-check',
    '--autoplay-policy=no-user-gesture-required', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', '--disable-features=CalculateNativeWinOcclusion'],
  { detached: true, stdio: 'ignore' }).unref();
}
const pantallas = new Set();
const enviar = (tipo, datos = {}) => { for (const r of pantallas) r.write(`data: ${JSON.stringify({ ...datos, tipo })}\n\n`); };
const estado = () => enviar('estado', juego.estado());

const puerto = Number(process.env.PUERTO) || 3009;
const url = `http://localhost:${puerto}`;
http.createServer((req, res) => {
  const camino = req.url.split('?')[0];
  if (camino === '/eventos') {
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store' });
    pantallas.add(res);
    req.on('close', () => pantallas.delete(res));
    res.write(`data: ${JSON.stringify({ ...juego.estado(), tipo: 'inicio', regalos: config.regalos })}\n\n`);
    return;
  }
  const a = archivo(camino);
  if (!a) return res.writeHead(404).end();
  try { const datos = readFileSync(ruta(a[0])); res.writeHead(200, { 'Content-Type': a[1], 'Cache-Control': 'no-cache' }).end(datos); } catch { res.writeHead(404).end(); }
}).listen(puerto, '127.0.0.1', () => {
  console.log(`Pantalla del juego: ${url}`);
  console.log(`Sargento Morsa: ${sargento.usaIA ? 'Claude' : 'frases incluidas (sin ANTHROPIC_API_KEY)'}`);
  console.log('Moderar: escribe aquí  bloquear usuario  y pulsa Enter.');
  if (process.env.ABRIR && process.platform === 'win32') abrirVentana(url);
});

createInterface({ input: process.stdin }).on('line', (l) => {
  const quien = l.match(/^\s*bloquear\s+@?(\S+)/i)?.[1];
  if (!quien) return;
  juego.bloquear(quien);
  console.log(`Bloqueado: ${quien}`);
  estado();
});

// Agrupa los avisos: en un directo grande llegan cientos por segundo
let aviso = null;
const pronto = () => { aviso ??= setTimeout(() => {
  aviso = null; estado();
  if (juego.votos) enviar('votos', juego.recuentoVotos());
  if (juego.apagon) enviar('apagonVa', juego.apagon);
}, 300); };
const oyentes = {
  alComentar: (u, t) => { if (u && juego.comentar(u, t)) pronto(); },
  alRegalar: (u, m) => { const r = u && juego.regalo(u, m); if (!r) return; enviar('regalo', { usuario: u, texto: r.texto }); if (r.pista) enviar('pista', r.pista); pronto(); },
  alSeguir: (u) => { if (u) { juego.seguir(u); pronto(); } },
  alGustar: (n) => { juego.gustar(n); pronto(); },
};
if (demo) (await import('./demo.js')).iniciarDemo(oyentes, () => Boolean(juego.votos));
else (await import('./tiktok.js')).conectarTikTok(usuario, { apiKey: process.env.EULER_API_KEY, ...oyentes });

// ---------- Director: marca el ritmo del espectáculo ----------
const lectura = (t) => 1100 + t.split(/\s+/).length * 320;
async function decir(quien, t) {
  const texto = juego.permitido(t) ? t : quien === 'sargento' ? 'Mejor sigamos con las pruebas.' : 'Tengo mucho frío, sargento.';
  enviar('dice', { quien, texto, ms: lectura(texto) });
  await esperar(lectura(texto));
}

async function turno(persona) {
  const { usuario: nombre, motivo, numero, primero, adelantados, vecino } = persona;
  enviar('llega', { persona: { usuario: nombre, motivo, numero, primero, adelantados, vecino } });
  estado();
  const horas = Math.floor(juego.turno * 6 / config.turnosPorNoche);
  const [v] = await Promise.all([sargento.hablar(persona, { hora: `${horas}:00`, dentro: juego.residentes.slice(-5).map((p) => p.usuario) }), esperar(3200)]);
  await decir('sargento', v.sargento);
  await decir('visitante', v.visitante);
  const pistas = juego.pistas();
  juego.abrirVotacion();
  enviar('votacion', { segundos: config.segundosVotacion / ritmo });
  const paso = config.segundosVotacion * 1000 * .75 / pistas.length;
  for (const p of pistas) { await esperar(paso * .4); enviar('pista', p); await esperar(paso * .6); }
  await esperar(config.segundosVotacion * 1000 * .25);
  const r = juego.cerrarVotacion();
  enviar('finVotacion', r);
  await esperar(2200);
  juego.resolver(r.entra);
  // Si entra, la verdad queda escondida hasta el recuento
  enviar('resultado', { entra: r.entra, usuario: nombre, ...(!r.entra && { imitador: persona.imitador }) });
  await esperar(r.entra ? 2600 : 4200);
  estado();
  await decir('sargento', elegir(r.entra ? CIERRE.entra : persona.imitador ? CIERRE.fueraImitador : CIERRE.fueraHumano));
  await esperar(500);
}

async function apagon() {
  const a = juego.abrirApagon();
  enviar('apagon', { ...a, segundos: config.segundosApagon / ritmo });
  for (let i = 0; i < config.segundosApagon * 4 && a.van < a.meta; i++) await esperar(250);
  const exito = juego.cerrarApagon();
  enviar('finApagon', { exito });
  estado();
  await esperar(4500);
}

async function recuento() {
  const r = juego.recuento();
  // En pantalla caben seis: siempre salen los Imitadores y quienes desaparecen
  const clave = (p) => r.imitadores.includes(p.usuario) || r.perdidos.includes(p.usuario);
  const elenco = [...r.antes.filter(clave), ...r.antes.filter((p) => !clave(p))].slice(0, 6).sort(() => Math.random() - .5);
  enviar('recuento', { total: r.antes.length, elenco: elenco.map((p) => ({ usuario: p.usuario, motivo: p.motivo })) });
  await esperar(4500);
  enviar('recuentoOscuro');
  await esperar(4200);
  enviar('recuentoVerdad', { imitadores: r.imitadores, perdidos: r.perdidos, intrusos: r.intrusos, quedan: r.quedan });
  estado();
  await esperar(6500);
  await decir('sargento', elegir(r.perdidos.length || r.imitadores.length ? CIERRE.recuentoMal : CIERRE.recuentoLimpio));
  enviar('finRecuento');
  await esperar(1200);
}

let solo = 0;
for (;;) {
  const persona = juego.siguiente(solo >= config.segundosSinNadie);
  if (!persona) { solo += .4; await esperar(400); continue; }
  solo = 0;
  await turno(persona);
  if (juego.tocaApagon()) await apagon();
  if (juego.tocaRecuento()) await recuento();
  if (!juego.amanece()) continue;
  const fin = juego.amanecer();
  enviar('amanecer', fin);
  if (!demo) writeFileSync(ruta('progreso.json'), JSON.stringify({ noche: juego.noche, record: juego.record }));
  await esperar(13_000);
  juego.nuevaNoche();
  enviar('nuevaNoche', { noche: juego.noche });
  estado();
}
