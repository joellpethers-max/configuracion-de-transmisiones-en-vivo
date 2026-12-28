// Escenario 3D: la nave cortada como casa de munecas, el espacio y las camaras.
import * as T from 'three';
import { RoomEnvironment } from 'three/RoomEnvironment.js';
import { mat, malla, esfera, caja, cilindro, toro, capsula, crearNaufrago, ponerOficio, crearBip, crearNebula, crearBicho, animar } from './personajes.js';

const SALAS = { energia: [-1.5, 3], comida: [1.5, 3], salud: [-1.5, 5.4], animo: [1.5, 5.4] };
const PUESTOS = [-.98, 0, .98];
const suave = (x) => x * x * (3 - 2 * x);
const brillo = (c, i = 1.4) => mat(c, { emissive: c, emissiveIntensity: i });

function lienzo(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }
const halo = () => lienzo(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, '#fff'); g.addColorStop(.3, '#ffffff88'); g.addColorStop(1, '#fff0'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });

export function crearEscena(canvas) {
  const R = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap;
  R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
  const S = new T.Scene(), cam = new T.PerspectiveCamera(24, 1080 / 1920, .5, 120);
  const pm = new T.PMREMGenerator(R); S.environment = pm.fromScene(new RoomEnvironment(), .04).texture; S.environmentIntensity = .42;
  S.background = lienzo(16, 512, (x) => { const g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#0a0b2e'); g.addColorStop(.45, '#2b1560'); g.addColorStop(.8, '#6a2380'); g.addColorStop(1, '#c2447f'); x.fillStyle = g; x.fillRect(0, 0, 16, 512); });
  const sol = new T.DirectionalLight('#fff1dc', 2.5); sol.position.set(5, 12, 13); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -.0006; sol.shadow.normalBias = .03;
  Object.assign(sol.shadow.camera, { left: -7, right: 7, top: 8, bottom: -8, near: 1, far: 36 }); sol.target.position.set(0, 4, 0);
  const contra = new T.DirectionalLight('#8a7bff', 1.4); contra.position.set(-8, 5, 5);
  S.add(sol, sol.target, contra, new T.HemisphereLight('#c9d6ff', '#7a3c6b', .75));
  const texHalo = halo();
  const luzSprite = (c, x, y, z, e) => { const s = new T.Sprite(new T.SpriteMaterial({ map: texHalo, color: c, transparent: true, blending: T.AdditiveBlending, depthWrite: false })); s.position.set(x, y, z); s.scale.setScalar(e); return s; };

  // --- Espacio ---
  const N = 420, pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { pos[i * 3] = (Math.random() - .5) * 26; pos[i * 3 + 1] = Math.random() * 40 - 14; pos[i * 3 + 2] = -5 - Math.random() * 22; }
  const gE = new T.BufferGeometry(); gE.setAttribute('position', new T.BufferAttribute(pos, 3));
  S.add(new T.Points(gE, new T.PointsMaterial({ size: .16, map: texHalo, transparent: true, depthWrite: false, blending: T.AdditiveBlending })));
  for (const [c, x, y, e] of [['#5b2bff', -7, 9, 16], ['#ff3f9c', 8, 1, 15], ['#1fb6ff', 6, 12, 11]]) { const s = luzSprite(c, x, y, -26, e); s.material.opacity = .35; S.add(s); }
  const planeta = new T.Group(); planeta.position.set(3, 10.8, -11); S.add(planeta);
  let bola = null;
  function ponerPlaneta(c, c2) {
    planeta.clear();
    const tx = lienzo(512, 256, (x) => { x.fillStyle = c; x.fillRect(0, 0, 512, 256); x.fillStyle = c2; for (let i = 0; i < 26; i++) { x.globalAlpha = .35 + Math.random() * .5; const px = Math.random() * 512, py = 30 + Math.random() * 196, a = 14 + Math.random() * 46, b = 7 + Math.random() * 18; for (const d of [-512, 0, 512]) { x.beginPath(); x.ellipse(px + d, py, a, b, Math.random() * .4, 0, 7); x.fill(); } } });
    bola = malla(esfera(), new T.MeshStandardMaterial({ map: tx, roughness: .8 })); bola.castShadow = false;
    const a = malla(toro(1.55, .13), mat(c2, { transparent: true, opacity: .75 }), 0, 0, 0, 1, 1, .12); a.rotation.set(1.2, .35, 0); a.castShadow = false;
    const h = luzSprite(c, 0, 0, -.5, 4); h.material.opacity = .5;
    planeta.add(h, bola, a);
  }

  // --- Nave ---
  const nave = new T.Group(); S.add(nave);
  const casco = mat('#f3efe6', { roughness: .35 }), coral = mat('#ff5d4d', { roughness: .35 }), oro = mat('#ffc53a', { metalness: .5, roughness: .3 }), piso = mat('#e4dccb', { roughness: .7 }), oscuro = mat('#33305c', { roughness: .6 });
  const pon = (...o) => nave.add(...o);
  pon(malla(caja(6.5, .3, 2.7, .12), casco, 0, 2.95, 0), malla(caja(6.5, .22, 2.6, .1), casco, 0, 5.4, 0), malla(caja(6.6, .32, 2.7, .12), casco, 0, 7.85, 0), malla(caja(.2, 4.8, 2.5, .08), casco, 0, 5.4, 0));
  for (const s of [-1, 1]) pon(malla(caja(.32, 5.1, 2.7, .14), casco, s * 3.15, 5.4, 0));
  const perfil = []; for (let i = 0; i <= 20; i++) { const a = i / 20; perfil.push(new T.Vector2(3.28 * Math.cos(a * Math.PI / 2) ** .8 + .001, 2.7 * a)); }
  const punta = malla(new T.LatheGeometry(perfil, 48), coral, 0, 8, 0, 1, 1, .42); pon(punta);
  const ojoB = malla(toro(.62, .13), oro, 0, 9, 1.18); pon(ojoB, malla(esfera(), mat('#7fe3ff', { roughness: .05, emissive: '#1a8fc4', emissiveIntensity: .5 }), 0, 9, 1.05, .6, .6, .2), malla(cilindro(.05, .05, .8), oro, 0, 11, 0), malla(esfera(), brillo('#ff3355', 2), 0, 11.45, 0, .16));
  // Muelle
  pon(malla(caja(6.9, .34, 3, .14), casco, 0, -.17, 0), malla(caja(6.9, .12, 3.04, .05), coral, 0, -.32, 0), malla(caja(.32, 3.2, 2.7, .14), casco, -3.15, 1.45, 0), malla(caja(.32, .7, 2.7, .14), casco, 3.15, 2.6, 0));
  const pared = new T.Shape(); pared.moveTo(-3.1, 0); pared.lineTo(3.1, 0); pared.lineTo(3.1, 3); pared.lineTo(-3.1, 3); const hueco = new T.Path(); hueco.absarc(.75, 1.62, 1.05, 0, Math.PI * 2, true); pared.holes.push(hueco);
  const fondoM = malla(new T.ShapeGeometry(pared, 40), mat('#c9683f', { roughness: .9 }), 0, 0, -1.15); pon(fondoM, malla(toro(1.08, .12), oro, .75, 1.62, -1.1));
  for (let i = 0; i < 5; i++) pon(malla(caja(.5, .03, .5, .01), i % 2 ? '#ffc53a' : '#33305c', .8 + i * .5, .01, 1.05));
  pon(malla(caja(1, .72, .7, .1), '#7a4dff', -.55, .36, .1), malla(caja(1.1, .1, .8, .04), oro, -.55, .74, .1));
  for (let i = 0; i < 6; i++) pon(malla(esfera(), brillo(['#ff4a5e', '#ffe14d', '#4dffa6'][i % 3]), -.88 + (i % 3) * .16, .3 + Math.floor(i / 3) * .2, .46, .05));
  for (const [x, y, c] of [[-2.55, 2.1, '#ff8a3d'], [-2.1, 2.1, '#4ee0d2'], [-1.65, 2.1, '#ff6fb1']]) pon(malla(caja(.32, .42, .06, .02), c, x, y, -1.1));
  // Motores y aletas
  for (const s of [-1, 1]) {
    const f = new T.Shape(); f.moveTo(0, 2.6); f.quadraticCurveTo(s * 1.05, 1.5, s * .95, -1.3); f.quadraticCurveTo(s * .7, -.5, 0, -.4);
    pon(malla(new T.ExtrudeGeometry(f, { depth: .3, bevelEnabled: true, bevelSize: .08, bevelThickness: .08, bevelSegments: 3 }), coral, s * 3.2, .1, s > 0 ? -1.75 : -.4));
  }
  const llamas = [];
  for (const x of [-1.9, 0, 1.9]) {
    pon(malla(cilindro(.5, .78, .8), oscuro, x, -.75, 0), malla(toro(.78, .08), oro, x, -1.15, 0)); nave.children.at(-1).rotation.x = Math.PI / 2;
    const g = new T.Group(); g.position.set(x, -1.2, 0);
    for (const [c, e] of [['#ff6a1f', 1], ['#ffd23f', .66], ['#ffffff', .34]]) { const m = new T.Mesh(new T.ConeGeometry(.62 * e, 2.4 * e, 20, 1, true), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: .75, blending: T.AdditiveBlending, depthWrite: false })); m.rotation.x = Math.PI; m.position.y = -1.2 * e; g.add(m); }
    g.add(luzSprite('#ff8a2f', 0, -.4, .3, 3.2)); nave.add(g); llamas.push(g);
  }
  // Salas
  const gira = [];
  const sala = (rol, color, suelo) => { const [x, y] = SALAS[rol]; pon(malla(caja(3, 2.3, .1, .03), mat(color, { roughness: .85 }), x, y + 1.25, -1.15), malla(caja(2.9, .06, 2.4, .02), suelo, x, y + .15, 0)); const g = new T.Group(); g.position.set(x, y + .18, 0); nave.add(g); return g; };
  { const g = sala('energia', '#e8722a', '#5b4a7a'); g.add(malla(cilindro(.34, .42, .3), oscuro, 0, .15, -.7), malla(cilindro(.24, .24, 1.2), brillo('#46f0ff', 1.6), 0, .9, -.7), malla(cilindro(.42, .34, .3), oscuro, 0, 1.62, -.7), luzSprite('#30d8ff', 0, .95, -.4, 2)); for (const y of [.6, .95, 1.3]) { const a = malla(toro(.4, .05), oro, 0, y, -.7); a.rotation.x = Math.PI / 2; g.add(a); gira.push([a, 'y', y]); } for (const s of [-1, 1]) { const e = malla(cilindro(.28, .28, .14, 10), '#ffd27a', s * 1.02, 1.55, -1.02); e.rotation.x = Math.PI / 2; g.add(e); gira.push([e, 'r', s]); } }
  { const g = sala('comida', '#3fa65a', '#f1d9a8'); g.add(malla(caja(1, .6, .5, .08), '#ffffff', -.8, .3, -.8), malla(cilindro(.26, .2, .34), '#e2334a', -.8, .76, -.8), malla(caja(1.2, .35, .5, .08), '#8a5a35', .7, .18, -.8)); for (let i = 0; i < 4; i++) { const x = .28 + i * .28; g.add(malla(new T.ConeGeometry(.08, .22, 10), '#ff8a2f', x, .4, -.7)); for (const k of [-1, 0, 1]) { const h = malla(esfera(), '#54d169', x + k * .06, .62, -.72, .04, .14, .04); h.rotation.z = -k * .5; g.add(h); } } g.add(malla(caja(1.3, .06, .3, .02), '#8a5a35', .5, 1.55, -1)); ['#ff5a5f', '#ffe14d', '#9b5cff', '#ff8a3d'].forEach((c, i) => g.add(malla(cilindro(.1, .1, .24), c, i * .3 + .05, 1.7, -1))); }
  { const g = sala('salud', '#2aa7b5', '#dff4f2'); g.add(malla(caja(1.3, .3, .6, .1), '#ffffff', -.55, .35, -.75), malla(caja(.4, .16, .5, .07), '#ff9ec7', -1, .56, -.75), malla(caja(.16, .6, .06, .02), '#ff4a5e', .7, 1.45, -1.06), malla(caja(.6, .16, .06, .02), '#ff4a5e', .7, 1.45, -1.06), malla(caja(.9, .7, .5, .08), '#bfe9ec', .85, .35, -.8)); ['#7ed957', '#ff6fb1', '#ffd23f'].forEach((c, i) => g.add(malla(cilindro(.09, .12, .28), mat(c, { transparent: true, opacity: .8, roughness: .1 }), .6 + i * .25, .85, -.75))); }
  let disco; { const g = sala('animo', '#c23a94', '#3a2170'); disco = malla(new T.IcosahedronGeometry(.27, 2), new T.MeshStandardMaterial({ color: '#ffffff', metalness: 1, roughness: .12, flatShading: true }), 0, 1.72, -.35); g.add(disco, malla(cilindro(.015, .015, .4, 6), '#ffffff', 0, 2.05, -.35)); for (const s of [-1, 1]) { g.add(malla(caja(.5, 1.1, .4, .06), '#1f1840', s * 1.08, .55, -.85)); for (const [y, r] of [[.34, .18], [.8, .12]]) g.add(malla(toro(r, .04), '#ff6fb1', s * 1.08, y, -.63)); } ['#ff4fa0', '#46f0ff', '#ffe14d', '#7a4dff', '#4dffa6'].forEach((c, i) => g.add(malla(caja(.5, .03, .9, .01), brillo(c, .7), -1.1 + i * .55, .01, .45))); }
  const alarma = new T.PointLight('#ff2040', 0, 7); alarma.position.set(0, 4, 2); S.add(alarma);

  // --- Personajes ---
  const bip = crearBip(); bip.position.set(-1.72, 0, .35); bip.rotation.y = .38; bip.scale.setScalar(1.02);
  const gata = crearNebula(); gata.position.set(-.5, .79, .12); gata.rotation.y = .22; gata.scale.setScalar(.95);
  S.add(bip, gata);
  const aBordo = new Map(); let nauf = null, bicho = null, burbuja = null, hablando = null, vel = 1, temblor = 0, prog = 0, viaje = 0;
  const TOMAS = { muelle: [0, 1.78, 9.9], nave: [0, 3.95, 15.2], energia: [-1.25, 4.6, 7.2], comida: [1.25, 4.6, 7.2], salud: [-1.25, 6.9, 7.2], animo: [1.25, 6.9, 7.2], planeta: [.5, 7.9, 16] };
  const act = { v: new T.Vector3(...TOMAS.nave), d: new T.Vector3(...TOMAS.nave) };
  const tareas = new Set();
  const tween = (dur, f, fin) => { const x = { t: 0, dur, f, fin }; tareas.add(x); return x; };

  // --- Particulas ---
  const PN = 260, pp = new Float32Array(PN * 3).fill(-99), pc = new Float32Array(PN * 3), pv = Array.from({ length: PN }, () => ({ v: new T.Vector3(), t: 0 })); let pi = 0;
  const gP = new T.BufferGeometry(); gP.setAttribute('position', new T.BufferAttribute(pp, 3)); gP.setAttribute('color', new T.BufferAttribute(pc, 3));
  const puntos = new T.Points(gP, new T.PointsMaterial({ size: .22, map: texHalo, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); puntos.frustumCulled = false; S.add(puntos);
  const col = new T.Color();
  function chispas(x, y, z, n = 40, fuerza = 3, colores = ['#ffe14d', '#ff4fa0', '#46f0ff', '#4dffa6', '#ffffff']) {
    for (let i = 0; i < n; i++) { const k = pi++ % PN; pp.set([x, y, z], k * 3); col.set(colores[i % colores.length]); pc.set([col.r, col.g, col.b], k * 3); pv[k].v.randomDirection().multiplyScalar(fuerza * (.4 + Math.random())); pv[k].t = 1.4; }
    gP.attributes.color.needsUpdate = true;
  }

  const quitarNauf = () => { if (nauf) { S.remove(nauf.o); nauf = null; } };
  const sitio = (rol, i) => new T.Vector3(SALAS[rol][0] + PUESTOS[i], SALAS[rol][1] + .19, .35 + (i % 2) * .22);

  const api = {
    planeta(p, c, c2) { prog = p; if (c) ponerPlaneta(c, c2); },
    camara(n) { act.d.set(...TOMAS[n]); },
    habla(q) { hablando = q; },
    llega(nombre) {
      quitarNauf(); const o = crearNaufrago(nombre); S.add(o); nauf = { o, modo: 'flota' }; const yo = nauf; o.scale.setScalar(1);
      tween(1.7, (k) => { const e = 1 - (1 - k) ** 3; o.position.set(6 - 4.55 * e, 2.6 * (1 - e) + Math.sin(k * 9) * .2 * (1 - e), .5); o.rotation.set(0, -.35 * e, (1 - e) * -2.6); }, () => { yo.modo = 'quieto'; o.rotation.set(0, -.38, 0); chispas(1.5, .1, .6, 12, 1.2, ['#ffffff']); });
      api.camara('muelle');
    },
    naufHabla(s) { if (nauf) nauf.modo = s ? 'habla' : 'quieto'; },
    sube(rol) {
      if (!nauf) return; const { o } = nauf, yo = nauf, y0 = o.position.y; yo.modo = 'salta'; chispas(1.5, 1.2, .8, 50);
      tween(1, (k) => { o.position.y = y0 + Math.abs(Math.sin(k * Math.PI * 2)) * .4; }, () => {
        const haz = new T.Mesh(new T.CylinderGeometry(.7, .7, 14, 24, 1, true), new T.MeshBasicMaterial({ color: '#7dfcff', transparent: true, opacity: .45, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); haz.position.set(o.position.x, 7, .5); S.add(haz);
        tween(.7, (k) => { o.position.y = y0 + k * k * 9; o.scale.set(1 - k * .6, 1 + k, 1 - k * .6); haz.material.opacity = .45 * (1 - k); }, () => { S.remove(haz); if (nauf === yo) quitarNauf(); api.camara('nave'); });
      });
    },
    fuera() {
      if (!nauf) return; const { o } = nauf, yo = nauf; yo.modo = 'susto';
      const b = malla(esfera(), new T.MeshStandardMaterial({ color: '#9fe8ff', transparent: true, opacity: .32, roughness: .02, depthWrite: false }), 0, 1, 0, .01); b.castShadow = false; o.add(b);
      tween(.5, (k) => b.scale.setScalar(1.35 * suave(k)), () => { const x = o.position.x; tween(1.9, (k) => { o.position.set(x + k * k * 7, k * 3.5 + Math.sin(k * 8) * .15, .5 + k); o.rotation.z = -k * 5; }, () => { if (nauf === yo) quitarNauf(); api.camara('nave'); }); });
    },
    tripulacion(lista) {
      const vivos = new Set(lista.map((p) => p.usuario));
      for (const [n, p] of aBordo) if (!vivos.has(n)) { S.remove(p.o); aBordo.delete(n); }
      const cuenta = {};
      for (const p of lista) {
        const i = cuenta[p.rol] = (cuenta[p.rol] ?? -1) + 1, d = sitio(p.rol, i);
        let e = aBordo.get(p.usuario);
        if (!e) { const o = crearNaufrago(p.usuario); ponerOficio(o, p.rol); o.position.copy(d); o.scale.setScalar(0); S.add(o); e = { o, modo: 'saluda', hasta: 5, destino: d, escala: 0 }; aBordo.set(p.usuario, e); const m = e; setTimeout(() => { m.escala = .69; m.hasta = reloj + 4; chispas(d.x, d.y + .7, 1, 30, 2); }, nauf ? 1900 : 50); }
        e.destino = d;
      }
    },
    accion(n, a) { const p = aBordo.get(n); if (p) { p.modo = a ?? 'habla'; p.hasta = reloj + 4.5; } },
    crisis(rol, color) {
      api.finBicho(); quitarNauf(); const [x, y] = SALAS[rol]; const o = crearBicho(color); o.position.set(x, y + .2, .75); o.scale.setScalar(0); S.add(o); bicho = { o, rol }; chispas(x, y + 1, 1.2, 50, 3, [color, '#ff2040']);
      tween(.7, (k) => o.scale.setScalar(1.25 * (suave(k) + Math.sin(k * Math.PI) * .25))); alarma.position.set(x, y + 1.5, 2.2); alarma.intensity = 1; temblor = 1; api.camara(rol);
    },
    finBicho(ok = false) {
      alarma.intensity = 0; temblor = 0; if (!bicho) return; const { o, rol } = bicho; bicho = null; const [x, y] = SALAS[rol];
      if (ok) chispas(x, y + 1, 1.4, 120, 5);
      tween(.9, (k) => { o.scale.setScalar(1.25 * (1 - k)); o.rotation.z = k * 9; o.position.y = y + .2 + k * 1.2; }, () => S.remove(o));
    },
    turbo() { vel = 7; chispas(0, -1.5, 1, 60, 4, ['#ffd23f', '#ff6a1f']); },
    fiesta() { let n = 0; const id = setInterval(() => { chispas((Math.random() - .5) * 6, 3 + Math.random() * 6, 2, 34, 3.5); if (++n > 14) clearInterval(id); }, 550); for (const p of aBordo.values()) { p.modo = 'baila'; p.hasta = reloj + 11; } },
    vaciar() { api.finBicho(); quitarNauf(); for (const p of aBordo.values()) S.remove(p.o); aBordo.clear(); },
    pantalla(n) { const p = aBordo.get(n); if (!p || p.o.scale.x < .3) return null; const v = p.o.position.clone(); v.y += 1.5; v.project(cam); return [(v.x + 1) * 540, (1 - v.y) * 960]; },
  };

  let reloj = 0, antes = performance.now(), ancho = 540, pedida = new URLSearchParams(location.search).get('calidad'), calidad = pedida === 'baja' ? .6 : 1, cuadros = 0, desde = antes;
  const tamano = () => { const p = Math.min(1080, Math.max(360, Math.round(ancho * devicePixelRatio * calidad))); R.setPixelRatio(1); R.setSize(p, Math.round(p * 16 / 9), false); };
  if (calidad < 1) sol.castShadow = false;
  function cuadro(ahora) {
    const dt = Math.min(.25, (ahora - antes) / 1000); antes = ahora; reloj += dt; const t = reloj;
    for (const x of [...tareas]) { x.t += dt; const k = Math.min(1, x.t / x.dur); x.f(k); if (k === 1) { tareas.delete(x); x.fin?.(); } }
    vel += (1 - vel) * dt * .55; viaje += dt * vel;
    for (let i = 0; i < N; i++) { pos[i * 3 + 1] -= dt * vel * (1.2 + (i % 5) * .5); if (pos[i * 3 + 1] < -14) pos[i * 3 + 1] += 40; } gE.attributes.position.needsUpdate = true;
    for (let i = 0; i < PN; i++) if (pv[i].t > 0) { const q = pv[i]; q.t -= dt; q.v.y -= dt * 2.5; pp[i * 3] += q.v.x * dt; pp[i * 3 + 1] += q.v.y * dt; pp[i * 3 + 2] += q.v.z * dt; if (q.t <= 0) pp[i * 3 + 1] = -99; } gP.attributes.position.needsUpdate = true;
    llamas.forEach((l, i) => l.scale.set(1, (.75 + .16 * Math.sin(t * 23 + i * 2) + .1 * Math.sin(t * 41)) * (1 + (vel - 1) * .1), 1));
    for (const [o, tipo, v] of gira) if (tipo === 'y') o.position.y = v + Math.sin(t * 3 + v * 6) * .07; else o.rotation.y = t * 1.4 * v;
    disco.rotation.y = t * 1.3;
    const e = .55 + prog / 100 * 1.75; planeta.scale.lerp(new T.Vector3(e, e, e), dt); if (bola) bola.rotation.y = t * .12;
    if (alarma.intensity > 0) alarma.intensity = 25 + 25 * Math.sin(t * 9);
    animar(bip, t, 'quieto', hablando === 'bip'); animar(gata, t, 'quieto', hablando === 'gata');
    if (nauf) animar(nauf.o, t, nauf.modo, nauf.modo === 'habla');
    if (bicho) animar(bicho.o, t);
    for (const p of aBordo.values()) {
      if (t > p.hasta) { p.modo = bicho && SALAS[bicho.rol] ? 'susto' : Math.random() < .2 ? 'baila' : 'quieto'; p.hasta = t + 2 + Math.random() * 4; }
      const lejos = p.destino.x - p.o.position.x; p.o.position.x += Math.sign(lejos) * Math.min(Math.abs(lejos), dt * .8);
      p.o.position.y = p.destino.y + (p.modo === 'salta' ? Math.abs(Math.sin(t * 6)) * .3 : 0);
      p.o.scale.setScalar(p.o.scale.x + (p.escala - p.o.scale.x) * Math.min(1, dt * 7));
      animar(p.o, t, Math.abs(lejos) > .05 ? 'camina' : p.modo, p.modo === 'habla');
    }
    act.v.lerp(act.d, 1 - Math.exp(-dt * 2.4));
    const d = act.v.z / 2 / Math.tan(cam.fov * Math.PI / 360), tb = temblor * .035 + Math.max(0, vel - 2) * .012;
    cam.position.set(act.v.x + Math.sin(t * .4) * .22 + Math.sin(t * 47) * tb, act.v.y + .35 + Math.sin(t * .3) * .1 + Math.sin(t * 53) * tb, d); cam.lookAt(act.v.x, act.v.y, 0);
    R.render(S, cam);
    // Si el equipo no llega a 28 cuadros por segundo, baja la calidad en vez de ir a tirones
    if (pedida !== 'alta' && ++cuadros && ahora - desde > 5000) { if (cuadros / 5 < 28 && calidad > .5 && !document.hidden) { if (sol.castShadow) sol.castShadow = false; else { calidad -= .2; tamano(); } } cuadros = 0; desde = ahora; }
    api.alPintar?.();
  }
  R.setAnimationLoop(cuadro);
  api.medida = (w) => { ancho = w; tamano(); };
  api.info = R.info;
  return api;
}
