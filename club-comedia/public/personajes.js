// Muñecos de arcilla: cabezones, con pelo esculpido y caras expresivas. Origen en los pies; cerca de 2,2 de alto.
import * as T from 'three';
import { mergeGeometries, mergeVertices } from 'three/utils/BufferGeometryUtils.js';
import { aspecto } from '/aspecto.js';
const { sin, cos, abs, PI, max, min, sign, sqrt, random, floor } = Math, lim = (x, a, b) => max(a, min(b, x)), mez = (a, b, t) => a + (b - a) * t;
export const arcilla = new T.MeshStandardMaterial({ vertexColors: true, roughness: .62, metalness: 0 });
const brillante = new T.MeshStandardMaterial({ vertexColors: true, roughness: .22, metalness: 0 });
const col = new T.Color(), m4 = new T.Matrix4(), q4 = new T.Quaternion(), e3 = new T.Euler();
// Cada pieza lleva el color dentro; un hueso entero es una sola malla
export function P(g, color, p = [0, 0, 0], s = 1, r = [0, 0, 0]) {
  let x = g.clone(); if (!x.index) x = mergeVertices(x); x.deleteAttribute('uv'); const e = typeof s === 'number' ? [s, s, s] : s;
  x.applyMatrix4(m4.compose(new T.Vector3(...p), q4.setFromEuler(e3.set(...r)), new T.Vector3(...e))); col.set(color); const n = x.attributes.position.count, c = new Float32Array(n * 3); for (let i = 0; i < n; i++) col.toArray(c, i * 3); x.setAttribute('color', new T.BufferAttribute(c, 3)); return x;
}
export const hueso = (l, m = arcilla) => { const o = new T.Mesh(mergeGeometries(l), m); o.castShadow = true; return o; };
export const G = { bola: new T.SphereGeometry(1, 18, 13), mini: new T.SphereGeometry(1, 10, 7), cap: new T.CapsuleGeometry(1, 1, 5, 12), cil: new T.CylinderGeometry(1, 1, 1, 24), cono: new T.ConeGeometry(1, 1, 18), caja: new T.BoxGeometry(1, 1, 1), aro: new T.TorusGeometry(1, .12, 7, 26), tapa: new T.SphereGeometry(1, 18, 8, 0, PI * 2, 0, PI / 2) };
const cap = (r, l) => new T.CapsuleGeometry(r, l, 5, 11);

