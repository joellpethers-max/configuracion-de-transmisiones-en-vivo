// Une los avisos del servidor con la escena 3D, los textos y el sonido.
import { crearEscena } from './escena.js';
import { azar } from './personajes.js';
const $ = (i) => document.getElementById(i), q = (s) => document.querySelector(s);
await Promise.all(['40px T', '40px B'].map((f) => document.fonts.load(f))); // los carteles 3D usan estas letras
const E = crearEscena($('c'));
const ajustar = () => { const s = Math.min(innerWidth / 1080, innerHeight / 1920); $('e').style.transform = `scale(${s}) translateX(-50%)`; E.medida(1080 * s); };
addEventListener('resize', ajustar); ajustar();
if (location.hash === '#ventana') setTimeout(() => resizeTo(Math.round(innerHeight * 9 / 16) + outerWidth - innerWidth, outerHeight), 800); // ventana propia: justo 9:16
const on = (i, v = true) => $(i).classList.toggle('on', v), pon = (i, t) => { $(i).textContent = t; };

// ---- Sonido: un clic en la página lo activa (lo exige el navegador) ----
let ac, viento; const activar = () => {
  if (!ac) { ac = new AudioContext(); const b = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; s.loop = true; f.type = 'bandpass'; f.frequency.value = 380; f.Q.value = 1.2; g.gain.value = .035; s.connect(f).connect(g).connect(ac.destination); s.start(); viento = f; }
  ac.resume();
};
addEventListener('click', activar); activar(); // en la ventana de iniciar.bat suena sin clic; en otras, espera al primero
const tono = (f, t = 0, d = .16, tipo = 'triangle', vol = .12, hasta = f) => { if (ac?.state !== 'running') return; const o = ac.createOscillator(), g = ac.createGain(), z = ac.currentTime + t; o.type = tipo; o.frequency.setValueAtTime(f, z); o.frequency.exponentialRampToValueAtTime(hasta, z + d); g.gain.setValueAtTime(vol, z); g.gain.exponentialRampToValueAtTime(.001, z + d); o.connect(g).connect(ac.destination); o.start(z); o.stop(z + d); };
const notas = (l, paso = .11, ...r) => l.forEach((f, i) => tono(f, i * paso, ...r));
const golpe = () => { tono(150, 0, .28, 'sine', .5, 38); tono(900, 0, .05, 'square', .06, 200); }, susto = () => { for (const f of [233, 247, 370, 392]) tono(f, 0, 1.3, 'sawtooth', .05, f * .94); tono(60, 0, 1, 'sine', .4, 30); };
let compas = 0, pulso = 0; setInterval(() => { // música de suspense; el corazón late más rápido al votar
  if (ac?.state !== 'running') return; compas++; viento.frequency.value = 330 + Math.sin(compas * .13) * 130;
  if (fase === 'recuento' || fase === 'voto' || fase === 'apagon') { if (compas % (fase === 'voto' ? 4 : 5) === 0) { tono(58, 0, .16, 'sine', .32, 40); tono(52, .17, .16, 'sine', .22, 36); } } else if (compas % 16 === 0) for (const f of [[110, 131, 165], [98, 131, 156], [87, 110, 131], [82, 104, 123]][Math.floor(compas / 16) % 4]) tono(f, 0, 3.6, 'triangle', .022);
  if (compas % 16 === 6 && fase === 'turno') tono([440, 494, 392, 523][pulso++ % 4], 0, .8, 'sine', .018);
}, 230);
const voz = (texto, quien, nombre) => {
  if (!ac || !window.speechSynthesis) return; const u = new SpeechSynthesisUtterance(texto); u.lang = 'es-MX'; const es = speechSynthesis.getVoices().filter((v) => v.lang.startsWith('es'));
  if (quien === 'sargento') { u.pitch = .45; u.rate = 1.08; if (es[0]) u.voice = es[0]; } else { const r = azar(nombre + 'voz'); u.pitch = .8 + r() * .9; u.rate = 1 + r() * .15; const v = es[Math.floor(r() * es.length)]; if (v) u.voice = v; }
  speechSynthesis.cancel(); speechSynthesis.speak(u);
};

