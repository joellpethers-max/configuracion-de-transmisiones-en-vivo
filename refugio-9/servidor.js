import http from 'node:http';
import { spawn } from 'node:child_process';
import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { setTimeout as pausa } from 'node:timers/promises';
import { Juego } from './juego.js';
import { crearSargento } from './sargento.js';
import { CIERRE, elegir, invitar, nombres, respuestaVecino } from './contenido.js';

const ruta = (f) => new URL(f, import.meta.url);
try { process.loadEnvFile(ruta('.env')); } catch (e) { if (e.code !== 'ENOENT') throw e; }
const demo = process.argv.includes('--demo');
const usuario = (process.env.TIKTOK_USER ?? '').trim().replace(/^@/, '');
if (!demo && !usuario) {
  console.error('Falta TIKTOK_USER en el archivo .env. Para probar sin TikTok: npm run demo');
  process.exit(3);
}
const config = JSON.parse(readFileSync(ruta('config.json'), 'utf8'));
// Tras arrancar no se escribe nada en la ventana negra: en Windows, un clic dentro de ella puede congelar el programa.
const registrar = (t) => { if (demo) return console.log(t); try { appendFileSync(ruta('registro.txt'), `${new Date().toLocaleString('es')} ${t}\n`); } catch { /* el juego sigue */ } };
process.on('uncaughtException', (e) => registrar(`[ERROR] ${e?.stack ?? e}`));
process.on('unhandledRejection', (e) => registrar(`[ERROR] ${e?.stack ?? e}`));
const PARTIDA = ruta('progreso.json');
let guardado = {};
if (!demo) try {
  guardado = JSON.parse(readFileSync(PARTIDA, 'utf8'));
  if (!(Date.now() - guardado.cuando < 20 * 60_000)) guardado = { noche: guardado.noche, record: guardado.record }; // tras un corte breve sigue la misma noche
} catch { /* primera vez */ }
const juego = new Juego(config, guardado);
const guardar = () => { if (!demo) try { writeFileSync(PARTIDA, JSON.stringify({ ...juego.guardar(), cuando: Date.now() })); } catch (e) { registrar(`[partida] ${e.message}`); } };
const sargento = crearSargento(process.env.MODELO || 'claude-opus-5-6', config.notaMinima, registrar);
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
const servidor = http.createServer((req, res) => {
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
  console.log('Para echar a alguien: escribe  bloquear usuario  y pulsa Enter.\nNo cierres esta ventana: es el motor del juego. Los avisos quedan en registro.txt');
  if (process.env.ABRIR && process.platform === 'win32') abrirVentana(url);
});

servidor.on('error', (e) => {
  if (e.code !== 'EADDRINUSE') return registrar(`[ERROR] ${e.message}`);
  console.error('El juego ya está abierto en otra ventana. Cierra la otra ventana negra o usa la que ya tienes.');
  process.exit(3);
});
// Pulso: si la pantalla deja de recibirlo, avisa en vez de quedarse congelada
let chat = demo ? 'demo' : 'esperando';
setInterval(() => enviar('latido', { chat }), 2000);

createInterface({ input: process.stdin }).on('line', (l) => {
  const quien = l.match(/^\s*bloquear\s+@?(\S+)/i)?.[1];
  if (!quien) return;
  juego.bloquear(quien);
  estado();
});

// Agrupa los avisos: en un directo grande llegan cientos por segundo
let aviso = null, novedades = [];
const pronto = () => { aviso ??= setTimeout(() => {
  aviso = null; estado();
  if (novedades.length) enviar('novedades', { lista: novedades.slice(-3) });
  novedades = [];
  if (juego.acusaciones) enviar('acusados', { votos: juego.acusados() });
  if (juego.apagon) enviar('apagonVa', juego.apagon);
}, 250); };
let contesto = null; // corta la espera cuando la persona responde
const oyentes = {
  alComentar(u, t) {
    const r = u && juego.comentar(u, t);
    if (!r) return;
    if (r.tipo === 'respuesta') { enviar('respuesta', { texto: r.texto }); contesto?.(); return; }
    if (r.tipo === 'opinion') return enviar('opinion', r);
    if (r.tipo === 'cola') novedades.push(r.puesto === 1 ? `📣 ${u}, vas en seguida` : `📋 ${u} está en la fila: nº ${r.puesto}`);
    if (r.tipo === 'dentro') novedades.push(`🏠 ${u} saluda desde dentro`);
    pronto();
  },
  alRegalar(u, m) { const r = u && juego.regalo(u, m); if (!r) return; enviar('regalo', { usuario: u, texto: r.texto }); pronto(); },
  alSeguir(u) { if (u) { juego.seguir(u); pronto(); } },
  alGustar(n) { juego.gustar(n); if (juego.apagon) pronto(); },
  alUnirse(u) { if (u && juego.unirse(u)) { novedades.push(`👋 ${u} llegó. ¿Qué sabes hacer?`); pronto(); } },
  alCambiar(c) { chat = c; enviar('latido', { chat }); },
};
if (demo) (await import('./demo.js')).iniciarDemo(oyentes, juego);
else (await import('./tiktok.js')).conectarTikTok(usuario, { apiKey: process.env.EULER_API_KEY, registrar, ...oyentes });

