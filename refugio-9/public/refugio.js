// El interior del búnker: seis salas y hasta 120 personas, 20 por sala, trabajando.
// Cada sala y cada persona se dibuja en 3D una sola vez; después solo se mueven sus fotos. Así caben muchos sin trabarse.
import * as T from 'three';
import { mat, malla, esfera, caja, cilindro, toro, capsula, animar } from './personajes.js';

const { sin, abs, PI, min, max } = Math, CW = 112, CH = 154, MAXIMO = 120; // tamaño de cada postura; cada persona tiene su foto con 4
const ORDEN = ['medico', 'chef', 'obrero', 'guerra', 'campo', 'musica'];
const RECTA = (i) => ({ x: 46 + (i % 2) * 500, y: 318 + Math.floor(i / 2) * 308, w: 488, h: 300 });
// Sitio de cada persona: [x, fila, alto, cuánto sube]. Con hasta 8 van grandes; con más se aprietan en tres filas
const VITAL = { medico: ['❤️', 'SALUD'], chef: ['🥫', 'COMIDA'], obrero: ['⚡', 'ENERGÍA'], guerra: ['🛡️', 'DEFENSA'], campo: ['🌿', 'COSECHA'], musica: ['😄', 'ÁNIMO'] };
const POCOS = [[.15, 2], [.39, 2], [.63, 2], [.87, 2], [.27, 1], [.51, 1], [.75, 1], [.93, 1]].map(([a, f]) => [a, f, f > 1 ? 180 : 154, f > 1 ? 22 : 62]);
const MUCHOS = [...Array(20)].map((_, i) => i < 7 ? [.075 + i * .142, 2, 138, 24] : i < 14 ? [.05 + (i - 7) * .15, 1, 126, 58] : [.1 + (i - 14) * .16, 0, 116, 90]);
const COLOR = { medico: ['#9fc9c4', '#5c8a86'], chef: ['#e0a765', '#8a5432'], obrero: ['#8b97a8', '#4b5563'], guerra: ['#7d8d6a', '#454f3a'], campo: ['#a58bc9', '#4d3a2a'], musica: ['#d98a8f', '#7a3f4a'] };
const gira = (m, x = 0, y = 0, z = 0) => { m.rotation.set(x, y, z); return m; };

