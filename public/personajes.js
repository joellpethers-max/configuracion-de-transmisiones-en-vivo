// Construye y anima los personajes. Origen en los pies, unos 2 de alto.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/RoundedBoxGeometry.js';

const mats = new Map(), geos = new Map();
export function mat(color, o = {}) {
  const k = color + JSON.stringify(o);
  if (!mats.has(k)) mats.set(k, new T.MeshStandardMaterial({ color, roughness: .5, ...o }));
  return mats.get(k);
}
const geo = (k, f) => { if (!geos.has(k)) geos.set(k, f()); return geos.get(k); };
export function malla(g, m, x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx) {
  const o = new T.Mesh(g, typeof m === 'string' ? mat(m) : m);
  o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.receiveShadow = true; o.castShadow = Math.max(sx, sy, sz) > .13;
  return o;
}
export const esfera = () => geo('e', () => new T.SphereGeometry(1, 28, 20));
export const caja = (w, h, d, r = .08) => geo(`c${w},${h},${d},${r}`, () => new RoundedBoxGeometry(w, h, d, 4, r));
export const capsula = (r, l) => geo(`p${r},${l}`, () => new T.CapsuleGeometry(r, l, 6, 16));
export const cilindro = (a, b, h, n = 24) => geo(`l${a},${b},${h},${n}`, () => new T.CylinderGeometry(a, b, h, n));
export const toro = (r, t, arco = Math.PI * 2) => geo(`t${r},${t},${arco}`, () => new T.TorusGeometry(r, t, 12, 32, arco));
const cristal = new T.MeshStandardMaterial({ color: '#cfeaff', transparent: true, opacity: .2, roughness: .05, metalness: .1, depthWrite: false });
const NEGRO = '#17131f';

