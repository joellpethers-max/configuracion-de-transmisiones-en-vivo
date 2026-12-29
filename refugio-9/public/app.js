// Une los avisos del servidor con la escena 3D, los textos y el sonido.
import { crearEscena } from './escena.js';
import { azar } from './personajes.js';
const $ = (i) => document.getElementById(i), q = (s) => document.querySelector(s);
await Promise.all(['40px T', '40px B'].map((f) => document.fonts.load(f))); // los carteles 3D usan estas letras
const E = crearEscena($('c'), $('b')), B = E.refugio;
const ajustar = () => { const s = Math.min(innerWidth / 1080, innerHeight / 1920); $('e').style.transform = `scale(${s}) translateX(-50%)`; E.medida(1080 * s); };
addEventListener('resize', ajustar); ajustar();
if (location.hash === '#ventana') setTimeout(() => resizeTo(Math.round(innerHeight * 9 / 16) + outerWidth - innerWidth, outerHeight), 800); // ventana propia: justo 9:16
const on = (i, v = true) => $(i).classList.toggle('on', v), pon = (i, t) => { $(i).textContent = t; };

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
const voz = (texto, quien, nombre) => {
  if (!window.speechSynthesis) return; const u = new SpeechSynthesisUtterance(texto.replace(/[^\p{L}\p{N}\s.,;:¿?¡!«»%+-]/gu, ' ')); u.lang = 'es-MX'; const es = speechSynthesis.getVoices().filter((v) => v.lang.startsWith('es'));
  if (quien === 'sargento') { u.pitch = .5; u.rate = 1.22; if (es[0]) u.voice = es[0]; } else { const r = azar(nombre + 'voz'); u.pitch = .85 + r() * .85; u.rate = 1.2; const v = es[Math.floor(r() * es.length)]; if (v) u.voice = v; }
  u.onstart = () => { hablando = true; }; u.onend = u.onerror = () => { hablando = false; };
  if (speechSynthesis.speaking || speechSynthesis.pending) speechSynthesis.cancel(); speechSynthesis.speak(u);
};

// ---- Estado permanente ----
let est = null, regalos = [], fase = 'libre', actual = null, roles = {}, chat = '';
let palabra = '', colecta = false;
const CTA = { grupo: '¡CONTESTEN! ¿QUÉ SABEN HACER?',  escucha: '¿LE CREES? ESCRIBE SÍ O NO', juicio: 'EL SARGENTO DECIDE…', apagon: '¡TOCA LA PANTALLA! ¡LIKES PARA LA LUZ!', recuento: '¿QUIÉN ES EL IMITADOR? ESCRIBE SU NOMBRE' };
const cta = () => { $('ojo').style.opacity = est?.ojos.length && fase === 'fin' ? 1 : 0; pon('cta', fase === 'mision' ? '¡ESCRIBE LA RESPUESTA!' : fase === 'emergencia' ? colecta ? `🎁 REGALOS, LIKES O ESCRIBE ${palabra}` : `¡TODOS ESCRIBAN ${palabra}!` : CTA[fase] ?? '¿POR QUÉ TE DEJO ENTRAR? ¡ESCRÍBELO!'); };
const tips = () => [`🚪 ${est.enCola ? `${est.enCola} en la fila: ${est.proximos.map((p) => p.usuario).join(', ')}` : 'No hay fila: ¡te atiendo ya!'}`, '✍️ Dime qué sabes hacer o qué traes', `🎯 Para salvarnos hacen falta ${est.meta} personas con oficio: hay ${est.necesarios}`, ...(est.dentro ? ['🛠️ ¿Ya estás dentro? Escribe la tarea de tu sala', '🥾 Desde dentro puedes escribir EXPLORAR', '🎁 Desde dentro, un regalo es una gran tarea: +8 de reservas'] : []), '🧩 Acierta una misión: +20 puntos para entrar', ...(est.proxima ? [`🏗️ Obra: ${est.proxima} ${Math.floor(est.obra)}%`] : []), ...(est.estrellas.length ? [`⭐ Más trabajadores: ${est.estrellas.join(' · ')}`] : []), ...(est.reservas < 35 ? ['🥫 ¡Quedan pocas reservas! Traigan comida o agua'] : []), '🔁 ¿Te rechacé? Vuelve con algo mejor', '🍼 Una excusa muy buena también abre la puerta', `❄️ Quien siga fuera el día ${est.dias} no lo cuenta`,
  ...regalos.map((r) => `🎁 ${r.monedasMinimas}+ monedas: ${r.texto}`), '➕ Sígueme: +5 puntos y adelantas 3 puestos', ...(est.dentro > 1 ? [`👁️ Recuento en ${est.faltanRecuento} ${est.faltanRecuento === 1 ? 'día' : 'días'}: puede haber un Imitador`] : []), ...(est.top.length ? [`💛 Gracias a ${est.top.join(', ')}`] : []), ...(est.record ? [`🏆 Récord: ${est.record} supervivientes`] : [])];