// ---- Estado permanente ----
let est = null, regalos = [], fase = 'libre', actual = null, roles = {};
const CTA = { voto: 'ESCRIBE 1 = ENTRA   ·   2 = FUERA', apagon: '¡TOCA LA PANTALLA! ¡LIKES PARA LA LUZ!', recuento: '¿QUIÉN ES EL IMITADOR?', fin: '¿ENTRAS ESTA NOCHE? ¡ESCRÍBELO!' };
const cta = () => { $('ojo').style.opacity = est?.ojos.length && (fase === 'libre' || fase === 'fin') ? 1 : 0; pon('cta', CTA[fase] ?? '¿POR QUÉ TE DEJO ENTRAR? ¡ESCRÍBELO!'); };
const tips = () => [`🚪 ${est.enCola} en la fila` + (est.proximos.length ? `: ${est.proximos.map((p) => p.usuario).join(', ')}` : ''), est.ojos.length ? `👁️ Mejor ojo: ${est.ojos.map((o) => `${o.usuario} ${o.puntos}`).join(' · ')}` : '👁️ Vota bien y sube a MEJOR OJO', '❤️ Los likes dan energía: sin luz hay menos pistas', '➕ Sígueme y adelantas puestos', '⚠️ Dos pistas raras… mala señal',
  ...regalos.map((r) => `🎁 ${r.monedasMinimas}+ monedas: ${r.texto}`), ...(est.guardia ? [`🎖️ ${est.guardia} es guardia de honor: su voto vale 3`] : []), ...(est.top.length ? [`💛 Gracias a ${est.top.join(', ')}`] : []), ...(est.record ? [`🏆 Récord: ${est.record} noches seguidas`] : [])];