// ---------- Director: marca el ritmo del espectáculo ----------
// En voz alta un nombre como «ana_2207» se dice «ana»
const deViva = (n) => n.replace(/[^\p{L}\s]+/gu, ' ').trim() || 'forastero';
const lectura = (t) => 650 + t.split(/\s+/).length * 270;
async function decir(quien, t, rapido) {
  const texto = juego.permitido(t) ? t : quien === 'sargento' ? 'Mejor sigamos. ¿Qué sabe hacer?' : 'Tengo mucho frío, sargento.';
  enviar('dice', { quien, texto, ms: lectura(texto) });
  await esperar(rapido ? Math.min(rapido, lectura(texto)) : lectura(texto));
}
// La pregunta de quien va primero en la fila se prepara antes de que llegue: así la IA no hace esperar
const listas = new WeakMap();
const situacion = () => ({ puestos_que_faltan: juego.faltan(), tripulacion: juego.residentes.slice(-5).map((p) => p.usuario) });
const preparar = (p) => {
  if (!p) return null;
  const previa = listas.get(p);
  if (previa?.motivo === p.motivo) return previa.hecho;
  const hecho = sargento.entrevistar({ ...p, intento: p.intento ?? (juego.intentos.get(p.usuario) ?? 0) + 1 }, situacion());
  listas.set(p, { motivo: p.motivo, hecho });
  return hecho;
};

async function turno(persona) {
  const { usuario: nombre, motivo, numero, primero, adelantados, vecino, intento } = persona;
  const pregunta = preparar(persona);
  enviar('llega', { persona: { usuario: nombre, motivo, numero, primero, adelantados, vecino, intento } });
  estado();
  await esperar(1500);
  await decir('visitante', motivo);
  persona.pregunta = (await pregunta).sargento;
  // Mientras el sargento pregunta ya se puede contestar
  if (!vecino) { juego.escuchar(); enviar('escucha', { segundos: 0 }); }
  await decir('sargento', persona.pregunta);
  if (vecino) await decir('visitante', respuestaVecino(persona));
  else {
    const segundos = juego.cola.length > 3 ? config.segundosRespuestaConFila : config.segundosRespuesta;
    if (!persona.respuesta) {
      enviar('escucha', { segundos: segundos / ritmo });
      await Promise.race([esperar(segundos * 1000), new Promise((ok) => { contesto = ok; })]);
      contesto = null;
    }
    if (persona.respuesta) { await esperar(900); await decir('visitante', persona.respuesta); }
  }
  const expediente = juego.expediente();
  if (sargento.usaIA) preparar(juego.cola[0]);
  enviar('juicio');
  const [v] = await Promise.all([sargento.decidir(persona, expediente), esperar(1100)]);
  enviar('nota', { utilidad: v.utilidad, minima: config.notaMinima });
  await esperar(1500);
  const entra = juego.resolver(v);
  await decir('sargento', entra === v.entra ? v.sargento : 'Me sirve, pero ya no cabe nadie más. Vuelva luego.');
  enviar('resultado', { entra, usuario: nombre, oficio: entra ? v.oficio : null, faltan: nombres(juego.faltan().slice(0, 2)) });
  guardar();
  await esperar(entra ? 2700 : 3000);
  estado();
}

async function apagon() {
  const a = juego.abrirApagon();
  enviar('apagon', { ...a, segundos: config.segundosApagon / ritmo });
  for (let i = 0; i < config.segundosApagon * 4 && a.van < a.meta; i++) await esperar(250);
  enviar('finApagon', { exito: juego.cerrarApagon() });
  estado();
  await esperar(3500);
}

async function recuento() {
  const elenco = juego.abrirRecuento();
  enviar('recuento', { total: juego.residentes.length, elenco, segundos: config.segundosAcusar / ritmo });
  await decir('sargento', 'Alguien aquí no es humano. ¿Quién? Escriban su nombre.');
  await esperar(config.segundosAcusar * 1000 - 3000);
  const e = juego.expulsar();
  if (e) {
    enviar('expulsado', e);
    await esperar(3600);
    await decir('sargento', elegir(e.imitador ? CIERRE.acierto : CIERRE.error));
  }
  enviar('recuentoOscuro');
  await esperar(2800);
  const r = juego.recuento();
  enviar('recuentoVerdad', r);
  guardar(); estado();
  await esperar(5000);
  await decir('sargento', elegir(r.perdidos.length || r.imitadores.length ? CIERRE.recuentoMal : CIERRE.recuentoLimpio));
  enviar('finRecuento');
  await esperar(500);
}

// Sin nadie en la fila, el sargento llama por su nombre a quien acaba de llegar
async function animarChat() {
  const quien = juego.llegados.pop();
  enviar('llama', { usuario: quien ?? null });
  await decir('sargento', invitar(juego.faltan(), quien && deViva(quien)));
  for (let i = 0; i < config.segundosSinNadie * 4 && !juego.cola.length; i++) await esperar(250);
}

async function jugada() {
  if (!juego.cola.length) await animarChat();
  await turno(juego.siguiente(true));
  if (juego.tocaApagon()) await apagon();
  if (juego.tocaRecuento()) await recuento();
}
for (;;) {
  try {
    if (!juego.amanece()) { await jugada(); continue; }
    const fin = juego.amanecer();
    enviar('amanecer', fin);
    await esperar(10_000);
    juego.nuevaNoche(); guardar();
    enviar('nuevaNoche', { noche: juego.noche });
    estado();
  } catch (e) { // un turno roto no para el directo
    registrar(`[ERROR] ${e?.stack ?? e}`);
    juego.ventana = juego.acusaciones = juego.apagon = null; juego.escucha = false;
    enviar('inicio', { ...juego.estado(), regalos: config.regalos });
    await esperar(1000);
  }
}