// Nombre -> siempre el mismo aspecto
function azar(nombre) {
  let h = 2166136261;
  for (const c of nombre) h = Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0;
  return () => { h = (h + 0x6D2B79F5) >>> 0; let t = Math.imul(h ^ (h >>> 15), h | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

function ojos(cabeza, { sep = .19, y = .06, z = .47, r = .115, iris = NEGRO, parpado = null }) {
  const lista = [];
  for (const s of [-1, 1]) {
    const g = new T.Group(); g.position.set(s * sep, y, z);
    const b = malla(esfera(), mat('#ffffff', { roughness: .2 }), 0, 0, 0, r, r * 1.15, r * .55);
    const p = malla(esfera(), mat(iris, { roughness: .1 }), -s * .012, 0, r * .4, r * .6, r * .7, r * .3);
    const l = malla(esfera(), mat('#ffffff', { emissive: '#ffffff' }), r * .2, r * .3, r * .66, r * .2, r * .2, r * .1);
    for (const m of [b, p, l]) m.castShadow = false;
    g.add(b, p, l);
    if (parpado) { const q = malla(esfera(), parpado, 0, r * .62, r * .12, r * 1.12, r * .72, r * .75); q.castShadow = false; g.add(q); }
    cabeza.add(g); lista.push(g);
  }
  return lista;
}
function boca(cabeza, y = -.2, z = .5) {
  const feliz = malla(toro(.1, .022, Math.PI), mat('#5a1f2b'), 0, y, z); feliz.rotation.z = Math.PI;
  const abierta = malla(esfera(), mat('#5a1f2b'), 0, y - .03, z, .1, .08, .04);
  const lengua = malla(esfera(), mat('#ff7a8a'), 0, -.45, .5, .6, .45, .8); abierta.add(lengua);
  feliz.castShadow = abierta.castShadow = false; abierta.visible = false;
  cabeza.add(feliz, abierta);
  return { feliz, abierta };
}
function brazo(cuerpo, s, manga, piel, x = .4, y = .36) {
  const g = new T.Group(); g.position.set(s * x, y, 0);
  g.add(malla(capsula(.095, .26), manga, s * .03, -.17, 0), malla(esfera(), piel, s * .04, -.4, 0, .115));
  cuerpo.add(g); return g;
}

const PELOS = [
  (c, m) => { for (const [x, y, z, r] of [[0, .42, .02, .33], [-.27, .34, .05, .22], [.27, .34, .05, .22], [-.13, .45, .24, .2], [.15, .45, .22, .2], [0, .25, -.27, .4]]) c.add(malla(esfera(), m, x, y, z, r)); },
  (c, m) => { c.add(malla(esfera(), m, 0, .17, -.1, .54, .47, .5), malla(esfera(), m, 0, .74, -.08, .2)); },
  (c, m) => { c.add(malla(esfera(), m, 0, .16, -.12, .53, .42, .48)); for (let i = -2; i <= 2; i++) { const p = malla(geo('pua', () => new T.ConeGeometry(.15, .42, 10)), m, i * .17, .56 - Math.abs(i) * .06, .02); p.rotation.z = -i * .3; c.add(p); } },
  (c, m) => { c.add(malla(esfera(), m, 0, .15, -.12, .55, .46, .5)); for (const s of [-1, 1]) c.add(malla(esfera(), m, s * .55, -.02, -.05, .2, .27, .2), malla(esfera(), m, s * .58, -.32, -.05, .13, .2, .13)); },
  (c, m) => { for (let i = -2; i <= 2; i++) c.add(malla(esfera(), m, 0, .5 - Math.abs(i) * .05, -i * .16, .11, .24, .13)); },
  (c, m) => { const f = malla(esfera(), m, .13, .36, .26, .36, .15, .2); f.rotation.z = -.35; c.add(malla(esfera(), m, 0, .16, -.1, .55, .46, .5), f); },
];

export const SOMBREROS = {
  comida(c) { c.add(malla(cilindro(.36, .36, .2), '#ffffff', 0, .52, 0)); for (const [x, z] of [[-.2, .08], [.2, .08], [0, -.15], [0, .16]]) c.add(malla(esfera(), '#ffffff', x, .75, z, .24)); },
  energia(c) { c.add(malla(geo('casco', () => new T.SphereGeometry(.56, 28, 14, 0, 7, 0, 1.5)), '#ffc21f', 0, .17, -.02), malla(cilindro(.6, .62, .06), '#ffc21f', 0, .24, .06), malla(caja(.13, .1, .9, .04), '#fff3c4', 0, .7, -.02, 1, 1, .7)); },
  salud(c) { c.add(malla(cilindro(.42, .38, .24), '#ffffff', 0, .55, 0), malla(caja(.2, .07, .05, .02), '#ff4a5e', 0, .56, .41), malla(caja(.07, .2, .05, .02), '#ff4a5e', 0, .56, .41)); },
  animo(c) { const g = new T.Group(); g.add(malla(geo('gorro', () => new T.ConeGeometry(.3, .72, 24)), '#ff4fa0', 0, .36, 0), malla(toro(.2, .035), '#ffe14d', 0, .24, 0), malla(esfera(), '#ffe14d', 0, .74, 0, .11)); g.children[1].rotation.x = Math.PI / 2; g.position.set(.1, .44, 0); g.rotation.z = -.2; c.add(g); },
};

export function crearNaufrago(nombre) {
  const r = azar(nombre), al = (l) => l[Math.floor(r() * l.length)];
  const especie = al(['humano', 'humano', 'humano', 'alien', 'robot', 'oso', 'conejo']);
  const piel = mat({ humano: al(['#ffd3b0', '#e8aa7a', '#b87447', '#7d4a2e', '#f7c39a']), alien: al(['#7ee081', '#6fd6e8', '#c39bff', '#ff9ecb']), robot: al(['#b9c6da', '#ffb36b', '#8fd3c8']), oso: al(['#a86b3f', '#f3ead9', '#5b4a44']), conejo: al(['#fff1f4', '#c9b2a4', '#a9b7d9']) }[especie], especie === 'robot' ? { metalness: .35, roughness: .35 } : {});
  const ropa = mat(al(['#ff5a5f', '#2f8dff', '#ffb01f', '#2fbf71', '#9b5cff', '#ff6fb1', '#16b8c4', '#f2f4ff']), { roughness: .7 });
  const detalle = mat(al(['#ffffff', '#ffe14d', '#26304f', '#ff8a3d']), { roughness: .6 });
  const pant = mat(al(['#2b3563', '#4b3a63', '#33504f', '#5c4033']), { roughness: .8 });
  const g = new T.Group(), cuerpo = new T.Group(), cabeza = new T.Group();
  cuerpo.position.y = .62; cabeza.position.y = 1; cuerpo.add(cabeza); g.add(cuerpo);
  const piernas = [-1, 1].map((s) => { const p = new T.Group(); p.position.set(s * .17, .42, 0); p.add(malla(capsula(.12, .16), pant, 0, -.14, 0), malla(esfera(), detalle, 0, -.33, .06, .155, .1, .2)); g.add(p); return p; });
  cuerpo.add(malla(esfera(), ropa, 0, .12, 0, .39, .44, .31), malla(toro(.2, .06), detalle, 0, .47, 0));
  cuerpo.children.at(-1).rotation.x = Math.PI / 2;
  const adorno = al(['botones', 'parche', 'franja', 'mochila']);
  if (adorno === 'botones') for (const y of [.02, .18, .32]) cuerpo.add(malla(esfera(), detalle, 0, y, .31 - Math.abs(y - .12) * .15, .04));
  if (adorno === 'parche') cuerpo.add(malla(esfera(), detalle, .14, .2, .26, .1, .1, .05));
  if (adorno === 'franja') { const f = malla(toro(.38, .045), detalle, 0, .1, 0, 1, .8, 1); f.rotation.x = Math.PI / 2; cuerpo.add(f); }
  if (adorno === 'mochila') cuerpo.add(malla(caja(.56, .6, .26, .1), detalle, 0, .16, -.34));
  const brazos = [-1, 1].map((s) => brazo(cuerpo, s, ropa, piel));
  if (especie === 'robot') cabeza.add(malla(caja(1, .88, .86, .24), piel), malla(caja(.8, .52, .1, .05), mat('#1b2140', { roughness: .15 }), 0, .02, .41), malla(cilindro(.12, .12, 1.12), detalle));
  else cabeza.add(malla(esfera(), piel, 0, 0, 0, .53, .5, .5));
  if (especie === 'robot') cabeza.children.at(-1).rotation.z = Math.PI / 2;
  const pelos = new T.Group(); cabeza.add(pelos);
  if (especie === 'humano') {
    al(PELOS)(pelos, mat(al(['#2a1a14', '#6b3a1e', '#e9b949', '#d9482b', '#eceaf5', '#ff5fa8', '#3aa0ff', '#111318']), { roughness: .75 }));
    for (const s of [-1, 1]) cabeza.add(malla(esfera(), piel, s * .52, -.02, 0, .1));
    cabeza.add(malla(esfera(), piel, 0, -.06, .5, .07));
    if (r() < .2) cabeza.add(malla(esfera(), mat('#3a2418'), -.08, -.13, .5, .11, .045, .05), malla(esfera(), mat('#3a2418'), .08, -.13, .5, .11, .045, .05));
  }
  if (especie === 'alien') for (const s of [-1, 1]) { const a = malla(cilindro(.025, .03, .35), piel, s * .2, .6, 0); a.rotation.z = -s * .35; pelos.add(a, malla(esfera(), mat('#ffe14d', { emissive: '#ffb800', emissiveIntensity: .8 }), s * .27, .78, 0, .09)); }
  if (especie === 'robot') pelos.add(malla(cilindro(.025, .025, .3), detalle, 0, .56, 0), malla(esfera(), mat('#ff4a5e', { emissive: '#ff2040' }), 0, .75, 0, .09));
  if (especie === 'oso') for (const s of [-1, 1]) pelos.add(malla(esfera(), piel, s * .37, .4, 0, .18), malla(esfera(), '#ffb9a8', s * .37, .4, .1, .1));
  if (especie === 'conejo') for (const s of [-1, 1]) { const o = malla(capsula(.11, .45), piel, s * .2, .72, 0); o.rotation.z = -s * .16; pelos.add(o); }
  if (especie === 'oso' || especie === 'conejo') cabeza.add(malla(esfera(), '#fff3e6', 0, -.14, .42, .2, .15, .13), malla(esfera(), NEGRO, 0, -.06, .55, .06, .045, .04));
  const tercer = especie === 'alien' && r() < .5;
  const o = especie === 'robot'
    ? [-1, 1].map((s) => { const q = malla(esfera(), mat('#66f7ff', { emissive: '#22e0ff' }), s * .19, .06, .47, .09, .11, .03); q.castShadow = false; const w = new T.Group(); w.position.copy(q.position); q.position.set(0, 0, 0); w.add(q); cabeza.add(w); return w; })
    : ojos(cabeza, { r: tercer ? .1 : .12, sep: tercer ? .24 : .19 });
  if (tercer) { const t = new T.Group(); o.push(ojos(t, { sep: 0, y: .2, z: .45, r: .1 })[0]); cabeza.add(t); }
  if (especie !== 'robot' && r() < .22) for (const s of [-1, 1]) cabeza.add(malla(toro(.15, .024), detalle, s * .19, .06, .53));
  if (especie !== 'robot') for (const s of [-1, 1]) cabeza.add(malla(esfera(), mat('#ff8f8f', { transparent: true, opacity: .5 }), s * .31, -.1, .41, .075, .045, .03));
  const casco = malla(esfera(), cristal, 0, .14, 0, .86); casco.castShadow = false; cabeza.add(casco);
  g.userData = { cuerpo, cabeza, brazos, piernas, ojos: o, boca: boca(cabeza, -.21, especie === 'robot' ? .47 : .5), casco, pelos, fase: r() * 9 };
  return g;
}
export function ponerOficio(p, rol) {
  const { cabeza, casco, pelos } = p.userData;
  casco.visible = false;
  if (rol !== 'animo') pelos.visible = false;
  SOMBREROS[rol](cabeza);
}

export function crearBip() {
  const g = new T.Group(), cuerpo = new T.Group(), cabeza = new T.Group();
  const metal = mat('#dfe5ee', { metalness: .45, roughness: .28 }), azul = mat('#2443b8', { roughness: .65 }), oro = mat('#ffc53a', { metalness: .6, roughness: .28 }), rojo = mat('#e2334a', { roughness: .8, side: T.DoubleSide });
  cuerpo.position.y = .62; cabeza.position.y = 1.12; cuerpo.add(cabeza); g.add(cuerpo);
  const piernas = [-1, 1].map((s) => { const p = new T.Group(); p.position.set(s * .2, .42, 0); p.add(malla(cilindro(.09, .09, .32), metal, 0, -.12, 0), malla(caja(.3, .2, .42, .09), '#1c2549', 0, -.32, .06)); g.add(p); return p; });
  cuerpo.add(malla(caja(.86, .84, .62, .24), azul, 0, .16, 0), malla(caja(.3, .7, .06, .03), '#f5f1e6', 0, .16, .3));
  for (const y of [-.05, .13, .31]) for (const s of [-1, 1]) cuerpo.add(malla(esfera(), oro, s * .22, y, .31, .05));
  for (const s of [-1, 1]) { cuerpo.add(malla(esfera(), oro, s * .46, .47, 0, .19, .09, .21)); for (let i = 0; i < 4; i++) cuerpo.add(malla(capsula(.022, .1), oro, s * (.38 + i * .06), .37, .13)); }
  cuerpo.add(malla(esfera(), oro, -.24, .4, .32, .075, .075, .03), malla(esfera(), '#ff4a5e', -.24, .4, .345, .04, .04, .02));
  const capa = malla(geo('capa', () => { const c = new T.CylinderGeometry(.5, .85, 1.25, 20, 4, true, Math.PI / 2, Math.PI); return c; }), rojo, 0, -.08, -.08, 1, 1, .7); cuerpo.add(capa);
  const brazos = [-1, 1].map((s) => brazo(cuerpo, s, azul, metal, .5, .36));
  cabeza.add(malla(cilindro(.16, .16, .2), oro, 0, -.48, 0), malla(caja(1.2, .92, .92, .3), metal), malla(caja(.98, .58, .12, .06), mat('#121a3d', { roughness: .1 }), 0, .05, .43));
  for (const s of [-1, 1]) { const o = malla(cilindro(.17, .17, .1), oro, s * .62, 0, 0); o.rotation.z = Math.PI / 2; cabeza.add(o); }
  const luz = mat('#7dfcff', { emissive: '#2ce5ff', emissiveIntensity: 1.3 });
  const oj = [-1, 1].map((s) => { const w = new T.Group(); w.position.set(s * .24, .08, .5); w.add(malla(esfera(), luz, 0, 0, 0, .12, .15, .03)); w.children[0].castShadow = false; cabeza.add(w); return w; });
  const cejas = [-1, 1].map((s) => { const c = malla(capsula(.03, .17), luz, s * .24, .29, .5); c.rotation.z = Math.PI / 2 - s * .2; c.castShadow = false; cabeza.add(c); return c; });
  const bigote = new T.Group(); bigote.position.set(0, -.27, .5);
  for (const s of [-1, 1]) { const b = malla(esfera(), mat('#f4f1ea', { roughness: .9 }), s * .17, 0, .02, .2, .085, .1); b.rotation.z = -s * .22; const p = malla(esfera(), mat('#f4f1ea', { roughness: .9 }), s * .37, .06, 0, .1, .055, .06); p.rotation.z = s * .75; bigote.add(b, p); }
  cabeza.add(bigote);
  const gorra = new T.Group(); gorra.position.y = .47; gorra.rotation.x = -.06;
  gorra.add(malla(cilindro(.5, .47, .2), '#1c2549'), malla(cilindro(.7, .5, .2), azul, 0, .19, -.02), malla(cilindro(.66, .7, .08), azul, 0, .32, -.02), malla(toro(.49, .035), oro, 0, .02, 0), malla(esfera(), oro, 0, .17, .57, .12, .12, .05));
  gorra.children[3].rotation.x = Math.PI / 2;
  const v = malla(cilindro(.5, .52, .05, 28), mat('#10142c', { roughness: .15 }), 0, -.07, .2, .92, 1, 1); v.rotation.x = .18; gorra.add(v); cabeza.add(gorra);
  g.userData = { cuerpo, cabeza, brazos, piernas, ojos: oj, cejas, bigote, capa, boca: null, fase: 0 };
  return g;
}

export function crearNebula() {
  const g = new T.Group(), cuerpo = new T.Group(), cabeza = new T.Group();
  const pelo = mat('#8a63e8', { roughness: .85 }), claro = mat('#f0e6ff', { roughness: .85 }), rosa = mat('#ff9ec7');
  cuerpo.position.y = .3; cabeza.position.set(0, .72, .08); cuerpo.add(cabeza); g.add(cuerpo);
  cuerpo.add(malla(esfera(), pelo, 0, .12, 0, .36, .42, .34), malla(esfera(), claro, 0, .1, .13, .24, .31, .24));
  const collar = malla(toro(.25, .055), mat('#ffb01f'), 0, .42, .03); collar.rotation.x = 1.45; cuerpo.add(collar, malla(esfera(), mat('#ffe14d', { metalness: .5, roughness: .25 }), 0, .34, .3, .085));
  for (const s of [-1, 1]) cuerpo.add(malla(esfera(), pelo, s * .28, -.17, .1, .19, .15, .25), malla(esfera(), claro, s * .27, -.23, .32, .1, .08, .1));
  const brazos = [-1, 1].map((s) => { const b = new T.Group(); b.position.set(s * .19, .22, .2); b.add(malla(capsula(.075, .24), pelo, 0, -.18, .05), malla(esfera(), claro, 0, -.38, .08, .1, .08, .12)); cuerpo.add(b); return b; });
  cabeza.add(malla(esfera(), pelo, 0, 0, 0, .47, .39, .4), malla(esfera(), claro, -.08, -.13, .29, .12, .09, .12), malla(esfera(), claro, .08, -.13, .29, .12, .09, .12), malla(esfera(), rosa, 0, -.07, .41, .045, .032, .03));
  for (const s of [-1, 1]) {
    const o = new T.Group(); o.position.set(s * .29, .34, 0); o.rotation.z = -s * .28;
    o.add(malla(geo('oreja', () => new T.ConeGeometry(.17, .36, 4)), pelo), malla(geo('oreja2', () => new T.ConeGeometry(.1, .24, 4)), rosa, 0, -.01, .07)); cabeza.add(o);
    for (const k of [-1, 0, 1]) { const b = malla(cilindro(.007, .007, .32, 6), '#ffffff', s * .33, -.12 + k * .05, .32); b.rotation.z = Math.PI / 2 + s * k * .2; b.castShadow = false; cabeza.add(b); }
    for (const k of [0, 1]) { const f = malla(esfera(), '#5f3cc0', s * (.02 + k * .09), .31 - k * .03, .27, .025, .09, .05); cabeza.add(f); }
  }
  const oj = ojos(cabeza, { sep: .175, y: .05, z: .345, r: .115, iris: '#1d2b12', parpado: pelo });
  for (const o of oj) o.children[0].material = mat('#d8ff5a', { roughness: .2 });
  const cola = []; let padre = cuerpo;
  for (let i = 0; i < 6; i++) { const t = new T.Group(); t.position.set(i ? 0 : .22, i ? .15 : -.15, i ? 0 : -.2); t.add(malla(esfera(), i > 4 ? claro : pelo, 0, .08, 0, .09, .13, .09)); padre.add(t); cola.push(t); padre = t; }
  g.userData = { cuerpo, cabeza, brazos, ojos: oj, cola, boca: boca(cabeza, -.17, .4), fase: 3 };
  g.userData.boca.feliz.scale.setScalar(.55); g.userData.boca.abierta.scale.set(.065, .05, .04);
  return g;
}

export function crearBicho(color) {
  const g = new T.Group(), cabeza = new T.Group(), piel = mat(color, { roughness: .35 });
  cabeza.position.y = .85; g.add(cabeza);
  cabeza.add(malla(esfera(), piel, 0, 0, 0, .66, .62, .55));
  for (const [x, y, r] of [[-.35, .35, .1], [.4, .25, .13], [.1, .5, .08]]) cabeza.add(malla(esfera(), mat('#ffffff', { transparent: true, opacity: .3 }), x, y, .33, r, r, .05));
  const tent = [];
  for (let i = 0; i < 6; i++) { let p = g; const c = []; for (let k = 0; k < 4; k++) { const t = new T.Group(); t.position.set(k ? 0 : (i - 2.5) * .2, k ? -.17 : .5, k ? 0 : .12 + (i % 2) * .18); t.add(malla(esfera(), piel, 0, -.07, 0, .13 - k * .02, .14, .13 - k * .02)); p.add(t); c.push(t); p = t; } tent.push(c); }
  g.userData = { cabeza, tent, ojos: ojos(cabeza, { r: .2, sep: .24, y: .08, z: .47 }), boca: boca(cabeza, -.24, .54), fase: 1 };
  return g;
}

export function animar(p, t, modo = 'quieto', hablando = false) {
  const u = p.userData, f = t + u.fase, s = Math.sin;
  const parpadea = (f % 3.7) < .13 ? .1 : 1;
  for (const o of u.ojos) o.scale.y = parpadea;
  if (u.boca) { u.boca.abierta.visible = hablando; u.boca.feliz.visible = !hablando; if (hablando) u.boca.abierta.scale.y = .03 + .06 * Math.abs(s(t * 13) * s(t * 7.3)); }
  if (u.tent) { u.cabeza.position.y = .85 + s(f * 3) * .06; u.cabeza.rotation.z = s(f * 2) * .12; u.tent.forEach((c, i) => c.forEach((x, k) => { x.rotation.z = s(f * 4 + i + k * .8) * .35; })); return; }
  u.cuerpo.scale.set(1 - s(f * 2.2) * .012, 1 + s(f * 2.2) * .018, 1);
  u.cabeza.rotation.set(s(f * .9) * .04, s(f * .6) * .16, s(f * .75) * .05);
  if (hablando) { u.cabeza.rotation.x += s(t * 9) * .06; u.cabeza.rotation.z += s(t * 5) * .06; }
  if (u.cola) { u.cola.forEach((c, i) => { c.rotation.z = -.28 + s(f * 1.7 - i * .5) * .24; }); return; }
  const [a, b] = u.brazos, [l, r] = u.piernas;
  a.rotation.set(s(f * 1.8) * .08, 0, -.22); b.rotation.set(-s(f * 1.8) * .08, 0, .22); l.rotation.x = r.rotation.x = 0; u.cuerpo.rotation.set(0, 0, 0); u.cuerpo.position.y = .62;
  if (u.capa) u.capa.rotation.x = .06 + s(f * 1.5) * .04;
  if (u.bigote) { u.bigote.rotation.z = hablando ? s(t * 14) * .07 : 0; u.bigote.scale.y = hablando ? 1 + Math.abs(s(t * 12)) * .35 : 1; u.cejas.forEach((c) => { c.position.y = .29 + (hablando ? Math.abs(s(t * 6)) * .04 : 0); }); if (hablando) { b.rotation.set(-1 + s(t * 4) * .4, 0, .7 + s(t * 3) * .4); a.rotation.z = -.7; } return; }
  if (modo === 'flota') { a.rotation.z = -1.5 + s(t * 6) * .4; b.rotation.z = 1.5 - s(t * 6) * .4; l.rotation.x = s(t * 5) * .5; r.rotation.x = -s(t * 5) * .5; }
  if (modo === 'camina') { l.rotation.x = s(t * 11) * .7; r.rotation.x = -s(t * 11) * .7; a.rotation.x = -s(t * 11) * .7; b.rotation.x = s(t * 11) * .7; }
  if (modo === 'habla') { b.rotation.set(-.9 + s(t * 5) * .4, 0, .5); }
  if (modo === 'baila') { u.cuerpo.rotation.z = s(t * 7) * .18; u.cuerpo.position.y = .62 + Math.abs(s(t * 7)) * .08; a.rotation.z = -2.2 + s(t * 7) * .7; b.rotation.z = 2.2 + s(t * 7) * .7; l.rotation.x = s(t * 7) * .3; }
  if (modo === 'saluda' || modo === 'salta') b.rotation.z = 2.5 + s(t * 11) * .35;
  if (modo === 'salta') a.rotation.z = -2.5;
  if (modo === 'susto') { a.rotation.z = -2.7 + s(t * 20) * .2; b.rotation.z = 2.7 - s(t * 20) * .2; u.cabeza.rotation.z = s(t * 25) * .07; }
}
