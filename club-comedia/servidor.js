import http from 'node:http';
import { spawn } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, unlinkSync } from 'node:fs';
import { appendFile, rename, writeFile } from 'node:fs/promises';
import { homedir, tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createInterface } from 'node:readline';
import { setTimeout as pausa } from 'node:timers/promises';
import { Club, animo, objetos } from './club.js';
import { CHISTES, DI, REMATES, sacar } from './contenido.js';

// Comparte con Refugio 9 las piezas instaladas y el .env: no hay que instalar ni configurar nada más
const VECINO = '../refugio-9/', ruta = (f) => new URL(f, import.meta.url);
try { process.loadEnvFile(ruta(`${VECINO}.env`)); } catch (e) { if (e.code !== 'ENOENT') throw e; }
const demo = process.argv.includes('--demo'), usuario = (process.env.TIKTOK_USER ?? '').trim().replace(/^@/, '');
if (!demo && !usuario) { console.error('Falta TIKTOK_USER en refugio-9/.env. Para probar sin TikTok: probar-demo.bat'); process.exit(3); }
const config = JSON.parse(readFileSync(ruta('config.json'), 'utf8')), win = process.platform === 'win32';
let anotando = Promise.resolve();
const registrar = (t) => { if (demo) return console.log(t); anotando = anotando.then(() => appendFile(ruta('registro.txt'), `${new Date().toLocaleString('es')} ${t}\n`)).catch(() => {}); };
process.on('uncaughtException', (e) => registrar(`[ERROR] ${e?.stack ?? e}`)); process.on('unhandledRejection', (e) => registrar(`[ERROR] ${e?.stack ?? e}`));
const CASA = join(process.env.LOCALAPPDATA ?? tmpdir(), 'el-tomatazo'), PARTIDA = join(CASA, 'club.json'), CLIPS = demo ? join(tmpdir(), 'clips-tomatazo') : join(homedir(), 'Videos', 'Clips El Tomatazo');
try { mkdirSync(CASA, { recursive: true }); } catch { /* sin memoria */ }
let previo = {}; if (!demo) try { previo = JSON.parse(readFileSync(PARTIDA, 'utf8')); } catch { /* primera vez */ }
const club = new Club(config, previo), ritmo = demo ? Number(process.env.RITMO) || 1 : 1, esperar = (ms) => pausa(ms / ritmo);
const guardar = async () => { if (demo) return; try { await writeFile(`${PARTIDA}.tmp`, JSON.stringify(club.guardar())); await rename(`${PARTIDA}.tmp`, PARTIDA); } catch (e) { registrar(`[partida] ${e.message}`); } };