let it = 0; setInterval(() => { if (est) { const l = tips(); pon('tip', l[it++ % l.length]); } }, 3400);
function estado(d) {
  est = d; const min = Math.min(360, Math.round(d.turno / d.turnos * 360)); pon('hora', `0${Math.floor(min / 60)}:${String(min % 60).padStart(2, '0')}`); pon('nn', `NOCHE ${d.noche} · FIN 06:00`);
  pon('hum', `🏠 Dentro ${d.dentro} · meta ${d.meta}`); pon('fue', `🚫 ${d.fuera}`); $('bh').style.width = `${Math.min(100, d.dentro / d.meta * 100)}%`; pon('ene', `⚡ Energía ${d.energia} %`); $('be').style.width = `${d.energia}%`; $('be').style.background = d.energia < 25 ? '#ff5a48' : '#ffd76a'; $('ene').className = d.energia < 25 ? 'baja' : '';
  pon('fr', d.faltanRecuento); pon('frt', d.faltanRecuento === 1 ? 'turno al recuento' : 'para el recuento');
  $('ol').replaceChildren(...d.ojos.map((o, i) => { const p = document.createElement('p'), s = document.createElement('span'), n = document.createElement('i'); n.style.fontStyle = 'normal'; s.textContent = `${i + 1}. ${o.usuario}`; n.textContent = o.puntos; p.append(s, n); return p; })); E.cola(d.proximos); cta();
}
function cuenta(i, s) { const x = $(i); x.style.transition = 'none'; x.style.width = '100%'; x.getBoundingClientRect(); x.style.transition = `width ${s}s linear`; x.style.width = '0'; }
let ta, tg; const avisar = (t) => { q('#avi span').textContent = t; on('avi'); clearTimeout(ta); ta = setTimeout(() => on('avi', false), 2800); };
const grande = (a, b = '', rojo = false, ms = 0) => { q('#gran .t').textContent = a; q('#gran p').textContent = b; $('gran').classList.toggle('rojo', rojo); on('gran'); clearTimeout(tg); if (ms) tg = setTimeout(() => on('gran', false), ms); };
const limpiar = () => { ['carta', 'dial', 'voto', 'ap', 'gran', 'sello'].forEach((i) => on(i, false)); $('pis').replaceChildren(); $('nombres').replaceChildren(); E.habla(null); };
E.alPintar = () => { if (fase !== 'recuento') return; for (const [n, x, y, ve] of E.elenco()) { const b = [...$('nombres').children].find((e) => e.dataset.n === n); if (b) { b.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`; b.style.opacity = ve ? 1 : .85; } } };
E.alCatapulta = () => { tono(180, 0, .7, 'sine', .3, 1500); tono(2600, .85, .5, 'sine', .07); };

const HACER = {
  inicio(d) { regalos = [...d.regalos].reverse(); limpiar(); fase = 'libre'; estado(d); },
  estado,
  llega({ persona: p }) { limpiar(); fase = 'turno'; actual = p; E.llega(p); $('foto').src = E.foto(p.usuario, p.motivo); pon('num', `${p.vecino ? 'VECINO DEL BOSQUE' : 'PIDE ENTRAR'} · Nº ${p.numero}`); pon('nom', p.usuario); pon('mot', `«${p.motivo}»`); $('fila').style.display = p.primero || p.adelantados ? '' : 'none'; pon('fila', p.primero ? '⭐ PASÓ EL PRIMERO' : `ADELANTÓ ${p.adelantados}`); setTimeout(() => { on('carta'); notas([294, 440], .13); }, 1300); for (let i = 0; i < 6; i++) tono(120, i * .24, .06, 'square', .035, 70); cta(); },
  dice(d) { const s = d.quien === 'sargento'; $('dial').className = s ? 'on' : 'on v'; q('#dial b').textContent = s ? 'SARGENTO MORSA' : actual?.usuario ?? ''; q('#dial span').textContent = d.texto; E.habla(d.quien); voz(d.texto, d.quien, actual?.usuario ?? ''); clearTimeout(roles.t); roles.t = setTimeout(() => { on('dial', false); E.habla(null); }, d.ms - 60); },
  votacion(d) { fase = 'voto'; clearTimeout(roles.t); on('dial', false); E.votando(); $('pis').replaceChildren(...[0, 1, 2].map(() => ficha('PISTA', '?', ''))); HACER.votos({ si: 0, no: 0 }); on('voto'); cuenta('vr', d.segundos); notas([392, 392, 587], .14); cta(); },
  pista(p) { const x = ficha(`${p.icono} ${p.nombre}`, p.valor, p.prueba === 'oscuro' ? 'mal' : p.rara ? 'mal' : 'ok'), libre = [...$('pis').children].find((e) => e.className === 'pi'); if (libre && p.prueba !== 'escaner') libre.replaceWith(x); else $('pis').append(x); E.pista(p); if (p.rara) { tono(196, 0, .5, 'sawtooth', .07, 185); tono(208, 0, .5, 'sawtooth', .07, 196); } else notas([659, 880], .08, .14, 'triangle', .07); if (p.prueba === 'perro') p.rara ? tono(95, .1, .7, 'sawtooth', .12, 70) : [0, .2].forEach((z) => tono(620, .1 + z, .09, 'square', .07, 380)); },
  votos(d) { q('#vs b').textContent = d.si; q('#vn b').textContent = d.no; const t = d.si + d.no + 2; $('vs').style.flex = (d.si + 1) / t; $('vn').style.flex = (d.no + 1) / t; },
  finVotacion(d) { HACER.votos(d); fase = 'turno'; cta(); if (d.empate) avisar('¡Empate! Decide el sargento'); else notas([523, 523], .12, .08, 'square', .05); setTimeout(() => { on('voto', false); $('pis').replaceChildren(); }, 2100); },
  resultado(d) { E.resultado(d); setTimeout(() => { const s = $('sello'); s.textContent = d.entra ? 'ADENTRO' : 'AL BOSQUE'; s.style.color = d.entra ? '#23945c' : '#c93a3a'; on('sello'); golpe(); }, 430);
    setTimeout(() => { on('carta', false); on('sello', false); if (d.entra) { grande('¿SEGUROS?', 'La verdad se sabrá en el recuento…', false, 1500); notas([523, 659, 784], .1); } else if (d.imitador) { grande('¡IMITADOR!', '¡Bien visto, chat!', false, 2600); susto(); notas([523, 659, 784, 1047], .1, .2, 'triangle', .12); } else { grande('ERA HUMANO…', `${d.usuario} se queda en la nieve`, true, 2600); notas([330, 294, 247, 196], .2, .35, 'triangle', .1); } }, 1250); },
  regalo(d) { avisar(`🎁 ${d.usuario}: ${d.texto}`); notas([880, 1175, 1568], .08); },
  apagon(d) { limpiar(); fase = 'apagon'; E.apagon(); grande('¡APAGÓN!', 'Algo se acerca a la valla. ¡Llenen la barra de likes!', true); on('ap'); HACER.apagonVa(d); cuenta('ar', d.segundos); susto(); cta(); },
  apagonVa(d) { q('#ap .b i').style.width = `${Math.min(100, d.van / d.meta * 100)}%`; q('#ap .b span').textContent = `❤️ ${Math.min(d.van, d.meta)} / ${d.meta}`; },
  finApagon({ exito }) { on('ap', false); fase = 'libre'; E.finApagon(exito); if (exito) { grande('¡VOLVIÓ LA LUZ!', 'El chat salvó el refugio', false, 3600); notas([262, 392, 523, 784], .1, .25); } else { grande('ALGO ENTRÓ…', 'Se coló en la oscuridad. Cuidado en el recuento.', true, 3900); susto(); } cta(); },
  recuento(d) { limpiar(); fase = 'recuento'; E.recuento(d.elenco); $('nombres').replaceChildren(...d.elenco.map((p) => { const b = document.createElement('b'); b.dataset.n = b.textContent = p.usuario; return b; })); grande('RECUENTO', d.total ? `Hay ${d.total} dentro. ¿Todos son humanos?` : 'El refugio está vacío…'); notas([196, 185, 175], .4, .6, 'triangle', .1); cta(); },
  recuentoOscuro() { grande('…', 'Se apaga la luz'); $('nombres').style.opacity = 0; E.oscuro(); tono(400, 0, .5, 'sine', .2, 50); },
  recuentoVerdad(d) { $('nombres').style.opacity = 1; E.verdad(d); for (const b of $('nombres').children) { if (d.imitadores.includes(b.dataset.n)) { b.className = 'im'; b.textContent = `👁️ ${b.dataset.n}`; } else if (d.perdidos.includes(b.dataset.n)) { b.className = 'pe'; b.textContent = `Falta ${b.dataset.n}`; } }
    const n = d.imitadores.length + d.intrusos, f = d.perdidos.length; if (n) { grande(n === 1 ? '¡HABÍA UN IMITADOR!' : `¡${n} IMITADORES!`, (f === 1 ? `Desapareció ${d.perdidos[0]}.` : f ? `Desaparecieron ${d.perdidos.join(' y ')}.` : 'No se llevó a nadie.') + ` Quedan ${d.quedan}.` + (d.intrusos ? ' El del apagón también atacó.' : ''), true); susto(); } else { grande(d.quedan ? '¡TODOS HUMANOS!' : 'NADIE EN CASA', d.quedan ? `Siguen los ${d.quedan} a salvo` : 'Hay que dejar entrar a alguien'); notas([523, 659, 784, 1047], .12, .3); } },
  finRecuento() { limpiar(); fase = 'libre'; E.finRecuento(); cta(); },
  amanecer(d) { limpiar(); fase = 'fin'; E.amanece(d.gano, d.residentes); const o = d.ojos[0]; grande(d.gano ? '¡AMANECIÓ!' : 'NO BASTÓ…', (d.gano ? `${d.dentro} humanos a salvo. ¡Noche ${d.noche} superada!` : `Quedaron ${d.dentro} y hacían falta ${d.meta}. Volvemos a la noche 1.`) + (o ? ` 👁️ Mejor ojo: ${o.usuario} (${o.puntos})` : ''), !d.gano); d.gano ? notas([392, 523, 659, 784, 1047, 784, 1047], .17, .5) : notas([330, 311, 294, 220], .35, .7, 'triangle', .12); cta(); },
  nuevaNoche(d) { limpiar(); fase = 'libre'; E.noche(); grande(`NOCHE ${d.noche}`, 'El refugio está vacío. ¿Quién llama a la puerta?', false, 3500); cta(); },
};
function ficha(a, b, clase) { const x = document.createElement('div'), s = document.createElement('small'); x.className = clase ? `pi ${clase}` : 'pi'; s.textContent = a; x.append(s, b); return x; }
export const info = E.info;
export const manejar = (d) => HACER[d.tipo]?.(d);
new EventSource('/eventos').onmessage = (m) => manejar(JSON.parse(m.data));
