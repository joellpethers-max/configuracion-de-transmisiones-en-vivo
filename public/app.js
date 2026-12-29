// Une los avisos del servidor con la escena 3D, los textos y el sonido.
import { crearEscena } from './escena.js';
const $ = (i) => document.getElementById(i), q = (s) => document.querySelector(s);
const E = crearEscena($('c'));
const ajustar = () => { const s = Math.min(innerWidth / 1080, innerHeight / 1920); $('e').style.transform = `scale(${s}) translateX(-50%)`; E.medida(1080 * s); };
addEventListener('resize', ajustar); ajustar();
if (location.hash === '#ventana') setTimeout(() => resizeTo(Math.round(innerHeight * 9 / 16) + outerWidth - innerWidth, outerHeight), 800); // ventana propia: justo 9:16
const on = (i, v = true) => $(i).classList.toggle('on', v);

// ---- Sonido: un clic en la pagina lo activa (lo exige el navegador) ----
let ac; addEventListener('click', () => { ac ??= new AudioContext(); ac.resume(); });
const tono = (f, t = 0, d = .16, tipo = 'triangle', vol = .13) => { if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(), z = ac.currentTime + t; o.type = tipo; o.frequency.value = f; g.gain.setValueAtTime(vol, z); g.gain.exponentialRampToValueAtTime(.001, z + d); o.connect(g).connect(ac.destination); o.start(z); o.stop(z + d); };
const notas = (l, paso = .11, ...r) => l.forEach((f, i) => tono(f, i * paso, ...r));
let compas = 0; setInterval(() => { // musiquita espacial suave
  if (!ac) return; const b = [131, 110, 87, 98][Math.floor(compas / 8) % 4]; if (compas % 4 === 0) tono(b, 0, .5, 'sine', .07); if ([0, 3, 6].includes(compas % 8)) tono(b * [4, 5, 6][compas % 3], 0, .3, 'triangle', .018); compas++; }, 260);
const voz = (texto, quien) => {
  if (!ac || !window.speechSynthesis) return; const u = new SpeechSynthesisUtterance(texto); u.lang = 'es-MX';
  const es = speechSynthesis.getVoices().filter((v) => v.lang.startsWith('es')); const v = quien === 'gata' ? es.at(-1) : es[0]; if (v) u.voice = v;
  if (quien === 'gata') { u.pitch = 1.5; u.rate = 1.05; } else { u.pitch = .5; u.rate = 1.15; }
  speechSynthesis.cancel(); speechSynthesis.speak(u);
};

// ---- Estado permanente ----
let roles = {}, regalos = [], est = null, fase = 'libre', planetaVisto = '';
const COLOR = { energia: '#46f0ff', comida: '#ffb01f', salud: '#4dffa6', animo: '#ff6fb1' };
function cta() {
  $('cta').textContent = fase === 'crisis' ? '¡ESCRIBE TU PLAN! EL MEJOR SUBE A LA NAVE' : fase === 'voto' ? 'ESCRIBE 1 SI SUBE · 2 SI SE QUEDA FUERA'
    : est && est.vitales[est.necesita] < 40 ? roles[est.necesita].pide : '¿QUÉ SABES HACER? ¡ESCRÍBELO Y SUBE!';
}
const tips = () => [`🧑‍🚀 ${est.enCola} esperando` + (est.proximos.length ? `: ${est.proximos.join(', ')}` : ''), '💬 ¿Ya estás a bordo? Escribe «baila», «salta» u «hola»', '➕ Sígueme y adelantas puestos',
  ...regalos.map((r) => `🎁 ${r.monedasMinimas}+ monedas: ${r.texto}`), ...(est.top.length ? [`💛 Gracias a ${est.top.join(', ')}`] : []), ...(est.planetas ? [`🪐 Planetas alcanzados: ${est.planetas}`] : [])];
let it = 0; setInterval(() => { if (est) { const l = tips(); $('tip').textContent = l[it++ % l.length]; } }, 3500);