const MUEBLES = {
  medico: (g) => { for (const x of [-2, 2.05]) g.add(malla(caja(1.5, .22, .9), '#e9eef2', x, .62, -.75), malla(caja(1.5, .2, .92), '#4aa39a', x, .8, -.7), malla(caja(.4, .2, .6, .08), '#ffffff', x - .5, .95, -.75), malla(caja(.1, 1.2, .9), '#c5d0d6', x - .8, .6, -.75)); g.add(malla(caja(1.3, 1.1, .3), '#f4f7f8', 0, 2.1, -1.35), malla(caja(.2, .7, .1), '#d23c4b', 0, 2.1, -1.18), malla(caja(.7, .2, .1), '#d23c4b', 0, 2.1, -1.18)); for (let i = 0; i < 4; i++) g.add(malla(cilindro(.09, .09, .28), ['#d23c4b', '#f2b632', '#4aa39a', '#6f7fd0'][i], 1.2 + i * .32, 2.05, -1.25)); g.add(malla(caja(1.5, .08, .4), '#c5d0d6', 1.68, 1.87, -1.25)); },
  chef: (g) => { g.add(malla(caja(1.7, 1.1, .8), '#5b6670', -1.7, .55, -1), malla(caja(1.75, .08, .85), '#2b3238', -1.7, 1.13, -1), malla(cilindro(.36, .32, .42), '#c23b3b', -2.05, 1.38, -1), malla(cilindro(.38, .38, .06), '#8f2626', -2.05, 1.62, -1), malla(caja(.9, .5, .05), mat('#ff9b45', { emissive: '#ff7a20', emissiveIntensity: .8 }), -1.7, .55, -.58), malla(caja(2.4, 1, .7), '#a06a3c', 1.6, .5, -1.05), malla(caja(2.5, .1, .8), '#d8b07a', 1.6, 1.03, -1.05)); for (let k = 0; k < 2; k++) { g.add(malla(caja(2.6, .08, .4), '#7a4b2a', 1.4, 1.85 + k * .62, -1.3)); for (let i = 0; i < 6; i++) g.add(malla(cilindro(.13, .13, .32), ['#d23c4b', '#f2b632', '#5c9a4a', '#e8e0cc'][(i + k) % 4], .35 + i * .42, 2.05 + k * .62, -1.3)); } g.add(malla(esfera(), '#e39a4a', 1.2, 1.2, -1, .25, .16, .2), malla(esfera(), '#d8c9a0', 2, 1.18, -1, .2, .13, .2)); },
  obrero: (g) => { g.add(malla(caja(1.9, 1.2, .9), '#d79a2b', -1.7, .75, -1), malla(cilindro(.42, .42, .3), '#3b444c', -1.7, .85, -.5), gira(malla(toro(.42, .06), '#20262b', -1.7, .85, -.36)), malla(cilindro(.1, .1, 1.5), '#3b444c', -2.3, 2, -1.1), malla(caja(2.2, 1.3, .08), '#7a5636', 1.5, 2.05, -1.42), malla(caja(2.4, .9, .7), '#6b4a30', 1.5, .45, -1.05), malla(caja(2.5, .1, .8), '#9a7048', 1.5, .93, -1.05)); g.children[1].rotation.x = PI / 2; for (let i = 0; i < 5; i++) g.add(gira(malla(caja(.09, .7, .06, .02), ['#c9d2d8', '#d23c4b'][i % 2], .8 + i * .36, 2.05, -1.35), 0, 0, (i % 2 ? 1 : -1) * .15)); for (const [x, y, s] of [[-.4, 2.35, .4], [.1, 2.7, .26]]) g.add(malla(toro(s, .1), '#8b97a8', x, y, -1.38)); },
  guerra: (g) => { for (let k = 0; k < 3; k++) for (let i = 0; i < 4 - k; i++) g.add(malla(capsula(.18, .4), '#b8a47a', -2.5 + i * .72 + k * .36, .18 + k * .32, -.95)); for (const m of g.children) m.rotation.z = PI / 2; g.add(malla(caja(2.3, 1, .7), '#4b553c', 1.6, .5, -1.05)); for (const [x, c] of [[1, '#5fe08a'], [1.95, '#5fb8e0']]) g.add(malla(caja(.8, .62, .4), '#262d22', x, 1.35, -1.1), malla(caja(.64, .44, .05), mat(c, { emissive: c, emissiveIntensity: .7 }), x, 1.36, -.89)); g.add(malla(caja(2.2, 1.2, .06), '#17233d', -1.4, 2.2, -1.42), malla(esfera(), mat('#e8eeff', { emissive: '#c8d8ff', emissiveIntensity: .8 }), -.8, 2.45, -1.38, .17, .17, .03)); for (const x of [-2.5, -1.4, -.3]) g.add(malla(caja(.1, 1.3, .12), '#5d6b4a', x, 2.2, -1.36)); g.add(malla(cilindro(.1, .1, 1.6), '#8b97a8', .3, 2.7, -.9), malla(caja(.4, .28, .36), '#8b97a8', .3, 1.95, -.8)); },
  campo: (g) => { for (const [x, n] of [[-1.7, 5], [1.7, 5]]) { g.add(malla(caja(2.6, .6, .8), '#8a5a34', x, .3, -1), malla(caja(2.4, .1, .65), '#3a2418', x, .62, -1)); for (let i = 0; i < n; i++) { const a = x - 1 + i * .5, h = .32 + (i % 3) * .1; g.add(malla(capsula(.03, h), '#3f8f4a', a, .8 + h / 2, -1), malla(esfera(), '#57b35c', a - .1, .85 + h, -1, .17, .1, .1), malla(esfera(), '#4aa352', a + .12, .95 + h, -1, .17, .1, .1)); if (x < 0) g.add(malla(esfera(), '#e0453a', a + .06, .8 + h * .7, -.86, .09)); } g.add(malla(caja(2.2, .1, .3), '#2b3238', x, 2.85, -1), malla(caja(2.1, .05, .24), mat('#ff9bf0', { emissive: '#ff6be0', emissiveIntensity: 1 }), x, 2.78, -1)); } g.add(malla(cilindro(.3, .26, .45), '#4aa3c9', 0, .24, -.9)); },
  musica: (g) => { g.add(malla(caja(2.5, .5, .9, .15), '#8a3f7a', -1.5, .4, -.95), malla(caja(2.5, .9, .3, .14), '#a04c8e', -1.5, .9, -1.3), malla(caja(.35, .75, .9, .14), '#a04c8e', -2.7, .5, -.95), malla(caja(.35, .75, .9, .14), '#a04c8e', -.3, .5, -.95), malla(caja(1.1, 1.5, .7), '#6b4226', 1.1, .75, -1.1), malla(cilindro(.3, .3, .05), '#20262b', 1.1, 1.05, -.74), malla(esfera(), '#e39a4a', 2.35, .6, -1.1, .34, .42, .14), malla(esfera(), '#e39a4a', 2.35, 1.05, -1.1, .25, .3, .13), malla(caja(.12, 1, .08), '#5a3420', 2.35, 1.7, -1.1)); g.children[5].rotation.x = PI / 2; for (let i = 0; i < 13; i++) g.add(malla(esfera(), mat(['#ffd76a', '#ff7b9a', '#7be0ff', '#8ff0bd'][i % 4], { emissive: ['#ffb52e', '#ff4f7d', '#3fc0ff', '#35b877'][i % 4], emissiveIntensity: 1 }), -2.8 + i * .47, 2.8 - sin(i / 12 * PI * 3) ** 2 * .3, -1.3, .085)); },
};
const UTIL = {
  medico: () => [malla(caja(.26, .22, .14), '#ffffff', 0, -.12, .06), malla(caja(.05, .14, .02, .01), '#d23c4b', 0, -.12, .14), malla(caja(.14, .05, .02, .01), '#d23c4b', 0, -.12, .14)],
  chef: () => [malla(capsula(.025, .4), '#c9d2d8', 0, -.2, .05), malla(esfera(), '#c9d2d8', 0, -.45, .05, .1, .06, .08)],
  obrero: () => [malla(caja(.08, .5, .05, .02), '#c9d2d8', 0, -.2, .06), malla(caja(.24, .12, .06, .02), '#c9d2d8', 0, -.46, .06)],
  guerra: () => [malla(cilindro(.05, .08, .32), '#f2b632', 0, -.16, .08), malla(esfera(), mat('#fff6c0', { emissive: '#ffe890' }), 0, -.33, .08, .09, .04, .09)],
  campo: () => [malla(cilindro(.13, .15, .24), '#4aa3c9', 0, -.18, .06), malla(capsula(.025, .22), '#4aa3c9', .17, -.14, .06)],
  musica: () => [malla(capsula(.03, .24), '#20262b', 0, -.12, .08), malla(esfera(), '#8b97a8', 0, -.3, .08, .085)],
};

