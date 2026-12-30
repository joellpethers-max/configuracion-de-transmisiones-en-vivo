// Une los avisos del servidor con la escena 3D, los textos y el sonido.
import { crearEscena } from './escena.js';
import { azar } from './personajes.js';
const $ = (i) => document.getElementById(i), q = (s) => document.querySelector(s);
await Promise.all(['40px T', '40px B'].map((f) => document.fonts.load(f))); // los carteles 3D usan estas letras
const E = crearEscena($('c'), $('b')), B = E.refugio;
// La ventana propia no gasta altura en las franjas de arriba y abajo que TikTok tapa: así el juego se ve con más detalle
const recorte = location.hash === '#ventana', ARRIBA = recorte ? 150 : 0, ALTO = recorte ? 1330 : 1920;
const ajustar = () => { const s = Math.min(innerWidth / 1080, innerHeight / ALTO); $('e').style.transform = `scale(${s}) translate(-50%,${-ARRIBA}px)`; E.medida(1080 * s); };
addEventListener('resize', ajustar); ajustar();
if (recorte) for (const ms of [800, 1800]) setTimeout(() => { const w = Math.round(innerHeight * 1080 / ALTO); if (Math.abs(w - innerWidth) > 5) resizeTo(w + outerWidth - innerWidth, outerHeight); }, ms); // sin bordes a los lados
const on = (i, v = true) => $(i).classList.toggle('on', v), poner = (x, t) => { if (x.textContent !== String(t)) x.textContent = t; }, pon = (i, t) => poner($(i), t); // solo se toca lo que cambia

// ---- Sonido: en la ventana de iniciar.bat suena solo; en otras espera al primer clic ----
let ac, salida, viento, hablando = false, vivo = true;
const activar = () => {
  if (!ac) {
    ac = new AudioContext(); const lim = ac.createDynamicsCompressor(); salida = ac.createGain(); salida.gain.value = .7; salida.connect(lim).connect(ac.destination);
    const b = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const x = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); x.buffer = b; x.loop = true; f.type = 'bandpass'; f.frequency.value = 380; g.gain.value = .01; x.connect(f).connect(g).connect(salida); x.start(); viento = f;
  }
  ac.resume();
};
addEventListener('click', activar); activar();
const tono = (f, t = 0, d = .16, tipo = 'triangle', vol = .12, hasta = f) => { if (ac?.state !== 'running') return; const o = ac.createOscillator(), g = ac.createGain(), z = ac.currentTime + t; o.type = tipo; o.frequency.setValueAtTime(f, z); o.frequency.exponentialRampToValueAtTime(hasta, z + d); g.gain.setValueAtTime(vol, z); g.gain.exponentialRampToValueAtTime(.001, z + d); o.connect(g).connect(salida); o.start(z); o.stop(z + d); };
const notas = (l, paso = .11, ...r) => l.forEach((f, i) => tono(f, i * paso, ...r));
const golpe = () => { tono(150, 0, .28, 'sine', .4, 38); tono(900, 0, .05, 'square', .05, 200); }, susto = () => { for (const f of [233, 247, 370, 392]) tono(f, 0, 1.1, 'sawtooth', .035, f * .94); tono(60, 0, 1, 'sine', .3, 30); };
// Música de puntillas; baja cuando alguien habla. El corazón solo late al decidir y en el recuento
const BAJO = [110, 0, 0, 131, 0, 123, 0, 0, 98, 0, 0, 123, 0, 110, 0, 0], PIZ = [0, 0, 440, 0, 0, 0, 523, 494, 0, 0, 392, 0, 0, 330, 0, 0];
let compas = 0; setInterval(() => {
  if (ac?.state !== 'running' || !vivo) return; const i = compas++ % 16, v = hablando ? .35 : 1; viento.frequency.value = 330 + Math.sin(compas * .13) * 130;
  if (fase === 'juicio' || fase === 'recuento' || fase === 'apagon') { if (i % 4 === 0) { tono(58, 0, .16, 'sine', .16, 40); tono(52, .17, .16, 'sine', .1, 36); } return; }
  if (BAJO[i]) tono(BAJO[i], 0, .3, 'triangle', .09 * v); if (PIZ[i] && (compas >> 4) % 4 !== 3) tono(PIZ[i], 0, .22, 'sine', .035 * v); if (i % 4 === 2) tono(5200, 0, .03, 'square', .004 * v);
}, 210);
// Una frase nunca corta a otra: esperan su turno. Los avisos sueltos (sin id) se sustituyen si ya hay otro esperando
let vocesSargento = ['Jorge'], turnos = [], sonando = null;
const elegirVoz = (quien, nombre, reserva) => {
  const es = speechSynthesis.getVoices().filter((v) => v.lang.startsWith('es')), nat = es.filter((v) => /natural/i.test(v.name)), local = es.filter((v) => v.localService);
  const hay = !reserva && nat.length ? nat : local.length ? local : es;
  if (quien === 'sargento') { for (const n of [...vocesSargento, 'Pablo', 'Raul']) { const v = hay.find((x) => x.name.includes(n)); if (v) return v; } return hay[0]; }
  const otras = hay.filter((v) => !v.name.includes(vocesSargento[0])); return otras[Math.floor(azar(nombre + 'voz')() * otras.length)] ?? hay[0];
};
const siguiente = () => {
  if (sonando || !turnos.length) return;
  if (performance.now() < 9000 && !speechSynthesis.getVoices().some((v) => /natural/i.test(v.name))) return void setTimeout(siguiente, 300); // al abrir, las voces buenas tardan en cargar
  hablar(turnos.shift());
};
function hablar(f, reserva = false) {
  const u = new SpeechSynthesisUtterance(f.texto), natural = f.quien === 'sargento', v = elegirVoz(f.quien, f.nombre, reserva); let empezo = false, listo = false;
  u.lang = v?.lang ?? 'es-MX'; if (v) u.voice = v; u.rate = natural ? 1.14 : 1.22; u.pitch = natural ? .88 : 1; sonando = u;
  const acaba = (bien) => {
    if (listo) return; listo = true; clearTimeout(f.r1); clearTimeout(f.r2); hablando = false;
    if (!bien && !empezo && !reserva) { speechSynthesis.cancel(); setTimeout(() => hablar(f, true), 60); return; } // sin internet: voz del ordenador
    sonando = null; f.fin?.(); setTimeout(siguiente, 120);
  };
  u.onstart = () => { empezo = true; hablando = true; clearTimeout(f.r1); f.r2 = setTimeout(() => { speechSynthesis.cancel(); acaba(true); }, 5000 + f.texto.length * 110); };
  u.onend = () => acaba(true); u.onerror = () => acaba(false);
  f.r1 = setTimeout(() => { acaba(false); }, 4000); speechSynthesis.speak(u);
}
const voz = (texto, quien, nombre = '', fin = null) => {
  const limpio = texto.replace(/…/g, ', ').replace(/[^\p{L}\p{N}\s.,;:¿?¡!%+-]/gu, ' ').replace(/\s+/g, ' ').trim();
  if (!window.speechSynthesis || !/[\p{L}\p{N}]/u.test(limpio)) return fin?.();
  if (!fin) turnos = turnos.filter((x) => x.fin);
  turnos.push({ texto: limpio, quien, nombre, fin }); siguiente();
};