// Cabeza: esfera estirada a "bloque blando", con quijada. zs() dice dónde está la piel
const EX = .8, pot = (v) => sign(v) * abs(v) ** EX;
const forma = (a) => ({ W: a.ancho, H: a.alto, D: a.ancho * .98, k: (y) => 1 + a.quijada * .22 * -y });
const BASE = (() => { const g = new T.SphereGeometry(1, 34, 26); g.deleteAttribute('uv'); g.deleteAttribute('normal'); return mergeVertices(g); })();
function cabeza(a) {
  const m = BASE.clone(), p = m.attributes.position, f = forma(a);
  for (let i = 0; i < p.count; i++) { const y = pot(p.getY(i)), k = f.k(y); p.setXYZ(i, pot(p.getX(i)) * f.W * k, y * f.H, pot(p.getZ(i)) * f.D * k); } m.computeVertexNormals(); return m;
}
function zs(a, x, y) { const f = forma(a), Y = y / f.H, k = f.k(Y); return f.D * k * max(0, 1 - abs(x / (f.W * k)) ** (2 / EX) - abs(Y) ** (2 / EX)) ** (EX / 2); }
// Pelo: la misma cabeza inflada por encima de una línea; por debajo se esconde bajo la piel. Con surcos, como modelado a mano
function casco(a, { frente = .42, nuca = -.55, grosor = 1.1, surcos = 1, sube = 0, dentro = false }) {
  const g = cabeza(a), p = g.attributes.position, f = forma(a);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), Y = y / f.H, Z = z / f.D, linea = mez(nuca, frente, lim((Z + .25) / 1.0, 0, 1)); let t = lim((Y - linea) / .2, 0, 1); if (dentro) t *= lim((.62 - Y) / .2, 0, 1); t = t * t * (3 - 2 * t); const s = 1 + sin(Math.atan2(x, z + .02) * 15 + Y * 5) * .016 * surcos, e = mez(.93, grosor * s, t); p.setXYZ(i, x * e, y * mez(.97, grosor, t) + sube * t * max(0, Y), z * e); }
  g.computeVertexNormals(); return g;
}
const oscuro = (c, k = .7) => `#${new T.Color(c).multiplyScalar(k).getHexString()}`;
function pelo(a) {
  const c = a.colorPelo, W = a.ancho, H = a.alto, l = [], C = (o) => l.push(P(casco(a, o), c));
  switch (a.pelo) {
    case 'corto': C({}); for (let i = 0; i < 4; i++) l.push(P(G.bola, c, [W * (-.5 + i * .3), H * .93, W * .72], [W * .27, H * .16, W * .34], [.3, 0, .35])); break;
    case 'afro': C({ grosor: 1.2 }); for (let i = 0; i < 44; i++) { const u = i / 44, y = 1 - u * 1.35, r = sqrt(max(0, 1 - y * y)), t = i * 2.4; if (y < .25 && sin(t) > .1) continue; l.push(P(G.mini, c, [cos(t) * r * W * 1.2, y * H * 1.05 + .08, sin(t) * r * W * 1.15 - .03], W * .4)); } break;
    case 'mono': C({ frente: .5 }); l.push(P(G.bola, c, [0, H * 1.22, -W * .35], [W * .5, H * .36, W * .5]), P(G.aro, '#d8433b', [0, H * 1.02, -W * .28], [W * .32, W * .32, W * .4], [PI / 2, 0, 0])); break;
    case 'largo': C({ frente: .48, nuca: -1.2, grosor: 1.13 }); for (const s of [-1, 1]) l.push(P(cap(W * .3, H * .9), c, [s * W * .93, -H * .35, -W * .12], [1, 1, 1.25], [0, 0, s * .06])); l.push(P(G.bola, c, [0, -H * .62, -W * .55], [W * 1.02, H * .72, W * .5])); break;
    case 'calvo': C({ frente: 1.6, nuca: -.45, grosor: 1.08, dentro: true }); for (let i = 0; i < 4; i++) l.push(P(new T.TorusGeometry(W * .72, .014, 5, 14, PI * .8), c, [0, H * .42, W * (.42 - i * .24)], [1, H / W * .82, 1], [0, 0, PI * .1])); break;
    case 'cresta': C({ grosor: 1.02, surcos: .3 }); for (let i = 0; i < 7; i++) { const t = -.5 + i * .33; l.push(P(G.cono, i % 2 ? c : oscuro(c, 1.25), [0, cos(t) * H * 1.18, -sin(t - .35) * W * 1.12], [W * .24, H * .62, W * .34], [-t + .35, 0, 0])); } break;
    case 'rizos': C({ grosor: 1.06 }); for (let i = 0; i < 60; i++) { const y = 1 - (i / 60) * 1.4, r = sqrt(max(0, 1 - y * y)), t = i * 2.4; if (y < .32 && sin(t) > .05) continue; l.push(P(G.aro, c, [cos(t) * r * W * 1.09, y * H * 1.05, sin(t) * r * W * 1.09], W * .17, [t, t * 2, 0]), P(G.mini, c, [cos(t) * r * W * 1.05, y * H * 1.02, sin(t) * r * W * 1.05], W * .16)); } break;
    case 'gorro': C({ grosor: 1.04 }); l.push(P(casco(a, { frente: .4, nuca: -.1, grosor: 1.17, surcos: 1.6, sube: .1 }), a.c1), P(G.mini, a.c2, [0, H * 1.36, 0], W * .27)); break;
    case 'coleta': C({ frente: .5 }); l.push(P(G.aro, a.c1, [0, H * .72, -W * .98], W * .2, [.5, 0, 0]), P(G.bola, c, [0, H * .3, -W * 1.38], [W * .3, H * .68, W * .32], [-.28, 0, 0])); break;
    case 'tupe': C({}); l.push(P(G.bola, c, [W * .08, H * 1.02, W * .5], [W * .86, H * .36, W * .62], [-.25, 0, .12]), P(G.bola, oscuro(c, 1.2), [-W * .2, H * 1.12, W * .66], [W * .5, H * .22, W * .4], [-.3, 0, .2])); break;
    case 'sombrero': C({ grosor: 1.05 }); l.push(P(G.cil, a.c1, [0, H * .62, 0], [W * 1.75, .05, W * 1.7], [.06, 0, 0]), P(G.cil, a.c1, [0, H * .95, 0], [W * 1.06, H * .62, W * 1.04]), P(G.cil, a.c2, [0, H * .72, 0], [W * 1.09, H * .14, W * 1.07])); break;
    case 'colmena': C({ frente: .5, grosor: 1.14 }); for (let i = 0; i < 5; i++) l.push(P(G.bola, i % 2 ? c : oscuro(c, 1.18), [0, H * (.85 + i * .3), -W * .12], [W * (1.12 - i * .17), H * .3, W * (1.08 - i * .17)])); l.push(P(G.bola, '#ffd76a', [W * .62, H * 1.1, W * .72], .06), P(G.bola, '#ff5f8f', [W * .5, H * 1.02, W * .86], .05)); break;
  } return hueso(l);
}
// ---- Telas ----
const telas = new Map();
function tela(a) {
  const k = `${a.ropa}${a.c1}${a.c2}`; if (telas.has(k)) return telas.get(k); const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d'); g.fillStyle = a.c1; g.fillRect(0, 0, 512, 256); g.fillStyle = a.c2;
  const cada = (dx, dy, f) => { for (let y = 0, j = 0; y <= 256; y += dy, j++) for (let x = (j % 2) * dx / 2; x < 512; x += dx) f(x, y); };
  if (a.ropa === 'flores') cada(64, 38, (x, y) => { for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(x + cos(i * 1.257) * 11, y + sin(i * 1.257) * 11, 9, 6, i * 1.257, 0, 7); g.fill(); } g.save(); g.fillStyle = a.c1; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); g.restore(); });
  if (a.ropa === 'lunares') cada(42, 32, (x, y) => { g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); }); if (a.ropa === 'rayas') for (let y = 0; y < 256; y += 36) g.fillRect(0, y, 512, 17); if (a.ropa === 'pijama') cada(70, 50, (x, y) => { g.font = '26px sans-serif'; g.fillText('☾', x, y); });
  if (a.ropa === 'cuadros') { g.globalAlpha = .55; for (let x = 0; x < 512; x += 42) g.fillRect(x, 0, 20, 256); for (let y = 0; y < 256; y += 36) g.fillRect(0, y, 512, 17); g.globalAlpha = 1; }
  if (a.ropa === 'brillos') for (let i = 0; i < 2600; i++) { g.fillStyle = ['#ffffff', a.c2, a.c1, oscuro(a.c1, .5)][i % 4]; g.globalAlpha = .7; g.beginPath(); g.arc((i * 97) % 512, (i * 61) % 256, 2.6, 0, 7); g.fill(); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const m = new T.MeshStandardMaterial({ map: t, roughness: a.ropa === 'brillos' ? .3 : .8, metalness: a.ropa === 'brillos' ? .35 : 0 }); telas.set(k, m); if (telas.size > 40) { const [v, x] = telas.entries().next().value; telas.delete(v); x.map.dispose(); x.dispose(); } return m;
}
const LISO = { traje: '#232a3d', cuero: '#2b2226', sudadera: null };
function mano(piel, s) { return hueso([P(G.bola, piel, [0, -.05, 0], [.062, .075, .045]), ...[-1, 0, 1].map((i) => P(cap(.019, .055), piel, [i * .036, -.14 + abs(i) * .012, .012], 1, [-.15, 0, i * .12])), P(cap(.02, .045), piel, [-s * .062, -.06, .03], 1, [-.2, 0, -s * .75])]); }

