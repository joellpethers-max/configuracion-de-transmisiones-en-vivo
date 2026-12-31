import { componer, PISTAS } from '/musica.js';
// Música propia, público grabado de verdad con licencia CC0 (ver audio/ORIGEN.md) y efectos fabricados: nada que TikTok pueda reclamar
let A, sal, mus; const { random, sin, PI, min } = Math;
export function iniciar() { if (A) { A.resume(); return; } A = new AudioContext(); const c = A.createDynamicsCompressor(); c.connect(A.destination); sal = A.createGain(); sal.gain.value = .55; sal.connect(c); mus = A.createGain(); mus.gain.value = 0; mus.connect(c); grabados().then(preparar).catch(console.error).then(banda).catch(console.error); }
let ruido; const blanco = () => { if (!ruido) { ruido = A.createBuffer(1, A.sampleRate * 2, A.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = random() * 2 - 1; } const s = A.createBufferSource(); s.buffer = ruido; s.loop = true; s.loopStart = random(); return s; };
const max0 = (t) => Math.max(0, t);
const env = (t, a, p, d, x = sal) => { t = Math.max(0, t); const g = A.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(p, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); g.connect(x); return g; };
function tono(f, t, d, tipo = 'sine', v = .2, f2, x) { const o = A.createOscillator(); o.type = tipo; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); o.connect(env(t, .006, v, d, x)); o.start(max0(t)); o.stop(max0(t) + d + .1); }
function soplo(t, d, f, v, q = 1, tipo = 'bandpass', x) { const s = blanco(), b = A.createBiquadFilter(); b.type = tipo; b.frequency.value = f; b.Q.value = q; s.connect(b); b.connect(env(t, .003, v, d, x)); s.start(max0(t)); s.stop(max0(t) + d + .1); }
// Una voz humana sencilla: zumbido por dos resonancias
function voz(t, d, f, vocal, v, f2 = f) { const o = A.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f2, t + d); const g = env(t, d * .2, v, d); for (const [k, q, w] of vocal) { const b = A.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = k * (.92 + random() * .16); b.Q.value = q; const z = A.createGain(); z.gain.value = w; o.connect(b); b.connect(z); z.connect(g); } o.start(t); o.stop(t + d + .15); }
const AA = [[760, 7, 1], [1250, 9, .6], [2600, 10, .2]], UU = [[340, 7, 1], [760, 9, .35]];
const listo = (f) => (...a) => { if (A?.state === 'running') f(A.currentTime + .02, ...a); };
const haceRisas = ((t, n = 6) => { n = min(14, n); for (let i = 0; i < n; i++) { const f = random() < .5 ? 120 + random() * 60 : 220 + random() * 120, p = .15 + random() * .07, k = 4 + random() * 6 | 0, a = t + random() * .5; for (let j = 0; j < k; j++) { const x = a + j * p; voz(x, p * .55, f * (1.25 - j * .035), AA, .16 * (1 - j / k * .6)); soplo(x - .02, .05, 1800, .03); } } });
const haceAplauso = ((t, s = 3) => { for (let i = 0; i < s * 85; i++) { const u = random() * s; soplo(t + u, .02, 900 + random() * 1600, .2 * Math.min(1, (s - u) * .9, u * 5 + .3), 1.4); } });
const haceBuu = ((t, n = 5) => { for (let i = 0; i < min(9, n + 2); i++) { const f = 95 + random() * 110; voz(t + random() * .35, 1 + random() * .5, f, UU, .3, f * .78); } });
// Lo más pesado se fabrica una vez al abrir; después solo se reproduce y no roba tiempo a la imagen
const hechos = {}, ultima = {}, previa = {};
const l = (n, k) => [...Array(k)].map((_, i) => `${n}-${i + 1}`);
const REALES = { r1: l('risa-chica', 3), r2: l('risa-media', 5), r3: l('risa-grande', 5), b1: l('abucheo-chico', 3), b2: l('abucheo-grande', 4), a: l('aplauso', 3), g: ['grillos-1'], s: ['sorpresa-1', 'sorpresa-2', 'sorpresa-3'], m: ['murmullo'] };
async function grabados() {
  await Promise.all(Object.entries(REALES).map(async ([c, l]) => { const x = (await Promise.all(l.map((n) => fetch(`/audio/${n}.mp3`).then((r) => (r.ok ? r.arrayBuffer() : null)).then((b) => b && A.decodeAudioData(b)).catch(() => null)))).filter(Boolean); if (x.length) hechos[c] = x; }));
  if (Object.keys(REALES).some((c) => !hechos[c])) console.error('faltan grabaciones del público');
  if (hechos.m) { const s = A.createBufferSource(), g = A.createGain(); s.buffer = hechos.m[0]; s.loop = true; s.loopStart = .1; s.loopEnd = hechos.m[0].duration - .1; g.gain.value = .5; s.connect(g); g.connect(mus); s.start(); }
}
async function preparar() {
  const una = (clave, dur, f) => { const a = A, x = sal, o = new OfflineAudioContext(1, dur * 44100, 44100); A = o; sal = o.createGain(); sal.connect(o.destination); try { f(); } catch (e) { console.error(e); } finally { A = a; sal = x; } return o.startRendering().then((b) => { const d = b.getChannelData(0), meta = { r1: .4, r2: .5, r3: .62, a: .4, b1: .3, b2: .42 }[clave]; let m = .001; for (let i = 0; i < d.length; i++) m = Math.max(m, Math.abs(d[i])); for (let i = 0; i < d.length; i++) d[i] *= meta / m; (hechos[clave] ??= []).push(b); }); };
  const falta = (c) => !REALES[c] || !hechos[c];
  for (let i = 0; i < 3; i++) for (const [c, n] of [['r1', 3], ['r2', 7], ['r3', 13]]) if (falta(c)) { await una(c, 3.2, () => haceRisas(.08, n)); await new Promise((r) => setTimeout(r, 120)); }
  for (let i = 0; i < 2; i++) { if (falta('a')) await una('a', 3.8, () => haceAplauso(.08, 3.6)); if (falta('b1')) await una('b1', 2.4, () => haceBuu(.08, 2)); if (falta('b2')) await una('b2', 2.4, () => haceBuu(.08, 8)); }
}
export const diario = []; // qué sonó y cuándo, para las pruebas
const suena = (clave, v = 1, dur = 0, ya = false) => { const l = hechos[clave], g = clave[0]; if (!l || A?.state !== 'running' || (!ya && A.currentTime - (ultima[g] ?? -9) < .3)) return; diario.push([clave, performance.now()]); if (diario.length > 50) diario.shift(); ultima[g] = A.currentTime; const s = A.createBufferSource(), k = A.createGain(), t = A.currentTime; let n = random() * l.length | 0; if (l.length > 1 && n === previa[clave]) n = (n + 1) % l.length; previa[clave] = n; s.buffer = l[n]; s.playbackRate.value = .94 + random() * .12; k.gain.value = v; if (dur && dur < s.buffer.duration - .1) { k.gain.setValueAtTime(v, t + dur * .6); k.gain.linearRampToValueAtTime(0, t + dur); } s.connect(k); k.connect(sal); s.start(t, 0, dur || undefined); };
export const risas = (n = 6, v, ya) => suena(n < 5 ? 'r1' : n < 10 ? 'r2' : 'r3', v, 0, ya), aplauso = (s = 3, v, ya) => suena('a', v, s, ya), buu = (n = 5, v, ya) => suena(n < 4 ? 'b1' : 'b2', v, 0, ya);
const caja = (t, v = .3) => { soplo(t, .11, 2600, v, .7); tono(190, t, .07, 'triangle', v * .8, 120); };
export const redoble = listo((t) => { tono(150, t, .16, 'sine', .7, 55); caja(t + .17, .35); soplo(t + .4, .95, 7200, .3, .6, 'highpass'); tono(120, t + .4, .2, 'sine', .6, 45); });
export const tambores = listo((t, d = 1.4) => { for (let x = 0; x < d; x += .045) soplo(t + x, .035, 2200, .05 + x / d * .16, .8); soplo(t + d, 1, 6500, .26, .5, 'highpass'); });
export const sorpresa = (v = 1) => suena('s', v * .8);
export const grillos = listo((t) => { if (hechos.g) return suena('g'); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) tono(4300 + (i % 2) * 180, t + i * .55 + j * .05, .035, 'sine', .07); });
export const splat = listo((t) => { soplo(t, .12, 500, .5, .7, 'lowpass'); tono(220, t, .1, 'sine', .3, 60); });
export const trampilla = listo((t) => { tono(900, t, .05, 'square', .06); soplo(t + .1, .22, 300, .7, .8, 'lowpass'); tono(1200, t + .66, 1.15, 'sine', .16, 110); soplo(t + 1.85, .3, 160, .9, .7, 'lowpass'); });
export const fanfarria = listo((t) => { for (const [i, f] of [[0, 392], [.13, 392], [.26, 392], [.4, 523], [.7, 466], [.85, 523]]) for (const k of [1, 1.26, 1.5]) tono(f * k, t + i, i > .8 ? .8 : .13, 'sawtooth', .06); });
export const tin = listo((t, f = 880) => { tono(f, t, .22, 'triangle', .13); tono(f * 1.5, t + .08, .25, 'triangle', .1); });
let ultimoBote = 0; export const bote = listo((t) => { if (t - ultimoBote < .07) return; ultimoBote = t; const f = 500 + random() * 500; tono(f, t, .09, 'sine', .13, f * 1.7); });
export const golpe = listo((t) => { tono(110, t, .2, 'sine', .6, 45); soplo(t, .06, 1500, .2); });
export const cohete = listo((t) => { for (let i = 0; i < 4; i++) { tono(400, t + i * .42, .25, 'sine', .06, 1400); soplo(t + .05 + i * .42, .6, 900, .4, .4, 'lowpass'); } });
export const silbido = listo((t) => { tono(700, t, .25, 'sine', .1, 1900); tono(1900, t + .27, .35, 'sine', .1, 900); });
// Música: cada tema suena un par de vueltas y pasa al siguiente. Debajo, el murmullo de una sala de verdad
async function banda() {
  const l = []; for (const p of PISTAS) { const { y, hz } = await componer(p), b = A.createBuffer(1, y.length, hz); b.copyToChannel(y, 0); l.push(b); if (l.length === 1) pon(0); }
  function pon(i) { const s = A.createBufferSource(), b = l[i % l.length]; s.buffer = b; s.loop = true; s.connect(mus); s.start(); s.stop(A.currentTime + b.duration * 2); s.onended = () => pon(i + 1); }
}
export const musica = (v) => { if (A) mus.gain.setTargetAtTime(v, A.currentTime, .35); };