// ---- Estado permanente ----
let est = null, regalos = [], fase = 'libre', actual = null, roles = {}, chat = '';
let palabra = '', colecta = false;
const CTA = { chistes: '¡ESCRIBE TU CHISTE! LEO LOS MEJORES', risas: '¿TE HIZO REÍR? ¡ESCRIBE JAJA!', prueba: 'ESCRIBE LA LETRA · ¡GANAN TODOS LOS QUE ACIERTEN!', pruebaVer: '¡MIRA BIEN!', bestia: '¡ESCRIBAN ATAQUE! ¡LIKES Y REGALOS PEGAN!', duelo: 'ESCRIBE 1 O 2 · TU PALABRA VALE DOBLE', decision: 'VOTA: ESCRIBE 1 O 2', grupo: '¡CONTESTEN! ¿QUÉ SABEN HACER?',  escucha: '¿LE CREES? ESCRIBE SÍ O NO', juicio: 'EL SARGENTO DECIDE…', apagon: '¡TOCA LA PANTALLA! ¡LIKES PARA LA LUZ!', recuento: '¿QUIÉN ES EL IMITADOR? ESCRIBE SU NOMBRE' };
const cta = () => { $('ojo').style.opacity = est?.ojos.length && fase === 'fin' ? 1 : 0; pon('cta', fase === 'mision' ? '¡ESCRIBE LA RESPUESTA!' : fase === 'emergencia' ? colecta ? `ESCRIBE ${palabra}, DA LIKES O REGALA` : `¡TODOS ESCRIBAN ${palabra}!` : CTA[fase] ?? (est?.ley && it % 2 ? `${est.ley.icono} LEY: ESCRIBAN SIEMPRE «${est.ley.corto}»` : '¿POR QUÉ TE DEJO ENTRAR? ¡ESCRÍBELO!')); };
const tips = () => [...(est.ley ? [`📜 LEY: ${est.ley.texto}. +2 puntos (${est.ley.van} la cumplen)`] : []), '😈 Escribe MORSA, BÚRLATE DE MÍ… si te atreves', '💬 Escribe MORSA y tu pregunta: te contesta en voz alta', ...(est.objetivo ? [`${est.objetivo.icono} OBJETIVO: ${est.objetivo.texto} (${est.objetivo.van}/${est.objetivo.meta})`] : []), ...(est.encargoFila ? [`📋 ¿En la fila? Escribe ${est.encargoFila[0]} para ${est.encargoFila[1]}: +4 puntos`] : []), ...(est.lideres?.length ? [`🏆 Mejores de hoy: ${est.lideres.join(' · ')}`] : []), `🚪 ${est.enCola ? `${est.enCola} en la fila: ${est.proximos.map((p) => p.usuario).join(', ')}` : 'No hay fila: ¡te atiendo ya!'}`, '✍️ Dime qué sabes hacer o qué traes', `🎯 Para salvarnos hacen falta ${est.meta} personas con oficio: hay ${est.necesarios}`, ...(est.dentro ? ['🛠️ ¿Ya estás dentro? Escribe MI TAREA para ver la tuya', '⭐ 3 veces tu palabra = tarea hecha. ¡Sube de nivel!', `🗺️ Escribe EXPLORAR: ${est.lugar}/${est.lugares} lugares descubiertos`, '🌹 Si quieres, una rosa termina tu tarea al instante'] : []), '🧩 Acierta una misión: +20 puntos para entrar', ...(est.proxima ? [`🏗️ Obra: ${est.proxima} ${Math.floor(est.obra)}%`] : []), ...(est.estrellas.length ? [`⭐ Más trabajadores: ${est.estrellas.join(' · ')}`] : []), ...(est.reservas < 35 ? ['🥫 ¡Quedan pocas reservas! Traigan comida o agua'] : []), '🔁 ¿Te rechacé? Vuelve con algo mejor', '🍼 Una excusa muy buena también abre la puerta', `❄️ Quien siga fuera el día ${est.dias} no lo cuenta`,
  ...regalos.map((r) => `${r.monedasMinimas === 1 ? '🌹 Una rosa (opcional)' : `🎁 ${r.monedasMinimas}+ monedas`}: ${r.texto}`), '➕ Sígueme: +5 puntos y adelantas 3 puestos', '📣 Comparte el live: +8 puntos y 5 puestos', ...(est.dentro > 1 ? [`👁️ Recuento en ${est.faltanRecuento} ${est.faltanRecuento === 1 ? 'día' : 'días'}: puede haber un Imitador`] : []), ...(est.top.length ? [`💛 Gracias a ${est.top.join(', ')}`] : []), ...(est.record ? [`🏆 Récord: ${est.record} supervivientes`] : [])];