const etiquetas = new Map();
function estado(d) {
  est = d; $('dest').textContent = `Rumbo a ${d.destino.nombre} · ${Math.floor(d.progreso)} %`; $('rb').style.width = `calc(${d.progreso}% - 8px)`; $('rn').style.left = `${Math.min(95, d.progreso)}%`;
  for (const [k, n] of Object.entries(d.vitales)) { const x = $('v-' + k); x.classList.toggle('mal', n < 30); x.querySelector('span').textContent = Math.round(n); x.querySelector('u i').style.width = `${n}%`; }
  $('ncap').textContent = d.capitan ? `CAPITÁN ${d.capitan}` : 'CAPITÁN BIP'; q('#turbo i').style.width = `${d.likes * 100}%`;
  const nuevo = planetaVisto !== d.destino.nombre; planetaVisto = d.destino.nombre; E.planeta(d.progreso, nuevo && d.destino.color, d.destino.color2);
  E.tripulacion(d.tripulacion);
  const vivos = new Set(d.tripulacion.map((p) => p.usuario));
  for (const [n, x] of etiquetas) if (!vivos.has(n)) { x.remove(); etiquetas.delete(n); }
  for (const p of d.tripulacion) if (!etiquetas.has(p.usuario)) { const x = document.createElement('div'), b = document.createElement('b'); x.className = 'n'; b.textContent = p.usuario; x.append(b); $('nombres').append(x); etiquetas.set(p.usuario, x); }
  cta();
}
E.alPintar = () => {
  $('e').classList.toggle('fin', fase === 'fin');
  // En el muelle, la carta y los globos tapan las salas: solo se ven los nombres en las otras tomas
  $('nombres').style.opacity = fase === 'turno' || fase === 'voto' || fase === 'fin' ? 0 : 1;
  for (const [n, x] of etiquetas) { const p = E.pantalla(n); x.style.visibility = p && p[1] > 360 ? 'visible' : 'hidden'; if (p) x.style.transform = `translate(${p[0]}px,${p[1]}px) translate(-50%,-100%)`; }
};
function reloj(i, s) { const x = $(i); x.style.transition = 'none'; x.style.width = '100%'; x.getBoundingClientRect(); x.style.transition = `width ${s}s linear`; x.style.width = '0'; }
const limpiar = () => { ['carta', 'fila', 'gbip', 'ggata', 'voto', 'cri', 'sello', 'fin'].forEach((i) => on(i, false)); $('planes').replaceChildren(); E.habla(null); };
let ta, th;

