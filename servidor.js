import http from 'node:http';
import { spawn } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { setTimeout as esperar } from 'node:timers/promises';
import { Juego } from './juego.js';
import { crearCapitan } from './capitan.js';
import { ROLES } from './contenido.js';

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
const capitan = crearCapitan(process.env.MODELO || 'claude-opus-5-6');

const M = 'node_modules/';
const ARCHIVOS = {
  '/': ['public/index.html', 'text/html; charset=utf-8'],
  '/app.js': ['public/app.js', 'text/javascript'],
  '/escena.js': ['public/escena.js', 'text/javascript'],
  '/personajes.js': ['public/personajes.js', 'text/javascript'],
  '/three/three.module.js': [M + 'three/build/three.module.js', 'text/javascript'],
  '/three/three.core.js': [M + 'three/build/three.core.js', 'text/javascript'],
  '/three/RoundedBoxGeometry.js': [M + 'three/examples/jsm/geometries/RoundedBoxGeometry.js', 'text/javascript'],
  '/three/RoomEnvironment.js': [M + 'three/examples/jsm/environments/RoomEnvironment.js', 'text/javascript'],
  '/titulo.woff2': [M + '@fontsource/lilita-one/files/lilita-one-latin-400-normal.woff2', 'font/woff2'],
  '/texto.woff2': [M + '@fontsource/baloo-2/files/baloo-2-latin-700-normal.woff2', 'font/woff2'],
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
const enviar = (tipo, datos) => { for (const r of pantallas) r.write(`data: ${JSON.stringify({ ...datos, tipo })}\n\n`); };
const estado = () => enviar('estado', juego.estado());

const puerto = Number(process.env.PUERTO) || 3000;
const url = `http://localhost:${puerto}`;
http.createServer((req, res) => {
  const camino = req.url.split('?')[0];
  if (camino === '/eventos') {
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store' });
    pantallas.add(res);
    req.on('close', () => pantallas.delete(res));
    res.write(`data: ${JSON.stringify({ ...juego.estado(), tipo: 'inicio', roles: ROLES, regalos: config.regalos })}\n\n`);
  } else if (Object.hasOwn(ARCHIVOS, camino)) {
    const [archivo, tipo] = ARCHIVOS[camino];
    res.writeHead(200, { 'Content-Type': tipo, 'Cache-Control': 'no-cache' }).end(readFileSync(ruta(archivo)));
  } else res.writeHead(404).end();
}).listen(puerto, '127.0.0.1', () => {
  console.log(`Pantalla del juego: ${url}`);
  console.log(`Capitán: ${capitan.usaIA ? 'Claude' : 'frases incluidas (sin ANTHROPIC_API_KEY)'}`);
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
const estadoPronto = () => { aviso ??= setTimeout(() => { aviso = null; estado(); if (juego.votos) enviar('votos', juego.recuento()); }, 300); };

const alComentar = (u, t) => {
  const r = u && juego.comentar(u, t);
  if (!r) return;
  if (r.tipo === 'tripulante' || r.tipo === 'propuesta') enviar(r.tipo, r);
  else estadoPronto();
};
const alRegalar = (u, m) => {
  const r = juego.regalo(u, m);
  if (r) { enviar('regalo', { usuario: u, texto: r.texto }); estadoPronto(); }
};
const alSeguir = (u) => { if (u) { juego.seguir(u); estadoPronto(); } };
const alGustar = (n) => { if (juego.gustar(n)) enviar('turbo', {}); estadoPronto(); };
const oyentes = { alComentar, alRegalar, alSeguir, alGustar };

if (demo) (await import('./demo.js')).iniciarDemo(oyentes, () => (juego.propuestas ? 'crisis' : juego.votos ? 'voto' : 'normal'));
else (await import('./tiktok.js')).conectarTikTok(usuario, { apiKey: process.env.EULER_API_KEY, ...oyentes });

// ---------- Director: marca el ritmo del espectaculo ----------
const lectura = (t) => 1100 + t.split(/\s+/).length * 330;
async function dialogo(v) {
  const c = juego.permitido(v.capitan) ? v.capitan : '¡Por mis tuercas! Me he quedado sin palabras.';
  const g = juego.permitido(v.gata) ? v.gata : 'Por fin silencio.';
  enviar('dice', { quien: 'bip', texto: c, ms: lectura(c) });
  await esperar(lectura(c));
  enviar('dice', { quien: 'gata', texto: g, ms: lectura(g) });
  await esperar(lectura(g));
}
const situacion = () => ({
  necesita: juego.necesita(), destino: juego.destino.nombre,
  tripulacion: juego.tripulacion.map((p) => `${p.usuario} (${p.oficio})`),
});
function subir(persona, rol, oficio) {
  if (juego.bloqueados.has(persona.usuario)) return false;
  const cargo = juego.permitido(oficio) ? oficio.slice(0, 28) : 'Tripulante';
  juego.embarcar({ usuario: persona.usuario, rol, oficio: cargo });
  enviar('resultado', { sube: true, usuario: persona.usuario, rol, oficio: cargo });
  estado();
  return true;
}

async function turno(persona) {
  enviar('llega', { persona });
  estado();
  const [v] = await Promise.all([capitan.juzgar(persona, situacion()), esperar(config.segundosVerPersonaje * 1000)]);
  await dialogo(v);
  let sube = v.veredicto === 'sube';
  if (v.veredicto === 'duda') {
    juego.abrirVotacion();
    enviar('votacion', { segundos: config.segundosVotacion, usuario: persona.usuario });
    await esperar(config.segundosVotacion * 1000);
    const r = juego.cerrarVotacion();
    sube = r.sube;
    enviar('finVotacion', r);
    await esperar(1200);
  }
  if (!sube || !subir(persona, v.rol, v.oficio)) enviar('resultado', { sube: false, usuario: persona.usuario });
  await esperar(4200);
}

async function crisis() {
  const c = juego.abrirCrisis();
  enviar('crisis', { ...c, segundos: config.segundosCrisis });
  await esperar(config.segundosCrisis * 1000);
  const planes = juego.cerrarPropuestas();
  enviar('pensando', {});
  const r = await capitan.resolver(c, planes, situacion());
  const heroe = planes[r.ganador];
  if (heroe) enviar('heroe', heroe);
  await dialogo(r);
  juego.efectoCrisis(c.rol, Boolean(heroe));
  enviar('finCrisis', { exito: Boolean(heroe) });
  estado();
  await esperar(2500);
  if (heroe && !juego.tripulacion.some((p) => p.usuario === heroe.usuario) && subir(heroe, c.rol, 'Salvanaves')) await esperar(3500);
}

let turnos = 0;
for (;;) {
  const persona = juego.siguiente();
  if (!persona) { await esperar(400); continue; }
  await turno(persona);
  if (++turnos % config.turnosEntreCrisis === 0) await crisis();
  const fin = juego.avanzar();
  estado();
  if (!fin) continue;
  enviar(fin, { destino: juego.destino, subieron: juego.subieron, planetas: juego.planetas, tripulacion: juego.tripulacion });
  if (fin === 'llegada' && !demo) writeFileSync(ruta('progreso.json'), JSON.stringify({ planetas: juego.planetas }));
  await esperar(11_000);
  juego.nuevoViaje();
  enviar('nuevoViaje', {});
  estado();
}
