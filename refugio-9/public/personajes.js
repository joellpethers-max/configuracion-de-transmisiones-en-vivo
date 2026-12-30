// Muñecos 3D animados. Origen en los pies; unos 2,1 de alto.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/utils/BufferGeometryUtils.js';

const mats = new Map(), geos = new Map();
// Material barato para todo: el juego comparte la gráfica con LIVE Studio
export const crearMaterial = ({ roughness, metalness, ...o }) => new T.MeshLambertMaterial(o);
export function mat(color, o = {}) {
  const k = color + JSON.stringify(o);
  if (!mats.has(k)) mats.set(k, crearMaterial({ name: k, color, ...o }));
  return mats.get(k);
}
const geo = (k, f) => { if (!geos.has(k)) geos.set(k, f()); return geos.get(k); };
export function malla(g, m, x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx) {
  if (g === esfera() && Math.max(sx, sy, sz) < .1) g = geo('mini', () => new T.SphereGeometry(1, 12, 9)); // lo pequeño no necesita detalle
  const o = new T.Mesh(g, typeof m === 'string' ? mat(m) : m);
  o.position.set(x, y, z); o.scale.set(sx, sy, sz); 
  return o;
}
// Une las piezas quietas de cada grupo en una sola malla: muchas menos llamadas a la gráfica.
// Las que se mueven por su cuenta llevan userData.vivo.
const pintado = new T.MeshLambertMaterial({ vertexColors: true });
const vivo = (m) => { m.userData.vivo = true; return m; };
export function fundir(raiz) {
  const grupos = []; raiz.traverse((o) => { if (!o.isMesh) grupos.push(o); });
  for (const g of grupos) {
    const montones = new Map();
    for (const m of g.children) {
      const q = m.material; if (!m.isMesh || m.userData.vivo || m.userData.fundido || m.children.length || !q.isMeshLambertMaterial || q.transparent || q.map || q.alphaTest) continue;
      const color = !q.emissive.getHex() && q.side === T.FrontSide && mats.has(q.name), k = color ? pintado : q;
      if (!montones.has(k)) montones.set(k, []); montones.get(k).push(m);
    }
    for (const [q, lista] of montones) {
      if (lista.length < 2 && q !== pintado) continue;
      const u = mergeGeometries(lista.map((m) => {
        m.updateMatrix(); const x = m.geometry.clone().applyMatrix4(m.matrix), n = x.attributes.position.count;
        if (!x.index) x.setIndex([...Array(n).keys()]);
        if (q === pintado) { const c = new Float32Array(n * 3); for (let i = 0; i < n; i++) m.material.color.toArray(c, i * 3); x.setAttribute('color', new T.BufferAttribute(c, 3)); }
        return x;
      }));
      const f = new T.Mesh(u, q); f.userData.fundido = true; g.remove(...lista); g.add(f);
    }
  }
}
export const soltar = (raiz) => raiz.traverse((o) => { if (o.userData.fundido) o.geometry.dispose(); });
export const esfera = () => geo('e', () => new T.SphereGeometry(1, 18, 12));
const media = (a) => geo('m' + a, () => new T.SphereGeometry(1, 20, 9, 0, Math.PI * 2, 0, a));
export const caja = (w, h, d, r = .06) => geo(`c${w},${h},${d},${r}`, () => new RoundedBoxGeometry(w, h, d, r > .2 ? 4 : 1, r));
export const capsula = (r, l) => geo(`p${r},${l}`, () => new T.CapsuleGeometry(r, l, 4, 12));
export const cilindro = (a, b, h, n = 20) => geo(`l${a},${b},${h},${n}`, () => new T.CylinderGeometry(a, b, h, n));
export const toro = (r, t, arco = Math.PI * 2) => geo(`t${r},${t},${arco}`, () => new T.TorusGeometry(r, t, 6, 22, arco));
const girada = (o, x = 0, y = 0, z = 0) => { o.rotation.set(x, y, z); return o; };
const NEGRO = '#1a1418', { sin, abs, PI } = Math;
const mezcla = (a, b, t) => a + (b - a) * t;

