import http from 'node:http';
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { appendFile, rename, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createInterface } from 'node:readline';
import { setTimeout as pausa } from 'node:timers/promises';
import { Juego } from './juego.js';
import { pensar, llamar, charlar, burlar, bautizar, criticar, chiste } from './cerebro.js';
import { RISA, SERIO_TOTAL } from './espectaculo.js';
import { CIERRE, SALAS, elegir, nombres } from './contenido.js';
import { LUGARES } from './mundo.js';

const ruta = (f) => new URL(f, import.meta.url);
try { process.loadEnvFile(ruta('.env')); } catch (e) { if (e.code !== 'ENOENT') throw e; }
const demo = process.argv.includes('--demo');
const usuario = (process.env.TIKTOK_USER ?? '').trim().replace(/^@/, '');
if (!demo && !usuario) {
  console.error('Falta TIKTOK_USER en el archivo .env. Para probar sin TikTok: npm run demo');
  process.exit(3);
}
const config = JSON.parse(readFileSync(ruta('config.json'), 'utf8'));
let anotando = Promise.resolve(); // se escribe sin parar el juego
// Tras arrancar no se escribe nada en la ventana negra: en Windows, un clic dentro de ella puede congelar el programa.
const registrar = (t) => { if (demo) return console.log(t); anotando = anotando.then(() => appendFile(ruta('registro.txt'), `${new Date().toLocaleString('es')} ${t}\n`)).catch(() => {}); };
process.on('uncaughtException', (e) => registrar(`[ERROR] ${e?.stack ?? e}`));
process.on('unhandledRejection', (e) => registrar(`[ERROR] ${e?.stack ?? e}`));
// La partida se guarda fuera de OneDrive: allí cada escritura podía parar el juego un momento
const CASA = process.env.LOCALAPPDATA && join(process.env.LOCALAPPDATA, 'refugio9'), VIEJA = fileURLToPath(ruta('progreso.json'));
if (CASA && !demo) try { mkdirSync(CASA, { recursive: true }); } catch { /* se usa la carpeta del juego */ }
const PARTIDA = CASA && existsSync(CASA) ? join(CASA, 'progreso.json') : VIEJA;
let guardado = {};
if (!demo) try {
  guardado = JSON.parse(readFileSync(existsSync(PARTIDA) ? PARTIDA : VIEJA, 'utf8'));
  if (!(Date.now() - guardado.cuando < 20 * 60_000)) guardado = { invierno: guardado.invierno, record: guardado.record, fieles: guardado.fieles }; // tras un corte breve sigue el mismo invierno
} catch { /* primera vez */ }
const juego = new Juego(config, guardado);
let guardando = false, otraVez = false;
const guardar = async () => {
  if (demo) return; if (guardando) { otraVez = true; return; } guardando = true;
  try { const f = `${PARTIDA}.tmp`; await writeFile(f, JSON.stringify({ ...juego.guardar(), cuando: Date.now() })); await rename(f, PARTIDA); } catch (e) { registrar(`[partida] ${e.message}`); }
  guardando = false; if (otraVez) { otraVez = false; guardar(); }
};
const ritmo = demo ? Number(process.env.RITMO) || 1 : 1; // solo para pruebas aceleradas
const esperar = (ms) => pausa(ms / ritmo);