const JS = 'text/javascript', M = `${VECINO}node_modules/`;
const ARCHIVOS = {
  '/': ['public/index.html', 'text/html; charset=utf-8'], ...Object.fromEntries(['app', 'escena', 'personajes', 'aspecto', 'sonidos', 'clips', 'oido', 'mezcla', 'musica', 'grabador'].map((n) => [`/${n}.js`, [`public/${n}.js`, JS]])),
  '/three/three.module.js': [M + 'three/build/three.module.js', JS], '/three/three.core.js': [M + 'three/build/three.core.js', JS],
  '/titulo.woff2': [M + '@fontsource/bungee/files/bungee-latin-400-normal.woff2', 'font/woff2'], '/texto.woff2': [M + '@fontsource/baloo-2/files/baloo-2-latin-700-normal.woff2', 'font/woff2'],
};
const archivo = (c) => { if (Object.hasOwn(ARCHIVOS, c)) return ARCHIVOS[c]; const x = c.match(/^\/three\/((?:geometries|utils)\/\w+\.js)$/)?.[1]; if (x) return [`${M}three/examples/jsm/${x}`, JS]; const s = c.match(/^\/audio\/([a-z0-9-]+\.mp3)$/)?.[1]; return s && [`public/audio/${s}`, 'audio/mpeg']; };
function abrirVentana(direccion) {
  const e = process.env, casas = [e['ProgramFiles(x86)'], e.ProgramFiles, e.LOCALAPPDATA].filter(Boolean), nav = [...casas.map((d) => `${d}\\Microsoft\\Edge\\Application\\msedge.exe`), ...casas.map((d) => `${d}\\Google\\Chrome\\Application\\chrome.exe`)].find((f) => existsSync(f));
  if (!nav) return spawn('cmd', ['/c', 'start', '', direccion]);
  spawn(nav, [`--app=${direccion}/#ventana`, `--user-data-dir=${e.LOCALAPPDATA}\\el-tomatazo-ventana`, '--window-size=500,900', '--window-position=0,0', '--no-first-run', '--no-default-browser-check', '--autoplay-policy=no-user-gesture-required', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', '--disable-features=CalculateNativeWinOcclusion'], { detached: true, stdio: 'ignore' }).unref();
}
const pantallas = new Set(), enviar = (tipo, d = {}) => { for (const r of pantallas) r.write(`data: ${JSON.stringify({ ...d, tipo })}\n\n`); };
const estado = () => enviar('estado', club.estado()), sala = () => enviar('sala', { lista: club.sala() });
let chat = demo ? 'demo' : 'esperando';
const inicio = () => ({ tipo: 'inicio', ...club.estado(), sala: club.sala(), muro: club.muro, voz: config.vozPresentadora, clips: config.clips, sonido: win, chat, duelo: club.duelo && { quienes: club.duelo.quienes, looks: club.duelo.quienes.map((u) => club.looks.get(u) ?? 0) }, acto: club.acto?.usuario ?? null, actoLook: club.looks.get(club.acto?.usuario) ?? 0 });

// Una frase no termina hasta que la pantalla avisa de que la voz acabó
let dicho = { id: 0 };
async function decir(quien, texto, nombre, extra = {}) {
  const id = dicho.id + 1, tope = 5500 + texto.length * 115; let ya; const fin = new Promise((r) => { ya = r; }); dicho = { id, ya };
  enviar('dice', { id, quien, texto, nombre, look: nombre ? club.looks.get(nombre) ?? 0 : 0, ...extra });
  if (!pantallas.size || ritmo > 1) return esperar(700 + texto.length * 60);
  await Promise.race([fin, esperar(tope)]);
}
const ella = (t) => decir('ella', t);

// ---- Clips ----
const seguro = (t) => t.replace(/[^\p{L}\p{N} _-]/gu, '').trim().slice(0, 40) || 'clip';
async function guardarClip(req, res, q) {
  const trozos = []; let n = 0; for await (const d of req) { n += d.length; if (n > 120e6) { res.writeHead(413).end(); return; } trozos.push(d); }
  res.writeHead(204).end(); if (n < 20_000) return;
  const f = new Date(), dos = (x) => String(x).padStart(2, '0'), dia = `${f.getFullYear()}-${dos(f.getMonth() + 1)}-${dos(f.getDate())}`, risas = Math.max(0, parseInt(q.get('risas')) || 0), nombre = seguro(q.get('nombre') ?? ''), tipo = seguro(q.get('clase') ?? 'chiste');
  const base = `${dia} ${dos(f.getHours())}h${dos(f.getMinutes())}m${dos(f.getSeconds())} - ${dos(risas)} risas - ${tipo} - ${nombre}`;
  mkdirSync(CLIPS, { recursive: true }); await writeFile(join(CLIPS, `${base}.${q.get('ext') === 'webm' ? 'webm' : 'mp4'}`), Buffer.concat(trozos));
  const GANCHO = { tomatazo: `${nombre} contó un chiste y se abrió el suelo 🍅💀`, ovacion: `${nombre} hizo reír hasta a la presentadora 😂👑`, quemada: `${nombre} pidió que lo quemaran 🔥 y pasó esto`, aplauso: `¿Te reíste o le tiras un tomate? 🍅`, remate: `¿Cómo terminarías TÚ esta frase? 😂`, duelo: 'Duelo de chistes: ¿quién ganó? 😂' };
  await appendFile(join(CLIPS, 'textos para publicar.txt'), `${base}\r\n${GANCHO[tipo] ?? GANCHO.aplauso}\r\nSube tu chiste EN VIVO en mi perfil 🎤 #humor #chistes #comedia #tiktoklive\r\n\r\n`);
  enviar('clip', { nombre });
  // Se queda con los mejores de la noche: solo borra clips de hoy hechos por el club
  const mios = readdirSync(CLIPS).filter((x) => x.startsWith(dia) && /^\S+ \d\dh\d\dm\d\d - \d+ risas - .+\.(mp4|webm)$/.test(x)).sort((a, b) => parseInt(a.split(' - ')[1]) - parseInt(b.split(' - ')[1]));
  for (const x of mios.slice(0, Math.max(0, mios.length - config.clipsPorNoche))) unlinkSync(join(CLIPS, x));
  // Los 5 mejores del día, aparte y listos para subir
  const top = mios.slice(-5), aparte = join(CLIPS, 'PARA PUBLICAR'); mkdirSync(aparte, { recursive: true });
  for (const x of readdirSync(aparte)) if (x.startsWith(dia) && /^\S+ \d\dh\d\dm\d\d - \d+ risas - .+\.(mp4|webm)$/.test(x) && !top.includes(x)) unlinkSync(join(aparte, x));
  for (const x of top) if (!existsSync(join(aparte, x))) copyFileSync(join(CLIPS, x), join(aparte, x));
}
// El navegador no puede grabar la voz natural; Windows sí entrega lo que suena
function sonido(req, res) {
  if (!win) return res.writeHead(404).end();
  const p = spawn('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', fileURLToPath(ruta('sonido.ps1'))], { windowsHide: true });
  let err = ''; p.stderr.on('data', (d) => { err = (err + d).slice(0, 300); }); p.on('error', (e) => registrar(`[sonido] ${e.message}`)); p.on('close', () => { if (err) registrar(`[sonido] ${err.replace(/\s+/g, ' ')}`); res.end(); });
  res.writeHead(200, { 'Content-Type': 'application/octet-stream', 'Cache-Control': 'no-store' }); p.stdout.pipe(res); res.on('close', () => p.kill());
}

const puerto = Number(process.env.PUERTO) || 3010, url = `http://localhost:${puerto}`;
const servidor = http.createServer((req, res) => {
  const [camino, q = ''] = req.url.split('?'), post = req.method === 'POST', propio = !req.headers.origin || req.headers.origin === url;
  if (camino === '/eventos') { res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store' }); pantallas.add(res); req.on('close', () => pantallas.delete(res)); return res.write(`data: ${JSON.stringify(inicio())}\n\n`); }
  if (camino === '/dicho' && post) { if (Number(q) === dicho.id) dicho.ya?.(); return res.writeHead(204).end(); }
  if (camino === '/clip' && post && propio) return guardarClip(req, res, new URLSearchParams(q)).catch((e) => { registrar(`[clip] ${e.message}`); if (!res.headersSent) res.writeHead(500).end(); });
  if (camino === '/sonido' && propio) return sonido(req, res);
  if (camino === '/fallo' && post) { registrar(`[pantalla] ${decodeURIComponent(q).slice(0, 300)}`); return res.writeHead(204).end(); }
  if (camino === '/fluidez' && post) { registrar(`[fluidez] ${decodeURIComponent(q).slice(0, 80)}`); return res.writeHead(204).end(); }
  const a = archivo(camino); if (!a) return res.writeHead(404).end();
  try { const d = readFileSync(ruta(a[0])); res.writeHead(200, { 'Content-Type': a[1], 'Cache-Control': 'no-cache' }).end(d); } catch { res.writeHead(404).end(); }
}).listen(puerto, '127.0.0.1', () => {
  console.log(`EL TOMATAZO: ${url}\nEscribe aquí y pulsa Enter:\n  saltar            corta el número que está en escena\n  bloquear nombre   echa a alguien\nLos clips se guardan en: ${CLIPS}\nNo cierres esta ventana: es el motor del club.`);
  if (process.env.ABRIR && win) abrirVentana(url);
});
servidor.on('error', (e) => { if (e.code !== 'EADDRINUSE') return registrar(`[ERROR] ${e.message}`); console.error('El club ya está abierto en otra ventana.'); process.exit(3); });
setInterval(() => enviar('latido', { chat }), 2000);
let saltar = false;
createInterface({ input: process.stdin }).on('line', (l) => { if (/^\s*saltar/i.test(l)) { saltar = true; dicho.ya?.(); enviar('calla'); } const n = l.match(/^\s*bloquear\s+@?(.+?)\s*$/i)?.[1]; if (n) { if (club.acto?.usuario?.toLowerCase() === n.toLowerCase()) { saltar = true; dicho.ya?.(); enviar('calla'); } club.bloquear(n); estado(); sala(); } });

// ---- Chat ----
let explicado = 0, aviso = null, votos = false, risas = [], buus = [], lanzan = [], animan = [], cambia = false;
const pronto = () => { aviso ??= setTimeout(() => { aviso = null; if (animan.length) enviar('animo', { lista: animan.splice(0).slice(-40) }); if (lanzan.length) enviar('lanza', { lista: lanzan.splice(0) }); if (votos && club.acto) enviar('reaccion', { ...club.cuenta(), risa: risas.slice(-6), buu: buus.slice(-6) }); votos = false; risas = []; buus = []; if (cambia) { cambia = false; estado(); sala(); } }, 80); };
const alComentar = (u, t) => {
  u = club.apodo(u); const r = club.comentar(u, t); if (!demo) registrar(`[chat] ${r.tipo}${r.invitado ? ' (invitado)' : ''}: ${String(t).replace(/\s+/g, ' ').slice(0, 90)}`); if (r.tipo === 'nada') return; if (r.nuevo) cambia = true;
  const o = objetos(t), vuela = (o.tomates || o.caritas) && u !== club.acto?.usuario && ['risa', 'buu', 'charla'].includes(r.tipo); if (vuela && lanzan.length < 60) lanzan.push([u, o.tomates, o.caritas]);
  // Todo gesto suena, haya o no alguien actuando; los emojis que vuelan suenan al llegar
  const g = ['risa', 'buu', 'charla', 'idea'].includes(r.tipo) ? animo(t) : null; if (g) animan.push([u, g, Math.max(1, o.tomates, o.caritas)]);
  if (r.tipo === 'risa') { votos = true; if (!o.caritas) risas.push(u); } else if (r.tipo === 'buu') { votos = true; if (!o.tomates) buus.push(u); }
  else if (r.tipo === 'fila') { cambia = true; if (!r.cambio) enviar('apuntado', { usuario: u, puesto: r.puesto }); aviva(); } else if (r.tipo === 'look') { cambia = true; enviar('look', { usuario: u, look: club.looks.get(u) }); }
  else if (r.tipo === 'quema') { enviar('apuntado', { usuario: u, puesto: r.puesto, quema: true }); aviva(); } else if (r.tipo === 'charla') { if (!g && r.texto && /[\p{L}\p{N}]/u.test(r.texto)) enviar('charla', { usuario: u, texto: r.texto }); } else if (r.tipo === 'ayuda') { if (Date.now() - explicado > 25_000) { explicado = Date.now(); enviar('ayuda', { usuario: u }); } } else enviar(r.tipo, r);
  if (r.tipo === 'pareja') aviva(); if (r.tipo === 'reto' || r.tipo === 'pareja') cambia = true;
  pronto();
};
const gracias = (usuario, tipo, d = {}) => { usuario = club.apodo(usuario); if (!usuario || !club.limpio(usuario)) return; club.sentar(usuario); cambia = true; enviar('gracias', { usuario, clase: tipo, ...d }); pronto(); };
const eventos = {
  alComentar, alRegalar: (u, monedas) => { registrar(`[regalos] ${monedas} monedas`); const g = config.regalos.find((x) => monedas >= x.monedasMinimas); gracias(u, 'regalo', { efecto: g.efecto, texto: g.texto }); },
  alSeguir: (u) => gracias(u, 'sigue'), alCompartir: (u) => gracias(u, 'comparte'), alGustar: (n) => { club.likes += n; enviar('likes', { n }); }, alUnirse: (u) => { u = club.apodo(u); if (!u || !club.limpio(u)) return; if (club.publico.size < 8 && club.sentar(u)) { cambia = true; pronto(); } },
};

// ---- Función ----
const fuera = () => { const s = saltar; saltar = false; return s; };
const llama = () => club.fila.length + club.quemas.length + club.parejas.length;
let despierta = null, relleno = false; // si alguien se apunta, la presentadora deja de rellenar al instante
const aviva = () => { despierta?.(); if (relleno) { relleno = false; dicho.ya?.(); enviar('calla'); } };
setInterval(() => { if (club.caducarMedias(25_000 / ritmo)) { cambia = true; pronto(); aviva(); } }, 1000);
const quieto = (ms) => new Promise((r) => { const t = setTimeout(fin, ms / ritmo); function fin() { clearTimeout(t); despierta = null; r(); } despierta = fin; if (llama()) fin(); });
async function votar(ms, casa = false) { const hasta = Date.now() + ms / ritmo; while (Date.now() < hasta && !saltar && !club.hundido() && !(casa && llama())) await pausa(120 / ritmo); }
const clip = (clase, nombre, risas, vale) => enviar('finClip', { clase, nombre, risas, vale });
// Un número: presentación, chiste, voto y veredicto
async function numero(x, { clase = 'chiste', frase = club.presentar(x), voto = config.segundosVoto, veredicto = true } = {}) {
  enviar('escena', { usuario: x.usuario, look: club.looks.get(x.usuario) ?? 0, clase, rey: x.usuario === club.rey, prestado: !!x.prestado }); if (frase) await ella(frase);
  club.abrir(x.usuario); enviar('empieza', { usuario: x.usuario }); await esperar(150);
  try {
    for (const [i, t] of x.partes.entries()) { if (saltar || club.hundido()) break; if (i) await esperar(350); await decir('comico', t, x.usuario, { remate: i === x.partes.length - 1 }); }
    if (!saltar) { enviar('vota', { segundos: voto / ritmo }); await votar(voto * 1000); }
  } finally { var f = club.cerrar(!saltar); }
  const cortado = fuera(); enviar('veredicto', { ...f, nivel: cortado ? 'grillos' : f.nivel, cortado }); await esperar(f.nivel === 'tomatazo' ? 2000 : 900);
  // Con gente esperando, comenta uno de cada dos: la fila avanza más rápido
  if (veredicto && !cortado && (club.fila.length < 2 || club.actos % 2)) await ella(club.comentario(f.nivel, x.usuario, x.partes.join(' ')));
  await esperar(300); clip(clase === 'chiste' ? f.nivel : clase, x.usuario, f.risas, !cortado && (f.nivel === 'tomatazo' || f.risas >= config.clipsRisasMinimas)); enviar('sale', { nivel: f.nivel }); estado(); guardar(); await esperar(1150); return f;
}
async function quemada() {
  const u = club.quemas.shift(); enviar('escena', { usuario: u, look: club.looks.get(u) ?? 0, clase: 'quemada', rey: u === club.rey }); await ella(sacar(DI.quema).replaceAll('{n}', u)); club.abrir(u); enviar('empieza', { usuario: u, quema: true });
  try { for (const t of club.quemar(u)) { if (saltar) break; await decir('ella', t, null, { golpe: true }); await esperar(800); } if (!saltar) { enviar('vota', { segundos: 6 / ritmo }); await votar(6000); } } finally { var f = club.cerrar(false); }
  const cortado = fuera(); enviar('veredicto', { ...f, nivel: 'quemada' }); if (!cortado) await ella(sacar(DI.trasQuema).replaceAll('{n}', u)); await esperar(1200); clip('quemada', u, f.risas, !cortado && f.risas + f.buus >= config.clipsRisasMinimas); enviar('sale', { nivel: 'aplauso' }); await esperar(1300);
}
async function remate() {
  const frase = sacar(REMATES); club.abrirPedido(frase); let l = [];
  try { enviar('pedido', { frase, segundos: config.segundosRemate / ritmo }); await ella(sacar(DI.remate)); await ella(frase); const h = Date.now() + config.segundosRemate * 1000 / ritmo; while (Date.now() < h && !saltar) await pausa(200 / ritmo); } finally { l = club.cerrarPedido(3); enviar('finPedido', { van: l.length }); }
  if (fuera()) return; if (!l.length) return ella(sacar(DI.sinRemate));
  let mejor = null; for (const [i, x] of l.entries()) { const f = await numero({ usuario: x.usuario, partes: [frase, x.texto] }, { clase: 'remate', frase: i ? null : `Primero, ${x.usuario}.`, voto: 7, veredicto: false }); if (f.risas > (mejor?.risas ?? 0)) mejor = f; }
  if (mejor) await ella(sacar(DI.ovacion).replaceAll('{n}', mejor.usuario));
}
async function duelo([a, b] = [club.siguiente(), club.siguiente()]) {
  club.abrirDuelo(a.usuario, b.usuario);
  try {
    enviar('duelo', { quienes: [a.usuario, b.usuario], looks: [a, b].map((x) => club.looks.get(x.usuario) ?? 0) }); await ella(sacar(DI.duelo));
    for (const [i, x] of [a, b].entries()) { if (saltar) break; enviar('turno', { i }); for (const [k, t] of x.partes.entries()) { if (k) await esperar(700); await decir('comico', t, x.usuario, { lado: i, remate: k === x.partes.length - 1 }); } await esperar(1200); }
    club.duelo.votando = true; enviar('votaDuelo', { segundos: config.segundosDuelo / ritmo }); const h = Date.now() + config.segundosDuelo * 1000 / ritmo; while (Date.now() < h && !saltar) await pausa(200 / ritmo);
  } finally { var f = club.cerrarDuelo(); }
  const cortado = fuera(); for (const x of [a, b]) club.actuaron.set(x.usuario, (club.actuaron.get(x.usuario) ?? 0) + 1); club.actos += 2; enviar('finDuelo', f); await esperar(900); if (!cortado) await ella(f.gana ? sacar(DI.ganaDuelo).replaceAll('{n}', f.gana) : sacar(DI.empate)); await esperar(1500);
  clip('duelo', f.gana ?? a.usuario, Math.max(...f.votos), !cortado && f.votos[0] + f.votos[1] >= config.clipsRisasMinimas); enviar('sale', {}); estado(); await esperar(1200);
}
async function gala() { const g = club.gala(); if (!g) return; guardar(); enviar('gala', { ...g, look: club.looks.get(g.rey) ?? 0 }); await ella(sacar(DI.gala).replaceAll('{n}', g.rey)); await esperar(6500); clip('ovacion', g.rey, 0, false); enviar('sale', {}); estado(); sala(); await esperar(1200); }
async function solo() { // sin nadie en la fila, trabaja la casa
  enviar('solo'); await ella(sacar(DI.mio)); const c = sacar(CHISTES); club.abrir(null); try { for (const [i, t] of c.entries()) { if (llama()) break; if (i) await esperar(700); await decir('ella', t, null, { golpe: i === c.length - 1 }); } enviar('vota', { segundos: 5 / ritmo, casa: true }); await votar(5000, true); } finally { const { risas, buus } = club.cuenta(); club.acto = null; enviar('veredicto', { nivel: risas > buus ? 'aplauso' : 'grillos', casa: true, risas, buus }); }
  await esperar(1500); enviar('sale', {});
}
let desde = 0, especial = 0, vacias = 0, galaEn = config.actosPorGala;
async function turno() {
  if (club.actos >= galaEn) { galaEn = club.actos + config.actosPorGala; return gala(); }
  if (club.caducarReto(45_000 / ritmo)) estado();
  if (club.parejas.length) { desde++; vacias = 0; return duelo(club.parejas.shift().map((x) => club.preparar(x))); }
  if (club.quemas.length && (!club.fila.length || desde % 2)) { desde++; return quemada(); }
  if (desde >= config.actosEntreEspeciales && (club.fila.length < 2 || especial % 2)) { desde = 0; if (especial++ % 2 && club.fila.length >= 2) return duelo(); if (club.publico.size) return remate(); }
  const x = club.siguiente(); if (x) { desde++; vacias = 0; return numero(x); }
  vacias++; relleno = true; enviar('vacio'); if (vacias % 4 === 1) { explicado = Date.now(); enviar('ayuda', {}); for (const t of DI.explica) { if (llama()) break; await ella(t); } return quieto(config.segundosEntreInvitaciones * 1000); }
  if (vacias % 3 === 0) { desde++; return solo(); }
  if (vacias % 3 !== 0) await ella(sacar(DI.vacio)); await quieto(config.segundosEntreInvitaciones * 1000);
}
if (demo) (await import('./demo.js')).simular(eventos, club, ritmo);
else (await import(`${VECINO}tiktok.js`)).conectarTikTok(usuario, { apiKey: process.env.TIKTOK_API_KEY, registrar, ...eventos, alCambiar: (c) => { chat = c; enviar('latido', { chat }); } });
await pausa(1500); for (;;) { try { relleno = false; await turno(); } catch (e) { registrar(`[ERROR] ${e?.stack ?? e}`); club.acto = null; club.duelo = null; club.pedido = null; enviar('sale', {}); await pausa(1500); } }