// El mundo de fuera: sitio de cada lugar del mapa [x, z] y su maqueta
const SITIOS = [[-1.1, .9], [-3.1, .2], [-2.3, -1.9], [0, -2.5], [2.4, -1.8], [3.3, .3]];
const arbol = (x, z, e = 1) => [malla(cilindro(.05 * e, .07 * e, .25 * e), '#5a3a26', x, .12 * e, z), malla(new T.ConeGeometry(.24 * e, .5 * e, 9), '#3f7d5c', x, .42 * e, z), malla(new T.ConeGeometry(.18 * e, .4 * e, 9), '#e9f3fb', x, .66 * e, z)];
const casita = (x, z, c, a = .6, h = .42) => [malla(caja(a, h, .5), c, x, h / 2, z), malla(caja(a + .1, .1, .6), '#f4f9ff', x, h + .04, z), malla(caja(.12, .2, .03, .01), mat('#ffd98a', { emissive: '#ffb84a', emissiveIntensity: .8 }), x, .16, z + .26)];
const MAQUETAS = [
  () => [[-.4, .1], [0, -.2], [.4, .12], [.15, .3], [-.2, .35]].flatMap(([x, z], i) => arbol(x, z, 1 + (i % 2) * .3)),
  () => [...casita(-.2, -.15, '#c94f45', .6), malla(caja(.95, .07, .5), '#f2b632', .35, .62, .15), malla(cilindro(.03, .03, .6), '#8b97a8', .7, .3, .2), malla(caja(.16, .34, .14), '#d23c4b', .3, .17, .25)],
  () => [malla(cilindro(.8, .8, .04), mat('#79c4e8', { roughness: .2 }), 0, .03, 0), malla(cilindro(.13, .13, .05), '#22557a', .15, .05, .1), malla(caja(.3, .28, .3), '#a06a3c', -.35, .18, -.15), ...arbol(.65, -.5)],
  () => [malla(caja(1, .85, .55), '#eef3f6', 0, .42, 0), malla(caja(1.1, .1, .65), '#ffffff', 0, .88, 0), malla(caja(.12, .36, .05, .01), '#d23c4b', 0, .55, .3), malla(caja(.36, .12, .05, .01), '#d23c4b', 0, .55, .3)],
  () => [...casita(-.45, 0, '#8fb0d8', .5), ...casita(.2, -.3, '#e0a765', .5, .55), ...casita(.55, .25, '#a58bc9', .45)],
  () => [malla(cilindro(.17, .27, 1.3), '#f4f4f0', 0, .65, 0), malla(cilindro(.215, .235, .22), '#d23c4b', 0, .6, 0), malla(cilindro(.18, .195, .2), '#d23c4b', 0, 1.05, 0), malla(esfera(), mat('#fff2b0', { emissive: '#ffe070', emissiveIntensity: 1 }), 0, 1.42, 0, .17), malla(new T.ConeGeometry(.24, .22, 12), '#8f2626', 0, 1.62, 0)],
];