// Nombre -> siempre el mismo aspecto
export function azar(nombre) {
  let h = 2166136261;
  for (const c of nombre) h = Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0;
  return () => { h = (h + 0x6D2B79F5) >>> 0; let t = Math.imul(h ^ (h >>> 15), h | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// ---- Cara: ojos grandes con párpados, cejas y boca con varias formas ----
function cara(cabeza, { piel, ceja, sep = .19, y = .05, z = .46, r = .135, boca = -.24, zb = .485 }) {
  const c = { ojos: [], cejas: [], brillo: new T.MeshLambertMaterial({ color: '#ffffff' }) };
  for (const s of [-1, 1]) {
    const g = new T.Group(); g.position.set(s * sep, y, z); g.rotation.y = s * .22;
    const blanco = malla(esfera(), c.brillo, 0, 0, 0, r, r * 1.18, r * .5);
    const mira = new T.Group();
    mira.add(malla(esfera(), mat(NEGRO, { roughness: .08 }), 0, 0, r * .36, r * .52, r * .62, r * .2), malla(esfera(), mat('#ffffff', { emissive: '#ffffff' }), r * .18, r * .26, r * .54, r * .17, r * .17, r * .07));
    const parp = malla(media(PI / 2), piel, 0, 0, -.004, r * 1.1, r * 1.3, r * .74); parp.rotation.x = -1.2;
    const bajo = malla(media(PI / 2), piel, 0, 0, -.004, r * 1.1, r * 1.3, r * .74); bajo.rotation.x = PI + .95;
    g.add(blanco, mira, vivo(parp), vivo(bajo)); cabeza.add(g);
    c.ojos.push({ g, mira, parp, bajo, s });
    const e = malla(capsula(.03, .15), ceja, s * sep, y + r * 1.72, z + .03); cabeza.add(vivo(e)); c.cejas.push({ e, s, y: y + r * 1.72 });
  }
  c.boca = new T.Group(); c.boca.position.set(0, boca, zb); cabeza.add(c.boca);
  c.linea = girada(malla(toro(.12, .02, PI), mat('#4a1c22')), 0, 0, PI);
  c.triste = malla(toro(.1, .02, PI), mat('#4a1c22'), 0, -.07, 0);
  c.abierta = new T.Group(); c.abierta.add(malla(esfera(), mat('#4a1220'), 0, 0, 0, .12, .1, .035), malla(esfera(), '#ff7a86', 0, -.055, .014, .075, .04, .03), malla(caja(.13, .035, .03, .012), '#ffffff', 0, .06, .02));
  // Sonrisa del Imitador: demasiado ancha y con demasiados dientes
  c.colmillo = new T.Group(); c.colmillo.add(malla(esfera(), mat('#14070c'), 0, 0, -.02, .36, .15, .07));
  for (let i = -4; i <= 4; i++) for (const k of [-1, 1]) c.colmillo.add(malla(geo('diente', () => new T.ConeGeometry(.036, .1, 5)), mat('#fffbe8', { emissive: '#55553a' }), i * .068, k * (.085 - abs(i) * .014), .035 - abs(i) * .01));
  for (const m of c.colmillo.children.slice(1)) if (m.position.y > 0) m.rotation.z = PI;
  c.boca.add(vivo(c.linea), vivo(c.triste), c.abierta, c.colmillo);
  return c;
}
function brazo(cuerpo, s, manga, piel, guante, x = .37, y = .37) {
  const h = new T.Group(), c = new T.Group(); h.position.set(s * x, y, 0); c.position.y = -.25;
  h.add(malla(esfera(), manga, 0, 0, 0, .13), malla(capsula(.105, .15), manga, 0, -.13, 0), c);
  c.add(malla(capsula(.095, .12), manga, 0, -.09, 0), malla(toro(.085, .03), guante, 0, -.2, 0), malla(esfera(), piel, 0, -.29, .01, .115, .12, .1), malla(esfera(), piel, -s * .09, -.26, .05, .045, .07, .045));
  c.children[1].rotation.x = PI / 2; cuerpo.add(h);
  return { h, c, s };
}
function pierna(g, s, pant, bota) {
  const p = new T.Group(), b = new T.Group(); p.position.set(s * .17, .5, 0); b.position.y = -.2;
  p.add(malla(capsula(.135, .14), pant, 0, -.1, 0), b); b.add(malla(capsula(.12, .1), pant, 0, -.07, 0), malla(caja(.25, .17, .37, .08), bota, 0, -.215, .06));
  g.add(p); return { p, b, s };
}
function base({ piel, ropa, pant, bota, guante, ancho = 1 }) {
  const g = new T.Group(), cuerpo = new T.Group(), cabeza = new T.Group();
  cuerpo.position.y = .62; cabeza.position.y = 1.06; cuerpo.add(cabeza); g.add(cuerpo);
  cuerpo.add(malla(capsula(.35, .27), ropa, 0, .16, 0, ancho, 1, .84 * ancho));
  cabeza.add(malla(caja(1.04, .98, .94, .43), piel, 0, 0, 0));
  for (const s of [-1, 1]) cabeza.add(malla(esfera(), piel, s * .53, -.02, 0, .08, .12, .09));
  return { g, cuerpo, cabeza, brazos: [-1, 1].map((s) => brazo(cuerpo, s, ropa, piel, guante, .37 * ancho)), piernas: [-1, 1].map((s) => pierna(g, s, pant, bota)) };
}

const PELOS = [
  (c, m) => { c.add(malla(media(1.75), m, 0, .06, -.05, .57, .55, .54)); for (const [x, z, r] of [[-.3, .28, .17], [-.08, .36, .19], [.18, .34, .18], [.36, .2, .14]]) c.add(malla(esfera(), m, x, .38, z, r, r * .8, r)); },
  (c, m) => { c.add(malla(media(1.7), m, 0, .07, -.06, .57, .54, .54), malla(esfera(), m, 0, .7, -.12, .21)); },
  (c, m) => { c.add(malla(media(1.65), m, 0, .06, -.06, .565, .53, .53)); for (let i = -2; i <= 2; i++) c.add(girada(malla(geo('pua', () => new T.ConeGeometry(.16, .42, 12)), m, i * .19, .6 - abs(i) * .07, .08), .25, 0, -i * .3)); },
  (c, m) => { c.add(malla(media(1.8), m, 0, .06, -.07, .59, .55, .55)); for (const s of [-1, 1]) c.add(malla(capsula(.15, .42), m, s * .53, -.25, -.08)); c.add(girada(malla(capsula(.09, .5), m, 0, .37, .39), 0, 0, 1.45)); },
  (c, m) => { for (const [x, y, z, r] of [[0, .45, 0, .36], [-.35, .36, .06, .27], [.35, .36, .06, .27], [-.17, .47, .26, .22], [.18, .47, .25, .22], [0, .22, -.3, .42], [-.5, .1, -.08, .2], [.5, .1, -.08, .2]]) c.add(malla(esfera(), m, x, y, z, r)); },
  (c, m) => { for (const s of [-1, 1]) c.add(malla(esfera(), m, s * .49, .08, -.08, .13, .22, .24)); c.add(malla(esfera(), m, 0, .05, -.38, .45, .28, .16)); },
];
// Lo que la persona escribe decide cómo viene vestida
const OFICIOS = [
  ['medico', /doctor|medic|enfermer|cura|hospital|veterin/], ['chef', /cocin|chef|taco|pizza|pan|comida|empanad|sopa/], ['obrero', /mecanic|ingenier|repar|electric|motor|fontaner|tuberi|constru|generador/],
  ['campo', /granj|vaca|semilla|campo|animal|agricul/], ['guerra', /militar|soldad|polic|guard|defen|pele/], ['musica', /music|cant|bail|guitarra|dj|acordeon/], ['profe', /profe|maestr|ensen|escuela|cientif|histori|program|robot/], ['pirata', /barco|barca|mar|pirata|pesc|capitan/],
];
export const oficio = (m) => { const t = m.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); return OFICIOS.find(([, r]) => r.test(t))?.[0] ?? 'abrigo'; };
const EXTRAS = {
  medico(c, b) { c.add(malla(cilindro(.5, .48, .22), '#f4f8fb', 0, .47, 0), malla(caja(.22, .07, .05, .02), '#e5404f', 0, .47, .5), malla(caja(.07, .22, .05, .02), '#e5404f', 0, .47, .5)); b.add(girada(malla(toro(.2, .025), '#3a4a5c', 0, .3, .24), .5)); b.add(malla(esfera(), mat('#c9d4dc', { metalness: .7, roughness: .3 }), 0, .1, .33, .06, .06, .03)); },
  chef(c, b) { c.add(malla(cilindro(.46, .46, .2), '#ffffff', 0, .47, 0)); for (const [x, z] of [[-.25, .1], [.25, .1], [0, -.2], [0, .2]]) c.add(malla(esfera(), '#ffffff', x, .72, z, .3)); b.add(malla(caja(.5, .5, .06, .03), '#ffffff', 0, .08, .29)); },
  obrero(c, b) { c.add(malla(media(1.5), '#f5b81f', 0, .15, 0, .6, .56, .58), malla(cilindro(.64, .66, .05), '#f5b81f', 0, .19, .06), malla(cilindro(.1, .1, .1), mat('#fff6c8', { emissive: '#ffe9a0', emissiveIntensity: 1.5 }), 0, .45, .52)); c.children.at(-1).rotation.x = PI / 2; for (const s of [-1, 1]) b.add(malla(caja(.1, .55, .05, .02), '#e2602c', s * .17, .2, .3)); },
  campo(c) { c.add(malla(cilindro(.82, .86, .05, 40), '#d9a441', 0, .32, 0), malla(media(1.57), '#d9a441', 0, .32, 0, .5, .42, .48), girada(malla(toro(.49, .04), '#b0403a', 0, .37, 0), PI / 2)); },
  guerra(c, b) { c.add(malla(media(1.6), '#5a6b48', 0, .1, 0, .62, .58, .6), malla(caja(.7, .12, .08, .04), '#20262b', 0, .4, .5)); b.add(girada(malla(caja(.12, .8, .06, .03), '#3a4632', 0, .2, .3), 0, 0, .7)); },
  musica(c, b) { c.add(malla(toro(.6, .05, PI), '#222a38', 0, .02, 0)); for (const s of [-1, 1]) c.add(girada(malla(cilindro(.17, .17, .13), '#ff4f7d', s * .6, 0, 0), 0, 0, PI / 2)); b.add(malla(caja(.3, .42, .15, .06), '#c8742f', .1, .05, -.36), girada(malla(caja(.08, .8, .06, .03), '#6b3b1c', -.08, .5, -.36), 0, 0, .3)); },
  profe(c, b) { for (const s of [-1, 1]) c.add(girada(malla(toro(.175, .024), '#2a2f3b', s * .19, .05, .55), 0, s * .2)); c.add(malla(caja(.09, .025, .03, .01), '#2a2f3b', 0, .06, .57)); b.add(girada(malla(caja(.14, .1, .06, .03), '#d23c4b', -.08, .4, .3), 0, 0, .3), girada(malla(caja(.14, .1, .06, .03), '#d23c4b', .08, .4, .3), 0, 0, -.3)); },
  pirata(c) { c.add(malla(media(1.4), '#26324a', 0, .14, 0, .6, .52, .58), malla(caja(1.05, .2, .1, .05), '#26324a', 0, .38, .5), malla(esfera(), '#f0d060', 0, .4, .56, .08, .08, .03)); },
  abrigo(c, b, r, tela, lana) {
    const k = r();
    if (k < .45) c.add(malla(media(1.55), lana, 0, .12, -.01, .6, .6, .58), girada(malla(toro(.555, .085), tela, 0, .19, 0), PI / 2), malla(esfera(), tela, 0, .76, 0, .14));
    else if (k < .65) for (const s of [-1, 1]) c.add(malla(esfera(), lana, s * .57, 0, 0, .16, .18, .18)), c.children.length % 2 && c.add(malla(toro(.6, .03, PI), lana));
    if (k > .55) { b.add(malla(caja(.62, .62, .28, .12), tela, 0, .2, -.38), malla(capsula(.11, .5), lana, 0, .58, -.36)); b.children.at(-1).rotation.z = PI / 2; }
  },
};

export function crearVisitante(nombre, motivo = '') {
  const r = azar(nombre), al = (l) => l[Math.floor(r() * l.length)];
  const piel = crearMaterial({ color: al(['#ffd2ad', '#efb68a', '#c98a5b', '#8a5636', '#6b4029', '#f8c8a0']), roughness: .6 });
  const tono = al(['#c8553d', '#3f7d8c', '#d99b2b', '#5a8a4a', '#7a5a9c', '#b8506f', '#4a5f8f', '#8a6a4a']);
  const que = oficio(motivo), ropa = mat({ medico: '#e9f1f4', chef: '#dfe4e8', guerra: '#6a7a52' }[que] ?? tono, { roughness: .85 }), lana = mat(al(['#f0e3c8', '#d23c4b', '#2f8f83', '#f2b632', '#35507a']), { roughness: 1 });
  const pelo = mat(al(['#241712', '#5c3218', '#d9a441', '#b8431f', '#d8d4cf', '#12131a', '#8a5a3a']), { roughness: .8 });
  const p = base({ piel, ropa, pant: mat(al(['#33405a', '#4a4038', '#3a4a3f', '#55405a']), { roughness: .9 }), bota: mat(al(['#3a2a22', '#22262e', '#6b4a2f']), { roughness: .5 }), guante: lana, ancho: .92 + r() * .22 });
  const adornos = new T.Group(); p.cabeza.add(adornos);
  const c = cara(p.cabeza, { piel, ceja: pelo, r: .125 + r() * .025, sep: .18 + r() * .025 });
  p.cabeza.add(malla(esfera(), piel, 0, -.09, .5, .075 + r() * .035, .065 + r() * .03, .08));
  for (const s of [-1, 1]) p.cabeza.add(malla(esfera(), mat('#ff7a6b', { transparent: true, opacity: .38, depthWrite: false }), s * .33, -.13, .43, .09, .055, .03));
  if (!['campo', 'guerra', 'pirata', 'obrero', 'chef', 'medico'].includes(que)) al(PELOS)(adornos, pelo); else for (const s of [-1, 1]) adornos.add(malla(esfera(), pelo, s * .5, .06, -.1, .09, .2, .2));
  if (r() < .2) p.cabeza.add(girada(malla(capsula(.045, .13), pelo, -.09, -.16, .53), 0, 0, 1.25), girada(malla(capsula(.045, .13), pelo, .09, -.16, .53), 0, 0, -1.25));
  p.cuerpo.add(girada(malla(toro(.25, .1), lana, 0, .54, 0), PI / 2), girada(malla(caja(.15, .42, .08, .04), lana, .15, .32, .33), -.12, 0, .1));
  for (const y of [.02, .18]) p.cuerpo.add(malla(esfera(), mat('#2a2220'), 0, y, .31, .035));
  EXTRAS[que](p.cabeza, p.cuerpo, r, ropa, lana);
  fundir(p.g);
  return Object.assign(p, { ...c, piel, pielBase: piel.color.clone(), fase: r() * 9, voz: .75 + r() * .7, animo: 'normal', modo: 'quieto', x: {} });
}

export function crearSargento() {
  const piel = crearMaterial({ color: '#efb08a', roughness: .6 }), abrigo = mat('#2f6b62', { roughness: .9 }), oro = mat('#f0b93a', { metalness: .6, roughness: .3 }), cuero = mat('#5a3420'), pelusa = mat('#e8dcc6', { roughness: 1 });
  const p = base({ piel, ropa: abrigo, pant: mat('#27323b'), bota: cuero, guante: pelusa, ancho: 1.28 });
  const bigote = mat('#b9b2ac', { roughness: .95 }), c = cara(p.cabeza, { piel, ceja: bigote, r: .125, sep: .2, boca: -.33, zb: .47 });
  for (const e of c.cejas) e.e.scale.setScalar(1.55);
  p.cabeza.add(malla(esfera(), mat('#f0906f'), 0, -.06, .52, .13, .11, .11));
  c.bigotes = [-1, 1].map((s) => { const g = new T.Group(); g.position.set(s * .04, -.17, .5); g.add(girada(malla(esfera(), bigote, s * .15, -.03, 0, .2, .12, .11), 0, 0, -s * .35), girada(malla(esfera(), bigote, s * .3, -.15, -.02, .11, .17, .09), 0, 0, s * .15)); p.cabeza.add(g); return { g, s }; });
  // Gorro con orejeras
  p.cabeza.add(malla(media(1.6), abrigo, 0, .2, -.02, .6, .5, .58), malla(caja(.92, .3, .16, .08), pelusa, 0, .42, .46), malla(esfera(), oro, 0, .43, .55, .1, .1, .04));
  c.orejeras = [-1, 1].map((s) => { const o = new T.Group(); o.position.set(s * .56, .3, -.02); o.add(malla(caja(.16, .56, .42, .08), pelusa, s * .02, -.22, 0)); p.cabeza.add(o); return { o, s }; });
  p.cuerpo.add(girada(malla(toro(.3, .13), pelusa, 0, .52, 0), PI / 2), girada(malla(caja(.13, 1, .06, .03), cuero, 0, .16, .37), 0, 0, .75));
  for (const y of [0, .15, .3]) for (const s of [-1, 1]) p.cuerpo.add(malla(esfera(), oro, s * .13, y, .37, .038));
  p.cuerpo.add(malla(geo('estrella', () => { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i * PI / 5 + PI / 2, d = i % 2 ? .05 : .11; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * d, sin(a) * d); } return new T.ExtrudeGeometry(s, { depth: .03, bevelEnabled: false }); }), oro, -.28, .3, .33));
  // Sello en la mano derecha
  const sello = new T.Group(); sello.position.set(0, -.36, .06); sello.add(malla(cilindro(.035, .05, .16), cuero, 0, 0, 0), malla(caja(.2, .07, .15, .02), '#c8372f', 0, -.11, 0)); p.brazos[1].c.add(sello);
  fundir(p.g);
  return Object.assign(p, { ...c, piel, pielBase: piel.color.clone(), fase: 2, animo: 'serio', modo: 'sargento', sargento: true, x: {} });
}

