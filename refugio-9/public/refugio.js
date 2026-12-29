// El interior del búnker: seis salas y hasta 120 personas, 20 por sala, trabajando.
// Cada sala y cada muñeco se dibuja en 3D una sola vez; después solo se mueven sus fotos. Así caben muchos sin trabarse.
import * as T from 'three';
import { mat, malla, esfera, caja, cilindro, toro, capsula, animar } from './personajes.js';

const { sin, abs, PI, min, max } = Math, CW = 112, CH = 154, COLS = 5, FILAS = 24; // tamaño de cada foto en la hoja; 4 posturas por persona
const ORDEN = ['medico', 'chef', 'obrero', 'guerra', 'campo', 'musica'];
const RECTA = (i) => ({ x: 46 + (i % 2) * 500, y: 318 + Math.floor(i / 2) * 308, w: 488, h: 300 });
// Sitio de cada persona: [x, fila, alto, cuánto sube]. Con hasta 8 van grandes; con más se aprietan en tres filas
const POCOS = [[.15, 2], [.39, 2], [.63, 2], [.87, 2], [.27, 1], [.51, 1], [.75, 1], [.93, 1]].map(([a, f]) => [a, f, f > 1 ? 186 : 158, f > 1 ? -6 : 38]);
const MUCHOS = [...Array(20)].map((_, i) => i < 7 ? [.075 + i * .142, 2, 148, -5] : i < 14 ? [.05 + (i - 7) * .15, 1, 136, 34] : [.1 + (i - 14) * .16, 0, 126, 72]);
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