export function crearRefugio(lienzo, { encargar, imprimir, posturas, crear, quitar, anchoLienzo }) {
  const x = lienzo.getContext('2d', { alpha: false });
  const N = anchoLienzo() > 800 ? 1.5 : 1.2; // más detalle en pantallas grandes
  const lamina = (e) => { const c = document.createElement('canvas'); c.width = Math.round(CW * 2 * e); c.height = Math.round(CH * 2 * e); return c; };
  const salas = ORDEN.map((o, i) => ({ o, r: RECTA(i), img: null, nombre: '', verbo: '' })), gente = new Map();
  let est = null, foco = null, golpeEn = 0, alarma = null, globos = [], cam = { s: 1, x: 0, y: 0 }, meta = { ...cam }, visible = false, lugares = [], mapa = { ver: false, n: -1, img: null, sitios: [], viaja: 0 };

  // Luz común para salas y muñecos
  const escenario = () => { const s = new T.Scene(), l = new T.DirectionalLight('#fff0d8', 1.9), l2 = new T.DirectionalLight('#8fb4ff', .5); l.position.set(-2, 4, 5); l2.position.set(4, 2, 3); s.add(l, l2, new T.HemisphereLight('#fff4e4', '#5a4a5a', 1.7)); return s; };
  const S = escenario(), camM = new T.PerspectiveCamera(20, CW / CH, .1, 30); camM.position.set(0, 1.75, 8); camM.lookAt(0, 1.24, 0);
  const camS = new T.PerspectiveCamera(27, 488 / 300, .1, 40); camS.position.set(0, 2.15, 8.3); camS.lookAt(0, 1.62, -.6);
  function pintarSala(s) {
    const w = min(anchoLienzo(), 988), h = Math.round(w * 300 / 488), e = escenario(), g = new T.Group(), [pared, suelo] = COLOR[s.o];
    e.add(malla(caja(6.8, 4.2, .1, .01), pared, 0, 1.9, -1.55), malla(caja(6.8, .1, 4, .01), suelo, 0, -.05, .2), malla(caja(.1, 4.2, 4, .01), suelo, -3.35, 1.9, .2), malla(caja(.1, 4.2, 4, .01), suelo, 3.35, 1.9, .2), malla(caja(6.8, .16, .12, .01), suelo, 0, .1, -1.46), malla(caja(6.8, .12, .12, .01), suelo, 0, 3.2, -1.46));
    MUEBLES[s.o](g); e.add(g); const luz = new T.PointLight('#ffd9a0', 9, 9, 1.6); luz.position.set(0, 3, 1); e.add(luz);
    s.img = document.createElement('canvas'); s.img.width = w; s.img.height = h; imprimir(e, camS, w, h, s.img.getContext('2d'), 0, 0, w, h);
    s.peq = document.createElement('canvas'); s.peq.width = w >> 1; s.peq.height = h >> 1; const c = s.peq.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(s.img, 0, 0, w >> 1, h >> 1);
  }
  salas.forEach((s) => encargar(() => pintarSala(s)));
  // El mapa se dibuja una vez por cada lugar descubierto
  const camP = new T.PerspectiveCamera(30, 988 / 608, .1, 60); camP.position.set(0, 7.6, 11.2); camP.lookAt(0, .1, -.4);
  function pintarMapa(n) {
    const w = min(anchoLienzo(), 988), h = Math.round(w * 608 / 988), e = escenario(), g = new T.Group(); e.background = new T.Color('#1c3357');
    g.add(malla(cilindro(5.6, 5, .7), '#dcebf8', 0, -.36, -.4), malla(cilindro(5.05, 4.1, .9), '#6d5a52', 0, -1.1, -.4), malla(cilindro(.5, .62, .3), '#5d6b7a', .9, .12, 2), malla(esfera(), '#8b97a8', .9, .27, 2, .44, .26, .44), malla(cilindro(.05, .05, .8), '#c9d2d8', 1.35, .5, 1.85), malla(esfera(), mat('#ff5a4a', { emissive: '#ff3020', emissiveIntensity: 1 }), 1.35, .95, 1.85, .09));
    for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2 + .2; g.add(...arbol(Math.cos(a) * 4.75, -.4 + sin(a) * 4.6, .8 + (i % 3) * .25)); }
    let de = [.9, 1.6]; SITIOS.forEach(([a, b], i) => { // camino y lugares; lo que falta sigue bajo la niebla
      if (i <= n) for (let q = 1; q < 7; q++) g.add(malla(esfera(), i < n ? '#e39a4a' : '#9fb4cc', de[0] + (a - de[0]) * q / 7, .02, de[1] + (b + .45 - de[1]) * q / 7, .07, .03, .07)); de = [a, b + .45];
      const m = new T.Group(); m.position.set(a, 0, b); if (i < n) m.add(...MAQUETAS[i]()); else for (const [u, v, q] of [[-.4, 0, .4], [.05, .1, .5], [.45, -.05, .38], [0, -.3, .42]]) m.add(malla(esfera(), i === n ? '#c5d6ea' : '#8fa5c2', u, .32, v, q, q * .7, q)); g.add(m);
    });
    e.add(g); const c = document.createElement('canvas'); c.width = w; c.height = h; imprimir(e, camP, w, h, c.getContext('2d'), 0, 0, w, h); e.traverse((m) => { if (m.isMesh && m.geometry.type === 'ConeGeometry') m.geometry.dispose(); });
    const v = new T.Vector3(), donde = (a, y, b) => { v.set(a, y, b).project(camP); return [46 + (v.x + 1) * 494, 552 + (1 - v.y) * 304]; }; camP.updateMatrixWorld();
    mapa.img = c; mapa.sitios = SITIOS.map(([a, b]) => donde(a, 0, b + .55)); mapa.casa = donde(.9, 0, 2.5);
  }
  const pedirMapa = (n) => { if (n === mapa.n) return; mapa.n = n; encargar(() => pintarMapa(mapa.n)); };
  function verMapa(t, dt) {
    x.fillStyle = '#1c3357'; x.fillRect(46, 552, 988, 608); if (!mapa.img) return; x.drawImage(mapa.img, 46, 552, 988, 608); x.textAlign = 'center';
    const rotulo = (tx, a, b, c) => { x.font = '25px B'; const an = x.measureText(tx).width + 22; x.fillStyle = '#0b1428e0'; x.beginPath(); x.roundRect(a - an / 2, b, an, 36, 12); x.fill(); x.fillStyle = c; x.fillText(tx, a, b + 27); };
    rotulo('REFUGIO 9', ...mapa.casa, '#ffd76a'); mapa.sitios.forEach(([a, b], i) => rotulo(i < mapa.n ? `${lugares[i]?.icono} ${lugares[i]?.nombre}` : i === mapa.n ? '❓ SIGUIENTE' : '🔒', a, b, i < mapa.n ? '#8ff0bd' : '#cfe0ff'));
    if (mapa.viaja > 0 && mapa.n > 0) { mapa.viaja = max(0, mapa.viaja - dt); const q = mapa.viaja / 3, [a, b] = mapa.sitios[mapa.n - 1], [c, d] = mapa.casa; x.font = '58px B'; x.fillText('🛷', a + (c - a) * (1 - q), b + (d - b) * (1 - q) - 14 - abs(sin(t * 9)) * 9); }
    const id = est?.clima?.id; if (id === 'niebla') { x.fillStyle = `rgba(200,215,235,${.3 + sin(t) * .06})`; x.fillRect(46, 552, 988, 608); } if (id === 'tormenta' && t % 7 < .5) { x.fillStyle = `rgba(255,255,255,${.16 * sin(t % 7 / .5 * PI)})`; x.fillRect(46, 552, 988, 608); } if (id === 'aurora') for (let i = 0; i < 3; i++) { x.fillStyle = ['#5fffc030', '#8f7bff30', '#5fb8ff30'][i]; x.fillRect(46, 566 + i * 30 + sin(t + i) * 10, 988, 34); }
    if (id !== 'sol') { x.fillStyle = '#ffffffd0'; for (let i = 0; i < 46; i++) { const y = (i * 71 + t * (60 + i % 5 * 22)) % 608; x.fillRect(46 + (i * 137 + sin(t + i) * 18 + 988) % 984, 552 + y, 3 + i % 3, 3 + i % 3); } }
  }

  function retratar(p) { // cuatro posturas: trabajo 1, trabajo 2, fiesta, de pie
    const m = crear(p.u, p.motivo), util = new T.Group(); util.position.set(0, -.3, .06); util.add(...UTIL[p.o]()); m.brazos[1].c.add(util);
    m.g.rotation.y = p.giro; S.add(m.g); m.fase = 0; m.animo = p.im % 3 ? 'normal' : 'feliz';
    const P = [['trabaja', 0], ['trabaja', 1], ['fiesta', 0], ['quieto', 0]]; p.foto = lamina(N); p.mini = lamina(N / 2); // la mitad se usa de lejos
    posturas(S, camM, Math.round(CW * N), Math.round(CH * N), (i) => { [m.modo, m.pose] = P[i]; if (i === 2) m.animo = 'feliz'; util.visible = i < 2; animar(m, 1.05, 9); }, [p.foto, p.mini]);
    quitar(m); p.listo = true;
  }
  const sitio = (o) => { const usados = new Set([...gente.values()].filter((p) => p.o === o).map((p) => p.lugar)); let i = 0; while (usados.has(i)) i++; return i; };
  const decir = (p, texto, seg = 2.6, color = '#fff') => { globos = globos.filter((g) => g.p !== p); globos.push({ p, texto, t: seg, color }); if (globos.length > 7) globos.shift(); };
  const corto = (t, n) => (t.length > n ? t.slice(0, n - 1) + '…' : t);

  const api = {
    get visible() { return visible; },
    salas(l) { for (const d of l) { const s = salas.find((q) => q.o === d.oficio); s.nombre = d.sala; s.verbo = d.verbo; } },
    estado(d) { est = d; pedirMapa(d.lugar ?? 0); },
    lugares(l) { lugares = l; },
    verMapa(viaja) { api.ver(); mapa.ver = true; mapa.viaja = viaja ? 3 : 0; },
    encargo(u, d) { const p = gente.get(u); if (p) { p.palabra = d.ahora; p.van = d.lleva; p.nivel = d.nivel; } },
    gente(l) {
      const hay = new Set(l.map((d) => d.usuario)), nuevos = l.filter((d) => !gente.has(d.usuario)).length;
      for (const [u, p] of gente) if (!hay.has(u)) gente.delete(u);
      for (const d of l) {
        let p = gente.get(d.usuario);
        if (!p) { const lugar = sitio(d.oficio); p = { u: d.usuario, motivo: d.motivo, o: d.oficio, lugar, x: nuevos < 9 && gente.size ? -.12 - nuevos * .05 : null, giro: lugar % 2 ? -.32 : .32, im: gente.size, salto: 0, extra: 0, cabe: lugar < 20 && gente.size < MAXIMO }; gente.set(d.usuario, p); if (p.cabe) encargar(() => gente.get(p.u) === p && retratar(p)); }
        p.fuera = d.fuera; p.aprendiz = d.aprendiz; p.hechas = d.hechas; p.palabra = d.palabra; p.van = d.van; p.nivel = d.nivel; p.jefe = d.jefe;
      }
      for (const o of ORDEN) { const g = [...gente.values()].filter((p) => p.o === o), plan = g.some((p) => p.lugar > 7) ? MUCHOS : POCOS; for (const p of g) { [p.tx, p.fila, p.alto, p.sube] = plan[p.lugar % 20]; p.x ??= p.tx; } }
    },
    ver(o = null) { mapa.ver = false; visible = true; foco = o; if (o) { const r = salas.find((s) => s.o === o).r, s = 988 / r.w; meta = { s, x: 46 - r.x * s, y: 552 - r.y * s }; } else meta = { s: 1, x: 0, y: 0 }; if (!lienzo.classList.contains('on')) cam = { ...meta }; lienzo.classList.add('on'); },
    salir() { visible = mapa.ver = false; alarma = null; },
    ocultar() { lienzo.classList.remove('on'); },
    alarma(d) { alarma = d; },
    trabaja(u, texto) { const p = gente.get(u); if (p) { p.extra = 2.4; p.salto = 1; decir(p, texto, 2, '#8ff0bd'); } },
    habla(u, texto) { const p = gente.get(u); if (p) decir(p, corto(texto, 24), 3.4); },
    fiesta() { golpeEn = 2.6; },
    pintar(t, dt) {
      const k = lienzo.width / 1080, a = 1 - Math.exp(-dt * 5); for (const q of ['s', 'x', 'y']) cam[q] += (meta[q] - cam[q]) * a; golpeEn = max(0, golpeEn - dt);
      x.setTransform(k, 0, 0, k, 0, 0); x.fillStyle = '#17110f'; x.fillRect(0, 0, 1080, 1920); x.setTransform(k * cam.s, 0, 0, k * cam.s, k * cam.x, k * cam.y); x.imageSmoothingQuality = 'low'; // «medium» obliga a la gráfica a rehacer cada foto en cada cuadro
      if (mapa.ver) { x.setTransform(k, 0, 0, k, 0, 0); return verMapa(t, dt); }
      x.textAlign = 'center'; const oscuro = est?.puestos.find((q) => q.oficio === 'obrero')?.vital < 25;
      const porSala = new Map(ORDEN.map((o) => [o, []])); for (const p of gente.values()) porSala.get(p.o).push(p);
      for (const s of salas) {
        const { r } = s, y1 = r.y * cam.s + cam.y; if ((foco && foco !== s.o && cam.s > 1.7) || y1 > 1300 || y1 + r.h * cam.s < 250 || r.x * cam.s + cam.x > 1080 || (r.x + r.w) * cam.s + cam.x < 0) continue;
        x.save(); x.beginPath(); x.rect(r.x, r.y, r.w, r.h); x.clip();
        const lejos = k * cam.s < .75; if (s.img) x.drawImage(lejos && r.w * k * cam.s < s.img.width * .7 ? s.peq : s.img, r.x, r.y, r.w, r.h);
        const l = porSala.get(s.o), arde = alarma?.oficio === s.o;
        for (const fila of [0, 1, 2]) for (const p of l) {
          if (p.fila !== fila || p.fuera || !p.listo) continue;
          const anda = abs(p.tx - p.x) > .01; p.x += Math.sign(p.tx - p.x) * min(abs(p.tx - p.x), dt * .42); p.salto = max(0, p.salto - dt * 2.2); p.extra = max(0, p.extra - dt);
          const vel = p.extra || arde ? 7 : 2.4, f = anda ? 3 : golpeEn ? 2 : ((t * vel + p.im * .77) | 0) % 9 === 8 && !arde ? 3 : ((t * vel + p.im * .77) | 0) % 2, h = p.alto, w = h * CW / CH, suelo = r.y + r.h - p.sube, im = h * k * cam.s < CH * N * .62 ? p.mini : p.foto, cw = im.width / 2, ch = im.height / 2;
          const bote = anda ? abs(sin(t * 11 + p.im)) * 9 : golpeEn ? abs(sin(t * 9 + p.im)) * 16 : sin(p.salto * PI) * 26 + abs(sin(t * vel * 1.57 + p.im)) * 3;
          x.drawImage(im, f % 2 * cw, (f >> 1) * ch, cw, ch, r.x + p.x * r.w - w / 2, suelo - h - bote, w, h);
          p.px = r.x + p.x * r.w; p.py = suelo - h + 14;
        }
        if (arde) { const q = .17 + .07 * sin(t * 3.5); x.fillStyle = `rgba(255,40,20,${q})`; x.fillRect(r.x, r.y, r.w, r.h); x.fillStyle = '#fff'; x.font = '46px B'; for (let i = 0; i < 5; i++) { const z = (t * .5 + i * .2) % 1; x.globalAlpha = 1 - z; x.fillText(alarma.icono, r.x + 60 + i * 92 + sin(t * 3 + i) * 12, r.y + r.h - 40 - z * 190); } x.globalAlpha = 1; }
        const d = est?.puestos.find((q) => q.oficio === s.o), v = d?.vital ?? 60, mal = v < 25;
        if (oscuro) { x.fillStyle = `rgba(4,8,30,${.36 + sin(t * 1.4) * .05})`; x.fillRect(r.x, r.y, r.w, r.h); } // sin energía casi no hay luz
        x.fillStyle = '#0b1428e6'; x.fillRect(r.x, r.y, r.w, 46); x.textAlign = 'left'; x.font = '24px T'; x.fillStyle = '#ffd76a'; x.fillText(s.nombre, r.x + 10, r.y + 28); const an = x.measureText(s.nombre).width; x.font = '19px B'; x.fillText('★'.repeat(d?.nivel ?? 1), r.x + 16 + an, r.y + 26); x.textAlign = 'right'; x.font = '21px T'; x.fillStyle = '#fff'; if (d) x.fillText(`${d.hay}/${d.cupo}`, r.x + r.w - 10, r.y + 27);
        const [ic, vn] = VITAL[s.o]; x.font = '20px B'; x.fillStyle = mal ? '#ff9b8a' : '#cfe0ff'; x.fillText(`${ic} ${vn} ${v}%`, r.x + r.w - 96, r.y + 27);
        x.fillStyle = '#ffffff30'; x.fillRect(r.x, r.y + 36, r.w, 10); x.fillStyle = mal ? '#ff5a48' : v < 50 ? '#ffb52e' : '#35d088'; x.fillRect(r.x, r.y + 36, r.w * v / 100, 10); x.textAlign = 'center';
        if (mal && !arde) { x.font = '26px T'; const q = `¡FALTA ${vn}!`, w = x.measureText(q).width + 26; x.fillStyle = '#c93a3a'; x.fillRect(r.x + r.w / 2 - w / 2, r.y + 56, w, 38); x.fillStyle = '#fff'; x.fillText(q, r.x + r.w / 2, r.y + 84); }
        // Por turnos, quién hace qué: así cada persona ve la palabra que le toca
        const y0 = r.y + r.h - 32, quien = l.filter((p) => !p.fuera)[(t / 3 | 0) % max(1, l.filter((p) => !p.fuera).length)]; x.fillStyle = '#0b1428e6'; x.fillRect(r.x, y0, r.w, 32); x.font = '22px B'; x.fillStyle = quien ? '#fff' : '#ffc4bb'; x.fillText(quien ? `${quien.jefe ? '👑' : '🛠️'} ${corto(quien.u, 15)}: ${quien.palabra?.startsWith('❓') ? `resuelve ${quien.palabra.slice(1)}` : `escribe ${quien.palabra ?? s.verbo} ${quien.van ?? 0}/3`}` : '¡Nadie cuida esta sala!', r.x + r.w / 2, y0 + 24);
        const placa = est?.placas?.[s.o]; if (placa) { x.font = '22px B'; const q = `💛 Sala de ${corto(placa, 14)}`, w = x.measureText(q).width + 20, py = r.y + (mal ? 100 : 54); x.fillStyle = '#7a5200f0'; x.beginPath(); x.roundRect(r.x + 8, py, w, 34, 10); x.fill(); x.strokeStyle = '#ffd76a'; x.lineWidth = 3; x.stroke(); x.fillStyle = '#fff3c8'; x.fillText(q, r.x + 8 + w / 2, py + 25); }
        const mejora = { chef: ['estufa', '♨️'], campo: ['invernadero', '🍅'], medico: ['botiquin', '🧰'], guerra: ['radio', '📡'] }[s.o]; if (mejora && est?.mejoras.includes(mejora[0])) { x.font = '34px B'; x.fillStyle = '#fff'; x.fillText(mejora[1], r.x + r.w - 28, r.y + 76); }
        const sobran = l.filter((p) => !p.cabe).length; if (sobran) { x.font = '24px B'; x.fillStyle = '#ffd76a'; x.fillText(`+${sobran}`, r.x + 28, r.y + 66); }
        if (cam.s > 1.6) { const lleno = l.length > 8, toca = 2 - ((t / 2.5 | 0) % 3); x.font = lleno ? '13px B' : '15px B'; for (const p of l) { if (!p.listo || p.fuera || (lleno && p.fila !== toca)) continue; const n = corto(p.u, lleno ? 10 : 13), an2 = x.measureText(n).width + 10; x.fillStyle = '#0b1428d8'; x.fillRect(p.px - an2 / 2, p.py - 12, an2, 19); x.fillStyle = p.aprendiz ? '#ffd76a' : '#fff'; x.fillText(n, p.px, p.py + 3); } }
        x.restore();
      }
      // Globos: quién habla o trabaja ahora
      const g1 = 1 / cam.s ** .6; for (const g of globos) { g.t -= dt; const p = g.p; if (g.t <= 0 || !p.px || p.fuera || (foco && p.o !== foco)) continue; x.font = `${26 * g1}px B`; const n = corto(p.u, 16), an = max(x.measureText(g.texto).width, x.measureText(n).width) + 26 * g1, cx = min(max(p.px, 50 + an / 2), 1030 - an / 2), y = p.py - 66 * g1; x.fillStyle = '#0b1428f0'; x.beginPath(); x.roundRect(cx - an / 2, y, an, 62 * g1, 12); x.fill(); x.fillStyle = '#ffd76a'; x.fillText(n, cx, y + 25 * g1); x.fillStyle = g.color; x.fillText(g.texto, cx, y + 52 * g1); }
      globos = globos.filter((g) => g.t > 0);
    },
  };
  return api;
}