export function crearChispa() {
  const g = new T.Group(), cuerpo = new T.Group(), cabeza = new T.Group(), pelo = mat('#e39a4a', { roughness: .9 }), claro = mat('#fff0d8', { roughness: .9 }), osc = mat('#8a4f22', { roughness: .9 });
  g.add(cuerpo); cuerpo.add(malla(esfera(), pelo, 0, .2, 0, .19, .23, .19), malla(esfera(), claro, 0, .19, .08, .13, .17, .13), girada(malla(toro(.13, .03), '#d23c4b', 0, .37, .03), PI / 2)); cabeza.position.set(0, .54, .05); cuerpo.add(cabeza);
  cabeza.add(malla(caja(.46, .4, .4, .17), pelo), malla(esfera(), claro, 0, -.07, .2, .13, .1, .12), malla(esfera(), NEGRO, 0, -.01, .31, .045, .035, .03), malla(esfera(), osc, .12, .07, .17, .1, .11, .06));
  for (const s of [-1, 1]) cuerpo.add(malla(capsula(.05, .13), claro, s * .09, .08, .14), malla(esfera(), pelo, s * .16, .06, -.02, .09, .07, .13));
  const ojos = [-1, 1].map((s) => { const o = malla(esfera(), mat(NEGRO, { roughness: .1 }), s * .11, .06, .2, .042, .052, .025); o.add(malla(esfera(), mat('#ffffff', { emissive: '#ffffff' }), .3, .35, .8, .3)); cabeza.add(vivo(o)); return o; });
  const orejas = [-1, 1].map((s) => { const o = new T.Group(); o.position.set(s * .18, .17, 0); o.add(malla(esfera(), osc, s * .04, .06, 0, .075, .15, .05)); cabeza.add(o); return o; });
  const lengua = malla(esfera(), '#ff7a86', 0, -.17, .28, .045, .07, .02); cabeza.add(vivo(lengua));
  const cola = new T.Group(); cola.position.set(0, .15, -.17); cola.add(girada(malla(capsula(.045, .16), pelo, 0, .1, -.05), -.4)); cuerpo.add(cola); fundir(g);
  return { g, cuerpo, cabeza, ojos, orejas, cola, lengua, modo: 'normal' };
}
export function animarChispa(p, t) {
  const m = p.modo, grr = m === 'grunye', susto = m === 'miedo', feliz = m === 'feliz';
  p.cola.rotation.z = grr || susto ? 0 : sin(t * (feliz ? 24 : 6)) * (feliz ? .9 : .35); p.cola.rotation.x = susto ? -1.6 : 0;
  p.cabeza.rotation.set(grr ? .12 : sin(t * .8) * .06, (feliz ? 0 : sin(t * .7) * .3) + (grr ? sin(t * 45) * .03 : 0), feliz ? sin(t * 5) * .22 : sin(t * .5) * .08);
  p.cuerpo.position.set(susto || grr ? sin(t * 50) * .008 : 0, feliz ? abs(sin(t * 9)) * .1 : 0, susto ? -.1 : 0); p.cuerpo.scale.setScalar(1); p.cuerpo.scale.y = susto ? .72 : 1 + sin(t * 3) * .015;
  p.orejas.forEach((o, i) => { o.rotation.z = (i ? -1 : 1) * (susto ? 1.3 : grr ? .9 : .35 + abs(sin(t * 2 + i)) * .15); });
  p.lengua.visible = feliz || (m === 'normal' && sin(t * .6) > 0); p.ojos.forEach((o) => { o.scale.y = grr ? .025 : (t % 4) < .12 ? .008 : .052; });
}

