// Escenario nevado, puerta del refugio, sala del recuento y cámara.
import * as T from 'three';
import { crearRefugio } from './refugio.js';
import { mat, crearMaterial, malla, esfera, caja, cilindro, toro, capsula, crearVisitante, crearSargento, crearChispa, crearCriatura, crearYeti, crearGallina, animar, animarChispa, fundir, soltar } from './personajes.js';

const { PI, sin, random } = Math, suave = (t) => t * t * (3 - 2 * t);
function lienzo(w, h, f, rep) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...rep); } return t; }
const mancha = (g, w, h, n, a, colores) => { for (let i = 0; i < n; i++) { const x = random() * w, y = random() * h, r = 5 + random() * w * .12, d = g.createRadialGradient(x, y, 0, x, y, r); d.addColorStop(0, colores[i % colores.length] + a); d.addColorStop(1, colores[i % colores.length] + '00'); g.fillStyle = d; g.fillRect(x - r, y - r, r * 2, r * 2); } };

export function crearEscena(canvas, lienzoRefugio) {
  // El juego comparte ordenador con LIVE Studio: sin sombras calculadas ni reflejos, y con pocos píxeles
  const op = new URLSearchParams(location.search), alta = op.get('calidad') === 'alta';
  const R = new T.WebGLRenderer({ canvas, alpha: true, antialias: op.get('liso') !== '0', powerPreference: 'high-performance', stencil: false });
  R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.12;
  const S = new T.Scene(), cam = new T.PerspectiveCamera(30, 1080 / 1920, .1, 90); S.background = new T.Color('#0d1a33'); S.fog = new T.Fog('#14264a', 13, 36);
  const luz = { cielo: new T.HemisphereLight('#6f9be8', '#2a2238', 1), sol: new T.SpotLight('#ffcf94', 95, 18, .62, .6, 1.6), luna: new T.DirectionalLight('#7fb0ff', 2.1), frente: new T.PointLight('#ffd9b0', 9, 9, 1.6) };
  luz.sol.position.set(-1.2, 5.4, 4.6); luz.sol.target.position.set(.2, .8, -.2);
  luz.luna.position.set(4, 5, -5); luz.frente.position.set(.2, 1.9, 4.2); S.add(luz.cielo, luz.sol, luz.sol.target, luz.luna, luz.frente);

  // ---- Exterior ----
  const F = new T.Group(); S.add(F);
  const muro = lienzo(1024, 1024, (g, w, h) => { g.fillStyle = '#5d6f7a'; g.fillRect(0, 0, w, h); mancha(g, w, h, 70, '30', ['#33434f', '#8fa5ad', '#3e5a58']); g.strokeStyle = '#34444e'; g.lineWidth = 7; for (let y = 0; y <= h; y += 256) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); for (let x = (y / 256 % 2) * 170; x <= w; x += 341) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 256); g.stroke(); } } g.fillStyle = '#2b3942'; for (let y = 34; y < h; y += 256) for (let x = 30; x < w; x += 113) { g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); } });
  const pared = mat('#ffffff', { name: 'pared' }).clone(); pared.map = muro;
  const PX = .42, PZ = -1.9, RP = 1.22; // centro y radio de la puerta redonda
  const forma = new T.Shape([[-1.75, -1], [6.5, -1], [6.5, 6], [-1.75, 6]].map(([x, y]) => new T.Vector2(x, y))), hueco = new T.Path(); hueco.absarc(PX, 1.18, RP, 0, PI * 2, true); forma.holes.push(hueco);
  const gm = new T.ExtrudeGeometry(forma, { depth: .5, bevelEnabled: false, curveSegments: 40 }), uv = gm.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 3.4, uv.getY(i) / 3.4);
  const m0 = new T.Mesh(gm, pared); m0.position.z = PZ - .5; F.add(m0);
  const rayas = lienzo(512, 64, (g, w, h) => { g.fillStyle = '#f2b632'; g.fillRect(0, 0, w, h); g.fillStyle = '#23262b'; for (let x = -64; x < w; x += 64) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + 32, h); g.lineTo(x + 64, 0); g.lineTo(x + 32, 0); g.fill(); } }, [6, 1]);
  const aro = malla(toro(RP + .1, .13), mat('#ffffff', { name: 'aro' }).clone(), PX, 1.18, PZ + .03); aro.material.map = rayas; F.add(aro);
  const puerta = new T.Group(); puerta.position.set(PX, 1.18, PZ + .06); F.add(puerta);
  const metal = mat('#7c8f98', { metalness: .55, roughness: .42 }), hierro = mat('#46555e', { metalness: .6, roughness: .45 }), oxido = mat('#c8643a', { metalness: .3, roughness: .6 });
  const disco = malla(cilindro(RP + .02, RP + .02, .24, 60), metal); disco.rotation.x = PI / 2; puerta.add(disco);
  for (const r of [1.04, .66]) puerta.add(malla(toro(r, .045), hierro, 0, 0, .12)); for (let i = 0; i < 12; i++) { const a = i * PI / 6; puerta.add(malla(esfera(), hierro, Math.cos(a) * .86, sin(a) * .86, .12, .06, .06, .04)); }
  const nueve = lienzo(256, 256, (g) => { g.font = '230px T, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#f2b632'; g.fillText('9', 128, 140); });
  const n9 = new T.Mesh(new T.PlaneGeometry(1.05, 1.05), new T.MeshLambertMaterial({ map: nueve, transparent: true })); n9.position.z = .125; puerta.add(n9);
  // Interior cálido que se ve al abrir
  const pasillo = malla(caja(3.2, 3, .1), mat('#e8a862', { emissive: '#ff9b45', emissiveIntensity: .35 }), PX, 1.2, PZ - 2.6), sueloIn = malla(caja(3.2, .1, 2.4), '#8a5a34', PX, -.02, PZ - 1.6), casa = new T.PointLight('#ffb060', 0, 9, 1.4); F.add(pasillo, sueloIn, casa); // una sola luz para la casa y la alarma
  for (const [x, y, c] of [[-.7, 1.5, '#5a3420'], [.75, 1.25, '#5a3420']]) F.add(malla(caja(.7, .08, .3), c, PX + x, y, PZ - 2.4), malla(cilindro(.09, .09, .22), '#2f8f83', PX + x - .15, y + .15, PZ - 2.4), malla(cilindro(.08, .08, .18), '#d23c4b', PX + x + .12, y + .13, PZ - 2.4));
  const rotulo = lienzo(1024, 200, (g, w, h) => { g.fillStyle = '#17323a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#f2b632'; g.lineWidth = 10; g.strokeRect(14, 14, w - 28, h - 28); g.font = '122px T, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffe2a0'; g.fillText('REFUGIO 9', w / 2, h / 2 + 8); });
  const letrero = malla(caja(2.3, .46, .1, .04), '#17323a', PX, 2.86, PZ + .1); const tl = new T.Mesh(new T.PlaneGeometry(2.22, .43), crearMaterial({ map: rotulo, emissiveMap: rotulo, emissive: '#ffffff', emissiveIntensity: .7 })); tl.position.set(PX, 2.86, PZ + .16); F.add(letrero, tl);
  const sirena = new T.Group(), rojo = crearMaterial({ color: '#ff3b30', emissive: '#ff2015', emissiveIntensity: .3, transparent: true, opacity: .9 }); sirena.position.set(PX, 3.24, PZ + .1); sirena.add(malla(cilindro(.16, .18, .08), hierro), malla(capsula(.11, .08), rojo, 0, .13, 0)); F.add(sirena);
  // Tubos, cajas, barril
  for (const [y, r] of [[3.7, .11], [3.98, .07]]) { const t = malla(cilindro(r, r, 9), oxido, 2, y, PZ + .12); t.rotation.z = PI / 2; F.add(t); }
  for (const [x, y, z, s, r] of [[-1.6, .3, -1.5, .6, .2], [-1.55, .82, -1.5, .45, -.3], [2.9, .33, -1.3, .66, .1]]) { const c = malla(caja(1, 1, 1, .04), '#9a6a3c', x, y, z, s); c.rotation.y = r; F.add(c); for (const k of [-1, 1]) { const b = malla(caja(1.03, .12, 1.03, .03), '#7a4f2a', x, y + k * s * .38, z, s); b.rotation.y = r; F.add(b); } }
  F.add(malla(cilindro(.27, .27, .7), '#8a4030', 1.62, .35, -.75), malla(toro(.27, .025), hierro, 1.62, .5, -.75)); F.children.at(-1).rotation.x = PI / 2; const fuego = [0, 1, 2, 3].map((i) => { const m = malla(esfera(), new T.MeshBasicMaterial({ color: ['#ffdf6b', '#ff9a2e', '#ff6a1f', '#ffb52e'][i] }), 1.62, .8, -.75, .15); F.add(m); return m; });
  // Suelo nevado y copos sobre las cosas
  const nieve = lienzo(512, 512, (g, w, h) => { g.fillStyle = '#c9d8ee'; g.fillRect(0, 0, w, h); mancha(g, w, h, 90, '40', ['#9fb6d8', '#eaf2ff', '#8ea6c8']); }, [6, 6]); const gs = new T.PlaneGeometry(60, 50, 30, 24), po = gs.attributes.position; for (let i = 0; i < po.count; i++) { const x = po.getX(i), y = po.getY(i); po.setZ(i, (sin(x * 1.3) * sin(y * 1.1) + sin(x * .5 + y * .7)) * .035 + (Math.abs(x) > 3.4 ? .16 : 0)); } gs.computeVertexNormals();
  const piso = new T.Mesh(gs, new T.MeshLambertMaterial({ map: nieve })); piso.rotation.x = -PI / 2; F.add(piso); const blanca = mat('#eef4ff', { roughness: .85 });
  for (const [x, y, z, a, b, c] of [[PX, 3.11, PZ + .1, 1.15, .07, .12], [-1.55, 1.05, -1.5, .25, .06, .24], [2.9, .68, -1.3, .36, .07, .34], [2.4, 0, -.9, 1.1, .16, .7], [-1.5, 0, -1.6, .9, .24, .5], [-2.9, 0, -.8, 1, .3, .8]]) F.add(malla(esfera(), blanca, x, y, z, a, b, c));
  // Valla, bosque y criaturas (izquierda)
  const red = lienzo(128, 128, (g) => { g.strokeStyle = '#b8c6d0'; g.lineWidth = 7; for (const [a, b, c, d] of [[0, 0, 128, 128], [128, 0, 0, 128]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); } }, [11, 6]); const valla = new T.Mesh(new T.PlaneGeometry(4.4, 2.5), crearMaterial({ map: red, alphaTest: .4, side: T.DoubleSide, metalness: .5, roughness: .5 })); valla.position.set(-3.95, 1.25, PZ - .1); F.add(valla); for (const x of [-1.85, -3.3, -4.8]) F.add(malla(cilindro(.06, .06, 2.8), hierro, x, 1.4, PZ - .08));
  for (let i = 0; i < 26; i++) { const x = -1.8 - random() * 11, z = -4.5 - random() * 11, h = 3 + random() * 3; for (let k = 0; k < 3; k++) F.add(malla(new T.ConeGeometry(1.15 - k * .28, h * .5, 9), k === 2 ? '#a9c4dc' : '#1d3d48', x, h * (.3 + k * .24), z)); }
  const bichos = [0, 1, 2].map((i) => { const c = crearCriatura(i); c.position.set(-2.35 - i * .75, .9, -2.7 - (i % 2) * .5); F.add(c); return c; });
  const lunaM = malla(esfera(), new T.MeshBasicMaterial({ color: '#dfeaff', fog: false }), -7, 11.5, -30, 1.7); F.add(lunaM);
  // Puesto del sargento
  const puesto = new T.Group(); puesto.position.set(-1.02, 0, .1); F.add(puesto); puesto.add(malla(caja(1.5, .1, .74, .03), '#a8703e', 0, .95, .5), malla(caja(1.38, .92, .6, .04), '#7d4c29', 0, .47, .5)); for (const y of [.25, .55, .8]) puesto.add(malla(caja(1.42, .035, .02, .01), '#5a3420', 0, y, .81));
  const cartel = lienzo(512, 180, (g, w, h) => { g.fillStyle = '#f0e3c8'; g.fillRect(0, 0, w, h); g.fillStyle = '#7a2a22'; g.font = '74px T, sans-serif'; g.textAlign = 'center'; g.fillText('CONTROL', w / 2, 84); g.font = '44px B, sans-serif'; g.fillStyle = '#3a2a22'; g.fillText('Sargento Morsa', w / 2, 144); }), pc = new T.Mesh(new T.PlaneGeometry(.95, .33), crearMaterial({ map: cartel, roughness: .9 })); pc.position.set(.08, .48, .825); pc.rotation.z = .03; puesto.add(pc);
  puesto.add(malla(cilindro(.08, .07, .15), '#d23c4b', -.52, 1.07, .62), malla(caja(.4, .03, .3, .01), '#f4ead4', .12, 1.01, .6), malla(cilindro(.025, .025, .4), hierro, -.62, 1.2, .35)); const pant = malla(new T.ConeGeometry(.19, .2, 20, 1, true), mat('#2f8f83', { side: T.DoubleSide }), -.62, 1.44, .35); puesto.add(pant, malla(esfera(), new T.MeshBasicMaterial({ color: '#fff0c0' }), -.62, 1.38, .35, .06));
  const sarg = crearSargento(); sarg.g.position.set(-1.12, .3, -.05); sarg.g.rotation.y = .38; F.add(sarg.g); const perra = crearChispa(); perra.g.position.set(-.42, 1, .62); perra.g.scale.setScalar(.82); perra.g.rotation.y = .35; F.add(perra.g);
  // Catapulta: la placa roja donde espera la persona
  const placa = new T.Group(); placa.position.set(.74, .03, .35); placa.add(malla(cilindro(.55, .6, .07, 40), hierro), malla(cilindro(.46, .46, .09, 40), oxido)); F.add(placa); const muelle = [0, 1, 2, 3].map((i) => { const m = malla(toro(.24, .04), metal, .74, .05, .35); m.rotation.x = PI / 2; m.visible = false; m.userData.vivo = true; F.add(m); return m; });
  // Nieve cayendo
  const N = 150, gp = new T.BufferGeometry(), pp = new Float32Array(N * 3); for (let i = 0; i < N; i++) { pp[i * 3] = -6 + random() * 12; pp[i * 3 + 1] = random() * 7; pp[i * 3 + 2] = -7 + random() * 13; } gp.setAttribute('position', new T.BufferAttribute(pp, 3)); const copo = lienzo(32, 32, (g) => { const d = g.createRadialGradient(16, 16, 0, 16, 16, 16); d.addColorStop(0, '#fff'); d.addColorStop(1, '#fff0'); g.fillStyle = d; g.fillRect(0, 0, 32, 32); }); const copos = new T.Points(gp, new T.PointsMaterial({ map: copo, size: .09, transparent: true, opacity: .8, depthWrite: false })); copos.frustumCulled = false; F.add(copos);

  // ---- Sala del recuento ----
  const I = new T.Group(); I.position.set(60, 0, 0); I.visible = false; S.add(I);
  const tablas = lienzo(512, 512, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = ['#80563a', '#76492f', '#8a5f40'][i % 3]; g.fillRect(i * 64, 0, 62, h); } mancha(g, w, h, 40, '30', ['#3a2418', '#b08058']); }, [2, 1]);
  const fondo = malla(caja(7, 4.6, .1), new T.MeshLambertMaterial({ map: tablas }), 0, 2.2, -1.8); I.add(fondo, malla(caja(7, .1, 6), '#5a3c2c', 0, -.05, 0)); for (const s of [-1, 1]) { I.add(malla(caja(.9, .1, 1.5), '#5a3420', s * 1.75, 2.3, -1), malla(caja(.86, .16, 1.4, .07), s > 0 ? '#3f7d8c' : '#c8553d', s * 1.75, 2.42, -1)); }
  const lIn = new T.SpotLight('#ffc27a', 90, 16, .75, .7, 1.5), lEx = new T.PointLight('#ffb070', 8, 9, 1.5); lIn.position.set(-.8, 4.6, 4.4); lIn.target.position.set(0, .9, -.4); lEx.position.set(1.6, 1.8, 3.2); I.add(lIn.target, lEx); const bomb = malla(esfera(), new T.MeshBasicMaterial({ color: '#fff0c0' }), 0, 3.5, -.2, .13); I.add(lIn, bomb, malla(cilindro(.015, .015, 1), '#222222', 0, 4.1, -.2));
  const cuadro = lienzo(512, 256, (g, w, h) => { g.fillStyle = '#f0e3c8'; g.fillRect(0, 0, w, h); g.fillStyle = '#7a2a22'; g.font = '66px T, sans-serif'; g.textAlign = 'center'; g.fillText('HOGAR', w / 2, 110); g.font = '34px B, sans-serif'; g.fillStyle = '#3a2a22'; g.fillText('Prohibido copiar personas', w / 2, 178); }), pq = new T.Mesh(new T.PlaneGeometry(1.5, .75), crearMaterial({ map: cuadro })); pq.position.set(0, 2.85, -1.74); I.add(pq);

  // Sombras pintadas: un disco suave bajo cada personaje y cada mueble
  const ms = new T.MeshBasicMaterial({ map: lienzo(64, 64, (g) => { const d = g.createRadialGradient(32, 32, 4, 32, 32, 32); d.addColorStop(0, '#0a1024c0'); d.addColorStop(.5, '#0a102470'); d.addColorStop(1, '#0a102400'); g.fillStyle = d; g.fillRect(0, 0, 64, 64); }), transparent: true, depthWrite: false }), gsb = new T.PlaneGeometry(2, 2).rotateX(-PI / 2);
  const disco2 = (padre, x, z, rx, rz = rx, y = .012) => { const m = new T.Mesh(gsb, ms); m.position.set(x, y, z); m.scale.set(rx, 1, rz); m.renderOrder = 1; padre.add(m); return m; };
  disco2(F, -.95, .55, 1.25, .8); disco2(F, 1.62, -.7, .5); disco2(F, -1.55, -1.35, .7); disco2(F, 2.9, -1.2, .75, .7, .17); disco2(F, .74, .4, .95, .8);
  // La bestia y las bolas de nieve del chat
  const bestias = [crearYeti(), crearGallina()]; let yeti = bestias[0]; for (const y of bestias) { y.g.position.set(1, 0, .1); y.g.visible = false; F.add(y.g); disco2(y.g, 0, .1, 1.3, 1, .02); } let furia = 0, dolor = 0, enBatalla = false;
  const bolas = [...Array(12)].map(() => { const m = malla(esfera(), new T.MeshBasicMaterial({ color: '#ffffff' }), 0, -9, 0, .13); m.userData.vivo = true; m.visible = false; F.add(m); return m; });
  const crear = (n, m) => { const p = crearVisitante(n, m); p.sombra = disco2(p.g, 0, .03, .62, .5, .02); return p; };

  // ---- Reparto y acciones ----
  let visita = null, grupo = [], fila = [], elenco = [], t = 0, sacude = 0, alarma = 0, abre = 0, metaAbre = 0, corte = 1, metaCorte = 1, plano = 'dos', enfoque = 0, resorte = 0;
  const tareas = new Set(); // animaciones con duración: f(0..1)
  const mover = (seg, f) => new Promise((ok) => tareas.add({ t: 0, seg, f, ok }));
  const quitar = (p) => { p.g.removeFromParent();  soltar(p.g); p.piel.dispose(); p.brillo.dispose(); };
  const lugarFila = (i) => [1.95 + i * .55, -.55 - i * .8];
  async function caminar(p, x, z, seg, final) { const a = p.g.position.clone(), r = Math.atan2(x - a.x, z - a.z); p.modo = 'camina'; await mover(seg, (k) => { p.g.position.set(a.x + (x - a.x) * k, a.y, a.z + (z - a.z) * k); p.g.rotation.y += (r - p.g.rotation.y) * .18; }); if (final !== undefined) { p.modo = 'quieto'; const r0 = p.g.rotation.y; await mover(.25, (k) => { p.g.rotation.y = r0 + (final - r0) * k; }); } }
  const pos = { grupo: [[1, 1.9, 14.6], [.76, 1.55, 0]], bestia: [[.35, 1.9, 12.6], [.35, 1.62, 0]], dos: [[.15, 1.75, 11.4], [-.12, 1.2, 0]], visita: [[1.25, 1.8, 8.3], [.58, 1.36, .2]], sargento: [[-.35, 2, 8.4], [-.85, 1.62, 0]], bosque: [[-1.1, 1.9, 8.6], [-2.35, 1.2, -2]], sala: [[60, 2, 11.4], [60, 1.62, 0]], cara: [[60, 1.9, 8], [60, 1.5, 0]], cielo: [[.1, 1.7, 12.6], [.1, 1.75, 0]] };
  const cp = new T.Vector3(...pos.dos[0]), cm = new T.Vector3(...pos.dos[1]), v1 = new T.Vector3(), v2 = new T.Vector3();
  const ajuste = { px: 1080, dpr: Number(op.get('nitidez')) || Math.min(devicePixelRatio, 2) };
  function tam() { R.setPixelRatio(ajuste.dpr); R.setSize(ajuste.px, ajuste.px * 16 / 9, false); lienzoRefugio.width = canvas.width; lienzoRefugio.height = canvas.height; }

  // Cambiar el tamaño borra la imagen: se hace justo antes de dibujar, nunca después
  let cambiar = false;
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); setTimeout(() => { if (R.getContext().isContextLost()) location.reload(); }, 2500); });

  const api = {
    medida(px) { ajuste.px = Math.max(270, Math.round(px)); cambiar = true; },
    camara(n, ya) { plano = n; const dentro = n === 'sala' || n === 'cara'; if (dentro !== I.visible) { I.visible = dentro; F.visible = !dentro; luz.sol.visible = luz.luna.visible = luz.frente.visible = !dentro; ya = true; } if (ya) { cp.set(...pos[n][0]); cm.set(...pos[n][1]); } },
    cola(lista) { // quienes esperan detrás
      const quedan = []; lista.slice(0, 3).forEach((d, i) => { let p = fila.find((q) => q.n === d.usuario); if (!p) { p = crear(d.usuario, d.motivo); p.n = d.usuario; p.modo = 'frio'; p.g.position.set(5, 0, -2.8); F.add(p.g); } const [x, z] = lugarFila(i); if (p.lugar !== i) { p.lugar = i; caminar(p, x, z, 1.1, -.5).then(() => { if (p.modo === 'quieto') p.modo = 'frio'; }); } quedan.push(p); });
      for (const p of fila) if (!quedan.includes(p)) quitar(p); fila = quedan;
    },
    async llega({ usuario, motivo }) {
      grupo.forEach(quitar); grupo = []; if (visita) quitar(visita); const i = fila.findIndex((p) => p.n === usuario); let p = i >= 0 ? fila.splice(i, 1)[0] : null;
      if (!p) { p = crear(usuario, motivo); p.g.position.set(3.4, 0, -.2); F.add(p.g); } visita = p; p.lugar = -1; p.animo = 'nervios'; sarg.animo = 'sospecha'; api.camara('dos'); await caminar(p, .74, .35, 1.5, -.3); if (visita !== p) return; p.g.position.y = .08; p.modo = 'saluda'; p.animo = 'feliz'; await mover(1.1, () => {}); if (visita === p && p.modo === 'saluda') p.modo = 'frio';
    },
    // Varios ante la puerta: esperan en dos filas, y solo cruzan los aceptados
    grupo(lista) {
      if (visita) { quitar(visita); visita = null; } grupo.forEach(quitar); sarg.animo = 'sospecha'; api.camara('grupo');
      grupo = lista.map((d, i) => { const k = fila.findIndex((p) => p.n === d.usuario); let p = k >= 0 ? fila.splice(k, 1)[0] : null; if (!p) { p = crear(d.usuario, d.motivo); p.n = d.usuario; p.g.position.set(3.4 + i * .3, 0, -.2); F.add(p.g); } p.lugar = -1; p.animo = 'nervios'; p.g.scale.setScalar(.8); const at = i > 2; if (at) p.g.position.y = .34; caminar(p, (at ? .52 : .12) + (i % 3) * .84, at ? -.45 : .8, 1.1 + i * .1, -.15).then(() => { if (p.modo === 'quieto') p.modo = i % 2 ? 'frio' : 'saluda'; }); return p; });
    },
    veredicto({ usuario, entra }) { const p = grupo.find((q) => q.n === usuario); sarg.golpe = 1; if (p) { p.modo = entra ? 'fiesta' : 'llora'; p.animo = entra ? 'feliz' : 'triste'; } },
    async grupoPasa(pasan) {
      const yo = grupo, si = yo.filter((p) => pasan.includes(p.n)), no = yo.filter((p) => !pasan.includes(p.n)); grupo = []; if (si.length) { metaAbre = 1; perra.modo = 'feliz'; } api.camara('grupo');
      no.forEach((p, i) => { const a = p.g.position.clone(); mover(.5 + i * .12, () => {}).then(() => { p.modo = 'vuela'; p.animo = 'susto'; sacude = .1; if (!i) api.alCatapulta?.(); return mover(1, (k) => { p.g.position.set(a.x + k * 2.2, a.y + k * 9 - k * k * 2, a.z - k * 9); p.g.rotation.x = k * 13; }); }).then(() => quitar(p)); });
      await Promise.all(si.map(async (p, i) => { await mover(.5 + i * .32, () => {}); await caminar(p, PX, PZ + .7, .75); await caminar(p, PX, PZ - 1.6, .7); quitar(p); })); metaAbre = 0; perra.modo = 'normal';
    },
    habla(q) { sarg.habla = q === 'sargento'; if (visita) { visita.habla = q === 'visitante'; if (visita.modo === 'saluda') visita.modo = 'quieto'; } sarg.animo = q === 'sargento' ? 'normal' : 'sospecha'; if (q === 'visitante' && visita) visita.animo = 'normal'; plano = q === 'visitante' ? 'visita' : q === 'sargento' ? 'sargento' : 'dos'; },
    votando() { api.camara('dos'); sarg.animo = 'serio'; if (visita) { visita.modo = 'frio'; visita.animo = 'nervios'; } },
    pista({ prueba, rara }) { enfoque = 2.2; if (visita) { visita.animo = rara ? 'susto' : 'feliz'; const p = visita; setTimeout(() => { if (visita === p && p.animo !== 'imitador') p.animo = 'nervios'; }, 1700); if (prueba === 'temperatura' && rara) p.modo = 'frio'; } sarg.animo = rara ? 'enfado' : 'normal'; if (prueba === 'perro') { perra.modo = rara ? (random() < .5 ? 'grunye' : 'miedo') : 'feliz'; setTimeout(() => { perra.modo = 'normal'; }, 3200); } if (rara) sacude = .05; },
    async resultado({ entra, imitador }) {
      const p = visita; if (!p) return; api.camara('dos'); sarg.golpe = 1; setTimeout(() => { sacude = .13; }, 480); await mover(.6, () => {});
      if (entra) { p.modo = 'fiesta'; p.animo = 'feliz'; sarg.animo = 'normal'; perra.modo = 'feliz'; metaAbre = 1; await mover(.9, () => {}); p.g.position.y = 0; await caminar(p, PX, PZ + .7, 1.1); await caminar(p, PX, PZ - 1.6, 1.1); metaAbre = 0; perra.modo = 'normal'; if (visita === p) { quitar(p); visita = null; } return; }
      if (imitador) { p.animo = 'imitador'; p.modo = 'imitador'; sarg.animo = 'susto'; perra.modo = 'grunye'; alarma = 3.2; sacude = .1; api.camara('visita'); await mover(1.7, (k) => { p.gira = k < .75 ? suave(k / .75) * PI * 2 : 0; }); p.gira = 0; }
      else { p.modo = 'llora'; p.animo = 'triste'; sarg.animo = 'triste'; perra.modo = 'miedo'; api.camara('visita'); await mover(1.7, () => {}); }
      api.camara('dos'); p.modo = 'vuela'; if (!imitador) p.animo = 'susto'; resorte = 1; sacude = .16; const y = p.g.position.y; api.alCatapulta?.(); await mover(1.05, (k) => { p.g.position.set(.74 + k * 2.2, y + k * 9 - k * k * 2, .35 - k * 9); p.g.rotation.x = k * 13; }); perra.modo = 'normal'; sarg.animo = 'serio'; if (visita === p) { quitar(p); visita = null; }
    },
    bestia(cual) {
      if (visita) { quitar(visita); visita = null; } grupo.forEach(quitar); grupo = []; enBatalla = true; dolor = 0; furia = 1.6; for (const y of bestias) y.g.visible = false; yeti = bestias[cual === 1 ? 1 : 0]; yeti.corona.visible = cual === 2; yeti.g.visible = true; yeti.g.rotation.set(0, -.12, 0); const e = [1, 1.04, .9][cual]; yeti.g.scale.setScalar(e); api.camara('bestia'); sarg.animo = 'susto'; perra.modo = 'grunye'; alarma = 2.5;
      mover(.9, (k) => { yeti.g.position.set(1, (1 - k) ** 2 * 6, .1); }).then(() => { sacude = .22; });
    },
    golpe(fuerte = false) {
      if (!enBatalla) return; const m = bolas.find((b) => !b.visible); if (!m) { dolor = 1; return; } m.visible = true; const x0 = -1.4 + random() * 3.6, x1 = .7 + random() * .7, y1 = 1.1 + random() * 1.5, e = fuerte ? .42 : .12 + random() * .06; m.scale.setScalar(e);
      mover(.45, (k) => { m.position.set(x0 + (x1 - x0) * k, .1 + (y1 - .1) * k + sin(k * PI) * 1.1, 6.5 - 5.7 * k); }).then(() => { m.visible = false; dolor = 1; if (fuerte) sacude = .14; });
    },
    finBestia(exito) {
      enBatalla = false; const y = yeti.g; if (exito) { sarg.animo = 'feliz'; perra.modo = 'feliz'; sacude = .2; api.alCatapulta?.(); mover(1.2, (k) => { y.position.set(1 + k * 3, k * 10 - k * k * 2, .1 - k * 10); y.rotation.set(k * 11, 0, k * 5); }).then(() => { y.visible = false; }); }
      else { furia = 2.5; sacude = .25; alarma = 3; mover(2.6, () => {}).then(() => mover(.8, (k) => { y.position.y = k * k * 7; })).then(() => { y.visible = false; }); }
      setTimeout(() => { if (!enBatalla) perra.modo = 'normal'; }, 4000);
    },
    apagon() { alarma = 99; metaCorte = .12; api.camara('bosque'); sarg.animo = 'susto'; perra.modo = 'miedo'; },
    finApagon(exito) { alarma = exito ? 0 : 2; metaCorte = 1; api.camara('dos'); sarg.animo = exito ? 'feliz' : 'susto'; perra.modo = 'normal'; },
    recuento(lista) { elenco.forEach(quitar); const n = lista.length; elenco = lista.map((d, i) => { const p = crear(d.usuario, d.motivo); p.n = d.usuario; const at = n > 3 && i % 2, c = Math.ceil(n / 2); p.g.position.set(n <= 3 ? (i - (n - 1) / 2) * 1.05 : ((i - (at ? 1 : 0)) / 2 - (c - 1) / 2) * 1.06 + (at ? .53 : 0), at ? .42 : 0, at ? -.85 : .25); if (at) I.add(p.pie = malla(caja(.9, .42, .7), '#6b4329', p.g.position.x, .21, -.85)); p.animo = ['normal', 'feliz', 'nervios'][i % 3]; p.modo = 'quieto'; I.add(p.g); return p; }); corte = metaCorte = 1; api.camara('sala', true); },
    async expulsa({ usuario, imitador }) { const p = elenco.find((q) => q.n === usuario); if (!p) return; sacude = .08; p.animo = imitador ? 'imitador' : 'triste'; p.modo = imitador ? 'imitador' : 'llora'; for (const q of elenco) if (q !== p) q.animo = 'susto'; await mover(1.9, () => {}); p.modo = 'vuela'; sacude = .14; const a = p.g.position.clone(); api.alCatapulta?.(); await mover(.8, (k) => { p.g.position.set(a.x, a.y + k * 6, a.z); p.g.rotation.y = k * 18; }); p.g.visible = false; p.fuera = true; },
    oscuro() { metaCorte = 0; corte = 0; for (const p of elenco) { p.animo = 'susto'; } setTimeout(() => { plano = 'cara'; }, 300); },
    verdad({ imitadores, perdidos }) {
      metaCorte = 1; corte = .02; sacude = .12; plano = 'sala'; for (const p of elenco) { if (p.fuera) continue; if (imitadores.includes(p.n)) { p.animo = 'imitador'; p.modo = 'imitador'; } else if (perdidos.includes(p.n)) { p.g.visible = false; } else { p.animo = imitadores.length || perdidos.length ? 'susto' : 'feliz'; p.modo = imitadores.length || perdidos.length ? 'frio' : 'fiesta'; } }
      setTimeout(() => { for (const p of elenco) if (imitadores.includes(p.n)) { p.modo = 'vuela'; const a = p.g.position.clone(); mover(.7, (k) => { p.g.position.set(a.x, a.y + k * 5, a.z); p.g.rotation.y = k * 20; }); } }, 3600);
    },
    finRecuento() { for (const p of elenco) { p.pie?.removeFromParent(); quitar(p); } elenco = []; corte = metaCorte = 1; api.camara('dos', true); sarg.animo = 'serio'; },
    amanece(si, lista = []) { elenco.forEach(quitar); elenco = si ? lista.slice(0, 4).map((n, i) => { const p = crear(n); p.n = n; p.modo = 'fiesta'; p.animo = 'feliz'; p.g.position.set([.15, 1.1, .62, 1.5][i], 0, [1, 1.1, .1, .1][i]); p.g.scale.setScalar(.92); F.add(p.g); return p; }) : []; api.camara('cielo'); metaDia = si ? 1 : 0; sarg.animo = si ? 'feliz' : 'triste'; perra.modo = si ? 'feliz' : 'miedo'; if (!si) alarma = 6; },
    noche() { for (const y of bestias) y.g.visible = false; enBatalla = false; elenco.forEach(quitar); elenco = []; metaDia = 0; alarma = 0; perra.modo = 'normal'; api.camara('dos'); },
    elenco: () => elenco.map((p) => { v1.set(0, 2.25, 0).applyMatrix4(p.g.matrixWorld).project(cam); return [p.n, (v1.x + 1) * 540, (1 - v1.y) * 960, p.g.visible]; }),
    foto(destino) { retrato = destino; }, // se hace dentro del siguiente cuadro
    alPintar: null, alCatapulta: null, info: () => ({ ...R.info.render, nitidez: ajuste.dpr, fps, peor, probar: (n) => { const g = R.getContext(), z = performance.now(), b = new Uint8Array(4); for (let i = 0; i < n; i++) refugio.visible ? refugio.pintar(t, .001) : R.render(S, cam); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, b); return (performance.now() - z) / n; } }),
  };
  const SF = new T.Scene(), cf = new T.PerspectiveCamera(24, 1, .1, 20), lf = new T.DirectionalLight('#fff1dc', 2.4); let retrato = null; SF.background = new T.Color('#8fc0bd'); lf.position.set(-2, 3, 4); SF.add(lf, new T.AmbientLight('#e6efff', 1.7)); cf.position.set(0, 1.78, 3.7); cf.lookAt(0, 1.66, 0);
  function fotografiar() {
    const c = retrato, p = visita; retrato = null; if (!p) return;
    const q = p.g.position.clone(), r = p.g.rotation.y, w = Math.min(canvas.width, c.width);
    SF.add(p.g); p.sombra.visible = false; p.g.position.set(0, 0, 0); p.g.rotation.y = .12; imprimir(SF, cf, w, w, c.getContext('2d'), 0, 0, c.width, c.height);
    F.add(p.g); p.sombra.visible = true; p.g.position.copy(q); p.g.rotation.y = r;
  }
  // Dibuja algo en una esquina del lienzo y lo copia a otro, sin esperar a la gráfica
  function imprimir(sc, ca, w, h, ctx, dx, dy, dw, dh) {
    const d = ajuste.dpr, H = canvas.height / d; R.setViewport(0, H - h / d, w / d, h / d); R.setScissor(0, H - h / d, w / d, h / d); R.setScissorTest(true); R.render(sc, ca); ctx.drawImage(canvas, 0, 0, w, h, dx, dy, dw, dh);
    R.setScissorTest(false); R.setViewport(0, 0, canvas.width / d, H);
  }
  // Cuatro posturas en un cuadro de 2×2 y una sola copia a cada destino: copiar es lo caro en gráficas pequeñas
  function posturas(sc, ca, w, h, antes, destinos) {
    const d = ajuste.dpr, H = canvas.height / d; R.setScissorTest(true);
    for (let i = 0; i < 4; i++) { antes(i); const x = i % 2 * w / d, y = H - ((i >> 1) + 1) * h / d; R.setViewport(x, y, w / d, h / d); R.setScissor(x, y, w / d, h / d); R.render(sc, ca); }
    for (const c of destinos) c.getContext('2d').drawImage(canvas, 0, 0, w * 2, h * 2, 0, 0, c.width, c.height);
    R.setScissorTest(false); R.setViewport(0, 0, canvas.width / d, H);
  }
  let espera = 0; const encargos = [], refugio = crearRefugio(lienzoRefugio, { encargar: (f) => encargos.push(f), imprimir, posturas, crear: crearVisitante, quitar, anchoLienzo: () => canvas.width }); api.refugio = refugio;
  let lento = 0, fps = 0, peor = 0, pico = 0, dia = 0, metaDia = 0, cuadros = 0, desde = performance.now(), antes = desde; const cNoche = new T.Color('#0d1a33'), cDia = new T.Color('#f3a87a'), nNoche = new T.Color('#14264a'), nDia = new T.Color('#e8a184');
  function paso(ahora) {
    if (ahora - antes < 30) return; // 30 por segundo: lo mismo que emite el directo, y deja aire a LIVE Studio
    pico = Math.max(pico, ahora - antes); const dt = Math.min(.1, (ahora - antes) / 1000); antes = ahora; t += dt;
    for (const a of [...tareas]) { a.t += dt; const k = Math.min(1, a.t / a.seg); a.f(k); if (k === 1) { tareas.delete(a); a.ok(); } }
    // Como mucho una foto nueva cada cuatro cuadros. Con el refugio a la vista, la puerta ni se anima ni se dibuja
    if (encargos.length && ++espera % 4 === 0) encargos.shift()();
    if (cambiar) { cambiar = false; tam(); }
    if (refugio.visible) { refugio.pintar(t, dt); medir(ahora); return; }
    if (F.visible) { for (const p of [...grupo, sarg, ...fila, ...elenco, ...(visita ? [visita] : [])]) animar(p, t, dt); animarChispa(perra, t);
      for (const p of fila) p.g.visible = !yeti.g.visible;
      if (yeti.g.visible) { furia = Math.max(0, furia - dt); dolor = Math.max(0, dolor - dt * 4); const u = furia > 0 ? 1 : .35 + .25 * sin(t * 1.7); yeti.brazos.forEach((b, i) => { b.rotation.z = (i ? 1 : -1) * (.25 + u * 2.1 + sin(t * (furia ? 13 : 3) + i) * .12); }); yeti.cuerpo.rotation.x = -dolor * .22; yeti.cuerpo.position.x = sin(t * 31) * dolor * .05; const q = 1 + sin(t * 3.2) * .02; yeti.cuerpo.scale.set(q + dolor * .06, 2 - q - dolor * .06, q); }
      bichos.forEach((b, i) => { b.position.y = .75 + sin(t * .9 + i * 2) * .22; b.rotation.y = .45 + sin(t * .6 + i) * .35; b.position.z = -2.7 - (i % 2) * .5 + (metaCorte < 1 ? .35 : 0); });
      const a = pp; for (let i = 0; i < N; i++) { a[i * 3 + 1] -= dt * (.45 + (i % 5) * .12); a[i * 3] += sin(t * .8 + i) * dt * .22; if (a[i * 3 + 1] < 0) a[i * 3 + 1] = 7; } gp.attributes.position.needsUpdate = true;
      fuego.forEach((m, i) => { const k = (t * 1.5 + i / 4) % 1; m.position.set(1.62 + sin(t * 5 + i * 2) * .06, .66 + k * .42, -.75); m.scale.setScalar(.17 * (1 - k * .85)); });
      resorte = Math.max(0, resorte - dt * 1.3); const alto = resorte > 0 ? sin(Math.min(1, (1 - resorte) * 4) * PI / 2) * resorte * 1.5 : 0; placa.position.y = .03 + alto; muelle.forEach((m, i) => { m.visible = alto > .05; m.position.y = alto * i / 4; }); }
    else for (const p of elenco) animar(p, t, dt);
    abre += (metaAbre - abre) * (1 - Math.exp(-dt * 4)); puerta.position.x = PX + abre * 2.3; puerta.rotation.z = -abre * 2.1;
    corte += (metaCorte - corte) * (1 - Math.exp(-dt * (metaCorte > corte ? 5 : 14))); const C = corte; dia += (metaDia - dia) * dt * .7;
    luz.cielo.intensity = I.visible ? .04 + C * .8 : .35 + C * .65 + dia * 1.1; luz.sol.intensity = 95 * C + dia * 60; luz.frente.intensity = 9 * C; luz.luna.intensity = 2.1 + dia * 1.5; luz.luna.color.set(dia > .4 ? '#ffb27a' : '#7fb0ff'); lIn.intensity = 90 * C; lEx.intensity = 8 * C; bomb.visible = C > .1;  tl.material.emissiveIntensity = .7 * C;
    S.background.lerpColors(cNoche, cDia, dia); S.fog.color.lerpColors(nNoche, nDia, dia); if (I.visible) { S.fog.near = 30; S.fog.far = 60; S.background.set('#0a0705'); } else { S.fog.near = 13; S.fog.far = 36; }
    alarma = Math.max(0, alarma - dt); const al = alarma > 0 ? .5 + .5 * sin(t * 9) : 0; if (al) { casa.color.set('#ff2a1a'); casa.position.set(PX, 3.2, PZ + .9); casa.intensity = al * 30; } else { casa.color.set('#ffb060'); casa.position.set(PX, 1.8, PZ - 1); casa.intensity = 22 * abre; } rojo.emissiveIntensity = .3 + al * 4;
    enfoque = Math.max(0, enfoque - dt); const [q, m] = pos[plano]; const cerca = plano === 'dos' && enfoque > 0 ? .8 : 1; v1.set(q[0], q[1], q[2] * cerca); v2.set(m[0] + (cerca < 1 ? .2 : 0), m[1], m[2]); const kc = 1 - Math.exp(-dt * 3.2); cp.lerp(v1, kc); cm.lerp(v2, kc); sacude *= Math.exp(-dt * 6);
    cam.position.set(cp.x + sin(t * .5) * .06 + (random() - .5) * sacude, cp.y + sin(t * .37) * .04 + (random() - .5) * sacude, cp.z); cam.lookAt(cm.x, cm.y - .12, cm.z);
    if (retrato) fotografiar(); R.render(S, cam); refugio.ocultar(); api.alPintar?.(); medir(ahora);
  }
  function medir(ahora) {
    // Si el ordenador pasa seis segundos por debajo de 26 cuadros, dibuja con menos píxeles
    if (++cuadros === 60) { fps = 60000 / (ahora - desde); peor = pico; pico = 0; if (!alta && !op.has('nitidez') && ahora > 15000 && ajuste.dpr > .6 && (lento = fps < 26 ? lento + 1 : 0) > 2) { lento = 0; ajuste.dpr = Math.max(.6, ajuste.dpr * .88); cambiar = true; } cuadros = 0; desde = ahora; }
  }
  fundir(F); fundir(I);
  // Prepara las dos salas al cargar: así el primer recuento no da un tirón
  tam(); api.camara('sala', true); R.render(S, cam); api.camara('dos', true); R.render(S, cam);
  R.setAnimationLoop(paso); tam();
  return api;
}