let it = 0, tipHasta = 0; setInterval(() => { if (est && performance.now() > tipHasta) { const l = tips(); pon('tip', l[it++ % l.length]); } }, 3200);
const reloj = () => pon('nn', `DE ${est?.dias ?? 30} · ${chat === 'esperando' ? '🔴 SIN CHAT' : '🟢 CHAT'}`);
function estado(d) {
  est = d; pon('hora', `DÍA ${d.dia}`); reloj();
  pon('hum', `DENTRO ${d.dentro} · CON OFICIO ${d.necesarios}/${d.meta}`); $('pu').replaceChildren(...d.puestos.map((p) => { const x = document.createElement('span'); const n = document.createElement('i'); n.textContent = `${p.hay}/${p.cupo}`; x.append(p.icono, n); x.className = p.hay >= p.cupo ? 'si' : p.hay ? 'me' : ''; return x; }));
  const f = [...d.puestos].filter((p) => p.hay < p.cupo).sort((a, b) => a.hay - b.hay).slice(0, 3), b = document.createElement('b'); b.textContent = f.length ? 'SE BUSCA: ' : 'TRIPULACIÓN COMPLETA: '; $('busca').replaceChildren(b, f.length ? f.map((p) => `${p.icono} ${p.nombre}`).join('   ') : 'solo entra gente genial');
  pon('fr', `${d.reservas}%`); pon('frt', '🥫 RESERVAS'); $('rec').className = d.reservas < 25 ? 'mal' : d.reservas < 50 ? 'po' : '';
  $('ol').replaceChildren(...d.ojos.map((o, i) => { const p = document.createElement('p'), s = document.createElement('span'), n = document.createElement('i'); n.style.fontStyle = 'normal'; s.textContent = `${i + 1}. ${o.usuario}`; n.textContent = o.puntos; p.append(s, n); return p; })); E.cola(d.proximos); B.estado(d); cta();
}
function cuenta(i, s) { const x = $(i); x.getAnimations().forEach((a) => a.cancel()); x.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], { duration: s * 1000, fill: 'forwards' }); }
let ta, tg; const avisar = (t) => { q('#avi span').textContent = t; on('avi'); clearTimeout(ta); ta = setTimeout(() => on('avi', false), 2800); };
const grande = (a, b = '', rojo = false, ms = 0) => { q('#gran .t').textContent = a; q('#gran .t').style.fontSize = `${Math.min(104, Math.round(1400 / a.length))}px`; q('#gran p').textContent = b; $('gran').classList.toggle('rojo', rojo); on('gran'); clearTimeout(tg); if (ms) tg = setTimeout(() => on('gran', false), ms); };
const limpiar = () => { ['carta', 'grupo', 'dial', 'oye', 'jui', 'ap', 'gran', 'sello'].forEach((i) => on(i, false)); $('nombres').replaceChildren(); $('nombres').style.opacity = 1; E.habla(null); $('ap').style.top = ''; B.salir(); };
const deGrupo = (n) => [...$('grupo').children].find((e) => e.dataset.n === n);
const marca = (n) => [...$('nombres').children].find((e) => e.dataset.n === n);
E.alPintar = () => { if (fase !== 'recuento') return; for (const [n, x, y, ve] of E.elenco()) { const b = marca(n); if (b) { b.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`; b.style.opacity = ve ? 1 : .8; } } };
E.alCatapulta = () => { tono(180, 0, .7, 'sine', .25, 1500); tono(2600, .85, .5, 'sine', .05); };

const HACER = {
  inicio(d) { regalos = [...d.regalos].reverse(); limpiar(); fase = 'libre'; E.noche(); B.salas(d.salas); B.gente(d.lista); estado(d); },
  estado,
  gente(d) { B.gente(d.lista); },
  refugio() { limpiar(); fase = 'libre'; cta(); B.ver(); },
  instala(d) { limpiar(); fase = 'libre'; cta(); B.ver(d.oficio); grande(d.sala, `${d.usuario}, ${d.aprendiz ? `aprende el oficio: escribe ${d.verbo} 3 veces` : `tu tarea: escribe ${d.verbo}`}`); notas([523, 659, 784], .1); },
  grupo(d) { limpiar(); fase = 'grupo'; actual = null; E.grupo(d.personas); $('grupo').replaceChildren(...d.personas.map((p) => { const x = document.createElement('div'), n = document.createElement('b'), m = document.createElement('span'); x.dataset.n = p.usuario; n.textContent = (p.bonus ? '🎁 ' : '') + p.usuario; m.textContent = `«${p.motivo}»`; x.append(n, m); return x; })); on('grupo'); $('ap').style.top = '1142px'; on('ap'); q('#ap .b i').style.transform = 'scaleX(0)'; q('#ap .b span').textContent = `${d.personas.length} EN LA PUERTA`; cuenta('ar', d.segundos + 1); notas([294, 440, 587], .13); cta(); },
  grupoDice(d) { const x = deGrupo(d.usuario); if (x) { x.children[1].textContent = `«${d.texto}»`; notas([659, 880], .07, .1, 'triangle', .05); } },
  grupoVeredicto(d) { fase = 'juicio'; cta(); on('ap', false); E.veredicto(d); const x = deGrupo(d.usuario); if (x) { const e = document.createElement('em'); e.textContent = d.entra ? `✅${d.icono}` : '❌'; x.className = d.entra ? 'si' : 'no'; x.append(e); } golpe(); tono(d.entra ? 784 : 220, .05, .2, 'triangle', .1); },
  grupoPasa(d) { fase = 'libre'; E.grupoPasa(d.pasan); setTimeout(() => { on('grupo', false); const n = d.pasan.length; grande(n ? `¡ENTRAN ${n}!` : 'NADIE ENTRA…', d.fuera ? `${d.fuera} a la nieve. ¡Vuelvan con otra razón!` : 'El sargento está de buen humor', !n, 2600); n ? notas([523, 659, 784, 1047], .1) : notas([330, 294, 247], .16); }, 900); cta(); },
  instalan({ lista }) { limpiar(); fase = 'libre'; cta(); B.ver(); lista.forEach((p, i) => setTimeout(() => B.habla(p.usuario, `¡A ${p.verbo}!`), 900 + i * 250)); notas([523, 659, 784], .1); },
  tarea(d) { B.trabaja(d.usuario, d.regalo ? '🎁 ¡+8!' : d.aprendio ? '🎓 ¡Aprendió!' : '🥫 +1'); tono(700 + Math.min(12, d.hechas) * 30, 0, .09, 'triangle', .05); },
  ayuda(d) { B.trabaja(d.usuario, `¡${palabra}!`); tono(880, 0, .06, 'square', .03); },
  burbuja(d) { B.habla(d.usuario, d.texto); },
  voz({ texto }) { voz(texto, 'sargento'); },
  emergencia(d) { limpiar(); fase = 'emergencia'; palabra = d.palabra; colecta = Boolean(d.colecta); cta(); B.ver(d.oficio); if (!colecta) B.alarma(d); grande(d.titulo, colecta ? `${d.icono} Un regalo llena mucho. ¡Escribir ${d.palabra} y los likes también!` : d.ayuda ? `${d.ayuda} de la sala ya ayudan. ¡Escriban ${d.palabra}!` : `¡Nadie atiende la sala! Escriban ${d.palabra}`, !colecta); $('ap').style.top = '1142px'; on('ap'); HACER.emergenciaVa(d); cuenta('ar', d.segundos); colecta ? notas([523, 659, 784], .12) : susto(); },
  emergenciaVa(d) { q('#ap .b i').style.transform = `scaleX(${Math.min(1, d.van / d.meta)})`; q('#ap .b span').textContent = `${palabra}  ${Math.min(d.van, d.meta)} / ${d.meta}`; },
  finEmergencia(d) { on('ap', false); fase = 'libre'; cta(); B.alarma(null); if (d.colecta) { if (d.exito) B.fiesta(); return void (grande(d.exito ? '¡CONSEGUIDO!' : 'NO ALCANZÓ', `${d.texto}${d.exito ? ' +12 de reservas' : ''}${d.heroe ? ` 💛 ${d.heroe}` : ''}`), notas(d.exito ? [523, 659, 784, 1047] : [330, 294], .12)); } if (d.exito) { B.fiesta(); grande('¡SALVADOS!', d.texto + (d.heroe ? ` 🏅 ${d.heroe}` : '')); notas([392, 523, 659, 784], .1, .25); } else { grande('¡DESASTRE!', `${d.texto} −10 de reservas`, true); susto(); } },
  mision(d) { limpiar(); fase = 'mision'; cta(); B.ver(d.oficio); grande(d.titulo, d.reto); $('ap').style.top = '1142px'; on('ap'); q('#ap .b i').style.transform = 'scaleX(0)'; q('#ap .b span').textContent = `DENTRO +5 🥫 · FUERA +${d.puntos} PUNTOS`; cuenta('ar', d.segundos); notas([440, 554, 659], .1); },
  finMision(d) { on('ap', false); fase = 'libre'; cta(); if (d.ganador) { B.fiesta(); B.trabaja(d.ganador, '⭐ ¡Resuelto!'); grande('¡CORRECTO!', `${d.ganador}: ${d.respuesta}. ${d.dentro ? '+5 de reservas' : `¡Tienes +${d.puntos} puntos! Ahora pide entrar`}`); notas([523, 659, 784, 1047], .09); } else { grande('SE ACABÓ EL TIEMPO', `Era: ${d.respuesta}`, true); notas([330, 262], .18); } },
  explora(d) { B.habla(d.usuario, '🥾 ¡Me voy!'); notas([294, 392, 523], .12); },
  vuelve(d) { limpiar(); fase = 'libre'; cta(); B.ver(d.oficio); if (d.suma > 0) B.fiesta(); grande('EXPEDICIÓN', `${d.usuario} ${d.texto}${d.suma ? `. ${d.suma > 0 ? '+' : '−'}${Math.abs(d.suma)} de reservas` : ''}`, d.suma < 0); d.suma > 0 ? notas([523, 659, 784, 1047], .1) : notas([330, 294, 247], .16); },
  mejora(d) { limpiar(); fase = 'libre'; cta(); B.ver(d.oficio); B.fiesta(); grande('¡OBRA LISTA!', `${d.icono} ${d.nombre}: ${d.efecto.toLowerCase()}`); notas([392, 523, 659, 784, 1047], .12, .3); },
  novedades({ lista }) { pon('tip', lista.at(-1)); tipHasta = performance.now() + 2600; tono(1320, 0, .09, 'sine', .04); },
  llama() { limpiar(); fase = 'libre'; cta(); },
  llega({ persona: p }) { limpiar(); fase = 'turno'; actual = p; E.llega(p); pon('num', `${p.intento > 1 ? `INTENTO ${p.intento}` : 'PIDE ENTRAR'} · Nº ${p.numero}`); pon('nom', p.usuario); pon('mot', `«${p.motivo}»`); $('fila').style.display = p.bonus || p.adelantados ? '' : 'none'; pon('fila', p.bonus ? `🎁 +${p.bonus} PUNTOS` : `ADELANTÓ ${p.adelantados}`); setTimeout(() => { E.foto($('foto')); on('carta'); notas([294, 440], .13); }, 500); for (let i = 0; i < 5; i++) tono(120, i * .2, .06, 'square', .03, 70); cta(); },
  dice(d) { const s = d.quien === 'sargento'; on('oye', false); on('jui', false); $('dial').className = s ? 'on' : 'on v'; q('#dial b').textContent = s ? 'SARGENTO MORSA' : actual?.usuario ?? ''; q('#dial span').textContent = d.texto; E.habla(d.quien); voz(d.texto, d.quien, actual?.usuario ?? ''); if (s) roles.pregunta = d.texto; clearTimeout(roles.t); roles.t = setTimeout(() => { on('dial', false); E.habla(null); }, d.ms - 40); },
  escucha({ segundos }) { fase = 'escucha'; cta(); if (!segundos) { roles.op = ''; return; } q('#oye h2').textContent = `✍️ ${actual?.usuario}, contesta en el chat`; q('#oye p').textContent = (roles.pregunta ?? '').split(/(?=¿)/).pop(); q('#oye small').textContent = roles.op || 'Los demás: ¿le creen? Escriban SÍ o NO'; on('oye'); E.votando(); cuenta('vr', segundos); notas([392, 587], .12); },
  opinion(d) { roles.op = `👍 ${d.aFavor}     👎 ${d.enContra}`; q('#oye small').textContent = roles.op; tono(d.aFavor > d.enContra ? 784 : 330, 0, .07, 'sine', .04); },
  respuesta({ texto }) { pon('mot', `«${texto}»`); notas([659, 880], .08, .12, 'triangle', .06); },
  nota({ utilidad, minima, bonus }) { fase = 'juicio'; on('oye', false); on('dial', false); cta(); E.votando(); const [i, b, u] = q('#jui .m').children, si = utilidad >= minima; q('#jui h2').textContent = '¿Le sirve al refugio?'; q('#jui small').textContent = bonus ? `🎁 +${bonus} por su apoyo` : ''; u.style.left = `${minima}%`; i.style.background = si ? '#35b877' : '#e0503f'; i.animate([{ transform: 'scaleX(0)' }, { transform: `scaleX(${Math.max(7, utilidad) / 100})` }], { duration: 800, easing: 'cubic-bezier(.3,.1,.2,1)', fill: 'forwards' }); b.textContent = ''; on('jui');
    for (let k = 1; k < 9; k++) tono(300 + utilidad * k * .8, k * .09, .05, 'square', .02); setTimeout(() => { b.textContent = utilidad; tono(si ? 784 : 220, 0, .2, 'triangle', .1); E.pista({ prueba: 'perro', rara: !si }); }, 800); },
  resultado(d) { fase = 'turno'; cta(); on('jui', false); on('dial', false); E.resultado({ entra: d.entra }); setTimeout(() => { const s = $('sello'); s.textContent = d.entra ? 'ACEPTADO' : 'RECHAZADO'; s.style.color = d.entra ? '#23945c' : '#c93a3a'; on('sello'); golpe(); }, 430);
    setTimeout(() => { on('carta', false); on('sello', false); const p = est.puestos.find((x) => x.oficio === d.oficio); if (d.entra) { grande('¡ADENTRO!', p ? `${d.usuario} ayuda en ${p.nombre} ${p.icono}` : `${d.usuario} se ganó un sitio`, false, 1500); notas([523, 659, 784], .1); } else { grande('A LA NIEVE…', d.faltan ? `¡Inténtalo otra vez! Falta ${d.faltan}` : '¡Prueba con otra razón!', true, 1700); notas([330, 294, 247], .16, .3, 'triangle', .08); } }, 1150); },
  regalo(d) { avisar(`🎁 ${d.usuario}: ${d.texto}`); notas([880, 1175, 1568], .08); },
  apagon(d) { limpiar(); fase = 'apagon'; E.apagon(); grande('¡APAGÓN!', 'Algo se acerca. ¡Llenen la barra de likes!', true); on('ap'); HACER.apagonVa(d); cuenta('ar', d.segundos); susto(); cta(); },
  apagonVa(d) { q('#ap .b i').style.transform = `scaleX(${Math.min(1, d.van / d.meta)})`; q('#ap .b span').textContent = `❤️ ${Math.min(d.van, d.meta)} / ${d.meta}`; },
  finApagon({ exito }) { on('ap', false); fase = 'libre'; E.finApagon(exito); if (exito) { grande('¡VOLVIÓ LA LUZ!', 'El chat salvó el refugio', false, 3000); notas([262, 392, 523, 784], .1, .25); } else { grande('ALGO ENTRÓ…', 'Cuidado en el próximo recuento', true, 3000); susto(); } cta(); },
  recuento(d) { limpiar(); fase = 'recuento'; E.recuento(d.elenco); $('nombres').replaceChildren(...d.elenco.map((p) => { const b = document.createElement('b'), n = document.createElement('span'), x = document.createElement('small'); b.dataset.n = n.textContent = p.usuario; x.textContent = p.detalle; b.append(n, x); return b; })); grande('RECUENTO', `Hay ${d.total} dentro. Uno puede ser un Imitador`); on('ap'); q('#ap .b i').style.transform = 'scaleX(0)'; q('#ap .b span').textContent = 'ACUSA EN EL CHAT'; cuenta('ar', d.segundos); notas([196, 185, 175], .4, .6, 'triangle', .1); cta(); },
  acusados({ votos }) { for (const b of $('nombres').children) { let e = b.querySelector('em'); const n = votos[b.dataset.n]; if (!n) { e?.remove(); continue; } if (!e) { e = document.createElement('em'); b.append(e); } e.textContent = `👉 ${n}`; } tono(520, 0, .06, 'square', .03); },
  expulsado(d) { on('ap', false); on('dial', false); E.expulsa(d); const b = marca(d.usuario); if (b) b.className = d.imitador ? 'im' : 'pe'; grande(d.imitador ? '¡ERA IMITADOR!' : 'ERA HUMANO…', `El chat echó a ${d.usuario}${d.imitador ? '. ¡Recuperan comida!' : ''}`, !d.imitador); d.imitador ? notas([523, 659, 784, 1047], .1, .2) : notas([330, 294, 247, 196], .2, .35, 'triangle', .1); },
  recuentoOscuro() { on('ap', false); on('dial', false); grande('…', 'Se apaga la luz'); $('nombres').style.opacity = 0; E.oscuro(); tono(400, 0, .5, 'sine', .2, 50); },
  recuentoVerdad(d) { $('nombres').style.opacity = 1; E.verdad(d); for (const b of $('nombres').children) { b.querySelector('small')?.remove(); b.querySelector('em')?.remove(); const t = b.firstChild; if (d.imitadores.includes(b.dataset.n)) { b.className = 'im'; t.textContent = `👁️ ${b.dataset.n}`; } else if (d.perdidos.includes(b.dataset.n)) { b.className = 'pe'; t.textContent = `Falta ${b.dataset.n}`; } }
    const n = d.imitadores.length + d.intrusos, f = d.perdidos.length; if (n) { grande(n === 1 ? '¡HABÍA UN IMITADOR!' : `¡${n} IMITADORES!`, (f === 1 ? `Desapareció ${d.perdidos[0]}.` : f ? `Desaparecieron ${d.perdidos.join(' y ')}.` : 'No se llevó a nadie.') + ` Robó ${d.robado} de reservas.`, true); susto(); } else { grande('¡TODOS HUMANOS!', `Siguen los ${d.quedan} a salvo`); notas([523, 659, 784, 1047], .12, .3); } },
  finRecuento() { limpiar(); fase = 'libre'; E.finRecuento(); cta(); },
  final(d) { limpiar(); fase = 'fin'; E.amanece(d.gano, d.residentes); const o = d.ojos[0], l = d.residentes; grande(d.gano ? '¡A SALVO!' : 'NO LLEGARON…', (d.gano ? `¡30 días! Sobreviven ${l.slice(0, 6).join(', ')}${l.length > 6 ? ` y ${l.length - 6} más` : ''}. ${d.fuera} se quedaron en la nieve.` : (d.hambre ? `Sin reservas el día ${d.dia}. ¡Más tareas y más comida!` : `Había ${d.necesarios} personas con oficio y hacían falta ${d.meta}.`)) + (o ? ` 👁️ Mejor ojo: ${o.usuario}` : ''), !d.gano); d.gano ? notas([392, 523, 659, 784, 1047, 784, 1047], .17, .5) : notas([330, 311, 294, 220], .35, .7, 'triangle', .12); cta(); },
  nuevoInvierno(d) { limpiar(); fase = 'libre'; E.noche(); grande(`INVIERNO ${d.invierno}`, '30 días de nieve y el refugio vacío. ¿Quién entra?', false, 3000); cta(); },
  latido(d) { chat = d.chat; reloj(); },
};
// Si el motor se para, se avisa en vez de dejar la imagen congelada
let ultimo = performance.now(); setInterval(() => { const ok = performance.now() - ultimo < 7000; if (ok === vivo) return; vivo = ok; on('corte', !ok); if (!ok) speechSynthesis?.cancel(); }, 1000);
export const info = E.info;
export const manejar = (d) => { ultimo = performance.now(); try { HACER[d.tipo]?.(d); } catch (e) { console.error(e); } };
new EventSource('/eventos').onmessage = (m) => manejar(JSON.parse(m.data));