const HACER = {
  inicio(d) { roles = d.roles; regalos = [...d.regalos].reverse(); $('vit').replaceChildren(...Object.entries(roles).map(([k, r]) => { const x = document.createElement('div'); x.className = 'v'; x.id = 'v-' + k; x.innerHTML = '<b><em style="font-style:normal"></em><span></span></b><u><i></i></u>'; x.querySelector('em').textContent = `${r.icono} ${r.nombre}`; x.querySelector('i').style.background = COLOR[k]; return x; })); planetaVisto = ''; limpiar(); fase = 'libre'; estado(d); },
  estado,
  llega({ persona: p }) { limpiar(); fase = 'turno'; E.llega(p.usuario); $('num').textContent = `NÁUFRAGO Nº ${p.numero} PIDE SUBIR`; $('nom').textContent = p.usuario; $('mot').textContent = `«${p.motivo}»`; $('ade').textContent = p.primero ? 'TODOS' : `+${p.adelantados}`; $('ade').style.fontSize = p.primero ? '54px' : ''; setTimeout(() => { on('carta'); on('fila', p.primero || p.adelantados > 0); E.naufHabla(true); setTimeout(() => E.naufHabla(false), 1800); }, 1300); notas([392, 523, 659]); },
  dice(d) { const [a, b] = d.quien === 'bip' ? ['gbip', 'ggata'] : ['ggata', 'gbip']; on(b, false); $(a).lastElementChild.textContent = d.texto; on(a); E.habla(d.quien); voz(d.texto, d.quien); tono(d.quien === 'bip' ? 220 : 740, 0, .09, 'square', .04); clearTimeout(th); th = setTimeout(() => { on(a, false); E.habla(null); }, d.ms - 60); },
  votacion(d) { fase = 'voto'; on('voto'); HACER.votos({ si: 0, no: 0 }); reloj('vr', d.segundos); notas([523, 523, 784], .15); cta(); },
  votos(d) { q('#vs b').textContent = d.si; q('#vn b').textContent = d.no; const t = d.si + d.no + 2; $('vs').style.flex = (d.si + 1) / t; $('vn').style.flex = (d.no + 1) / t; },
  finVotacion(d) { HACER.votos(d); fase = 'turno'; cta(); setTimeout(() => on('voto', false), 1100); },
  resultado(d) { const s = $('sello'); s.textContent = d.sube ? '¡A BORDO!' : '¡A FLOTAR!'; s.style.background = d.sube ? '#19a864' : '#e2334a'; on('sello'); if (d.sube) { E.sube(d.rol); notas([523, 659, 784, 1047]); } else { E.fuera(); notas([330, 247, 165], .16, .3, 'sawtooth', .05); } setTimeout(() => { on('carta', false); on('fila', false); on('sello', false); fase = 'libre'; if (d.sube) avisar(`${d.usuario} ahora es ${d.oficio}`); }, 1700); },
  crisis(d) { limpiar(); fase = 'crisis'; $('ct').textContent = d.titulo; $('cx').textContent = d.texto; on('cri'); reloj('cr', d.segundos); E.crisis(d.rol, d.color); notas([440, 330, 440, 330, 440, 330], .22, .2, 'sawtooth', .06); cta(); },
  propuesta(d) { if (fase !== 'crisis') return; const x = document.createElement('div'), b = document.createElement('b'); b.textContent = `${d.usuario}: `; x.append(b, d.texto); $('planes').append(x); while ($('planes').children.length > 4) $('planes').firstChild.remove(); },
  pensando() { fase = 'resolver'; $('cx').textContent = 'El capitán está eligiendo el mejor plan…'; cta(); },
  heroe(d) { on('cri', false); const x = document.createElement('div'), b = document.createElement('b'); x.className = 'gana'; b.className = 't'; b.textContent = `⭐ EL PLAN DE ${d.usuario}`; x.append(b, `«${d.idea}»`); $('planes').replaceChildren(x); notas([523, 659, 784, 1047, 1319]); },
  finCrisis(d) { on('cri', false); $('planes').replaceChildren(); E.finBicho(d.exito); E.camara('nave'); fase = 'libre'; avisar(d.exito ? '¡CRISIS SUPERADA!' : 'Nadie tuvo un plan… ¡la nave sufre daños!'); cta(); },
  tripulante(d) { E.accion(d.usuario, d.accion); const x = etiquetas.get(d.usuario); if (!x) return; x.querySelector('p')?.remove(); const p = document.createElement('p'); p.textContent = d.texto; x.prepend(p); x.style.zIndex = 3; setTimeout(() => { p.remove(); x.style.zIndex = ''; }, 4500); },
  regalo(d) { avisar(`🎁 ${d.usuario}: ${d.texto}`); notas([880, 1175, 1568], .08); },
  turbo() { E.turbo(); avisar('🚀 ¡TURBO DEL CHAT!'); notas([196, 294, 392, 587, 784], .07, .25, 'sawtooth', .05); },
  llegada(d) { final('¡LLEGAMOS!', `Bienvenidos a ${d.destino.nombre}. ${d.subieron} náufragos rescatados.`, 'Tripulación: ' + d.tripulacion.map((p) => p.usuario).join(' · ')); E.fiesta(); notas([523, 659, 784, 1047, 784, 1047, 1319], .16, .4); },
  averia(d) { final('¡AVERÍA TOTAL!', `Nos quedamos a las puertas de ${d.destino.nombre}. ¡A intentarlo otra vez!`, 'Falta gente que cuide la nave. ¿Subes tú?'); notas([392, 330, 262, 196], .25, .5, 'sawtooth', .06); },
  nuevoViaje() { limpiar(); E.vaciar(); fase = 'libre'; E.camara('nave'); avisar('¡Nuevo viaje! La nave está vacía'); },
};
function avisar(t) { q('#avi span').textContent = t; on('avi'); clearTimeout(ta); ta = setTimeout(() => on('avi', false), 2800); }
function final(a, b, c) { limpiar(); fase = 'fin'; const f = $('fin').children; f[0].textContent = a; f[1].textContent = b; f[2].textContent = c; on('fin'); E.camara('planeta'); }
export const manejar = (d) => HACER[d.tipo]?.(d);
new EventSource('/eventos').onmessage = (m) => manejar(JSON.parse(m.data));