export function crearRefugio(lienzo, { encargar, imprimir, crear, quitar, anchoLienzo }) {
  const x = lienzo.getContext('2d', { alpha: false }), hoja = document.createElement('canvas'); hoja.width = CW * 4 * COLS; hoja.height = CH * FILAS; const hx = hoja.getContext('2d');
  // La misma hoja a la mitad: de lejos se copia sin que la gráfica tenga que reducir nada
  const mini = document.createElement('canvas'); mini.width = hoja.width / 2; mini.height = hoja.height / 2; const mx = mini.getContext('2d'); mx.imageSmoothingQuality = 'high';
  const salas = ORDEN.map((o, i) => ({ o, r: RECTA(i), img: null, nombre: '', verbo: '' })), gente = new Map(), libres = [...Array(FILAS * COLS).keys()];
  let est = null, foco = null, golpeEn = 0, alarma = null, globos = [], cam = { s: 1, x: 0, y: 0 }, meta = { ...cam }, visible = false;

  // Luz común para salas y muñecos
  const escenario = () => { const s = new T.Scene(), l = new T.DirectionalLight('#fff0d8', 1.9), l2 = new T.DirectionalLight('#8fb4ff', .5); l.position.set(-2, 4, 5); l2.position.set(4, 2, 3); s.add(l, l2, new T.HemisphereLight('#fff4e4', '#5a4a5a', 1.7)); return s; };
  const S = escenario(), camM = new T.PerspectiveCamera(20, CW / CH, .1, 30); camM.position.set(0, 1.75, 8); camM.lookAt(0, 1.24, 0);
  const camS = new T.PerspectiveCamera(27, 488 / 300, .1, 40); camS.position.set(0, 2.15, 8.3); camS.lookAt(0, 1.62, -.6);
  function pintarSala(s) {
    const w = min(anchoLienzo(), 640), h = Math.round(w * 300 / 488), e = escenario(), g = new T.Group(), [pared, suelo] = COLOR[s.o];
    e.add(malla(caja(6.8, 4.2, .1, .01), pared, 0, 1.9, -1.55), malla(caja(6.8, .1, 4, .01), suelo, 0, -.05, .2), malla(caja(.1, 4.2, 4, .01), suelo, -3.35, 1.9, .2), malla(caja(.1, 4.2, 4, .01), suelo, 3.35, 1.9, .2), malla(caja(6.8, .16, .12, .01), suelo, 0, .1, -1.46), malla(caja(6.8, .12, .12, .01), suelo, 0, 3.2, -1.46));
    MUEBLES[s.o](g); e.add(g); const luz = new T.PointLight('#ffd9a0', 9, 9, 1.6); luz.position.set(0, 3, 1); e.add(luz);
    s.img = document.createElement('canvas'); s.img.width = w; s.img.height = h; imprimir(e, camS, w, h, s.img.getContext('2d'), 0, 0, w, h);
    s.peq = document.createElement('canvas'); s.peq.width = w >> 1; s.peq.height = h >> 1; const c = s.peq.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(s.img, 0, 0, w >> 1, h >> 1);
  }
  salas.forEach((s) => encargar(() => pintarSala(s)));

  function retratar(p) { // cuatro posturas: trabajo 1, trabajo 2, fiesta, de pie
    const m = crear(p.u, p.motivo), util = new T.Group(); util.position.set(0, -.3, .06); util.add(...UTIL[p.o]()); m.brazos[1].c.add(util);
    m.g.rotation.y = p.giro; S.add(m.g); m.fase = 0; m.animo = p.im % 3 ? 'normal' : 'feliz';
    [['trabaja', 0], ['trabaja', 1], ['fiesta', 0], ['quieto', 0]].forEach(([modo, pose], i) => { m.modo = modo; m.pose = pose; if (i === 2) m.animo = 'feliz'; util.visible = i < 2; animar(m, 1.05, 9); const cx = (p.celda % COLS * 4 + i) * CW, cy = Math.floor(p.celda / COLS) * CH; hx.clearRect(cx, cy, CW, CH); imprimir(S, camM, CW, CH, hx, cx, cy, CW, CH); mx.clearRect(cx / 2, cy / 2, CW / 2, CH / 2); mx.drawImage(hoja, cx, cy, CW, CH, cx / 2, cy / 2, CW / 2, CH / 2); });
    quitar(m); p.listo = true;
  }
  const sitio = (o) => { const usados = new Set([...gente.values()].filter((p) => p.o === o).map((p) => p.lugar)); let i = 0; while (usados.has(i)) i++; return i; };
  const decir = (p, texto, seg = 2.6, color = '#fff') => { globos = globos.filter((g) => g.p !== p); globos.push({ p, texto, t: seg, color }); if (globos.length > 7) globos.shift(); };
  const corto = (t, n) => (t.length > n ? t.slice(0, n - 1) + '…' : t);

  const api = {
    get visible() { return visible; },
    salas(l) { for (const d of l) { const s = salas.find((q) => q.o === d.oficio); s.nombre = d.sala; s.verbo = d.verbo; } },
    estado(d) { est = d; },
    gente(l) {
      const hay = new Set(l.map((d) => d.usuario)), nuevos = l.filter((d) => !gente.has(d.usuario)).length;
      for (const [u, p] of gente) if (!hay.has(u)) { if (p.celda >= 0) libres.push(p.celda); gente.delete(u); }
      for (const d of l) {
        let p = gente.get(d.usuario);
        if (!p) { const lugar = sitio(d.oficio); p = { u: d.usuario, motivo: d.motivo, o: d.oficio, lugar, x: nuevos < 9 && gente.size ? -.12 - nuevos * .05 : null, giro: lugar % 2 ? -.32 : .32, im: gente.size, salto: 0, extra: 0, celda: lugar < 20 ? libres.shift() ?? -1 : -1 }; gente.set(d.usuario, p); if (p.celda >= 0) encargar(() => gente.has(p.u) && retratar(p)); }
        p.fuera = d.fuera; p.aprendiz = d.aprendiz; p.hechas = d.hechas;
      }
      for (const o of ORDEN) { const g = [...gente.values()].filter((p) => p.o === o), plan = g.some((p) => p.lugar > 7) ? MUCHOS : POCOS; for (const p of g) { [p.tx, p.fila, p.alto, p.sube] = plan[p.lugar % 20]; p.x ??= p.tx; } }
    },
    ver(o = null) { visible = true; foco = o; if (o) { const r = salas.find((s) => s.o === o).r, s = 988 / r.w; meta = { s, x: 46 - r.x * s, y: 552 - r.y * s }; } else meta = { s: 1, x: 0, y: 0 }; if (!lienzo.classList.contains('on')) cam = { ...meta }; lienzo.classList.add('on'); },
    salir() { visible = false; alarma = null; },
    ocultar() { lienzo.classList.remove('on'); },
    alarma(d) { alarma = d; },
    trabaja(u, texto) { const p = gente.get(u); if (p) { p.extra = 2.4; p.salto = 1; decir(p, texto, 2, '#8ff0bd'); } },
    habla(u, texto) { const p = gente.get(u); if (p) decir(p, corto(texto, 24), 3.4); },
    fiesta() { golpeEn = 2.6; },
    pintar(t, dt) {
      const k = lienzo.width / 1080, a = 1 - Math.exp(-dt * 5); for (const q of ['s', 'x', 'y']) cam[q] += (meta[q] - cam[q]) * a; golpeEn = max(0, golpeEn - dt);
      x.setTransform(k, 0, 0, k, 0, 0); x.fillStyle = '#17110f'; x.fillRect(0, 0, 1080, 1920); x.setTransform(k * cam.s, 0, 0, k * cam.s, k * cam.x, k * cam.y); x.imageSmoothingQuality = 'low'; // «medium» obliga a la gráfica a rehacer la hoja entera en cada cuadro
      x.textAlign = 'center';
      const porSala = new Map(ORDEN.map((o) => [o, []])); for (const p of gente.values()) porSala.get(p.o).push(p);
      for (const s of salas) {
        const { r } = s, y1 = r.y * cam.s + cam.y; if ((foco && foco !== s.o && cam.s > 1.7) || y1 > 1300 || y1 + r.h * cam.s < 250 || r.x * cam.s + cam.x > 1080 || (r.x + r.w) * cam.s + cam.x < 0) continue;
        x.save(); x.beginPath(); x.rect(r.x, r.y, r.w, r.h); x.clip();
        const lejos = k * cam.s < .75; if (s.img) x.drawImage(lejos && r.w * k * cam.s < s.img.width * .7 ? s.peq : s.img, r.x, r.y, r.w, r.h);
        const l = porSala.get(s.o), arde = alarma?.oficio === s.o;
        for (const fila of [0, 1, 2]) for (const p of l) {
          if (p.fila !== fila || p.fuera || p.celda < 0 || !p.listo) continue;
          const anda = abs(p.tx - p.x) > .01; p.x += Math.sign(p.tx - p.x) * min(abs(p.tx - p.x), dt * .42); p.salto = max(0, p.salto - dt * 2.2); p.extra = max(0, p.extra - dt);
          const vel = p.extra || arde ? 7 : 2.4, f = anda ? 3 : golpeEn ? 2 : ((t * vel + p.im * .77) | 0) % 9 === 8 && !arde ? 3 : ((t * vel + p.im * .77) | 0) % 2, h = p.alto, w = h * CW / CH, suelo = r.y + r.h - p.sube, m = h * k * cam.s < CH * .62 ? 2 : 1;
          const bote = anda ? abs(sin(t * 11 + p.im)) * 9 : golpeEn ? abs(sin(t * 9 + p.im)) * 16 : sin(p.salto * PI) * 26 + abs(sin(t * vel * 1.57 + p.im)) * 3;
          x.drawImage(m > 1 ? mini : hoja, (p.celda % COLS * 4 + f) * CW / m, Math.floor(p.celda / COLS) * CH / m, CW / m, CH / m, r.x + p.x * r.w - w / 2, suelo - h - bote, w, h);
          p.px = r.x + p.x * r.w; p.py = suelo - h + 14;
        }
        if (arde) { const q = .16 + .14 * sin(t * 8); x.fillStyle = `rgba(255,40,20,${q})`; x.fillRect(r.x, r.y, r.w, r.h); x.fillStyle = '#fff'; x.font = '46px B'; for (let i = 0; i < 5; i++) { const z = (t * .5 + i * .2) % 1; x.globalAlpha = 1 - z; x.fillText(alarma.icono, r.x + 60 + i * 92 + sin(t * 3 + i) * 12, r.y + r.h - 40 - z * 190); } x.globalAlpha = 1; }
        const d = est?.puestos.find((q) => q.oficio === s.o); x.fillStyle = '#0b1428d8'; x.fillRect(r.x, r.y, r.w, 36); x.textAlign = 'left'; x.font = '24px T'; x.fillStyle = '#ffd76a'; x.fillText(s.nombre, r.x + 10, r.y + 27); const an = x.measureText(s.nombre).width; x.font = '21px B'; x.fillStyle = '#cfe0ff'; x.fillText(`escribe ${s.verbo}`, r.x + 22 + an, r.y + 26); x.textAlign = 'right'; x.font = '24px T'; x.fillStyle = d && d.hay >= d.cupo ? '#8ff0bd' : '#ff9b8a'; if (d) x.fillText(`${d.hay}/${d.cupo}`, r.x + r.w - 10, r.y + 27); x.textAlign = 'center';
        const mejora = { chef: ['estufa', '♨️'], campo: ['invernadero', '🍅'], medico: ['botiquin', '🧰'], guerra: ['radio', '📡'] }[s.o]; if (mejora && est?.mejoras.includes(mejora[0])) { x.font = '34px B'; x.fillStyle = '#fff'; x.fillText(mejora[1], r.x + r.w - 28, r.y + 76); }
        const sobran = l.filter((p) => p.celda < 0).length; if (sobran) { x.font = '24px B'; x.fillStyle = '#ffd76a'; x.fillText(`+${sobran}`, r.x + 28, r.y + 66); }
        if (cam.s > 1.6) { const lleno = l.length > 8, toca = 2 - ((t / 2.5 | 0) % 3); x.font = lleno ? '13px B' : '15px B'; for (const p of l) { if (!p.listo || p.fuera || p.celda < 0 || (lleno && p.fila !== toca)) continue; const n = corto(p.u, lleno ? 10 : 13), an2 = x.measureText(n).width + 10; x.fillStyle = '#0b1428d8'; x.fillRect(p.px - an2 / 2, p.py - 12, an2, 19); x.fillStyle = p.aprendiz ? '#ffd76a' : '#fff'; x.fillText(n, p.px, p.py + 3); } }
        x.restore();
      }
      // Globos: quién habla o trabaja ahora
      const g1 = 1 / cam.s ** .6; for (const g of globos) { g.t -= dt; const p = g.p; if (g.t <= 0 || !p.px || p.fuera || (foco && p.o !== foco)) continue; x.font = `${26 * g1}px B`; const n = corto(p.u, 16), an = max(x.measureText(g.texto).width, x.measureText(n).width) + 26 * g1, cx = min(max(p.px, 50 + an / 2), 1030 - an / 2), y = p.py - 66 * g1; x.fillStyle = '#0b1428f0'; x.beginPath(); x.roundRect(cx - an / 2, y, an, 62 * g1, 12); x.fill(); x.fillStyle = '#ffd76a'; x.fillText(n, cx, y + 25 * g1); x.fillStyle = g.color; x.fillText(g.texto, cx, y + 52 * g1); }
      globos = globos.filter((g) => g.t > 0);
    },
  };
  return api;
}