// Una sola mancha compartida: cien tomates cuestan casi lo mismo que uno
const MANCHA = mergeGeometries([P(G.mini, '#d8281e', [0, 0, 0], [.13, .1, .03]), P(G.mini, '#ff5a3c', [.03, .02, .012], [.06, .05, .025]), P(G.mini, '#d8281e', [.05, -.12, 0], [.03, .07, .02]), P(G.mini, '#f6d36a', [-.03, -.02, .03], .013)]); MANCHA.comun = true;
// Un personaje se puede fabricar por trozos (uno por cada `yield`) para no parar la imagen
export function crear(...x) { const h = hacer(...x); for (;;) { const r = h.next(); if (r.done) return r.value; } }
export function* hacer(nombre, { look = 0, fijo = null, sentado = false } = {}) {
  const a = fijo ?? aspecto(nombre, look), g = new T.Group(), cuerpo = new T.Group(), cab = new T.Group(), H = a.alto, W = a.ancho, piel = a.piel, manga = LISO[a.ropa] ?? a.c1, B = a.cuerpo;
  g.add(cuerpo); cuerpo.position.y = sentado ? .1 : .56; cab.position.y = .72 + H * .86; cuerpo.add(cab);
  // Tronco
  const tg = new T.SphereGeometry(1, 24, 16), tp = tg.attributes.position; for (let i = 0; i < tp.count; i++) { const y = tp.getY(i), k = 1 + .16 * (B - 1) * 2 * -y; tp.setXYZ(i, pot(tp.getX(i)) * .3 * B ** .6 * k, pot(y) * .4 + .34, pot(tp.getZ(i)) * .215 * B ** .8 * k); } tg.computeVertexNormals();
  const tronco = new T.Mesh(tg, LISO[a.ropa] ? new T.MeshStandardMaterial({ color: manga, roughness: a.ropa === 'cuero' ? .35 : .8 }) : tela(a)); tronco.castShadow = true; cuerpo.add(tronco);
  yield; const zc = .205 * B ** .8, ex = [P(cap(.1, .1), piel, [0, .74, 0])];
  if (a.ropa === 'traje' || a.ropa === 'cuero') ex.push(P(G.bola, '#f5f1e8', [0, .5, zc * .62], [.1, .22, .1]), P(G.cono, a.ropa === 'traje' ? a.c1 : '#c9ccd4', [0, .42, zc * 1.12], [.034, .3, .02], [PI, 0, 0])); else if (a.ropa === 'sudadera') ex.push(P(G.aro, oscuro(a.c1, .85), [0, .69, -.03], [.17, .17, .3], [PI / 2 - .2, 0, 0]), ...[-1, 1].map((s) => P(cap(.009, .13), '#ffffff', [s * .05, .52, zc * 1.0]))); else if (a.ropa === 'brillos') for (let i = 0; i < 13; i++) { const t = PI * (i / 12); ex.push(P(G.mini, '#fff8ea', [cos(t) * .15, .66 - sin(t) * .1, zc * .55 + sin(t) * .09], .03)); } else ex.push(...[-1, 1].map((s) => P(G.caja, a.c2, [s * .07, .655, zc * .62], [.11, .05, .07], [.5, 0, s * .6])));
  cuerpo.add(hueso(ex)); yield;
  // Cara
  const yo = H * .12, sep = a.sep, ro = .088 * a.ojos, zo = zs(a, sep, yo) - ro * .35, yn = -H * .1, yb = -H * (a.bigote ? .5 : .43), cara = [P(cabeza(a), piel)]; yield;
  for (const s of [-1, 1]) cara.push(P(G.bola, piel, [s * W * 1.02, -.02, -.02], [.045, .095, .07]), P(G.mini, oscuro(piel, .72), [s * W * 1.08, -.02, .01], [.02, .05, .035]), P(G.bola, '#ffffff', [s * sep, yo, zo], [ro, ro * 1.06, ro * .8]));
  const zn = zs(a, 0, yn), n = a.narizT, pn = oscuro(piel, .93); if (a.nariz === 0) cara.push(P(G.bola, pn, [0, yn, zn + .03], [.075 * n, .07 * n, .085 * n])); else if (a.nariz === 1) cara.push(P(cap(.046 * n, .11 * n), pn, [0, yn + .02, zn + .02], 1, [.35, 0, 0]), ...[-1, 1].map((s) => P(G.mini, pn, [s * .042 * n, yn - .045 * n, zn + .035], .036 * n))); else cara.push(P(G.cono, pn, [0, yn, zn + .06 * n], [.06 * n, .22 * n, .06 * n], [PI / 2 + .15, 0, 0]), P(G.mini, pn, [0, yn - .015, zn + .15 * n], .034 * n));
  if (a.barba) { const l = []; for (let i = -4; i <= 4; i++) { const x = i * W * .19, y = -H * (.92 - abs(i) * .1); l.push(P(G.bola, a.colorPelo, [x, y, zs(a, x * .9, y * .8) * .82], [W * .2, H * .2, W * .26])); } cara.push(...l); }
  if (a.gafas) { const z = zo + ro * .95, c = a.a ? '#22242c' : '#b3263e'; for (const s of [-1, 1]) cara.push(P(G.aro, c, [s * sep, yo, z], [ro * 1.35, ro * 1.3, ro], [0, s * .1, 0])); cara.push(P(G.caja, c, [0, yo + .015, z + .01], [sep * .5, .022, .02])); }
  if (a.labios) cara.push(P(G.mini, '#e8748c', [-W * .62, -H * .22, zs(a, W * .62, -H * .22)], [.07, .05, .02]), P(G.mini, '#e8748c', [W * .62, -H * .22, zs(a, W * .62, -H * .22)], [.07, .05, .02]));
  yield; cab.add(hueso(cara)); yield; cab.add(pelo(a)); yield;
  const ojos = [-1, 1].map((s) => { const m = new T.Group(); m.position.set(s * sep, yo, zo); m.add(hueso([P(G.mini, '#15121a', [0, 0, ro * .74], [ro * .42, ro * .46, ro * .16]), P(G.mini, '#ffffff', [ro * .14, ro * .17, ro * .88], ro * .11)], brillante)); const p = hueso([P(G.tapa, oscuro(piel, .9), [0, 0, 0], [ro * 1.1, ro * 1.17, ro * .98]), ...(a.a && !a.labios ? [] : [-1, 0, 1].map((i) => P(cap(.008, .035), '#1a1418', [i * ro * .7, ro * .1, ro * 1.05], 1, [1.1, 0, -i * .5])))]); m.add(p); cab.add(m); return { m, p, pup: m.children[0] }; });
  yield; const cejas = [-1, 1].map((s) => { const x = hueso([P(cap(.026 * a.cejas, .1), a.pelo === 'colmena' ? '#5a2a5e' : oscuro(a.colorPelo, .85), [0, 0, 0], [1, 1, .8], [0, 0, PI / 2])]); x.position.set(s * sep * 1.05, yo + ro * 1.65, zs(a, sep, yo + ro * 1.6) + .015); cab.add(x); return x; });
  const boca = new T.Group(); boca.position.set(0, yb, zs(a, 0, yb) - .004); cab.add(boca); const labio = a.labios ?? oscuro(piel, .66), linea = hueso([P(cap(.013, W * .5), labio, [0, 0, 0], [1, 1, .8], [0, 0, PI / 2])]), abierta = hueso([P(G.bola, labio, [0, 0, -.012], [W * .4, .092, .03]), P(G.bola, '#3a0f18', [0, 0, 0], [W * .34, .076, .028]), P(G.bola, '#e0606f', [0, -.04, .008], [W * .2, .032, .025]), P(G.caja, '#fffdf4', [0, .046, .016], [W * .42, .026, .02])], brillante); boca.add(linea, abierta);
  for (const x of [...ojos.map((v) => v.m), ...cejas, boca]) x.traverse((v) => { v.castShadow = false; }); yield;
  if (a.bigote) { const l = []; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const x = s * (.035 + i * W * .13); l.push(P(G.bola, i % 2 ? a.colorPelo : oscuro(a.colorPelo, .88), [x, -H * .27 - i * i * .007, zs(a, x, -H * .27) + .022], [W * .13, .05 - i * .005, .045], [0, 0, -s * i * .14])); } cab.add(hueso(l)); }
  // Brazos y piernas
  const larga = ['traje', 'cuero', 'sudadera', 'pijama'].includes(a.ropa), brazos = [-1, 1].map((s) => { const h = new T.Group(), c = new T.Group(); h.position.set(s * (.27 * B ** .6 + .03), .6, 0); c.position.y = -.25; h.add(hueso([P(G.bola, manga, [0, 0, 0], .088), P(cap(.078, .15), manga, [0, -.11, 0])]), c); const m = mano(a.guante ?? piel, s); m.position.y = -.25; c.add(hueso([P(cap(.056, .17), a.guante ?? (larga ? manga : piel), [0, -.11, 0])]), m); cuerpo.add(h); return { h, c }; });
  yield; const piernas = sentado ? [] : [-1, 1].map((s) => { const p = new T.Group(); p.position.set(s * .125 * B ** .4, .6, 0); p.add(hueso([P(cap(.098, .24), a.pantalon, [0, -.2, 0]), P(G.bola, a.zapato, [0, -.545, .05], [.09, .06, .155]), P(cap(.058, .1), larga ? a.pantalon : piel, [0, -.42, 0])])); g.add(p); return p; });
  if (a.vestido) { const f = new T.Mesh(new T.CylinderGeometry(.27, .42, .62, 28, 1), tela(a)); f.position.y = .3; f.castShadow = true; g.add(f); }

  yield; const o = { finos: [...ojos.map((v) => v.m), ...cejas, boca], g, cuerpo, cab, brazos, piernas, a, modo: 'quieto', habla: 0, boca: null, acento: 0, golpe: 0, fase: random() * 9, mira: [0, 0], risa: 0, pena: 0, extra: [] }, S = { gx: 0, gz: 0, cx: 0, cy: 0, cz: 0, y: 0, b: [[0, 0, 0, 0], [0, 0, 0, 0]] };
  let parp = 1 + random() * 3, gesto = 0, G2 = [0, 0, 0, 0]; const alza = cuerpo.position.y;
  o.gesto = () => { gesto = 0; }; o.manchar = () => { const m = new T.Mesh(MANCHA, brillante), x = (random() - .5) * W * 1.1, y = (random() - .3) * H * .9; m.position.set(x, y, zs(a, x, y) + .01); m.rotation.y = x * 1.8; cab.add(m); o.extra.push(m); if (o.extra.length > 16) { cab.remove(o.extra.shift()); } }; o.limpiar = () => { for (const v of o.extra.splice(0)) cab.remove(v); };
  o.corona = (si) => { if (o.cor) { cab.remove(o.cor); o.cor = null; } if (!si) return; const l = [P(new T.CylinderGeometry(W * .72, W * .66, .1, 26, 1, true), '#ffcf3f')]; for (let i = 0; i < 7; i++) { const t = i / 7 * PI * 2; l.push(P(G.cono, '#ffcf3f', [sin(t) * W * .7, .12, cos(t) * W * .7], [.055, .16, .035], [0, t, 0]), P(G.mini, i % 2 ? '#ff4f6d' : '#5ad1ff', [sin(t) * W * .74, .0, cos(t) * W * .74], .026)); } o.cor = new T.Mesh(mergeGeometries(l), new T.MeshStandardMaterial({ vertexColors: true, roughness: .25, metalness: .5, side: T.DoubleSide, emissive: '#6a4300' })); o.cor.position.y = H * 1.06 + (['gorro', 'tupe', 'afro', 'mono'].includes(a.pelo) ? .16 : .02); o.cor.rotation.z = -.12; cab.add(o.cor); };
  // brazo: [adelante, afuera, codo, giro]
  o.mover = (dt, t) => {
    const f = t + o.fase, R = o.risa, m = o.modo; let gx = 0, gz = sin(f * 1.1) * .025, cx = sin(f * .9) * .04, cy = o.mira[0], cz = sin(f * .7) * .05, y = sin(f * 2.2) * .008, b = [[.05, .16, .22, 0], [.05, .16, .22, 0]];
    if (sentado) b = [[.95, .12, .65, 0], [.95, .12, .65, 0]];
    if (o.habla > .02) { if ((gesto -= dt) < 0) { gesto = .5 + random() * .8; G2 = [random() * 1.1 + .1, random() * .55, .5 + random() * 1.3, random() * 1.1 + .1, random() * .55, .5 + random() * 1.3]; } b = [[G2[0], G2[1] + .1, G2[2], 0], [G2[3], G2[4] + .1, G2[5], 0]]; cx += sin(f * 7) * .05 * o.habla; cz += sin(f * 3.1) * .07; y += abs(sin(f * 6)) * .02; gz += sin(f * 2.3) * .05; }
    if (o.golpe > .01) { cx -= o.golpe * .5; gx -= o.golpe * .16; cz += sin(f * 40) * .1 * o.golpe; o.golpe *= Math.exp(-dt * 6); }
    if (o.acento > .01) { cx += o.acento * .13; y -= o.acento * .022; gz += sin(f * 4) * .05 * o.acento; o.acento *= Math.exp(-dt * 8); }
    if (m === 'camina') { y += abs(sin(f * 9)) * .05; gz += sin(f * 9) * .05; b[0][0] = sin(f * 9) * .6; b[1][0] = -sin(f * 9) * .6; } if (m === 'saluda') b[1] = [2.7, .35, .3 + sin(f * 11) * .4, 0]; if (m === 'triunfo') { b = [[2.8, .4, .2, 0], [2.8, .4, .2, 0]]; y += abs(sin(f * 8)) * .16; } if (m === 'cae') { b = [[3, .5, 0, 0], [3, .5, 0, 0]]; gz += sin(f * 30) * .08; } if (m === 'triste') { cx = .38; gx = .12; b = [[-.05, .05, .1, 0], [-.05, .05, .1, 0]]; } if (m === 'palma') b[0] = [1.55, -.2, 2.15, 0]; if (m === 'palanca') b[1] = [1.3 - abs(sin(f * 3)) * .8, .5, .2, 0]; if (m === 'aplaude') { const k = sin(f * 17) * .16; b = [[1.25, -.18 + k, .9, 0], [1.25, -.18 + k, .9, 0]]; } if (m === 'lanza') b[1] = [2.6 + sin(f * 14) * .9, .2, .5, 0];
    if (R > .02) { const s = sin(f * 21); y += abs(s) * .045 * R; gx += (.05 + s * .05) * -R; cx += (-.24 + s * .09) * R; cz += sin(f * 5) * .1 * R; if (!sentado && m === 'quieto') b[0] = [.95, -.12, 1.45, 0]; }
    const k = 1 - Math.exp(-dt * (m === 'aplaude' || m === 'camina' || m === 'cae' ? 26 : 10)), v = (n, x) => { S[n] += (x - S[n]) * k; return S[n]; };
    cuerpo.rotation.set(v('gx', gx), 0, v('gz', gz)); cuerpo.position.y = alza + v('y', y); cab.rotation.set(v('cx', cx + o.mira[1]), v('cy', cy), v('cz', cz));
    brazos.forEach((q, i) => { const s = i ? 1 : -1, w = S.b[i]; for (let j = 0; j < 4; j++) w[j] += (b[i][j] - w[j]) * k; q.h.rotation.set(-w[0], 0, s * w[1]); q.c.rotation.x = -w[2]; });
    piernas.forEach((p, i) => { p.rotation.x = m === 'camina' ? sin(f * 9 + i * PI) * .55 : m === 'cae' ? sin(f * 22 + i * PI) * .5 : m === 'triunfo' ? -abs(sin(f * 8)) * .2 : 0; p.position.y = .6 + (m === 'triunfo' ? S.y : 0); });
    if ((parp -= dt) < 0) parp = 2 + random() * 3.5; const cerrado = parp < .13 ? 1 : max(a.parpado * .55, R > .25 ? .82 : 0, o.golpe > .35 ? 1 : 0, o.pena * .6); for (const x of ojos) { x.p.rotation.x = mez(-1.15, .62, cerrado); x.pup.position.set(o.mira[0] * ro * .5, -o.mira[1] * ro * .5, 0); }
    cejas.forEach((x, i) => { const s = i ? 1 : -1; x.position.y = yo + ro * 1.65 + (R * .04 + (o.habla > .02 ? max(0, sin(f * 2.7)) * .035 : 0)); x.rotation.z = s * (o.pena * -.45 + (m === 'enfado' ? .4 : .06)); });
    const bo = o.habla > .02 && o.boca; if (bo) { const w = min(1, dt * 24); o.ab = (o.ab ?? 0) + (o.boca[0] - (o.ab ?? 0)) * w; o.an = (o.an ?? 1) + (o.boca[1] - (o.an ?? 1)) * w; } const ab = max(bo ? o.ab : o.habla > .02 ? .22 + abs(sin(f * 13) * sin(f * 7.3)) * .85 * o.habla : 0, R * .95, m === 'cae' ? 1.3 : 0, m === 'triunfo' ? .8 : 0); abierta.visible = ab > .1; linea.visible = !abierta.visible; abierta.scale.set((bo ? o.an : 1) + R * .25, max(.15, ab), 1); linea.rotation.z = m === 'triste' ? .12 : .04; linea.scale.x = o.pena ? .7 : 1;
    o.risa = max(0, R - dt * .55);
  };
  o.soltar = () => { g.traverse((x) => { if (x.isMesh && !x.geometry.comun) x.geometry.dispose(); }); g.removeFromParent(); }; return o;
}
// La dueña del club
export const DUENA = { a: false, piel: '#f0b99a', pelo: 'colmena', colorPelo: '#a43fa0', bigote: false, barba: false, gafas: true, cejas: .75, nariz: 1, narizT: 1.15, ancho: .43, alto: .54, quijada: .35, ojos: 1.15, sep: .155, parpado: .75, cuerpo: 1.2, ropa: 'brillos', c1: '#1f9d8a', c2: '#b8ffe9', pantalon: '#1f9d8a', zapato: '#d8433b', labios: '#d3203f', guante: '#f4f0ff', vestido: true };