export function crearCriatura(i) { // vecinos del bosque: solo asoman ojos y sonrisa
  const g = new T.Group(), piel = mat(['#31505a', '#3d4b6b', '#4a3f63'][i % 3], { roughness: .9 });
  g.add(malla(esfera(), piel, 0, 0, 0, .5, .58, .42)); for (const s of [-1, 1]) { g.add(girada(malla(geo('cuerno', () => new T.ConeGeometry(.12, .5, 8)), piel, s * .3, .6, 0), 0, 0, -s * .35)); g.add(malla(esfera(), mat('#eaffb0', { emissive: '#d8ff6a', emissiveIntensity: 2.2 }), s * .18, .08, .37, .1, .13, .06), malla(esfera(), NEGRO, s * .18, .08, .43, .03, .08, .02)); }
  const b = malla(toro(.2, .025, PI), mat('#eaffb0', { emissive: '#d8ff6a', emissiveIntensity: 1.4 }), 0, -.14, .39); b.rotation.z = PI; g.add(b); fundir(g); return g;
}

// La bestia: pelo blanco, cuernos y mucha hambre
export function crearYeti() {
  const g = new T.Group(), cuerpo = new T.Group(), pelo = mat('#dfeaf5'), pelo2 = mat('#b9cfe4'), cara = mat('#6f9cc4'), cuerno = mat('#5a4636'), blanco = mat('#ffffff'); g.add(cuerpo);
  cuerpo.add(malla(esfera(), pelo, 0, 1.25, 0, .95, 1.1, .8), malla(esfera(), pelo2, 0, 1.1, .42, .62, .72, .45), malla(esfera(), pelo, 0, 2.45, .1, .72, .66, .62), malla(esfera(), cara, 0, 2.4, .5, .5, .44, .28));
  for (let i = 0; i < 11; i++) { const a = i / 11 * PI * 2; cuerpo.add(malla(new T.ConeGeometry(.2, .5, 6), i % 2 ? pelo : pelo2, Math.cos(a) * .78, .62, sin(a) * .62)); cuerpo.children.at(-1).rotation.x = PI; }
  for (const s of [-1, 1]) {
    const c = malla(new T.ConeGeometry(.17, .75, 9), cuerno, s * .56, 3.05, .05); c.rotation.z = -s * .55; cuerpo.add(c, malla(esfera(), blanco, s * .2, 2.52, .72, .17, .2, .09), malla(esfera(), NEGRO, s * .17, 2.5, .8, .07, .1, .04), malla(caja(.34, .1, .1), pelo2, s * .22, 2.76, .74), malla(new T.ConeGeometry(.07, .2, 7), blanco, s * .17, 2.17, .77), malla(esfera(), pelo2, s * .42, .18, .22, .34, .22, .44));
    cuerpo.children.at(-3).rotation.z = s * .42;
  }
  cuerpo.add(malla(esfera(), mat('#3a1f33'), 0, 2.14, .7, .28, .13, .09)); fundir(cuerpo);
  const brazos = [-1, 1].map((s) => { const b = new T.Group(); b.position.set(s * .85, 1.85, .1); b.add(malla(capsula(.26, .75), pelo, s * .12, -.5, .05), malla(esfera(), cara, s * .16, -1.08, .12, .3, .26, .28)); fundir(b); g.add(b); return b; });
  const corona = new T.Group(); corona.position.set(0, 3.06, .1); const oro = mat('#f2b632', { emissive: '#a86a00', emissiveIntensity: .5 }); corona.add(malla(cilindro(.4, .36, .2), oro)); for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2; corona.add(malla(new T.ConeGeometry(.1, .3, 6), oro, Math.cos(a) * .35, .2, sin(a) * .35)); } fundir(corona); g.add(corona);
  return { g, cuerpo, brazos, corona };
}