let it = 0, tipHasta = 0; setInterval(() => { if (est && performance.now() > tipHasta) { const l = tips(); pon('tip', l[it++ % l.length]); cta(); } }, 3200);
const reloj = () => pon('nn', `DE ${est?.dias ?? 30} ${est?.clima?.icono ?? ''} ${chat === 'esperando' ? '🔴 SIN CHAT' : '🟢 CHAT'}`);
function estado(d) {
  est = d; pon('hora', `DÍA ${d.dia}`); reloj();
  pon('hum', `DENTRO ${d.dentro} · CON OFICIO ${d.necesarios}/${d.meta}`); const pu = $('pu'); while (pu.children.length < d.puestos.length) { const x = document.createElement('span'), v = document.createElement('div'); v.className = 'bar'; v.append(document.createElement('s')); x.append(document.createElement('em'), document.createElement('i'), v); pu.append(x); }
  d.puestos.forEach((p, i) => { const [e, n, v] = pu.children[i].children, c = (p.hay >= p.cupo ? 'si' : p.hay ? 'me' : '') + (p.vital < 25 ? ' mal' : p.vital < 50 ? ' bajo' : ''); poner(e, p.icono); poner(n, `${p.hay}/${p.cupo}`); v.firstChild.style.transform = `scaleX(${(p.vital ?? 60) / 100})`; if (pu.children[i].className !== c) pu.children[i].className = c; });
  if (d.cofre) { q('#cofre i').style.transform = `scaleX(${d.cofre.van / d.cofre.meta})`; poner(q('#cofre span'), `🎁 COFRE ${d.cofre.nivel}: ${d.cofre.van}/${d.cofre.meta} · likes, tareas y regalos lo llenan`); }
  const f = [...d.puestos].filter((p) => p.hay < p.cupo).sort((a, b) => a.hay - b.hay).slice(0, 3), b = document.createElement('b'); b.textContent = f.length ? 'SE BUSCA: ' : 'TRIPULACIÓN COMPLETA: '; const fl = f.length ? f.map((p) => `${p.icono} ${p.nombre}`).join('   ') : 'solo entra gente genial'; if ($('busca').textContent !== b.textContent + fl) $('busca').replaceChildren(b, fl);
  pon('fr', `${d.reservas}%`); pon('frt', '🥫 RESERVAS'); $('rec').className = d.reservas < 25 ? 'mal' : d.reservas < 50 ? 'po' : '';
  $('ol').replaceChildren(...d.ojos.map((o, i) => { const p = document.createElement('p'), s = document.createElement('span'), n = document.createElement('i'); n.style.fontStyle = 'normal'; s.textContent = `${i + 1}. ${o.usuario}`; n.textContent = o.puntos; p.append(s, n); return p; })); E.cola(d.proximos); B.estado(d); cta();
}
function cuenta(i, s) { const x = $(i); x.getAnimations().forEach((a) => a.cancel()); x.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], { duration: s * 1000, fill: 'forwards' }); }
let ta, tg; const avisar = (t) => { q('#avi span').textContent = t; on('avi'); clearTimeout(ta); ta = setTimeout(() => on('avi', false), 2800); };
const grande = (a, b = '', rojo = false, ms = 0) => { q('#gran .t').textContent = a; q('#gran .t').style.fontSize = `${Math.min(104, Math.round(1400 / a.length))}px`; q('#gran p').textContent = b; $('gran').classList.toggle('rojo', rojo); on('gran'); clearTimeout(tg); if (ms) tg = setTimeout(() => on('gran', false), ms); };
const limpiar = () => { $('e').classList.remove('tapa'); ['carta', 'grupo', 'dial', 'oye', 'jui', 'ap', 'gran', 'sello', 'dec', 'guia', 'fi'].forEach((i) => on(i, false)); $('nombres').replaceChildren(); $('nombres').style.opacity = 1; E.habla(null); $('ap').style.top = ''; B.salir(); };
// Cosas que vuelan por la pantalla: rosas, golpes y nombres
const volar = (t, x, y, dy = -420, ms = 1500, tam = 60) => { const c = $('chispas'); if (c.children.length > 26) return; const b = document.createElement('b'); b.textContent = t; b.style.fontSize = `${tam}px`; c.append(b); b.animate([{ transform: `translate(${x}px,${y}px) translateX(-50%) scale(.4)`, opacity: 0 }, { transform: `translate(${x}px,${y + dy * .2}px) translateX(-50%) scale(1)`, opacity: 1, offset: .2 }, { transform: `translate(${x + (Math.random() - .5) * 120}px,${y + dy}px) translateX(-50%)`, opacity: 0 }], { duration: ms, easing: 'ease-out' }).onfinish = () => b.remove(); };
const lluvia = (l, n) => { for (let i = 0; i < n; i++) setTimeout(() => volar(l[i % l.length], 90 + Math.random() * 900, 1240, -700 - Math.random() * 300, 2000, 56 + Math.random() * 34), i * 70); };
// Los regalos grandes se enseñan de uno en uno, y nunca se pierde ninguno
const dones = []; let donando = false;
const siguienteDon = () => {
  const d = dones.shift(); donando = Boolean(d); if (!d) return; const e = $('don'), [i, b, p] = e.children; i.textContent = ['', '🌹', '📦', '🏅', '🎆'][d.efecto]; b.textContent = d.usuario; p.textContent = d.texto; const ms = dones.length > 3 ? 1900 : 3200;
  e.animate([{ transform: 'translateY(-1000px) rotate(-6deg)', opacity: 1 }, { transform: 'translateY(24px) rotate(2deg)', opacity: 1, offset: .16 }, { transform: 'none', opacity: 1, offset: .22 }, { transform: 'none', opacity: 1, offset: .88 }, { transform: 'scale(.7)', opacity: 0 }], { duration: ms, easing: 'ease-out' }).onfinish = siguienteDon;
  lluvia(d.efecto === 4 ? ['🎆', '💛', '👑', '🎉'] : d.efecto === 3 ? ['🏅', '💛', '⭐'] : ['📦', '🥫', '💛'], d.efecto * 5); notas(d.efecto === 4 ? [523, 659, 784, 1047, 1319, 1568] : [523, 784, 1047, 1319], .1, .3);
  if (!sonando) voz(`¡Gracias, ${d.usuario}!`, 'sargento');
};
const deGrupo = (n) => [...$('grupo').children].find((e) => e.dataset.n === n);
const marca = (n) => [...$('nombres').children].find((e) => e.dataset.n === n);
E.alPintar = () => { if (fase !== 'recuento') return; for (const [n, x, y, ve] of E.elenco()) { const b = marca(n); if (b) { b.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`; b.style.opacity = ve ? 1 : .8; } } };
E.alCatapulta = () => { tono(180, 0, .7, 'sine', .25, 1500); tono(2600, .85, .5, 'sine', .05); };

// ---- Pruebas del refugio ----
const crea = (e, c = '', t = '') => { const x = document.createElement(e); if (c) x.className = c; x.textContent = t; return x; };
const LETRA = 'ABCD', TRES = [-300, 0, 300]; let prueba = null, relojes = [];
const luego = (f, ms) => relojes.push(setTimeout(f, ms));
const ESCENAS = {
  grande: (c, e) => { c.className = 'es grande'; c.textContent = e.texto; },
  sombra: (c, e) => { c.className = 'es sombra'; c.append(crea('span', '', e.texto)); },
  memoria: (c, e) => { c.className = 'es cosas'; c.append(...e.lista.map((x, i) => { const s = crea('span'); s.append(crea('small', '', i + 1), crea('u', '', x)); return s; })); prueba.ya = () => c.classList.add('oculta'); prueba.fin = () => c.classList.remove('oculta'); },
  falta: (c, e) => { c.className = 'es cosas'; const h = e.lista.map((x) => crea('span', '', x)); c.append(...h); prueba.ya = () => { h[e.quita].remove(); c.append(...h.filter((_, i) => i !== e.quita).reverse()); }; prueba.fin = () => c.append(h[e.quita]); },
  monton: (c, e) => { c.className = 'es monton'; c.textContent = e.lista.join(''); },
  filas: (c, e) => { c.className = 'es filas'; c.append(...e.lista.map((l, i) => { const p = crea('p', '', l.join('')); p.dataset.l = LETRA[i]; return p; })); },
  vasos: (c, e) => {
    c.className = 'es vasos'; const perra = crea('span', 'perra', '🐶'), v = [0, 1, 2].map((i) => { const s = crea('span', '', '📦'); s.style.transform = `translateX(${TRES[i]}px)`; return s; }); c.append(perra, ...v); perra.style.transform = `translateX(${TRES[e.inicio]}px)`;
    const alza = (i, si) => { v[i].style.transform = `translate(${TRES[i]}px,${si ? -140 : 0}px)`; }; alza(e.inicio, true); luego(() => alza(e.inicio, false), 1100); luego(() => { perra.style.opacity = 0; }, 1700);
    e.pasos.forEach(([a, b], k) => luego(() => { [v[a], v[b]] = [v[b], v[a]]; v.forEach((s, i) => { s.style.transform = `translateX(${TRES[i]}px)`; }); tono(300 + k * 40, 0, .12, 'triangle', .06, 500); }, 1800 + k * 680));
    prueba.fin = (d) => { perra.style.transform = `translateX(${TRES[d.buena]}px)`; perra.style.opacity = 1; alza(d.buena, true); };
  },
  coartadas: (c, e) => { c.className = 'es coar'; const h = e.lista.map(([u, t], i) => { const p = crea('p'); p.append(crea('b', '', LETRA[i]), crea('i', '', u), crea('span', '', `«${t}»`), crea('em')); return p; }); c.append(...h); prueba.fin = (d) => h.forEach((p, i) => { p.className = i === d.buena ? 'bien' : 'mal'; if (d.cuantos?.[i]) p.lastChild.textContent = `${d.cuantos[i]} 🙌`; }); },
  carrera: (c) => { c.className = 'es carrera'; const t = prueba.opciones.map((o, i) => { const p = crea('p'), s = crea('span', '', `${o.split(' ')[0]}🛷`); p.append(crea('i', '', `${LETRA[i]} · ${o.split(' ')[1]}`), s); c.append(p); return s; }); prueba.va = (d) => d.avance.forEach((x, i) => { t[i].style.transform = `translateX(${x * 8}px)`; }); },
  rango: (c, e) => { c.className = 'es rango'; const s = crea('small', '', 'Está entre'), n = document.createTextNode(''); c.append(s, n); const pinta = (a, b) => { n.data = `${a} – ${b}`; }; pinta(e.de, e.a); prueba.va = (d) => pinta(d.de, d.a); },
};
const nombresDe = (l, total) => `${l.slice(0, 4).join(', ')}${total > 4 ? ` y ${total - 4} más` : ''}`;

const votos = (v, que) => { const n = Math.max(1, v[0] + v[1]); [...$('dec').children].forEach((x, i) => { x.querySelector('i').style.transform = `scaleY(${v[i] / n})`; poner(x.querySelector('u'), `${v[i]} ${que}${v[i] === 1 ? '' : 'S'}`); }); };
const vidaBestia = (van, meta) => { q('#ap .b i').style.transform = `scaleX(${Math.max(0, 1 - van / meta)})`; poner(q('#ap .b span'), `👹 VIDA ${Math.max(0, meta - van)} / ${meta}`); };
const guiar = (titulo, l) => { limpiar(); fase = 'libre'; cta(); B.ver(); grande(titulo, ''); $('guia').replaceChildren(...l.map(([i, t, c]) => { const x = document.createElement('div'), a = document.createElement('i'), y = document.createElement('span'), b = document.createElement('b'); a.textContent = i; b.textContent = t; y.append(b, c); x.append(a, y); return x; })); on('guia'); $('e').classList.add('tapa'); notas([392, 523, 659], .12); };

const HACER = {
  inicio(d) { if (d.voz?.length) vocesSargento = d.voz; regalos = [...d.regalos].reverse(); limpiar(); fase = 'libre'; E.noche(); B.salas(d.salas); B.lugares(d.lugaresMapa ?? []); B.gente(d.lista); estado(d); },
  estado,
  gente(d) { B.gente(d.lista); },
  refugio() { limpiar(); fase = 'libre'; cta(); B.ver(); },
  instala(d) { limpiar(); fase = 'libre'; cta(); B.ver(d.oficio); grande(d.apodo ? `«${d.apodo.toUpperCase()}»` : d.sala, `${d.usuario}, vas a ${d.sala}. Tu tarea es ${d.texto}. Escribe ${d.palabra} ${d.meta} veces${d.aprendiz ? ' y aprenderás el oficio' : ''}`); notas([523, 659, 784], .1); },
  grupo(d) { limpiar(); fase = 'grupo'; actual = null; E.grupo(d.personas); $('grupo').replaceChildren(...d.personas.map((p) => { const x = document.createElement('div'), n = document.createElement('b'), m = document.createElement('span'); x.dataset.n = p.usuario; n.textContent = (p.bonus ? '🎁 ' : '') + p.usuario; m.textContent = `«${p.motivo}»`; x.append(n, m); return x; })); on('grupo'); $('ap').style.top = '1142px'; on('ap'); q('#ap .b i').style.transform = 'scaleX(0)'; q('#ap .b span').textContent = `${d.personas.length} EN LA PUERTA`; cuenta('ar', d.segundos + 1); notas([294, 440, 587], .13); cta(); },
  grupoDice(d) { const x = deGrupo(d.usuario); if (x) { x.children[1].textContent = `«${d.texto}»`; notas([659, 880], .07, .1, 'triangle', .05); } },
  grupoVeredicto(d) { fase = 'juicio'; cta(); on('ap', false); E.veredicto(d); const x = deGrupo(d.usuario); if (x) { const e = document.createElement('em'); e.textContent = d.entra ? `✅${d.icono}` : '❌'; x.className = d.entra ? 'si' : 'no'; x.append(e); } golpe(); tono(d.entra ? 784 : 220, .05, .2, 'triangle', .1); },
  grupoPasa(d) { fase = 'libre'; E.grupoPasa(d.pasan); setTimeout(() => { on('grupo', false); const n = d.pasan.length; grande(n ? `¡ENTRAN ${n}!` : 'NADIE ENTRA…', d.fuera ? `${d.fuera} a la nieve. ¡Vuelvan con otra razón!` : 'El sargento está de buen humor', !n, 2600); n ? notas([523, 659, 784, 1047], .1) : notas([330, 294, 247], .16); }, 900); cta(); },
  instalan({ lista }) { limpiar(); fase = 'libre'; cta(); B.ver(); lista.forEach((p, i) => setTimeout(() => B.habla(p.usuario, `¡A ${p.verbo}!`), 900 + i * 250)); notas([523, 659, 784], .1); },
  tarea(d) { B.trabaja(d.usuario, d.regalo ? '🌹 ¡Tarea hecha! +8' : d.aprendio ? '🎓 ¡Aprendió!' : d.sube ? `⭐ ¡Nivel ${d.nivel}!` : d.cumplio ? `✅ ¡${d.palabra} hecho!` : d.personal ? `${d.palabra} ${d.van}/${d.meta}` : '🥫 +1'); B.encargo(d.usuario, d); if (d.cumplio) notas([784, 1047], .08, .12); tono(700 + Math.min(12, d.hechas) * 30, 0, .09, 'triangle', .05); },
  ayuda(d) { if (d.bestia) { if (fase !== 'bestia') return; E.golpe(); volar(`❄️ ${d.usuario}`, 380 + Math.random() * 480, 900 - Math.random() * 200, -240, 1200, 40); tono(300 + Math.random() * 200, .4, .09, 'square', .05, 90); return; } B.trabaja(d.usuario, `¡${palabra}!`); tono(880, 0, .06, 'square', .03); },
  burbuja(d) { B.habla(d.usuario, d.texto); },
  voz({ texto }) { voz(texto, 'sargento'); },
  emergencia(d) { limpiar(); fase = 'emergencia'; palabra = d.palabra; colecta = Boolean(d.colecta); cta(); B.ver(d.oficio); if (!colecta) B.alarma(d); grande(d.titulo, colecta ? `${d.icono} Un regalo llena mucho. ¡Escribir ${d.palabra} y los likes también!` : d.ayuda ? `${d.ayuda} de la sala ya ayudan. ¡Escriban ${d.palabra}!` : `¡Nadie atiende la sala! Escriban ${d.palabra}`, !colecta); $('ap').style.top = '1142px'; on('ap'); HACER.emergenciaVa(d); cuenta('ar', d.segundos); colecta ? notas([523, 659, 784], .12) : susto(); },
  emergenciaVa(d) { if (fase === 'bestia') return vidaBestia(d.van, d.meta); q('#ap .b i').style.transform = `scaleX(${Math.min(1, d.van / d.meta)})`; q('#ap .b span').textContent = `${palabra}  ${Math.min(d.van, d.meta)} / ${d.meta}`; },
  finEmergencia(d) { on('ap', false); fase = 'libre'; cta(); B.alarma(null); if (d.colecta) { if (d.exito) B.fiesta(); return void (grande(d.exito ? '¡CONSEGUIDO!' : 'NO ALCANZÓ', `${d.texto}${d.exito ? ' +12 de reservas' : ''}${d.heroe ? ` 💛 ${d.heroe}` : ''}`), notas(d.exito ? [523, 659, 784, 1047] : [330, 294], .12)); } if (d.exito) { B.fiesta(); grande('¡SALVADOS!', d.texto + (d.heroe ? ` 🏅 ${d.heroe}` : '')); notas([392, 523, 659, 784], .1, .25); } else { grande('¡DESASTRE!', `${d.texto} −10 de reservas`, true); susto(); } },
  mision(d) { limpiar(); fase = 'mision'; cta(); B.ver(d.oficio); grande(d.titulo, d.reto); $('ap').style.top = '1142px'; on('ap'); q('#ap .b i').style.transform = 'scaleX(0)'; q('#ap .b span').textContent = `DENTRO +5 🥫 · FUERA +${d.puntos} PUNTOS`; cuenta('ar', d.segundos); notas([440, 554, 659], .1); },
  prueba(d) {
    limpiar(); relojes.forEach(clearTimeout); relojes = []; prueba = d; fase = d.previa ? 'pruebaVer' : 'prueba'; B.ver(); $('e').classList.add('tapa'); grande(`${d.icono} ${d.titulo}`, ''); const [q1, es, op] = $('fi').children;
    q1.textContent = `${d.rondas > 1 ? `${d.id === 'puente' ? 'Tramo' : 'Orden'} ${d.ronda} de ${d.rondas}. ` : ''}${d.pregunta}`; es.className = 'es'; es.replaceChildren(); es.style.display = d.escena ? '' : 'none'; if (d.escena) { ESCENAS[d.escena.tipo](es, d.escena); es.style.display = d.escena.tipo === 'cosas' ? 'flex' : ''; if (getComputedStyle(es).display === 'none') es.style.display = 'block'; }
    op.className = `op${d.id === 'vasos' ? ' tres' : ''}`; op.style.display = !d.opciones || ['carrera', 'intruso', 'coartada'].includes(d.id) ? 'none' : ''; op.replaceChildren(...(d.opciones ?? []).map((o, i) => { const x = crea('div'); x.append(crea('b', '', LETRA[i]), crea('span', /[\p{L}\d]/u.test(o) ? '' : 'emo', o), crea('em')); return x; }));
    $('fi').classList.toggle('previa', Boolean(d.previa)); on('fi'); $('ap').style.top = '1142px'; on('ap', !d.previa); HACER.pruebaVa({ jugando: 0, vivos: d.vivos }); notas(d.ronda > 1 ? [523, 659] : [523, 659, 784], .09); cta();
    CTA.prueba = d.id === 'simon' ? '¡SOLO SI LO DICE EL SARGENTO!' : d.id === 'secreto' ? '¡ESCRIBE UN NÚMERO!' : d.id === 'carrera' ? '¡ESCRIBE TU LETRA SIN PARAR!' : d.ronda > 1 ? 'SIGUEN LOS QUE QUEDAN EN PIE' : `ESCRIBE ${[...LETRA].slice(0, d.opciones.length).join(', ').replace(/, (.)$/, ' O $1')} · ¡GANAN TODOS!`; cta();
  },
  pruebaYa(d) { if (!prueba) return; fase = 'prueba'; $('fi').classList.remove('previa'); prueba.ya?.(); on('ap'); cuenta('ar', d.segundos); cta(); tono(880, 0, .12, 'triangle', .08); },
  pruebaVa(d) { if (!prueba || !fase.startsWith('prueba')) return; if (d.id) prueba.va?.(d); q('#ap .b i').style.transform = 'scaleX(0)'; poner(q('#ap .b span'), prueba.ronda > 1 ? `🙌 QUEDAN ${d.vivos ?? 0} · JUGARON ${d.jugando}` : d.jugando ? `🙌 ${d.jugando} JUGANDO` : '🙌 ¡PUEDE JUGAR TODO EL CHAT!'); },
  jugada(d) { volar(`${d.usuario}: ${d.texto}`, 200 + Math.random() * 680, 1080, -160, 1500, 40); tono(520, 0, .06, 'sine', .04); },
  finPrueba(d) {
    if (!prueba) return; on('ap', false); fase = 'libre'; cta(); prueba.fin?.(d); const op = $('fi').children[2], es = $('fi').children[1]; if (prueba.escena?.tipo === 'sombra') es.classList.add('ya'); if (prueba.id === 'intruso') op.style.display = '';
    if (prueba.id !== 'carrera') [...op.children].forEach((x, i) => { x.className = i === d.buena ? 'bien' : 'mal'; if (d.cuantos?.[i]) x.lastChild.textContent = `${d.cuantos[i]} 🙌`; });
    const ganan = d.total, sigue = !d.fin; let t, p = '';
    if (!d.jugaron) { t = 'NADIE RESPONDIÓ'; p = d.respuesta ? `Era: ${d.respuesta}` : ''; } else if (sigue) { t = `SIGUEN ${ganan}`; p = d.caen ? `Caen ${d.caen}` : '¡No cayó nadie!'; } else if (!ganan) { t = '¡CAYERON TODOS!'; p = d.respuesta ?? ''; if (!(prueba.rondas > 1)) t = 'NADIE ACERTÓ'; } else { t = prueba.id === 'carrera' ? `¡GANAN ${d.respuesta.split(' ')[1].toUpperCase()}!` : prueba.rondas > 1 ? `¡LLEGARON ${ganan}!` : ganan === 1 ? `¡ACERTÓ ${d.bien[0].toUpperCase().slice(0, 14)}!` : `¡ACERTARON ${ganan}!`; }
    grande(t, ''); q('#fi .q').textContent = ganan && d.fin ? `${prueba.id === 'coartada' ? `${d.respuesta} ` : prueba.id === 'secreto' ? `Era el ${d.respuesta}. ` : ''}${nombresDe(d.bien, ganan)}` : p; if (prueba.id === 'simon') { q('#fi .q').textContent = d.respuesta; es.style.display = ''; es.className = 'es nombres'; es.style.display = 'flex'; es.replaceChildren(...d.bien.map((u) => crea('span', '', u))); }
    if (ganan) { if (d.fin) lluvia(['⭐', '🎉', '💛'], 12); d.bien.forEach((u) => B.trabaja(u, '⭐ ¡Bien!')); notas([523, 659, 784, 1047], .09); } else notas([330, 262, 196], .14);
  },
  casi(d) { pon('cta', `¡${d.usuario.toUpperCase().slice(0, 16)} LO TIENE! ¡5 SEGUNDOS MÁS!`); notas([784, 1047], .09); },
  chistes(d) { limpiar(); fase = 'chistes'; actual = null; cta(); grande('🎤 NOCHE DE CHISTES', 'Escribe uno corto. El sargento los lee en voz alta', false); $('ap').style.top = '1142px'; on('ap'); q('#ap .b i').style.transform = 'scaleX(0)'; q('#ap .b span').textContent = '🎤 ¡PUEDE JUGAR TODO EL CHAT!'; cuenta('ar', d.segundos); notas([392, 494, 587, 784], .1); },
  chiste(d) { if (fase !== 'chistes') return; poner(q('#ap .b span'), `🎤 ${d.van} ${d.van === 1 ? 'CHISTE' : 'CHISTES'}`); volar(`🎤 ${d.usuario}`, 200 + Math.random() * 680, 1080, -200, 1500, 40); tono(587, 0, .07, 'triangle', .05); },
  leeChiste(d) { fase = 'risas'; cta(); grande(`🎤 ${d.usuario}`.slice(0, 24), `Chiste ${d.n} de ${d.de}`); $('ap').style.top = '840px'; on('ap'); $('ar').getAnimations().forEach((a) => a.cancel()); q('#ap .b i').style.transform = 'scaleX(0)'; poner(q('#ap .b span'), '😂 RISAS: 0'); tono(110, 0, .1, 'square', .05); tono(110, .15, .1, 'square', .05); tono(2600, .32, .3, 'sine', .05); },
  risa(d) { if (fase !== 'risas') return; poner(q('#ap .b span'), `😂 RISAS: ${d.van}`); q('#ap .b i').style.transform = `scaleX(${Math.min(1, d.van / 20)})`; volar('😂', 120 + Math.random() * 840, 1100, -500, 1500, 70); tono(700 + Math.random() * 300, 0, .06, 'triangle', .04); },
  finChistes(d) { on('ap', false); on('dial', false); fase = 'libre'; cta(); grande(d.rio ? '¡EL SARGENTO SE RIÓ!' : d.gana ? '¡TENEMOS COMEDIANTE!' : 'QUÉ SILENCIO…', d.gana ? `🏆 ${d.gana}: ${d.risas} ${d.risas === 1 ? 'risa' : 'risas'}. +6 puntos` : d.hubo ? 'Ni una risa. Chispa tampoco.' : 'Nadie se atrevió. Cuenta él.', !d.gana); if (d.gana) { lluvia(['😂', '🎉', '🎤', '⭐'], 16); notas([523, 659, 784, 1047], .1); } else notas([330, 311, 294], .22); },
  noticias({ lista }) { guiar('📰 NOTICIAS DEL REFUGIO', lista); notas([784, 784, 784, 1047], .12); },
  consulta(d) { limpiar(); fase = 'libre'; cta(); grande(`😈 ${d.usuario}`.slice(0, 24), `«${d.texto.slice(0, 90)}»`); notas([294, 440], .12); },
  obedece(d) { volar(`${d.icono} ${d.usuario}`, 180 + Math.random() * 720, 1180, -260, 1700, 42); tono(494, 0, .07, 'triangle', .04, 740); },
  pista(d) { if (fase !== 'recuento') return; grande('🐶 PISTA', d.texto); if (d.quedan) for (const b of $('nombres').children) if (!d.quedan.includes(b.dataset.n)) b.style.filter = 'grayscale(1) brightness(.6)'; notas([587, 784], .14); },
  ayudaFila(d) { volar(`📋 ${d.usuario}`, 540, 1180, -200, 1500, 44); tono(587, 0, .1, 'triangle', .06, 784); },
  medalla(d) { avisar(`${d.icono} ${d.usuario}: ${d.nombre}`); notas([784, 988, 1319], .09, .2); },
  objetivo(d) { limpiar(); fase = 'libre'; cta(); B.ver(); B.fiesta(); grande('¡OBJETIVO CUMPLIDO!', `${d.texto} ✅ +5 a todo. Ahora: ${d.siguiente} ${d.icono}`); $('e').classList.add('tapa'); lluvia(['✅', '⭐', '💛'], 12); notas([392, 523, 659, 784], .1, .25); },
  clasificacion({ lista }) { guiar('LOS MEJORES DE HOY', lista.map((x, i) => [['🥇', '🥈', '🥉', '4', '5'][i], x.usuario, `${x.puntos} puntos ${x.insignias}`])); },
  guiaTareas() { guiar('TODOS TIENEN ALGO QUE HACER', [['📋', '¿EN LA FILA?', `Escribe ${est.encargoFila[0]}: +4 puntos para entrar.`], ['🛠️', '¿YA ESTÁS DENTRO?', 'Escribe MI TAREA. Cambia cada vez.'], ['🙌', 'PRUEBAS', 'Juega todo el chat y ganan todos.'], ['😈', 'HABLA CON EL SARGENTO', 'Escribe MORSA y tu pregunta. O pídele que se burle.'], ['🏅', 'INSIGNIAS', 'Se ganan jugando y se guardan para mañana.']]); },
  finMision(d) { on('ap', false); fase = 'libre'; cta(); if (d.ganador) { B.fiesta(); B.trabaja(d.ganador, '⭐ ¡Resuelto!'); grande('¡CORRECTO!', `${d.ganador}${d.mas ? ` y ${d.mas} más` : ''}: ${d.respuesta}. ${d.dentro ? '+5 de reservas' : `¡Tienes +${d.puntos} puntos! Ahora pide entrar`}`); notas([523, 659, 784, 1047], .09); } else { grande('SE ACABÓ EL TIEMPO', `Era: ${d.respuesta}`, true); notas([330, 262], .18); } },
  explora(d) { B.habla(d.usuario, '🥾 ¡Me voy!'); notas([294, 392, 523], .12); },
  decision(d) { limpiar(); fase = 'decision'; cta(); B.ver(); grande(`${d.icono} ${d.titulo}`, d.texto); $('dec').replaceChildren(...d.opciones.map((o, i) => { const x = document.createElement('div'); for (const [e, t] of [['i', ''], ['b', i + 1], ['p', o.texto], ['small', o.efecto], ['u', '0 VOTOS']]) { const y = document.createElement(e); y.textContent = t; x.append(y); } return x; })); on('dec'); $('e').classList.add('tapa'); $('ap').style.top = '1142px'; on('ap'); q('#ap .b i').style.transform = 'scaleX(0)'; q('#ap .b span').textContent = 'UN VOTO POR PERSONA'; cuenta('ar', d.segundos); notas([392, 494, 587], .14); },
  votosVa({ votos: v }) { votos(v, 'VOTO'); tono(660, 0, .05, 'sine', .04); },
  finDecision(d) { HACER.votosVa(d); on('ap', false); fase = 'libre'; cta(); [...$('dec').children].forEach((x, i) => { x.className = i === d.gana ? 'gana' : 'pierde'; }); grande('EL CHAT DECIDE', `${d.fin}`); notas([523, 659, 784], .12); },
  clima(d) { limpiar(); fase = 'libre'; cta(); B.verMapa(); grande(`${d.icono} ${d.nombre}`, d.texto); notas([330, 440, 554], .15, .3); },
  salaSube(d) { limpiar(); fase = 'libre'; cta(); B.ver(d.oficio); B.fiesta(); grande(`${d.sala} ${'★'.repeat(d.nivel)}`, `¡Sube a nivel ${d.nivel}! Ahora se cuida mejor sola`); notas([523, 659, 784, 1047], .1); },
  ficha(d) { limpiar(); fase = 'libre'; cta(); B.ver(d.oficio); B.habla(d.usuario, '¡Aquí estoy!'); grande(`${d.jefe ? '👑 ' : ''}${d.usuario}`, `${d.apodo ? `«${d.apodo}» · ` : ''}${d.icono} Nivel ${d.nivel} · ${d.cumplidas} tareas hechas. ${d.insignias} ${d.puntos} puntos hoy. Te toca ${d.texto}: ${d.palabra.startsWith('❓') ? d.palabra : `escribe ${d.palabra} (${d.van}/${d.meta})`}`); notas([587, 784], .1); },
  guia(d) { guiar('ASÍ SE JUEGA', [['🚪', 'PIDE ENTRAR', 'Escribe qué sabes hacer. El sargento decide.'], ['🛠️', 'HAZ TU TAREA', 'Escribe tu palabra 3 veces y sube de nivel.'], ['👹', 'ECHEN AL YETI', 'Viene los días 10, 20 y 29. ¡Todos a una!'], ['🏆', `AGUANTEN ${d.dias} DÍAS`, `Hacen falta ${d.meta} personas con oficio.`], ['🏠', 'VUELVE MAÑANA', 'Cada día que vuelves entras más fácil.']]); },
  vuelve(d) { limpiar(); fase = 'libre'; cta(); if (d.descubre) { B.verMapa(true); grande(`${d.icono} ¡${d.descubre}!`, `${d.equipo.slice(0, 3).join(', ')}${d.equipo.length > 3 ? ` y ${d.equipo.length - 3} más` : ''}: ${d.texto.toLowerCase()}. +${d.suma} de reservas`); return notas([523, 659, 784, 1047], .1); } B.ver(d.oficio); if (d.suma > 0) B.fiesta(); grande('EXPEDICIÓN', `${d.texto}${d.suma ? `. ${d.suma > 0 ? '+' : '−'}${Math.abs(d.suma)} de reservas` : ''}`, d.suma < 0); d.suma > 0 ? notas([523, 659, 784, 1047], .1) : notas([330, 294, 247], .16); },
  mejora(d) { limpiar(); fase = 'libre'; cta(); B.ver(d.oficio); B.fiesta(); grande('¡OBRA LISTA!', `${d.icono} ${d.nombre}: ${d.efecto.toLowerCase()}`); notas([392, 523, 659, 784, 1047], .12, .3); },
  novedades({ lista }) { pon('tip', lista.at(-1)); tipHasta = performance.now() + 2600; tono(1320, 0, .09, 'sine', .04); },
  llama() { limpiar(); fase = 'libre'; cta(); },
  llega({ persona: p }) { limpiar(); fase = 'turno'; actual = p; E.llega(p); pon('num', `${p.intento > 1 ? `INTENTO ${p.intento}` : 'PIDE ENTRAR'} · Nº ${p.numero}${p.dias > 1 ? ` · ⭐ ${p.dias} DÍAS VINIENDO` : ''}`); pon('nom', p.usuario); pon('mot', `«${p.motivo}»`); $('fila').style.display = p.bonus || p.adelantados ? '' : 'none'; pon('fila', p.bonus ? `🎁 +${p.bonus} PUNTOS` : `ADELANTÓ ${p.adelantados}`); setTimeout(() => { E.foto($('foto')); on('carta'); notas([294, 440], .13); }, 500); for (let i = 0; i < 5; i++) tono(120, i * .2, .06, 'square', .03, 70); cta(); },
  dice(d) { const s = d.quien === 'sargento', quien = d.nombre ?? actual?.usuario ?? ''; on('oye', false); on('jui', false); $('dial').className = s ? 'on' : 'on v'; q('#dial b').textContent = s ? 'SARGENTO MORSA' : quien; q('#dial span').textContent = d.texto; $('dial').style.fontSize = d.texto.length > 118 ? '38px' : ''; E.habla(d.quien); voz(d.texto, d.quien, quien, () => fetch(`/dicho?${d.id}`, { method: 'POST' }).catch(() => {})); roles.id = d.id; if (s) roles.pregunta = d.texto; clearTimeout(roles.t); roles.t = setTimeout(() => { on('dial', false); E.habla(null); }, d.ms); },
  callado(d) { if (d.id !== roles.id) return; clearTimeout(roles.t); on('dial', false); E.habla(null); },
  escucha({ segundos }) { fase = 'escucha'; cta(); if (!segundos) { roles.op = ''; return; } q('#oye h2').textContent = `✍️ ${actual?.usuario}, contesta en el chat`; q('#oye p').textContent = (roles.pregunta ?? '').split(/(?=¿)/).pop(); q('#oye small').textContent = roles.op || 'Los demás: ¿le creen? Escriban SÍ o NO'; on('oye'); E.votando(); cuenta('vr', segundos); notas([392, 587], .12); },
  opinion(d) { roles.op = `👍 ${d.aFavor}     👎 ${d.enContra}`; q('#oye small').textContent = roles.op; tono(d.aFavor > d.enContra ? 784 : 330, 0, .07, 'sine', .04); },
  respuesta({ texto }) { pon('mot', `«${texto}»`); notas([659, 880], .08, .12, 'triangle', .06); },
  nota({ utilidad, minima, bonus }) { fase = 'juicio'; on('oye', false); on('dial', false); cta(); E.votando(); const [i, b, u] = q('#jui .m').children, si = utilidad >= minima; q('#jui h2').textContent = '¿Le sirve al refugio?'; q('#jui small').textContent = bonus ? `🎁 +${bonus} por su apoyo` : ''; u.style.left = `${minima}%`; i.style.background = si ? '#35b877' : '#e0503f'; i.animate([{ transform: 'scaleX(0)' }, { transform: `scaleX(${Math.max(7, utilidad) / 100})` }], { duration: 800, easing: 'cubic-bezier(.3,.1,.2,1)', fill: 'forwards' }); b.textContent = ''; on('jui');
    for (let k = 1; k < 9; k++) tono(300 + utilidad * k * .8, k * .09, .05, 'square', .02); setTimeout(() => { b.textContent = utilidad; tono(si ? 784 : 220, 0, .2, 'triangle', .1); E.pista({ prueba: 'perro', rara: !si }); }, 800); },
  resultado(d) { fase = 'turno'; cta(); on('jui', false); on('dial', false); E.resultado({ entra: d.entra }); setTimeout(() => { const s = $('sello'); s.textContent = d.entra ? 'ACEPTADO' : 'RECHAZADO'; s.style.color = d.entra ? '#23945c' : '#c93a3a'; on('sello'); golpe(); }, 430);
    setTimeout(() => { on('carta', false); on('sello', false); const p = est.puestos.find((x) => x.oficio === d.oficio); if (d.entra) { grande('¡ADENTRO!', p ? `${d.usuario} ayuda en ${p.nombre} ${p.icono}` : `${d.usuario} se ganó un sitio`, false, 1500); notas([523, 659, 784], .1); } else { grande('A LA NIEVE…', d.faltan ? `¡Inténtalo otra vez! Falta ${d.faltan}` : '¡Prueba con otra razón!', true, 1700); notas([330, 294, 247], .16, .3, 'triangle', .08); } }, 1150); },
  regalo(d) { if (fase === 'bestia') { E.golpe(true); volar(`💥 ${d.usuario}`, 620, 760, -260, 1700, 64); } if (d.efecto > 1) { dones.push(d); if (!donando) siguienteDon(); return; } avisar(`🌹 ${d.usuario}: ${d.texto}`); lluvia(['🌹', '💛'], 8); notas([880, 1175, 1568], .08); },
  compartio(d) { avisar(`📣 ${d.usuario} compartió el live: +8 puntos`); notas([659, 880], .08); },
  volvio(d) { avisar(`🏠 ¡${d.usuario} volvió! Día ${d.dias} con nosotros`); notas([523, 784], .1); },
  cofre(d) { limpiar(); fase = 'libre'; cta(); B.ver(); B.fiesta(); grande('¡COFRE ABIERTO!', '+10 de reservas y +12 a cada sala. ¡Lo llenaron entre todos!'); lluvia(['🎁', '💛', '🥫', '⭐'], 18); notas([392, 523, 659, 784, 1047, 1319], .1, .3); },
  bestia(d) { limpiar(); fase = 'bestia'; palabra = d.palabra; cta(); E.bestia(d.cual); grande(d.titulo, d.texto, true, 3500); $('ap').style.top = '1142px'; on('ap'); vidaBestia(0, d.meta); cuenta('ar', d.segundos); susto(); },
  finBestia(d) { on('ap', false); fase = 'libre'; cta(); E.finBestia(d.exito); grande(d.exito ? '¡LO ECHARON!' : 'GANÓ LA BESTIA', `${d.texto}${d.heroe ? ` 🏅 ${d.heroe}` : ''}`, !d.exito); if (d.exito) { lluvia(['❄️', '🎉', '💛'], 16); notas([392, 523, 659, 784, 1047], .1, .3); } else susto(); },
  duelo(d) { limpiar(); fase = 'duelo'; cta(); B.ver(); grande('DUELO DE SALAS', '¿Con quién vas?'); $('dec').replaceChildren(...d.salas.map((o, i) => { const x = document.createElement('div'); for (const [e, t] of [['i', ''], ['b', i + 1], ['p', `${o.icono} ${o.sala}`], ['small', `Su gente: ${o.verbo}`], ['u', '0 PUNTOS']]) { const y = document.createElement(e); y.textContent = t; x.append(y); } return x; })); on('dec'); $('e').classList.add('tapa'); $('ap').style.top = '1142px'; on('ap'); q('#ap .b i').style.transform = 'scaleX(0)'; q('#ap .b span').textContent = 'UN REGALO SUMA MUCHO (OPCIONAL)'; cuenta('ar', d.segundos); notas([392, 392, 587, 784], .13); },
  dueloVa(d) { if (fase !== 'duelo') return; votos(d.votos, 'PUNTO'); },
  finDuelo(d) { votos(d.puntos, 'PUNTO'); on('ap', false); fase = 'libre'; cta(); [...$('dec').children].forEach((x, i) => { x.className = d.gana < 0 || i === d.gana ? 'gana' : 'pierde'; }); grande(d.sala ? `¡GANA ${d.sala}!` : '¡EMPATE!', `+20 para la sala ganadora${d.heroe ? `. 🏅 ${d.heroe}` : ''}`); lluvia(['🏆', '⭐', '🎉'], 14); notas([523, 659, 784, 1047], .1); },
  guiaRegalos() { guiar('LOS REGALOS EN EL JUEGO', [['🌹', 'UNA ROSA', 'Adelanta 5 puestos o termina tu tarea.'], ['📦', '10 MONEDAS O MÁS', 'Pasas primero y cae una caja de comida.'], ['🏅', '50 O MÁS', 'Tu nombre en una sala toda la partida.'], ['🎆', '200 O MÁS', 'Fiesta: +25 a cada sala y escudo.'], ['💚', 'TODO SE PUEDE GRATIS', 'Regala solo si quieres. Mayores de 18.']]); },
  apagon(d) { limpiar(); fase = 'apagon'; E.apagon(); grande('¡APAGÓN!', 'Algo se acerca. ¡Llenen la barra de likes!', true); on('ap'); HACER.apagonVa(d); cuenta('ar', d.segundos); susto(); cta(); },
  apagonVa(d) { q('#ap .b i').style.transform = `scaleX(${Math.min(1, d.van / d.meta)})`; q('#ap .b span').textContent = `❤️ ${Math.min(d.van, d.meta)} / ${d.meta}`; },
  finApagon({ exito }) { on('ap', false); fase = 'libre'; E.finApagon(exito); if (exito) { grande('¡VOLVIÓ LA LUZ!', 'El chat salvó el refugio', false, 3000); notas([262, 392, 523, 784], .1, .25); } else { grande('ALGO ENTRÓ…', 'Cuidado en el próximo recuento', true, 3000); susto(); } cta(); },
  recuento(d) { limpiar(); fase = 'recuento'; E.recuento(d.elenco); $('nombres').replaceChildren(...d.elenco.map((p) => { const b = document.createElement('b'), n = document.createElement('span'), x = document.createElement('small'); b.dataset.n = n.textContent = p.usuario; x.textContent = p.detalle; b.append(n, x); return b; })); grande('RECUENTO', `Hay ${d.total} dentro. Uno puede ser un Imitador`); on('ap'); q('#ap .b i').style.transform = 'scaleX(0)'; q('#ap .b span').textContent = 'ACUSA O ESCRIBE NADIE'; cuenta('ar', d.segundos); notas([196, 185, 175], .4, .6, 'triangle', .1); cta(); },
  acusados({ votos }) { if (fase === 'recuento' && votos['@nadie']) poner(q('#ap .b span'), `ACUSA O ESCRIBE NADIE (${votos['@nadie']})`); for (const b of $('nombres').children) { let e = b.querySelector('em'); const n = votos[b.dataset.n]; if (!n) { e?.remove(); continue; } if (!e) { e = document.createElement('em'); b.append(e); } e.textContent = `👉 ${n}`; } tono(520, 0, .06, 'square', .03); },
  expulsado(d) { on('ap', false); on('dial', false); E.expulsa(d); const b = marca(d.usuario); if (b) b.className = d.imitador ? 'im' : 'pe'; grande(d.imitador ? '¡ERA IMITADOR!' : 'ERA HUMANO…', `El chat echó a ${d.usuario}${d.imitador ? '. ¡Recuperan comida!' : ''}`, !d.imitador); d.imitador ? notas([523, 659, 784, 1047], .1, .2) : notas([330, 294, 247, 196], .2, .35, 'triangle', .1); },
  recuentoOscuro() { on('ap', false); on('dial', false); grande('…', 'Se apaga la luz'); $('nombres').style.opacity = 0; E.oscuro(); tono(400, 0, .5, 'sine', .2, 50); },
  recuentoVerdad(d) { $('nombres').style.opacity = 1; E.verdad(d); for (const b of $('nombres').children) { b.querySelector('small')?.remove(); b.querySelector('em')?.remove(); const t = b.firstChild; if (d.imitadores.includes(b.dataset.n)) { b.className = 'im'; t.textContent = `👁️ ${b.dataset.n}`; } else if (d.perdidos.includes(b.dataset.n)) { b.className = 'pe'; t.textContent = `Falta ${b.dataset.n}`; } }
    const n = d.imitadores.length + d.intrusos, f = d.perdidos.length; if (n) { grande(n === 1 ? '¡HABÍA UN IMITADOR!' : `¡${n} IMITADORES!`, (f === 1 ? `Desapareció ${d.perdidos[0]}.` : f ? `Desaparecieron ${d.perdidos.join(' y ')}.` : 'No se llevó a nadie.') + ` Robó ${d.robado} de reservas.`, true); susto(); } else { grande('¡TODOS HUMANOS!', `Siguen los ${d.quedan} a salvo`); notas([523, 659, 784, 1047], .12, .3); } },
  finRecuento() { limpiar(); fase = 'libre'; E.finRecuento(); cta(); },
  final(d) { limpiar(); fase = 'fin'; E.amanece(d.gano, d.residentes); const o = d.ojos[0], l = d.residentes; grande(d.gano ? '¡A SALVO!' : 'NO LLEGARON…', (d.gano ? `¡30 días! Sobreviven ${l.slice(0, 6).join(', ')}${l.length > 6 ? ` y ${l.length - 6} más` : ''}. ${d.fuera} se quedaron en la nieve.` : (d.hambre ? `Sin reservas el día ${d.dia}. ¡Más tareas y más comida!` : `Había ${d.necesarios} personas con oficio y hacían falta ${d.meta}.`)) + (d.trabajadores?.length ? ` 🛠️ ${d.trabajadores.join(', ')}.` : '') + (d.padrinos?.length ? ` 💛 Gracias, ${d.padrinos.join(', ')}.` : '') + (o ? ` 👁️ Mejor ojo: ${o.usuario}.` : '') + ' ¡Síganme para la próxima partida!', !d.gano); d.gano ? notas([392, 523, 659, 784, 1047, 784, 1047], .17, .5) : notas([330, 311, 294, 220], .35, .7, 'triangle', .12); cta(); },
  nuevoInvierno(d) { limpiar(); fase = 'libre'; E.noche(); grande(`INVIERNO ${d.invierno}`, '30 días de nieve y el refugio vacío. ¿Quién entra?', false, 3000); cta(); },
  latido(d) { chat = d.chat; reloj(); },
};
// Si el motor se para, se avisa en vez de dejar la imagen congelada
let ultimo = performance.now(); setInterval(() => { const ok = performance.now() - ultimo < 7000; if (ok === vivo) return; vivo = ok; on('corte', !ok); if (!ok) { turnos = []; speechSynthesis?.cancel(); } }, 1000);
export const info = E.info;
export const manejar = (d) => { ultimo = performance.now(); try { HACER[d.tipo]?.(d); } catch (e) { console.error(e); } };
new EventSource('/eventos').onmessage = (m) => manejar(JSON.parse(m.data));