const JS = 'text/javascript', M = 'node_modules/';
const ARCHIVOS = {
  '/': ['public/index.html', 'text/html; charset=utf-8'],
  '/app.js': ['public/app.js', JS], '/escena.js': ['public/escena.js', JS], '/personajes.js': ['public/personajes.js', JS], '/refugio.js': ['public/refugio.js', JS],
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
  // Edge primero: trae gratis las voces naturales en español. Si no está, Chrome
  const casas = [e['ProgramFiles(x86)'], e.ProgramFiles, e.LOCALAPPDATA].filter(Boolean), nav = [...casas.map((d) => `${d}\\Microsoft\\Edge\\Application\\msedge.exe`), ...casas.map((d) => `${d}\\Google\\Chrome\\Application\\chrome.exe`)].find((f) => existsSync(f));
    
  if (!nav) return spawn('cmd', ['/c', 'start', '', direccion]);
  spawn(nav, [`--app=${direccion}/#ventana`, `--user-data-dir=${e.LOCALAPPDATA}\\juego-tiktok-live${nav.includes('Edge') ? '-edge' : ''}`, '--window-size=701,1000', '--window-position=20,10', '--no-first-run', '--no-default-browser-check',
    '--autoplay-policy=no-user-gesture-required', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', '--disable-features=CalculateNativeWinOcclusion'],
  { detached: true, stdio: 'ignore' }).unref();
}
const pantallas = new Set();
const enviar = (tipo, datos = {}) => { for (const r of pantallas) r.write(`data: ${JSON.stringify({ ...datos, tipo })}\n\n`); };
const estado = () => enviar('estado', juego.estado());
const gente = () => enviar('gente', { lista: juego.gente() });
const inicio = () => ({ ...juego.estado(), tipo: 'inicio', regalos: config.regalos, voz: config.vozSargento, lugaresMapa: LUGARES.map(({ icono, nombre }) => ({ icono, nombre })), lista: juego.gente(), salas: Object.entries(SALAS).map(([oficio, x]) => ({ oficio, sala: x.sala, verbo: x.verbo })) });

const puerto = Number(process.env.PUERTO) || 3009;
const url = `http://localhost:${puerto}`;
const servidor = http.createServer((req, res) => {
  const camino = req.url.split('?')[0];
  if (camino === '/eventos') {
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store' });
    pantallas.add(res);
    req.on('close', () => pantallas.delete(res));
    res.write(`data: ${JSON.stringify(inicio())}\n\n`);
    return;
  }
  if (camino === '/dicho' && req.method === 'POST') { const id = Number(req.url.split('?')[1]); if (id === dicho.id) dicho.ya?.(); return res.writeHead(204).end(); }
  const a = archivo(camino);
  if (!a) return res.writeHead(404).end();
  try { const datos = readFileSync(ruta(a[0])); res.writeHead(200, { 'Content-Type': a[1], 'Cache-Control': 'no-cache' }).end(datos); } catch { res.writeHead(404).end(); }
}).listen(puerto, '127.0.0.1', () => {
  console.log(`Pantalla del juego: ${url}`);
  console.log('Para echar a alguien: escribe  bloquear nombre  y pulsa Enter.\nNo cierres esta ventana: es el motor del juego. Los avisos quedan en registro.txt');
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
  const quien = l.match(/^\s*bloquear\s+@?(.+?)\s*$/i)?.[1];
  if (!quien) return;
  juego.bloquear(quien);
  estado(); gente();
});

// Agrupa los avisos: en un directo grande llegan cientos por segundo
let aviso = null, novedades = [];
const pronto = () => { aviso ??= setTimeout(() => {
  aviso = null; estado();
  if (novedades.length) enviar('novedades', { lista: novedades.slice(-3) });
  novedades = [];
  if (juego.acusaciones) enviar('acusados', { votos: juego.acusados() });
  if (juego.apagon) enviar('apagonVa', juego.apagon);
  if (juego.fiesta) enviar('pruebaVa', juego.fiesta.va());
  for (const m of juego.medallas.splice(0)) enviar('medalla', m);
  if (juego.duelo) enviar('dueloVa', { votos: juego.duelo.puntos });
  for (const v of juego.volvieron.splice(0)) enviar('volvio', v);
  for (const o of juego.obedecen.splice(0)) enviar('obedece', o);
  if (juego.decision) enviar('votosVa', juego.votos());
  if (juego.emergencia) enviar('emergenciaVa', { van: juego.emergencia.van, meta: juego.emergencia.meta });
}, 250); };
let contesto = null; // corta la espera cuando la persona responde
let charla = null, ultimoHumano = 0, ultimaLlamada = 0, ultimaMision = 0;
const oyentes = {
  alComentar(u, t) {
    const r = u && juego.comentar(u, t); if (juego.obedecen.length) pronto();
    if (!r) return;
    ultimoHumano = Date.now();
    if (r.tipo === 'respuesta') { enviar('respuesta', { texto: r.texto }); contesto?.(); return; }
    if (r.tipo === 'grupo') return enviar('grupoDice', { usuario: r.usuario, texto: r.texto });
    if (r.tipo === 'opinion') return enviar('opinion', r);
    if (r.tipo === 'cola') novedades.push(r.puesto === 1 ? `📣 ${u}, vas en seguida` : `📋 ${u} está en la fila: nº ${r.puesto}`);
    if (r.tipo === 'nada' || r.tipo === 'ley') return;
    if (r.tipo === 'chiste' || r.tipo === 'risa') return enviar(r.tipo, r);
    if (r.tipo === 'juega') { if (r.texto) enviar('jugada', { usuario: u, texto: r.texto }); if (r.fin) contesto?.(); pronto(); return; }
    if (r.tipo === 'fila') { enviar('ayudaFila', { usuario: u, palabra: r.palabra }); novedades.push(`📋 ¡Gracias, ${u}! Vas nº ${r.puesto} y tienes más puntos`); }
    if (r.tipo === 'acierto') { contesto?.(); return; }
    if (r.tipo === 'aviso') novedades.push(r.texto);
    if (r.tipo === 'tarea' || r.tipo === 'ayuda') {
      enviar(r.tipo, r);
      if (r.tipo === 'tarea') novedades.push(r.aprendio ? `🎓 ¡${u} ya domina ${SALAS[r.oficio].sala}!` : r.sube ? `⭐ ¡${u} sube a nivel ${r.nivel}!` : r.cumplio ? `✅ ${u} terminó. Ahora: ${r.ahora}` : r.personal ? `🛠️ ${u}: ${r.palabra} ${r.van}/${r.meta}` : `🛠️ ${u} ayuda en ${SALAS[r.oficio].sala}. Su tarea: ${r.ahora}`);
      if (r.aprendio) gente();
    }
    if (r.tipo === 'explora') { enviar('explora', r); novedades.push(r.equipo > 1 ? `🥾 ${u} se une a la expedición (${r.equipo}/5)` : `🥾 ${u} sale a explorar. ¡Únete: EXPLORAR!`); }
    if (r.tipo === 'dentro') { enviar('burbuja', { usuario: u, texto: r.texto.slice(0, 48) }); charla = { u, texto: r.texto }; novedades.push(`🛠️ ${u}, tu tarea ahora: escribe ${r.palabra}`); }
    pronto();
  },
  alRegalar(u, m) {
    const r = u && juego.regalo(u, m); if (!r) return;
    ultimoHumano = Date.now(); enviar('regalo', { usuario: u, texto: r.texto, efecto: r.efecto ?? 1, oficio: r.oficio });
    if (r.dentro) enviar('tarea', { ...r, oficio: juego.ficha(u)?.oficio ?? r.oficio, usuario: u, regalo: true });
    if (r.aprendio || r.efecto > 2) gente();
    pronto();
  },
  alCompartir(u) { if (u && juego.compartir(u)) { ultimoHumano = Date.now(); enviar('compartio', { usuario: u }); pronto(); } },
  alSeguir(u) { if (u) { juego.seguir(u); pronto(); } },
  alGustar(n) { juego.gustar(n); pronto(); },
  alUnirse(u) { if (u && juego.unirse(u)) { novedades.push(`👋 ${u} llegó. ¿Qué sabes hacer?`); pronto(); } },
  alCambiar(c) { chat = c; enviar('latido', { chat }); },
};
if (demo) (await import('./demo.js')).iniciarDemo(oyentes, juego);
else (await import('./tiktok.js')).conectarTikTok(usuario, { apiKey: process.env.EULER_API_KEY, registrar, ...oyentes });

// ---------- Director: marca el ritmo del espectáculo ----------
// En voz alta un nombre como «ana_2207» se dice «ana»
const deViva = (n) => n.replace(/[^\p{L}\s]+/gu, ' ').trim() || 'forastero';
const lectura = (t) => 600 + t.split(/\s+/).length * 250;
// La pantalla avisa cuando la voz termina: así ninguna frase se corta a la mitad
const dicho = { id: 0, ya: null };
async function decir(quien, t, nombre) {
  const texto = juego.permitido(t) ? t : quien === 'sargento' ? 'Mejor sigamos.' : 'Tengo mucho frío, sargento.', id = ++dicho.id, tope = 6000 + texto.length * 95, fin = new Promise((ok) => { dicho.ya = ok; });
  enviar('dice', { quien, texto, id, nombre, ms: tope / ritmo });
  const minimo = esperar(Math.min(quien === 'sargento' ? 4500 : 2200, lectura(texto)));
  if (ritmo > 1 || !pantallas.size) await esperar(lectura(texto)); else await Promise.race([fin, pausa(tope)]);
  await minimo; enviar('callado', { id }); await esperar(250);
}

async function turno(p) {
  const { usuario: nombre, motivo, numero, primero, adelantados, intento, bonus, dias } = p;
  enviar('llega', { persona: { usuario: nombre, motivo, numero, primero, adelantados, intento, bonus, dias } });
  estado();
  await esperar(1000);
  await decir('visitante', motivo);
  let v = pensar(juego.caso());
  if (v.accion === 'duda') {
    // Mientras el sargento pregunta ya se puede contestar
    p.examen = v.examen; juego.escuchar(); enviar('escucha', { segundos: 0 });
    await decir('sargento', v.frase);
    if (!p.respuesta) {
      const segundos = juego.cola.length > 3 ? config.segundosRespuestaConFila : config.segundosRespuesta;
      enviar('escucha', { segundos: segundos / ritmo });
      await Promise.race([esperar(segundos * 1000), new Promise((ok) => { contesto = ok; })]);
      contesto = null;
    }
    if (p.respuesta) { await esperar(500); await decir('visitante', p.respuesta); }
    v = pensar(juego.caso(true));
  }
  juego.decidido = true;
  enviar('nota', { utilidad: v.nota, minima: config.notaMinima, bonus: p.bonus ?? 0 });
  await esperar(1300);
  const { dentro, lleno } = juego.resolver(v), oficio = p.oficio;
  await decir('sargento', lleno && v.accion === 'entra' ? 'Me sirve, pero no queda ni una litera. Vuelva luego.' : v.frase);
  enviar('resultado', { entra: dentro, usuario: nombre, oficio: dentro ? oficio : null, faltan: nombres(juego.faltan().slice(0, 2)) });
  guardar(); estado();
  await esperar(dentro ? 2600 : 2700);
  if (!dentro) return;
  gente(); // se le ve llegar a su sala, con su tarea
  enviar('instala', { ...juego.ficha(nombre), aprendiz: p.aprendiz });
  voz(bautizar(deViva(nombre), p.apodo));
  await esperar(4200);
}

// Varios a la vez: todos esperan en la puerta, el sargento pregunta, decide uno por uno y solo pasan los aceptados
async function turnoGrupo() {
  const g = juego.siguienteGrupo();
  enviar('grupo', { personas: g.map(({ usuario, motivo, bonus }) => ({ usuario, motivo, bonus })), segundos: config.segundosGrupo / ritmo });
  estado();
  await esperar(1200);
  voz(elegir([`Son ${g.length}. ¿Qué sabe hacer cada uno? ¡Contesten!`, `¡Fila recta! ${g.length} personas. Díganme para qué sirven.`, `${g.length} a la vez. Chispa, huélelos. ¿Qué traen?`]));
  await esperar(config.segundosGrupo * 1000);
  const pasan = [];
  for (const p of g) {
    const v = pensar(juego.caso(true, p)), { dentro } = juego.resolver(v, p);
    if (dentro) pasan.push(p);
    enviar('grupoVeredicto', { usuario: p.usuario, entra: dentro, icono: dentro ? juego.puestos().find((x) => x.oficio === p.oficio).icono : null });
    await esperar(750);
  }
  juego.cerrarGrupo();
  voz(pasan.length === g.length ? '¡Pasan todos! Límpiense las botas.' : pasan.length ? `${pasan.length === 1 ? 'Pasa uno' : `Pasan ${pasan.length}`}. Los demás, piensen algo mejor y vuelvan.` : 'Nadie me convence. Piensen algo mejor y vuelvan.');
  enviar('grupoPasa', { pasan: pasan.map((p) => p.usuario), fuera: g.length - pasan.length });
  guardar(); estado();
  await esperar(4200);
  if (!pasan.length) return;
  gente();
  enviar('instalan', { lista: pasan.map((p) => ({ usuario: p.usuario, sala: SALAS[p.oficio].sala, verbo: juego.ficha(p.usuario)?.palabra ?? SALAS[p.oficio].verbo })) });
  await esperar(4600);
}

async function apagon() {
  const a = juego.abrirApagon();
  enviar('apagon', { ...a, segundos: config.segundosApagon / ritmo });
  for (let i = 0; i < config.segundosApagon * 4 && a.van < a.meta; i++) await esperar(250);
  enviar('finApagon', { exito: juego.cerrarApagon() });
  estado();
  await esperar(3500);
}

// Emergencia o colecta: una barra que llena todo el chat escribiendo, con likes o con regalos
async function emergencia(colecta = false) {
  const { manos, regalos, re, bien, mal, ...e } = colecta ? juego.abrirColecta() : juego.abrirEmergencia(), segundos = colecta ? config.segundosColecta : config.segundosEmergencia;
  enviar('emergencia', { ...e, segundos: segundos / ritmo });
  voz(`${e.titulo.replace(/[¡!]/g, '').toLowerCase()}. ¡Escriban ${e.palabra.toLowerCase()}!`);
  for (let i = 0; i < segundos * 4 && juego.emergencia.van < e.meta; i++) await esperar(250);
  await esperar(400);
  enviar('finEmergencia', juego.cerrarEmergencia());
  guardar(); estado();
  await esperar(3600);
}
const voz = (texto) => enviar('voz', { texto }); // el sargento por el altavoz, sin cambiar de escena

// Lo que pasa dentro al acabar cada turno: vuelve la expedición o se termina una obra
async function vidaDentro() {
  const x = juego.volverExpedicion();
  if (x) { gente(); estado(); enviar('vuelve', x); voz(x.descubre ? `¡Descubrimos: ${x.descubre.toLowerCase()}! ${x.texto}` : x.texto); await esperar(3800); }
  const m = juego.terminarObra();
  if (m) { estado(); enviar('mejora', m); voz(`¡Obra terminada! ${m.nombre.toLowerCase()}`); await esperar(3800); }
  const n = juego.siguienteNovedad();
  if (n) { estado(); enviar(n.tipo, n); voz(n.tipo === 'objetivo' ? '¡Objetivo cumplido! Bien hecho, tripulación.' : n.tipo === 'clima' ? `${n.nombre.toLowerCase()}. ${n.texto}` : `¡${n.sala.toLowerCase()} sube a nivel ${n.nivel}!`); await esperar(4200); }
  // Quien preguntó «mi tarea» sale en grande, si la fila lo permite
  const f = juego.cola.length < 10 && juego.ficha(juego.fichas.shift());
  if (f) { enviar('ficha', f); await esperar(4000); }
  if (juego.cola.length < 8 && Date.now() - ultimaGuia > 150_000 / ritmo) await guia();
}
let ultimaGuia = 0, vezGuia = 0;
async function guia() { ultimaGuia = Date.now(); enviar(['guia', 'guiaTareas', 'guiaRegalos'][vezGuia++ % 3], { dias: config.dias, meta: juego.meta }); await esperar(7000); }

async function bestia() {
  const { titulo, texto, palabra, meta, cual } = juego.abrirBestia(), segundos = config.segundosBestia;
  enviar('bestia', { titulo, texto, palabra, meta, cual, segundos: segundos / ritmo });
  voz(`¡${titulo.toLowerCase()}! ${texto} ¡Escriban ataque!`);
  for (let i = 0; i < segundos * 4 && juego.emergencia.van < meta; i++) await esperar(250);
  await esperar(500);
  const f = juego.cerrarEmergencia();
  enviar('finBestia', f); guardar(); estado(); voz(f.exito ? '¡Fuera de mi refugio! Gracias, tripulación.' : 'Nos ganó. La próxima vez, más nieve.');
  await esperar(5200);
}
async function duelo() {
  const d = juego.abrirDuelo();
  enviar('duelo', { ...d, segundos: config.segundosDuelo / ritmo });
  voz(`Duelo. ${d.salas[0].sala.toLowerCase()} contra ${d.salas[1].sala.toLowerCase()}. ¡Elijan, uno o dos!`);
  await esperar(config.segundosDuelo * 1000);
  const f = juego.cerrarDuelo();
  enviar('finDuelo', f); estado(); guardar(); voz(f.sala ? `¡Gana ${f.sala.toLowerCase()}!` : '¡Empate! Ganan las dos.');
  await esperar(4400);
}
async function cofre() { const c = juego.abrirCofre(); enviar('cofre', c); estado(); guardar(); voz('¡El cofre está lleno! Lo llenaron entre todos.'); await esperar(4600); }

// Una historia y dos caminos: vota todo el chat, y lo elegido cambia las salas
async function decision(d = juego.abrirDecision()) {
  enviar('decision', { ...d, segundos: config.segundosDecision / ritmo });
  voz(`${d.titulo.toLowerCase()}. Uno: ${d.opciones[0].texto}. Dos: ${d.opciones[1].texto}. ¡Voten!`);
  await esperar(config.segundosDecision * 1000);
  const f = juego.cerrarDecision();
  estado(); guardar(); enviar('finDecision', f); voz(f.fin);
  await esperar(4400);
}

async function recuento() {
  const elenco = juego.abrirRecuento();
  enviar('recuento', { total: juego.residentes.length, elenco, segundos: config.segundosAcusar / ritmo });
  await decir('sargento', 'Alguien aquí no es humano. ¿Quién? Escriban su nombre.');
  await esperar(2500);
  const pista = juego.pista(); enviar('pista', pista); voz(pista.texto);
  await esperar(config.segundosAcusar * 1000 - 5500);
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
  guardar(); estado(); gente();
  await esperar(5000);
  await decir('sargento', elegir(r.perdidos.length || r.imitadores.length ? CIERRE.recuentoMal : CIERRE.recuentoLimpio));
  enviar('finRecuento');
  await esperar(500);
}

// Prueba del refugio: juega todo el chat y ganan todos los que aciertan
let pruebas = 0;
async function prueba() {
  const f = juego.abrirPrueba();
  try {
    for (;;) {
      const v = f.ver(), previa = f.ronda > 1 ? 0 : f.previa ?? 0;
      enviar('prueba', { ...v, previa: previa / ritmo, segundos: f.segundos / ritmo });
      voz(f.ronda === 1 && f.id !== 'simon' ? `${f.titulo.toLowerCase()}. ${f.pregunta.replace(/[\u{1F300}-\u{1FAFF}]/gu, '')}` : f.id === 'simon' ? f.pregunta : `Tramo ${f.ronda}. ¿Izquierda o derecha?`);
      if (previa) await esperar(previa * 1000);
      f.abierta = true; enviar('pruebaYa', { segundos: f.segundos / ritmo });
      for (let i = 0; i < f.segundos * 4 && f.gano === null; i++) await esperar(250);
      const c = juego.cerrarRonda();
      enviar('finPrueba', { ...c, id: f.id, total: c.bien.length, bien: c.bien.slice(0, 8), jugaron: f.jugaron.size });
      if (c.fin) { voz(!f.jugaron.size ? 'Nadie se atrevió. La próxima va en serio.' : c.bien.length ? elegir(['¡Así me gusta!', '¡Bien pensado, tripulación!', '¡Bravo! Chispa aplaude.', '¡Eso es trabajo en equipo!']) : elegir(['Uy. Ni Chispa acertó.', 'Nadie. Esto no sale de aquí.'])); break; }
      await esperar(4200);
    }
  } finally { juego.terminarPrueba(); }
  estado(); gente(); guardar(); pronto();
  await esperar(4600);
  if (++pruebas % 3 === 0) await clasificacion();
}
async function clasificacion() {
  const lista = juego.clasificacion(5); if (lista.length < 2) return;
  enviar('clasificacion', { lista }); voz(`En cabeza, ${deViva(lista[0].usuario)}.`); await esperar(5500);
}
// Se alternan pruebas y retos rápidos
let vuelta = 0, acto = 0;
const actividad = async () => { await [prueba, especial, prueba, mision, prueba, especial][vuelta++ % 6](); ultimaMision = Date.now(); };
// Los números especiales: chistes del público, ley absurda y noticias
async function especial() { await [nocheDeChistes, async () => (juego.leyActiva() ? prueba() : decision(juego.abrirVotoLey())), noticias][acto++ % 3](); }
async function noticias() {
  if (juego.residentes.length < 3) return prueba();
  const lista = juego.noticias(); enviar('noticias', { lista }); voz(`Noticias del refugio. ${lista[0][2]}`); await esperar(4500); voz(lista[1]?.[2] ?? 'Y eso es todo.'); await esperar(7500);
}
async function nocheDeChistes() {
  juego.abrirChistes(); let leidos = [];
  try {
    enviar('chistes', { segundos: config.segundosChistes / ritmo }); voz('Noche de chistes. Escriban el suyo. Leeré los mejores, y seré cruel.');
    await esperar(config.segundosChistes * 1000);
    leidos = juego.elegirChistes(3); if (!leidos.length) leidos = [];
    for (const [i, x] of leidos.entries()) {
      juego.chistes.actual = x.usuario; enviar('leeChiste', { usuario: x.usuario, n: i + 1, de: leidos.length });
      await decir('visitante', x.texto, x.usuario); await esperar(3500); await decir('sargento', criticar()); await esperar(1500);
    }
  } finally {
    const f = juego.cerrarChistes(leidos); enviar('finChistes', { gana: f.gana?.usuario ?? null, risas: f.gana?.risas ?? 0, rio: f.rio, hubo: leidos.length });
    if (!leidos.length) { const [a, b] = chiste(); voz(`¿Nadie? Pues cuento yo. ${a} ${b}`); } else voz(f.rio ? elegir(RISA) : f.gana ? `Gana ${deViva(f.gana.usuario)}. No se le suba.` : elegir(SERIO_TOTAL));
  }
  estado(); guardar(); await esperar(leidos.length ? 5500 : 8000);
}
// Alguien le habló al sargento o le pidió una burla
async function consulta() {
  const { usuario, texto, burla } = juego.consultas.shift(); enviar('consulta', { usuario, texto }); await esperar(600);
  await decir('sargento', burla ? burlar(deViva(usuario)) : `${deViva(usuario)}: ${charlar(texto.replace(/\b(sargento|morsa)\b/gi, ' ').replace(/^[\s,.:;]+/, '').trim() || 'hola', juego.situacion())}`); enviar('refugio');
}

// Reto para todo el chat dentro de una sala
async function mision() {
  const { titulo, reto, oficio } = juego.abrirMision();
  enviar('mision', { titulo, reto, oficio, segundos: config.segundosMision / ritmo, puntos: config.puntosPorMision });
  voz(reto.replace(/[\u{1F300}-\u{1FAFF}]/gu, ''));
  await Promise.race([esperar(config.segundosMision * 1000), new Promise((ok) => { contesto = ok; })]);
  contesto = null; if (juego.mision.ganador) { enviar('casi', { usuario: juego.mision.ganador }); await esperar(5000); } // unos segundos para que acierten más
  const f = juego.cerrarMision();
  enviar('finMision', f); gente(); estado(); guardar();
  if (f.ganador) voz(`¡Bien, ${deViva(f.ganador)}!`);
  await esperar(3600);
}

// Sin nadie en la fila: contesta a quien ya está dentro, llama a quien acaba de llegar o lanza una misión. Nunca inventa personas
async function esperaChat() {
  const pasa = (desde, segundos) => Date.now() - desde > segundos * 1000 / ritmo;
  if (charla) {
    const { u, texto } = charla; charla = null;
    enviar('llama');
    await decir('sargento', `${deViva(u)}: ${charlar(texto, juego.situacion())}`);
    return enviar('refugio');
  }
  if (pasa(ultimaLlamada, juego.llegados.length ? 7 : config.segundosEntreLlamadas)) {
    const quien = juego.llegados.pop(); ultimaLlamada = Date.now();
    enviar('llama');
    if (!quien && Math.random() < .4) { const [a, b] = chiste(); await decir('sargento', a); await esperar(700); await decir('sargento', b); return enviar('refugio'); }
    await decir('sargento', llamar({ faltan: juego.faltan(), nombre: quien && deViva(quien), quedan: config.dias - juego.dia + 1 }));
    return enviar('refugio'); // mientras nadie llama, se ve el interior
  }
  // Con gente activa hay misiones seguidas; en silencio, una por minuto
  if (pasa(ultimaMision, Date.now() - ultimoHumano < 90_000 / ritmo ? 9 : 55) && pasa(ultimaLlamada, 5)) { await actividad(); ultimaLlamada = Date.now(); return; }
  await esperar(200);
}

async function jugada() {
  if (juego.consultas.length) await consulta();
  if (juego.cola.length) await (juego.tocaGrupo() ? turnoGrupo() : turno(juego.siguiente()));
  else { await esperaChat(); if (!juego.jornada()) return; estado(); guardar(); }
  await vidaDentro();
  // El recuento, el apagón y las emergencias son para jugarlos: sin nadie escribiendo no salen
  if (Date.now() - ultimoHumano > 120_000 / ritmo || juego.acabo()) return;
  if (juego.tocaCofre()) await cofre();
  if (juego.tocaBestia()) await bestia();
  else if (juego.tocaApagon()) await apagon();
  else if (juego.tocaEmergencia()) await emergencia();
  else if (juego.tocaColecta()) await emergencia(true);
  else if (juego.tocaDuelo()) await duelo();
  else if (juego.tocaDecision()) await decision();
  else if (juego.turno % 2 === 1 || Date.now() - ultimaMision > 70_000 / ritmo) await actividad();
  if (juego.tocaRecuento()) await recuento();
}
// Cada diez minutos queda apuntado cuánto apoyo hubo: sirve para ver qué funciona
let apuntado = 0; setInterval(() => { const m = juego.monedas(); if (m.total !== apuntado) registrar(`[regalos] ${m.total} monedas de ${m.personas} personas desde que se abrió el juego. Día ${juego.dia}, ${juego.residentes.length} dentro`); apuntado = m.total; }, 600_000);
for (;;) {
  try {
    if (!juego.acabo()) { await jugada(); continue; }
    enviar('final', juego.terminar());
    await esperar(11_000);
    juego.nuevoInvierno(); guardar(); gente();
    enviar('nuevoInvierno', { invierno: juego.invierno });
    estado();
    await esperar(2500);
    await guia();
  } catch (e) { // un turno roto no para el directo
    registrar(`[ERROR] ${e?.stack ?? e}`);
    juego.ventana = juego.acusaciones = juego.apagon = juego.emergencia = juego.mision = juego.decision = juego.duelo = juego.fiesta = null; juego.grupo = []; juego.escucha = false;
    enviar('inicio', inicio());
    await esperar(1000);
  }
}