// Coronel, la gallina que comió algo raro del huerto
export function crearGallina() {
  const g = new T.Group(), cuerpo = new T.Group(), pluma = mat('#fff3df'), pluma2 = mat('#f0c995'), rojo = mat('#e0453a'), pico = mat('#f5a623'), blanco = mat('#ffffff'); g.add(cuerpo);
  cuerpo.add(malla(esfera(), pluma, 0, 1.2, 0, 1, .98, .9), malla(esfera(), pluma2, 0, 1.02, .42, .68, .62, .5), malla(esfera(), pluma, 0, 2.38, .16, .62, .66, .58));
  for (let i = 0; i < 3; i++) { cuerpo.add(malla(esfera(), rojo, 0, 3.02 + (i === 1 ? .14 : 0), .4 - i * .26, .15, .24, .19)); const c = malla(new T.ConeGeometry(.24, .95, 7), i % 2 ? pluma : pluma2, (i - 1) * .3, 1.75, -.95); c.rotation.x = -.7; cuerpo.add(c); }
  const p = malla(new T.ConeGeometry(.2, .5, 9), pico, 0, 2.3, .9); p.rotation.x = PI / 2; cuerpo.add(p, malla(esfera(), rojo, 0, 2.02, .72, .11, .2, .1));
  for (const s of [-1, 1]) {
    const c = malla(caja(.3, .08, .1), pluma2, s * .24, 2.78, .66); c.rotation.z = s * .42; cuerpo.add(c, malla(esfera(), blanco, s * .24, 2.52, .64, .17, .19, .1), malla(esfera(), NEGRO, s * .21, 2.5, .73, .07, .1, .04), malla(cilindro(.09, .09, .5), pico, s * .36, .25, .1), malla(esfera(), pico, s * .36, .07, .26, .26, .08, .34));
  }
  fundir(cuerpo);
  const brazos = [-1, 1].map((s) => { const b = new T.Group(); b.position.set(s * .88, 1.6, 0); b.add(malla(esfera(), pluma, s * .14, -.4, 0, .24, .62, .5), malla(esfera(), pluma2, s * .18, -.72, -.1, .18, .4, .36)); fundir(b); g.add(b); return b; });
  return { g, cuerpo, brazos, corona: new T.Group() };
}

// ---- Animación. p.modo = cuerpo, p.animo = cara, p.habla = boca ----
const CARAS = { //        párpado, bajo, ceja alta, ceja inclinada, boca
  normal: [0, 0, 0, 0, 'linea'], serio: [.38, .1, -.02, .22, 'triste'], feliz: [.05, .5, .06, -.12, 'linea'], triste: [.35, 0, .05, -.45, 'triste'], enfado: [.5, .3, -.05, .5, 'triste'],
  susto: [-.35, -.25, .12, -.3, 'abierta'], nervios: [-.1, .1, .05, -.32, 'triste'], sospecha: [.62, .45, -.01, .3, 'triste'], imitador: [-.45, -.4, .1, .15, 'colmillo'],
};
export function animar(p, t, dt) {
  const f = t + p.fase, k = 1 - Math.exp(-dt * 9), x = p.x, hab = p.habla, m = p.modo, im = p.animo === 'imitador';
  const C = CARAS[p.animo] ?? CARAS.normal; x.c ??= C.slice(0, 4); for (let i = 0; i < 4; i++) x.c[i] = mezcla(x.c[i], C[i], k);
  const gui = !im && (f % 3.4) < .14 ? 1 : 0, mov = p.mirada ?? [sin(f * .7) > .6 ? .5 : sin(f * .43) < -.7 ? -.5 : 0, 0];
  x.mx = mezcla(x.mx ?? 0, mov[0], k); x.my = mezcla(x.my ?? 0, mov[1], k);
  for (const o of p.ojos) { o.parp.rotation.x = -1.2 + (gui ? 1.55 : x.c[0]) * 1; o.bajo.rotation.x = PI + .95 - (gui ? .5 : x.c[1] * .6); o.mira.position.set(x.mx * .05, x.my * .05, 0); { const e = im ? .42 : p.animo === 'susto' ? .72 : 1; o.mira.scale.set(e, e, 1.12); } }
  for (const { e, s, y } of p.cejas) { e.position.y = y + x.c[2] + (hab ? abs(sin(t * 5)) * .025 : 0); e.rotation.z = PI / 2 + s * x.c[3]; }
  const boca = im ? 'colmillo' : hab ? 'abierta' : C[4]; for (const n of ['linea', 'triste', 'abierta', 'colmillo']) p[n].visible = n === boca;
  if (boca === 'abierta') p.abierta.scale.set(hab ? .85 + sin(t * 9) * .2 : 1, hab ? .35 + abs(sin(t * 14) * sin(t * 6.1)) * 1.1 : 1.3, 1); if (im) p.colmillo.scale.set(1, .85 + sin(t * 3) * .1, 1);
  p.brillo.emissive.set(im ? '#d8ff6a' : '#000000'); p.brillo.emissiveIntensity = im ? 1.6 + sin(t * 17) * .3 : 0; p.piel.color.lerp(im ? x.verde ??= new T.Color('#7f9c8a') : p.pielBase, k);
  // Cuerpo: poses como metas; se mezclan para que nada salte de golpe
  const M = { cy: .62, cx: 0, cz: 0, gx: 0, hx: sin(f * .9) * .035, hy: sin(f * .6) * .1, hz: sin(f * .75) * .04, a: [[0, .16, .12], [0, .16, .12]], l: [0, 0], b: [0, 0], est: 1 + sin(f * 2.4) * .013 };
  const [A, B] = M.a, paso = t * 10.5;
  if (hab) { M.hx += sin(t * 8) * .06; M.hz += sin(t * 4.3) * .07; if (m !== 'sargento') { A[0] = -.7 + sin(t * 5) * .35; A[2] = 1.1; B[0] = -.8 - sin(t * 4.3) * .4; B[2] = 1.2; } }
  if (m === 'camina') { M.l = [sin(paso) * .75, -sin(paso) * .75]; M.b = [Math.max(0, -Math.cos(paso)) * .9, Math.max(0, Math.cos(paso)) * .9]; A[0] = -sin(paso) * .7; B[0] = sin(paso) * .7; A[2] = B[2] = .5; M.cy += abs(Math.cos(paso)) * .055; M.cz = sin(paso) * .05; M.cx = .07; M.hz -= sin(paso) * .05; }
  if (m === 'frio') { A[0] = B[0] = -.95; A[1] = B[1] = -.42; A[2] = B[2] = 1.75; M.gx = sin(t * 42) * .008; M.cx = .08; M.hx += .1; M.cy -= .02; }
  if (m === 'saluda') { B[1] = 2.35 + sin(t * 11) * .28; B[0] = 0; B[2] = .5; }
  if (m === 'fiesta') { A[1] = B[1] = 2.6; A[0] = B[0] = sin(t * 14) * .25; M.cy += abs(sin(t * 9)) * .2; M.est = 1 + sin(t * 18) * .06; M.cz = sin(t * 9) * .1; M.l = [sin(t * 9) * .4, -sin(t * 9) * .4]; }
  if (m === 'llora') { A[0] = B[0] = -1.9; A[1] = B[1] = -.12; A[2] = B[2] = 1.35; M.hx = .3 + sin(t * 13) * .05; M.cx = .16; M.cy -= .05 + abs(sin(t * 6)) * .02; }
  if (m === 'pataleta' || m === 'vuela') { const q = m === 'vuela' ? 26 : 17; A[1] = B[1] = 2.2; A[0] = sin(t * q) * .8; B[0] = -sin(t * q) * .8; M.l = [sin(t * q) * .8, -sin(t * q) * .8]; M.b = [.6, .6]; }
  if (m === 'imitador') { M.hx = -.16; M.hz = .55 + sin(t * 2) * .1 + (sin(t * 7) > .93 ? .4 : 0); M.hy = sin(t * 1.3) * .2; A[1] = B[1] = .55; A[0] = B[0] = -.5; A[2] = B[2] = 1.3; M.cx = .12; M.cy += .1; }
  if (m === 'trabaja') { const q = p.pose; A[0] = -.75; A[2] = 1.25; B[0] = q ? -1.75 : -.85; B[2] = q ? .55 : 1.15; B[1] = .2; M.hx = q ? .02 : .16; M.hz = q ? .07 : -.06; M.cx = q ? 0 : .08; M.cz = q ? .04 : -.03; }
  if (m === 'dormido') { M.hx = .28 + sin(f * 1.6) * .04; M.hz = .15; }
  if (m === 'sargento') { A[0] = -.3; A[2] = .95; A[1] = .12; B[0] = -.3; B[2] = .9; B[1] = .12; M.cy = .62; if (hab) { A[0] = -.45 + sin(t * 5) * .25; A[1] = .75; A[2] = 1.1 + sin(t * 7) * .35; B[0] = -.35 + sin(t * 3.1) * .12; }
    if (p.golpe > 0) { p.golpe -= dt; const g = p.golpe; B[0] = g > .55 ? -2.7 : -.5; B[2] = g > .55 ? 1 : .35; M.cx = g > .55 ? -.12 : .22; M.hx = g > .55 ? -.15 : .22; } if (p.animo === 'sospecha') { M.cx = .2; M.hx = -.05; } }
  x.m ??= structuredClone(M); const K = 1 - Math.exp(-dt * (p.golpe > 0 && p.golpe < .55 ? 40 : 13)), j = (a, b) => mezcla(a, b, K);
  for (const n of ['cy', 'cx', 'cz', 'gx', 'hx', 'hy', 'hz', 'est']) x.m[n] = j(x.m[n], M[n]); for (const n of ['l', 'b']) for (const i of [0, 1]) x.m[n][i] = j(x.m[n][i], M[n][i]); for (const i of [0, 1]) for (const q of [0, 1, 2]) x.m.a[i][q] = j(x.m.a[i][q], M.a[i][q]);
  const q = x.m; p.cuerpo.position.set(q.gx, q.cy, 0); p.cuerpo.rotation.set(q.cx, 0, q.cz); p.cuerpo.scale.set(2 - q.est, q.est, 2 - q.est); p.cabeza.rotation.set(q.hx, q.hy + (p.gira ?? 0), q.hz);
  p.brazos.forEach(({ h, c, s }, i) => { h.rotation.set(q.a[i][0], 0, s * q.a[i][1]); c.rotation.set(-q.a[i][2], 0, 0); }); p.piernas.forEach((l, i) => { l.p.rotation.x = q.l[i]; l.b.rotation.x = q.b[i]; });
  if (p.bigotes) { p.bigotes.forEach(({ g, s }) => { g.rotation.z = s * (hab ? sin(t * 14) * .14 : sin(f * 2) * .03 - (p.animo === 'enfado' ? .15 : 0)); }); p.orejeras.forEach(({ o, s }) => { o.rotation.z = s * (.06 + abs(q.hz) * .5 + (hab ? abs(sin(t * 7)) * .12 : 0)); }); }
}
