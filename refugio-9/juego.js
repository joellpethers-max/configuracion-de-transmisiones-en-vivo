// Reglas: fila, entrevistas, tripulación, reservas, recuentos y los 30 días. No sabe nada de TikTok ni de la pantalla.
import { OFICIOS, DETALLES, SALAS, EXPLORAR, EMERGENCIAS, COLECTAS, MEJORAS, EXPEDICION, elegir, mezclar, limpio } from './contenido.js';
import { analizar } from './cerebro.js';
import { crearMision } from './misiones.js';
import { Fiesta, sacar } from './fiesta.js';
import { LEYES, CASOS, CASA, NOTICIAS, PIDE_BURLA, apodo } from './espectaculo.js';
import { VITALES, TAREAS, FICHA, CLIMAS, LUGARES, DECISIONES, BESTIAS, OBJETIVOS, FILA, INSIGNIAS, crearReto } from './mundo.js';

const normalizar = (t) =>
  t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/0/g, 'o').replace(/1/g, 'i').replace(/3/g, 'e').replace(/4/g, 'a');
const letras = (t) => normalizar(t).replace(/[^a-z]/g, '');
const SI = /^(si+|sip|claro|dale|dejal[oa]|dejen(l[oa])?|que (entre|pase)|acepta(l[oa])?|me convence|me gusta|confio|le creo)\b/;
const NO = /^(no+|nop|fuera|que no|miente|mentira|sospechos[oa]|no (le creo|sirve|confio)|rechaza)\b/;

export class Juego {
  constructor(config, g = {}) {
    this.config = config;
    this.cola = [];
    this.pendientes = new Map(); // ventajas de quien aún no escribió
    this.donantes = new Map();
    this.bloqueados = new Set();
    this.ojos = new Map(g.ojos ?? []); // aciertos por espectador
    this.intentos = new Map();
    this.activos = new Map(); // quién escribió hace poco
    this.llegados = []; // acaban de unirse al directo
    this.memoria = new Map(); // lo que cada quien dijo la última vez
    this.invierno = g.invierno ?? 1;
    this.record = g.record ?? 0; // más supervivientes en un invierno
    this.numero = g.numero ?? 1;
    this.likesRecientes = 0;
    this.ultimos = [];
    this.ventana = null; // persona ante el sargento
    this.vinoGrupo = 0; // grupos seguidos sin una entrevista a solas
    this.grupo = []; // varias a la vez en la puerta
    this.escucha = false;
    // Quien vuelve otro día tiene recompensa: { usuario: [días, último día] }
    this.fieles = new Map(g.fieles ?? []); this.volvieron = [];
    this.logros = new Map(g.logros ?? []); this.medallas = []; this.hoy = new Map(g.hoy?.[0] === this.#fecha() ? g.hoy[1] : []); this.fiesta = this.objetivo = null; this.cumplidos = [];
    this.cofre = { van: 0, meta: config.metaCofre, nivel: 1, likes: 0 };
    this.nuevoInvierno();
    if (g.residentes && g.reservas > 0) { this.residentes = g.residentes.filter((p) => !p.vecino); this.turno = g.turno; this.fuera = g.fuera; this.reservas = g.reservas; this.obra = g.obra ?? 0; this.mejoras = g.mejoras ?? []; for (const k of ['vitales', 'trabajo', 'lugar', 'clima', 'labor', 'placas', 'cofre', 'ultimaBestia']) if (g[k] !== undefined) this[k] = g[k]; this.participantes = new Set(g.participantes ?? this.residentes.map((p) => p.usuario)); }
  }
  guardar() { return { invierno: this.invierno, record: this.record, numero: this.numero, turno: this.turno, fuera: this.fuera, reservas: this.reservas, obra: this.obra, mejoras: this.mejoras, vitales: this.vitales, trabajo: this.trabajo, lugar: this.lugar, clima: this.clima, labor: this.labor, placas: this.placas, cofre: this.cofre, ultimaBestia: this.ultimaBestia, fieles: [...this.fieles].slice(-3000), logros: [...this.logros].slice(-3000), hoy: [this.#fecha(), [...this.hoy].sort((a, b) => b[1] - a[1]).slice(0, 500)], participantes: [...this.participantes].slice(0, 200), residentes: this.residentes, ojos: [...this.ojos].sort((a, b) => b[1] - a[1]).slice(0, 50) }; }

  nuevoInvierno() { this.turno = 0; this.reservas = this.config.reservasIniciales; this.residentes = []; this.fuera = 0; this.intrusos = 0; this.bolsa = []; this.escudos = new Set(); this.obra = 0; this.mejoras = []; this.emergencia = this.expedicion = null; this.ultimaExpedicion = -9; this.ultimaEmergencia = null; this.participantes = new Set(); this.labor = 0; this.mision = this.decision = this.duelo = null; this.placas = {}; this.ultimaBestia = 0; this.vitales = {}; this.trabajo = {}; for (const o of Object.keys(OFICIOS)) { this.vitales[o] = 60; this.trabajo[o] = 0; } this.lugar = 0; this.clima = 'nieve'; this.novedad = null; this.subidas = []; this.enFila = new Map(); this.fichas = []; this.usadas = []; this.ley = this.chistes = null; this.consultas = []; this.obedecen = []; }
  get dia() { return Math.min(this.config.dias, Math.floor(this.turno / this.config.personasPorDia) + 1); }
  // La meta depende de cuánta gente juega: con poca se puede ganar, con mucha hay que organizarse
  get meta() { const n = this.participantes.size; return Math.max(3, Math.min(this.config.genteNecesaria, Math.ceil(Math.min(n, 10) * .6 + Math.max(0, Math.min(n, 60) - 10) * .27 + Math.max(0, n - 60) * .17))); }
  // Solo cuentan quienes ya saben el oficio; los aprendices lo aprenden trabajando
  puestos() { const cupo = this.config.cupoPorPuesto; return Object.keys(OFICIOS).map((o) => { const hay = this.residentes.filter((p) => p.oficio === o && !p.aprendiz).length; return { oficio: o, icono: OFICIOS[o].icono, nombre: OFICIOS[o].nombre, hay, cupo, vital: Math.round(this.vitales[o]), nivel: this.nivelSala(o) }; }); }
  // Se busca primero lo que menos hay, para que todas las salas se vayan llenando
  faltan() { const l = this.puestos(), min = Math.min(...l.map((p) => p.hay)); return l.filter((p) => p.hay < p.cupo && p.hay < min + 9).sort((a, b) => a.hay - b.hay).map((p) => p.oficio); }
  necesarios() { return this.puestos().reduce((n, p) => n + Math.min(p.hay, p.cupo), 0); }
  mejorado(id) { return this.mejoras.includes(id); }
  gente() { const jefes = this.jefes(); return this.residentes.map((p) => { const { usuario, motivo, oficio, aprendiz, hechas = 0 } = p, e = this.encargoDe(p); return { usuario, motivo, oficio, aprendiz: Boolean(aprendiz), hechas, fuera: this.#explorando(usuario), nivel: this.nivel(p), jefe: jefes.has(usuario), palabra: e.palabra, van: e.van }; }); }

  // ---- Cada sala mantiene viva una necesidad (0 a 100) y sube de nivel con las tareas personales terminadas ----
  #vital(o, n) { this.vitales[o] = Math.max(0, Math.min(100, this.vitales[o] + n)); }
  nivelSala(o) { return 1 + (this.trabajo[o] >= 6) + (this.trabajo[o] >= 18); }
  nivel(p) { return p.aprendiz ? 0 : 1 + Math.min(4, Math.floor((p.cumplidas ?? 0) / 2)); }
  // Quien más tareas personales terminó en cada sala
  jefes() { const m = {}; for (const p of this.residentes) if ((p.cumplidas ?? 0) > 1 && !(m[p.oficio]?.cumplidas >= p.cumplidas)) m[p.oficio] = p; return new Set(Object.values(m).map((p) => p.usuario)); }
  // La tarea personal: la primera depende de lo que contó al entrar; después van cambiando
  encargoDe(p) {
    const l = TAREAS[p.oficio];
    if (!p.encargo || !l[p.encargo.i]) { const t = limpio(p.motivo ?? ''), i = l.findIndex((x) => x.pista.test(t)); p.encargo = { i: i < 0 ? Math.floor(Math.random() * l.length) : i, van: 0 }; }
    const k = p.encargo.reto; if (k) return { palabra: k.palabra, texto: k.texto, clave: k.clave, re: new RegExp(`\\b${k.clave}\\b`), van: 0, meta: 1 };
    const x = l[p.encargo.i]; return { palabra: x.palabra, texto: x.texto, re: x.re, van: p.encargo.van, meta: this.config.vecesPorTarea };
  }
  #cumplir(p, regalo = false) {
    const o = p.oficio, antes = this.nivelSala(o), n = this.nivel(p), l = TAREAS[o].length;
    p.cumplidas = (p.cumplidas ?? 0) + 1; p.encargo = { i: (p.encargo.i + 1 + Math.floor(Math.random() * (l - 1))) % l, van: 0, ...(p.cumplidas % 3 === 2 ? { reto: crearReto() } : {}) };
    this.trabajo[o]++; if (!regalo) this.#logro(p.usuario, 'tarea', 3); this.#avanza('tareas'); this.#vital(o, 5); this.#sumar(1); this.obra += 6;
    if (this.nivelSala(o) > antes) this.subidas.push({ oficio: o, nivel: this.nivelSala(o), sala: SALAS[o].sala });
    return this.nivel(p) > n;
  }
  ficha(usuario) {
    const p = this.residentes.find((q) => q.usuario === usuario); if (!p) return null;
    const { palabra, texto, van, meta } = this.encargoDe(p);
    return { usuario, motivo: p.motivo, oficio: p.oficio, icono: OFICIOS[p.oficio].icono, sala: SALAS[p.oficio].sala, nivel: this.nivel(p), apodo: p.apodo ?? null, jefe: this.jefes().has(usuario), insignias: this.insignias(usuario), puntos: this.hoy.get(usuario) ?? 0, cumplidas: p.cumplidas ?? 0, palabra, texto, van, meta };
  }

  permitido(texto) {
    const palabras = normalizar(texto).split(/[^a-z]+/);
    return !palabras.some((p) => this.config.palabrasProhibidas.some((x) => p.startsWith(normalizar(x))));
  }

  bloquear(usuario) {
    this.bloqueados.add(usuario);
    this.cola = this.cola.filter((p) => p.usuario !== usuario);
    this.residentes = this.residentes.filter((p) => p.usuario !== usuario);
    this.llegados = this.llegados.filter((n) => n !== usuario);
    for (const m of [this.donantes, this.ojos, this.pendientes, this.acusaciones]) m?.delete(usuario);
  }

  #fecha() { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; }
  // ---- Puntos de hoy e insignias: solo se ganan jugando, nunca con regalos ----
  #logro(usuario, que, puntos = 0, n = 1) {
    if (puntos) this.hoy.set(usuario, (this.hoy.get(usuario) ?? 0) + puntos);
    const l = this.logros.get(usuario) ?? {}, antes = l[que] ?? 0, ahora = (l[que] = que === 'dias' ? n : antes + n); this.logros.delete(usuario); this.logros.set(usuario, l);
    const m = INSIGNIAS[que]?.findLast(([meta]) => antes < meta && ahora >= meta); if (m && this.medallas.length < 8) this.medallas.push({ usuario, icono: m[1], nombre: m[2] });
  }
  insignias(usuario) { const l = this.logros.get(usuario) ?? {}; return Object.entries(INSIGNIAS).flatMap(([k, x]) => { const m = x.findLast(([meta]) => (l[k] ?? 0) >= meta); return m ? [m[1]] : []; }).join(''); }
  clasificacion(n = 5) { return [...this.hoy].filter(([u]) => !this.bloqueados.has(u)).sort((a, b) => b[1] - a[1]).slice(0, n).map(([usuario, puntos]) => ({ usuario, puntos, insignias: this.insignias(usuario) })); }
  // ---- Objetivo común ----
  #nuevoObjetivo() { const o = sacar('objetivo', OBJETIVOS), a = Math.min(80, this.#despiertos()), meta = Math.max(1, Math.round(o.meta(a))); this.objetivo = { id: o.id, icono: o.icono, texto: o.texto.replace('{n}', meta), meta, van: 0, quienes: new Set(), desde: this.turno }; }
  #despiertos() { const z = Date.now(); let n = 0; for (const t of this.activos.values()) if (z - t < 180_000) n++; return n; }
  #avanza(id, usuario = null, n = 1) {
    const o = this.objetivo; if (!o || this.turno - o.desde > 12) this.#nuevoObjetivo(); if (this.objetivo.id !== id) return; const x = this.objetivo;
    if (usuario) { if (x.quienes.has(usuario)) return; x.quienes.add(usuario); } x.van += n; if (x.van < x.meta) return;
    const texto = x.texto; this.#sumar(5); for (const k of Object.keys(OFICIOS)) this.#vital(k, 5); this.#nuevoObjetivo(); this.cumplidos.push({ texto, siguiente: this.objetivo.texto, icono: this.objetivo.icono });
  }
  // ---- La fila también ayuda: una palabra que cambia y da ventaja para entrar ----
  get encargoFila() { return FILA[(this.invierno * 7 + Math.floor(this.turno / 4)) % FILA.length]; }
  #ayudaFila(usuario, t) {
    const [palabra] = this.encargoFila; if (limpio(palabra) !== t || this.ventana?.usuario === usuario || this.grupo.some((p) => p.usuario === usuario)) return null;
    const h = this.enFila.get(usuario) ?? new Set(); if (h.has(palabra)) return { tipo: 'aviso', texto: `📋 ${usuario}, ya ayudaste. Pronto cambia el encargo` }; if (h.size >= 5) return { tipo: 'nada' };
    h.add(palabra); this.enFila.set(usuario, h); this.#beneficio(usuario, { bonus: 4, puestos: 1 }); this.#logro(usuario, 'ayuda', 1); this.#avanza('fila', usuario); this.#alCofre(1);
    if (!this.#conocido(usuario)) this.#nueva(usuario, `traigo ${palabra.toLowerCase()} para todos`, true);
    return { tipo: 'fila', usuario, palabra, puesto: this.cola.findIndex((p) => p.usuario === usuario) + 1 };
  }
  // ---- Pruebas del refugio: juega todo el chat y ganan todos los que aciertan ----
  abrirPrueba(id) { return (this.fiesta = new Fiesta(id, { gente: mezclar(this.residentes).map((p) => ({ usuario: p.usuario, motivo: p.motivo })) })); }
  // ---- Leyes absurdas ----
  leyActiva() { return this.ley && this.turno < this.ley.hasta ? this.ley : null; }
  #obedecer(usuario) {
    const l = this.ley, z = Date.now(); this.activos.set(usuario, z); this.participantes.add(usuario); if (z - (l.quien.get(usuario) ?? 0) < 60_000) return;
    l.quien.set(usuario, z); l.van++; this.#logro(usuario, 'ley', 2); this.#beneficio(usuario, { bonus: 2 }); this.#vital('musica', 1); this.#alCofre(1); if (this.obedecen.length < 6) this.obedecen.push({ usuario, icono: l.icono, corto: l.corto });
  }
  abrirVotoLey() {
    const l = [sacar('ley', LEYES), sacar('ley', LEYES)]; if (l[0] === l[1]) l[1] = LEYES[(LEYES.indexOf(l[0]) + 1) % LEYES.length];
    this.decision = { opciones: l.map((x) => ({ texto: x.texto, e: { musica: 10 }, fin: x.fin, ley: x })), votos: new Map() }; return { icono: '📜', titulo: 'LEY ABSURDA', texto: 'El chat manda. ¿Cuál cumplimos?', opciones: l.map((x) => ({ texto: x.texto, efecto: `${x.icono} ${x.corto}` })) };
  }
  // ---- Noche de chistes: se escriben, el sargento lee tres y se vota riendo ----
  abrirChistes() { this.chistes = { lista: new Map(), actual: null, risas: new Map(), rieron: new Set() }; }
  #chistear(usuario, texto) {
    const c = this.chistes, t = limpio(texto);
    if (/j[aeij]{2,}|\bx+d+\b|\blol\b|😂|🤣/.test(t) && t.length < 30) { if (!c.actual || c.actual === usuario) return { tipo: 'nada' }; c.rieron.add(usuario); const s = c.risas.get(c.actual) ?? new Set(); s.add(usuario); c.risas.set(c.actual, s); return { tipo: 'risa', usuario, van: s.size }; }
    if (c.actual || texto.split(' ').length < 3 || /https?:|www\./.test(texto)) return null;
    c.lista.set(usuario, texto); const a = analizar(texto); if (this.#conocido(usuario) || !a.oficio) return { tipo: 'chiste', usuario, van: c.lista.size }; return null; // quien pide entrar sigue entrando en la fila
  }
  elegirChistes(n = 3) { return mezclar([...this.chistes.lista]).filter(([u]) => !this.bloqueados.has(u)).sort((a, b) => (b[1].length > 22) - (a[1].length > 22)).slice(0, n).map(([usuario, texto]) => ({ usuario, texto })); }
  cerrarChistes(leidos) {
    const c = this.chistes; this.chistes = null; for (const u of c.lista.keys()) this.#logro(u, 'risa', 2); for (const u of c.rieron) this.#logro(u, 'jugo', 1);
    const l = leidos.map((x) => ({ ...x, risas: c.risas.get(x.usuario)?.size ?? 0 })).sort((a, b) => b.risas - a.risas), gana = l[0]?.risas ? l[0] : null, total = c.rieron.size, rio = total >= Math.max(2, Math.min(25, this.#despiertos() * .25));
    if (gana) { this.#logro(gana.usuario, 'risa', 6); this.#beneficio(gana.usuario, { bonus: 12, puestos: 5 }); } this.#vital('musica', rio ? 25 : 8); this.#sumar(rio ? 6 : 1); this.labor += Math.min(6, c.lista.size); return { gana, total, rio };
  }
  // ---- Noticias con nombres de verdad ----
  noticias(n = 3) {
    const g = mezclar(this.residentes), peor = this.puestos().sort((a, b) => a.vital - b.vital)[0], mejor = [...this.residentes].sort((a, b) => (b.hechas ?? 0) - (a.hechas ?? 0))[0], con = g.find((p) => p.apodo);
    const d = { a: g[0]?.usuario, b: g[1]?.usuario, mejor: mejor?.hechas ? mejor : null, ultimo: this.residentes.at(-1), fuera: this.fuera, reservas: Math.ceil(this.reservas), floja: peor.vital < 55 && SALAS[peor.oficio].sala, flojaVital: peor.vital, apodo: con && [con.usuario, con.apodo] };
    const l = []; for (let i = 0; i < 20 && l.length < n; i++) { const x = sacar('noticia', NOTICIAS)(d); if (x && !l.some((y) => y[1] === x[1])) l.push(x); } return l;
  }
  // ---- Hablar con el sargento: preguntas y burlas a petición, de una en una ----
  #consultar(usuario, texto, a, yo) {
    const t = limpio(texto), burla = PIDE_BURLA.test(t); if (!burla && !/\b(morsa|sargento)\b/.test(t)) return null;
    if (yo && this.encargoDe(yo).re.test(t)) return null; if (!burla && !this.#conocido(usuario) && !a.pregunta) return null; // quien aún no pidió entrar va a la fila
    const z = Date.now(); this.ultimaConsulta ??= new Map(); if (z - (this.ultimaConsulta.get(usuario) ?? 0) < 90_000 || this.consultas.length >= 4) return { tipo: 'aviso', texto: `😈 ${usuario}, el sargento está ocupado. Prueba en un rato` };
    this.ultimaConsulta.set(usuario, z); this.consultas.push({ usuario, texto, burla }); this.#logro(usuario, 'charla', 1); return { tipo: 'aviso', texto: `😈 ${usuario}, el sargento te contesta ahora` };
  }
  cerrarRonda() { return this.fiesta.cerrar(); }
  terminarPrueba() {
    const f = this.fiesta; this.fiesta = null; this.pasada = { f, fin: Date.now() }; const dentro = [];
    for (const u of f.jugaron) {
      const pts = f.puntos.get(u) ?? 0, p = this.residentes.find((q) => q.usuario === u); this.#logro(u, pts ? 'prueba' : 'jugo', 1 + pts); if (pts) this.#avanza('aciertos');
      if (p) { if (pts) { p.hechas = (p.hechas ?? 0) + 1; if (p.aprendiz && p.hechas >= 3) p.aprendiz = false; this.#vital(p.oficio, 2); dentro.push(u); } } else if (pts) this.#beneficio(u, { bonus: Math.min(12, 4 + pts), puestos: 2 });
    }
    const bien = [...f.puntos].filter(([, x]) => x).sort((a, b) => b[1] - a[1]).map(([u]) => u); this.#sumar(Math.min(6, 1 + bien.length * .5) * (bien.length ? 1 : 0)); this.labor += Math.min(6, bien.length); this.#alCofre(Math.min(12, f.jugaron.size));
    return { bien, dentro, jugaron: f.jugaron.size };
  }

  // ---- Vuelve otro día: +3 puntos por cada día, hasta 12 ----
  #saludar(usuario) {
    const hoy = this.#fecha(), f = this.fieles.get(usuario);
    if (f?.[1] === hoy) return;
    const dias = (f?.[0] ?? 0) + 1; this.fieles.delete(usuario); this.fieles.set(usuario, [dias, hoy]);
    this.#logro(usuario, 'dias', 0, dias); if (dias > 1) { this.volvieron.push({ usuario, dias }); if (this.volvieron.length > 5) this.volvieron.shift(); }
  }
  diasDe(usuario) { return this.fieles.get(usuario)?.[0] ?? 1; }
  // ---- El cofre: tareas, likes, seguidores, compartidos y regalos lo llenan entre todos ----
  #alCofre(n) { this.cofre.van = Math.min(this.cofre.meta, this.cofre.van + n); }
  tocaCofre() { return this.cofre.van >= this.cofre.meta && (this.invierno * 1000 + this.turno) - (this.ultimoCofre ?? -99) >= 6 && !this.acabo(); }
  abrirCofre() {
    const c = this.cofre, nivel = c.nivel; this.ultimoCofre = this.invierno * 1000 + this.turno; this.#sumar(10); for (const o of Object.keys(OFICIOS)) this.#vital(o, 12);
    this.cofre = { van: 0, meta: Math.min(1500, Math.round(c.meta * 1.4)), nivel: nivel + 1, likes: 0 }; return { nivel };
  }
  compartir(usuario) { if (this.bloqueados.has(usuario) || !this.permitido(usuario)) return false; this.#alCofre(5); this.#beneficio(usuario, { puestos: 5, bonus: 8 }); return true; }

  unirse(usuario) {
    if (this.bloqueados.has(usuario) || !this.permitido(usuario) || this.llegados.includes(usuario) || this.#conocido(usuario)) return false;
    this.llegados.push(usuario);
    if (this.llegados.length > 12) this.llegados.shift();
    return true;
  }
  #conocido(u) { return this.ventana?.usuario === u || this.cola.some((p) => p.usuario === u) || this.grupo.some((p) => p.usuario === u) || this.residentes.some((p) => p.usuario === u); }

  // Devuelve qué se hizo con el comentario, para enseñarlo en pantalla al momento
  comentar(usuario, bruto) {
    let texto = bruto.replace(/\s+/g, ' ').trim().slice(0, 110);
    const cumple = this.leyActiva() && texto.search(this.ley.re) >= 0; if (cumple) { texto = texto.replace(this.ley.re, ' ').replace(/\s+/g, ' ').replace(/[\s,]+$/, '').trim(); if (!this.bloqueados.has(usuario) && this.permitido(texto) && this.permitido(usuario)) this.#obedecer(usuario); if (!/[\p{L}\p{N}]/u.test(texto)) return { tipo: 'ley' }; }
    if ((texto.length < 2 && !((this.mision || this.decision || this.duelo) && /\d/.test(texto)) && !(this.fiesta && /[a-d1-9]/i.test(texto))) || this.bloqueados.has(usuario) || !this.permitido(texto) || !this.permitido(usuario)) return null;
    this.llegados = this.llegados.filter((n) => n !== usuario);
    this.activos.set(usuario, Date.now()); this.participantes.add(usuario); this.#saludar(usuario);
    if (this.fiesta) { const f = this.fiesta.jugar(usuario, texto); if (f) return f; } else if (this.pasada && Date.now() - this.pasada.fin < 12_000 && this.pasada.f.es(texto) && texto.length < 16) return { tipo: 'nada' };
    if (this.chistes) { const r = this.#chistear(usuario, texto); if (r) return r; }
    if (this.duelo) { const d = this.#duelar(usuario, limpio(texto)); if (d) return d; }
    if (this.emergencia?.re.test(limpio(texto))) return this.#ayudar(usuario);
    if (this.decision) { const v = /^\W*(1|uno|la 1|opcion 1)\W*$/.test(limpio(texto)) ? 0 : /^\W*(2|dos|la 2|opcion 2)\W*$/.test(limpio(texto)) ? 1 : -1; if (v >= 0) { if (!this.decision.votos.has(usuario)) this.#logro(usuario, 'voto', 1); this.decision.votos.set(usuario, v); return { tipo: 'voto', ...this.votos() }; } }
    if (this.mision?.ok(texto) && !this.mision.bien?.has(usuario)) return this.#acertar(usuario);
    if (this.acusaciones) {
      const a = this.#acusado(texto);
      if (a) { this.acusaciones.set(usuario, a); return { tipo: 'acusa', acusado: a }; }
    }
    const n = normalizar(texto), a = analizar(texto);
    if (this.ventana?.usuario === usuario) {
      if (this.decidido) return null;
      if (!this.escucha) { this.ventana.motivo = `${this.ventana.motivo} ${texto}`.slice(0, 160); return null; } // siguió escribiendo antes de la pregunta
      this.ventana.respuesta = `${this.ventana.respuesta ?? ''} ${texto}`.trim().slice(0, 160);
      return { tipo: 'respuesta', texto: this.ventana.respuesta };
    }
    const delGrupo = this.grupo.find((p) => p.usuario === usuario);
    if (delGrupo) { if (delGrupo.visto) return null; delGrupo.respuesta = `${delGrupo.respuesta ?? ''} ${texto}`.trim().slice(0, 160); return { tipo: 'grupo', usuario, texto: delGrupo.respuesta }; }
    if (SI.test(n) || NO.test(n)) {
      if (this.ventana && this.escucha) { this.opiniones.set(usuario, SI.test(n)); return { tipo: 'opinion', ...this.balance() }; }
      if (!a.oficio && !a.cosas.length && !a.excusa && !a.entrar) return null;
    }
    const yo = this.residentes.find((p) => p.usuario === usuario), c = this.#consultar(usuario, texto, a, yo); if (c) return c;
    if (!yo) { const f = this.#ayudaFila(usuario, limpio(texto).trim()); if (f) return f; }
    if (yo) return this.#trabajar(yo, limpio(texto)) ?? { tipo: 'dentro', texto, palabra: this.encargoDe(yo).palabra };
    const util = a.oficio || a.cosas.length || a.excusa, algo = util || a.entrar || a.saludo || a.pregunta || a.pena || a.piropo || texto.split(' ').length > 2;
    // Un intento de resolver el reto, aunque falle o llegue tarde, no es una petición para entrar
    if (!util && !a.entrar && (this.mision || (this.previa && Date.now() - this.previa.fin < 15_000 && this.previa.ok(texto)))) return { tipo: 'nada' };
    const existente = this.cola.find((p) => p.usuario === usuario);
    if (existente) { if (util || !existente.util) { existente.motivo = texto; existente.util = Boolean(util); } return { tipo: 'cola', puesto: this.cola.indexOf(existente) + 1 }; }
    // Con mucha fila no pierde turnos con «jaja» o emojis
    if (!algo && this.cola.length > 3) return null;
    const persona = this.#nueva(usuario, texto, util), m = this.memoria.get(usuario);
    if (!persona) return null;
    if (m?.callado) { persona.previo = m.motivo; m.callado = false; this.#alFrente(persona); persona.primero = false; } // contestó tarde: pasa ya
    return { tipo: 'cola', nuevo: true, puesto: this.cola.indexOf(persona) + 1 };
  }
  // ---- Vida dentro del refugio ----
  #trabajar(p, t) {
    const S = SALAS[p.oficio], espera = this.config.segundosEntreTareas * 1000;
    const enc = this.encargoDe(p);
    if (FICHA.test(t)) { if (!this.fichas.includes(p.usuario) && this.fichas.length < 6) this.fichas.push(p.usuario); return { tipo: 'aviso', texto: `📋 ${p.usuario}: ${enc.texto}. ${enc.clave ? 'Responde' : 'Escribe'} ${enc.palabra} (${enc.van}/${enc.meta})` }; }
    if (EXPLORAR.test(t)) {
      const x = this.expedicion;
      if (x && !x.equipo.includes(p.usuario) && x.equipo.length < 5 && this.turno < x.vuelve) { this.#logro(p.usuario, 'explora', 2); x.equipo.push(p.usuario); return { tipo: 'explora', usuario: p.usuario, equipo: x.equipo.length }; }
      if (x || this.turno - this.ultimaExpedicion < 4) return { tipo: 'aviso', texto: `🥾 ${p.usuario}, ahora no se puede salir. Prueba luego` };
      this.#logro(p.usuario, 'explora', 2); this.expedicion = { equipo: [p.usuario], vuelve: this.turno + 2 }; this.ultimaExpedicion = this.turno;
      return { tipo: 'explora', usuario: p.usuario, equipo: 1 };
    }
    const personal = enc.re.test(t);
    if (!personal && !S.re.test(t)) return Object.values(TAREAS).flat().some((x) => x.re.test(t)) && t.split(' ').length < 4 ? { tipo: 'aviso', texto: `🛠️ ${p.usuario}, tu tarea es ${enc.palabra}` } : null;
    if (Date.now() - (p.ultima ?? 0) < espera || this.#explorando(p.usuario)) return { tipo: 'nada' };
    p.ultima = Date.now(); p.hechas = (p.hechas ?? 0) + 1;
    this.#sumar(p.aprendiz ? .5 : 1); this.#alCofre(1); this.obra += 4; this.labor++; this.hoy.set(p.usuario, (this.hoy.get(p.usuario) ?? 0) + 1); this.#avanza('gente', p.usuario); this.#vital(p.oficio, personal ? 2 : 1);
    const aprendio = p.aprendiz && p.hechas >= 3; if (aprendio) p.aprendiz = false;
    let cumplio = false, sube = false;
    if (personal && ++p.encargo.van >= enc.meta) { cumplio = true; sube = this.#cumplir(p); }
    const sigue = this.encargoDe(p);
    return { tipo: 'tarea', usuario: p.usuario, oficio: p.oficio, hechas: p.hechas, aprendio: Boolean(aprendio), personal, palabra: enc.palabra, van: personal ? enc.van + 1 : enc.van, meta: enc.meta, cumplio, sube, nivel: this.nivel(p), ahora: sigue.palabra, lleva: sigue.van };
  }
  #explorando(u) { return Boolean(this.expedicion?.equipo.includes(u)); }

  // ---- La bestia: una barra de vida que baja todo el chat escribiendo, con likes o con regalos ----
  tocaBestia() { return Boolean(BESTIAS[this.dia]) && this.ultimaBestia !== this.dia && !this.acabo(); }
  abrirBestia() {
    const hoy = Date.now(); for (const [u, t] of this.activos) if (hoy - t > 90_000) this.activos.delete(u);
    this.ultimaBestia = this.dia; const [titulo, texto] = BESTIAS[this.dia], k = { 10: 0, 20: 1, 29: 2 }[this.dia];
    return (this.emergencia = { bestia: true, cual: k, titulo, texto, palabra: 'ATAQUE', re: /\bata(qu|c)|\bbola|\bpum/, oficio: 'guerra', icono: '👹', meta: Math.min(200, Math.round((10 + this.activos.size * 1.2) * (1 + k * .15))), van: 0, ayuda: 0, manos: new Map(), regalos: new Map() });
  }
  // ---- Duelo de salas: quien vive en una la defiende; los demás animan con 1 o 2 ----
  tocaDuelo() { return this.turno % this.config.turnosEntreDuelos === 5 && !this.acabo() && this.#rivales().length > 1; }
  #rivales() { return this.puestos().filter((p) => this.residentes.some((q) => q.oficio === p.oficio)).sort((a, b) => b.hay - a.hay || Math.random() - .5).slice(0, 4); }
  abrirDuelo() { const s = mezclar(this.#rivales()).slice(0, 2).map((p) => p.oficio); this.duelo = { salas: s, puntos: [0, 0], manos: new Map(), lado: new Map() }; return { salas: s.map((o) => ({ oficio: o, sala: SALAS[o].sala, icono: OFICIOS[o].icono, verbo: SALAS[o].verbo })) }; }
  #duelar(usuario, t) {
    const d = this.duelo, yo = this.residentes.find((p) => p.usuario === usuario), mia = yo ? d.salas.indexOf(yo.oficio) : -1;
    let i = /^\W*(1|uno)\W*$/.test(t) ? 0 : /^\W*(2|dos)\W*$/.test(t) ? 1 : -1; if (i < 0) i = d.salas.findIndex((o) => SALAS[o].re.test(t) || (yo?.oficio === o && this.encargoDe(yo).re.test(t)));
    if (i < 0) return null; if (mia >= 0) i = mia; // nadie juega contra su propia sala
    const n = d.manos.get(usuario) ?? 0; d.lado.set(usuario, i); if (n >= 10) return { tipo: 'nada' };
    if (n < 3) this.hoy.set(usuario, (this.hoy.get(usuario) ?? 0) + 1); d.manos.set(usuario, n + 1); d.puntos[i] += mia >= 0 ? 2 : 1; return { tipo: 'duelo', usuario, lado: i };
  }
  #donarDuelo(usuario, monedas) { const d = this.duelo, yo = this.residentes.find((p) => p.usuario === usuario), mia = yo ? d.salas.indexOf(yo.oficio) : -1, i = mia >= 0 ? mia : d.lado.get(usuario) ?? (d.puntos[0] <= d.puntos[1] ? 0 : 1); d.puntos[i] += Math.max(5, Math.min(60, monedas)); }
  cerrarDuelo() {
    const d = this.duelo, [a, b] = d.puntos, gana = a === b ? -1 : a > b ? 0 : 1; this.duelo = null; this.#sumar(5); d.salas.forEach((o, i) => this.#vital(o, gana < 0 || i === gana ? 20 : 6));
    const heroe = [...d.manos].filter(([u]) => gana < 0 || d.lado.get(u) === gana).sort((x, y) => y[1] - x[1])[0]?.[0] ?? null;
    return { gana, puntos: d.puntos, sala: gana < 0 ? null : SALAS[d.salas[gana]].sala, oficio: d.salas[Math.max(0, gana)], heroe };
  }

  // ---- Decisiones: el chat vota y cambia el mundo ----
  abrirDecision() {
    const d = elegir(DECISIONES.filter((x) => !this.usadas.includes(x.titulo))); this.usadas.push(d.titulo); if (this.usadas.length > 6) this.usadas.shift();
    this.decision = { ...d, votos: new Map() }; return { icono: d.icono, titulo: d.titulo, texto: d.texto, opciones: d.opciones.map((o) => ({ texto: o.texto, efecto: this.#efecto(o.e) })) };
  }
  #efecto(e) { return Object.entries(e).map(([k, n]) => `${k === 'r' ? '📦' : VITALES[k][0]}${n > 0 ? '+' : '−'}${Math.abs(n)}`).join('  '); }
  votos() { const v = [0, 0]; for (const x of this.decision.votos.values()) v[x]++; return { votos: v }; }
  cerrarDecision() {
    const [a, b] = this.votos().votos, gana = a === b ? Math.floor(Math.random() * 2) : a > b ? 0 : 1, o = this.decision.opciones[gana]; this.decision = null;
    if (o.ley) this.ley = { ...o.ley, hasta: this.turno + 12, van: 0, quien: new Map() };
    for (const [k, n] of Object.entries(o.e)) k === 'r' ? this.#sumar(n) : this.#vital(k, n);
    return { ley: o.ley ? { icono: o.ley.icono, corto: o.ley.corto } : null, gana, votos: [a, b], opcion: o.texto, fin: o.fin, efecto: this.#efecto(o.e) };
  }
  // ---- Misiones: quien acierta primero gana. Desde fuera, los puntos sirven para entrar ----
  abrirMision() { const con = [...new Set(this.residentes.map((p) => p.oficio))]; return (this.mision = crearMision(con.length > 1 ? con : undefined)); }
  #acertar(usuario) {
    const m = this.mision, p = this.residentes.find((q) => q.usuario === usuario); (m.bien ??= new Set()).add(usuario); this.#logro(usuario, 'prueba', m.ganador ? 3 : 5); this.#avanza('aciertos');
    if (m.ganador) { if (p) { p.hechas = (p.hechas ?? 0) + 1; this.#sumar(.5); } else this.#beneficio(usuario, { bonus: 8, puestos: 2 }); return { tipo: 'nada' }; }
    m.ganador = usuario; m.dentro = Boolean(p); this.labor += 3; this.obra += 10;
    if (p) { p.hechas = (p.hechas ?? 0) + 2; if (p.aprendiz && p.hechas >= 3) p.aprendiz = false; this.#sumar(5); this.#vital(p.oficio, 6); } else this.#beneficio(usuario, { bonus: this.config.puntosPorMision, puestos: 3 });
    return { tipo: 'acierto', usuario, dentro: m.dentro };
  }
  cerrarMision() { const { ganador = null, dentro = false, respuesta, oficio, bien } = this.mision; this.previa = { ok: this.mision.ok, fin: Date.now() }; this.mision = null; return { ganador, mas: Math.max(0, (bien?.size ?? 0) - 1), dentro, respuesta, oficio, puntos: this.config.puntosPorMision }; }
  // El trabajo de la gente también hace pasar el tiempo, aunque no llegue nadie nuevo
  jornada() {
    if (this.labor < this.config.accionesPorJornada || this.acabo()) return false;
    this.labor -= this.config.accionesPorJornada; this.turno++;
    if (this.turno % this.config.personasPorDia === 0) this.#pasarDia();
    return true;
  }
  #sumar(n) { this.reservas = Math.max(0, Math.min(100, Math.round((this.reservas + n) * 10) / 10)); }
  abrirEmergencia() {
    const hoy = Date.now(); for (const [u, t] of this.activos) if (hoy - t > 90_000) this.activos.delete(u);
    let e; do e = sacar('emergencia', EMERGENCIAS); while (e.oficio === this.ultimaEmergencia); const ayuda = this.residentes.filter((p) => p.oficio === e.oficio).length;
    this.ultimaEmergencia = e.oficio;
    const meta = Math.min(120, Math.round((6 + this.activos.size * .9) * (this.mejorado('botiquin') ? .7 : 1)));
    return (this.emergencia = { ...e, meta, van: Math.min(ayuda, Math.floor(meta / 2)), ayuda, manos: new Map() });
  }
  abrirColecta() {
    let e; do e = sacar('colecta', COLECTAS); while (e.oficio === this.ultimaColecta); this.ultimaColecta = e.oficio;
    const hoy = Date.now(); for (const [u, t] of this.activos) if (hoy - t > 90_000) this.activos.delete(u);
    return (this.emergencia = { ...e, colecta: true, meta: Math.min(150, Math.round(10 + this.activos.size * 1.1)), van: 0, ayuda: 0, manos: new Map(), regalos: new Map() });
  }
  #ayudar(usuario) {
    const e = this.emergencia, n = e.manos.get(usuario) ?? 0;
    if (n >= (e.bestia ? 10 : 6)) return { tipo: 'nada' }; // que ayude más gente
    this.#logro(usuario, 'ayuda', n < 3 ? 1 : 0); e.manos.set(usuario, n + 1); e.van += this.residentes.some((p) => p.usuario === usuario) ? 2 : 1;
    return { tipo: 'ayuda', usuario, bestia: Boolean(e.bestia) };
  }
  cerrarEmergencia() {
    const e = this.emergencia, exito = e.van >= e.meta, heroe = [...(e.regalos?.size ? e.regalos : e.manos)].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
    this.emergencia = null;
    if (e.bestia) { this.#sumar(exito ? 15 : -12); this.#vital('guerra', exito ? 30 : -25); this.#vital('musica', exito ? 15 : -10); if (exito) this.obra += 25; return { exito, heroe, bestia: true, nombre: e.titulo, golpes: e.van, texto: exito ? 'Salió volando. Dejó 15 de reservas en la nieve.' : 'Se llevó 12 de reservas. ¡Volverá!' }; }
    if (e.colecta) { if (exito) { this.#sumar(12); this.obra += 30; this.#vital(e.oficio, 25); } return { exito, heroe, colecta: true, oficio: e.oficio, texto: exito ? e.bien : e.mal }; }
    this.#sumar(exito ? 6 : -10); this.#vital(e.oficio, exito ? 15 : -20); if (exito) this.obra += 15;
    return { exito, heroe, oficio: e.oficio, texto: exito ? e.bien : e.mal };
  }
  // Devuelve la mejora recién terminada, si la hay
  terminarObra() {
    const m = MEJORAS[this.mejoras.length];
    if (!m) { this.obra = 0; return null; }
    if (this.obra < 100) return null;
    this.obra -= 100; this.mejoras.push(m.id); return m;
  }
  volverExpedicion() {
    const x = this.expedicion;
    if (!x || this.turno < x.vuelve) return null;
    this.expedicion = null;
    const equipo = this.residentes.filter((q) => x.equipo.includes(q.usuario)), p = equipo[0]; if (!p) return null;
    const d = Math.random() - (equipo.some((q) => q.oficio === 'guerra') ? .1 : 0) - equipo.length * .04, que = this.mejorado('radio') || d < .62 ? 'bien' : d < .85 ? 'nada' : 'mal', L = LUGARES[this.lugar], suma = { bien: 8 + equipo.length, nada: 0, mal: -4 }[que];
    this.#sumar(suma); for (const q of equipo) q.hechas = (q.hechas ?? 0) + 2;
    const base = { usuario: p.usuario, equipo: equipo.map((q) => q.usuario), oficio: p.oficio, que, suma };
    if (que === 'bien' && L) { this.lugar++; this.#vital(L.oficio, 25); this.obra += 10; if (!LUGARES[this.lugar]) this.#sumar(20); return { ...base, lugar: this.lugar, descubre: L.nombre, icono: L.icono, texto: L.premio }; }
    return { ...base, lugar: this.lugar, texto: `${equipo.length > 1 ? 'El equipo' : p.usuario} ${elegir(EXPEDICION[que])}` };
  }

  #nueva(usuario, motivo, util) {
    const extra = this.pendientes.get(usuario);
    if (this.cola.length >= this.config.maximoEnCola && !extra) return null;
    const persona = { usuario, motivo, util: Boolean(util), adelantados: 0, primero: false, bonus: extra?.bonus ?? 0, dias: this.diasDe(usuario), fiel: Math.min(12, (this.diasDe(usuario) - 1) * 3) };
    this.cola.push(persona);
    if (extra) { this.pendientes.delete(usuario); if (extra.primero) this.#alFrente(persona); else this.#adelantar(persona, extra.puestos); }
    return persona;
  }

  regalo(usuario, monedas) {
    if (!(monedas > 0) || this.bloqueados.has(usuario) || !this.permitido(usuario)) return null;
    this.donantes.set(usuario, (this.donantes.get(usuario) ?? 0) + monedas);
    const nivel = [...this.config.regalos].sort((a, b) => b.monedasMinimas - a.monedasMinimas).find((r) => monedas >= r.monedasMinimas);
    if (!nivel) return null;
    if (nivel.escudo) this.escudos.add(usuario);
    this.activos.set(usuario, Date.now());
    this.#alCofre(Math.max(3, Math.min(60, monedas))); this.participantes.add(usuario); this.#saludar(usuario); if (this.duelo) this.#donarDuelo(usuario, monedas); const mundo = this.#efectoRegalo(usuario, nivel);
    const e = this.emergencia; if (e) { e.van += Math.max(5, monedas); e.regalos?.set(usuario, (e.regalos.get(usuario) ?? 0) + monedas); }
    // Para quien ya está dentro, un regalo es una tarea grande: suma, adelanta la obra y enseña el oficio
    const yo = this.residentes.find((p) => p.usuario === usuario);
    if (yo) { yo.hechas = (yo.hechas ?? 0) + 3; const aprendio = Boolean(yo.aprendiz); const enc = this.encargoDe(yo); yo.aprendiz = false; this.#sumar(8); this.obra += 10; this.labor += 2; const sube = this.#cumplir(yo, true), sigue = this.encargoDe(yo); return { dentro: true, oficio: yo.oficio, hechas: yo.hechas, aprendio, personal: true, cumplio: true, sube, nivel: this.nivel(yo), palabra: enc.palabra, van: enc.meta, meta: enc.meta, ahora: sigue.palabra, lleva: 0, ...mundo, texto: mundo.efecto > 1 ? mundo.texto : `terminó «${enc.texto}» y +8 de reservas` }; }
    this.#beneficio(usuario, { primero: nivel.primero, bonus: nivel.puntos, puestos: 5 });
    // Quien regala sin haber escrito también tiene su turno
    if (!this.#conocido(usuario)) this.#nueva(usuario, 'les traigo un regalo', false);
    return { ...mundo, texto: mundo.efecto > 1 ? `${mundo.texto} Y pasa el primero` : nivel.texto };
  }
  // Lo que un regalo cambia en el refugio, además de ayudar a quien lo manda. Siempre es lo mismo: aquí no hay azar
  #efectoRegalo(usuario, nivel) {
    const efecto = nivel.efecto ?? 1; if (efecto < 2) return { efecto };
    const yo = this.residentes.find((p) => p.usuario === usuario), o = Object.keys(OFICIOS).sort((a, b) => this.vitales[a] - this.vitales[b])[0], sala = efecto === 3 && yo ? yo.oficio : o, n = SALAS[sala].sala;
    if (efecto === 2) { this.#vital(o, 20); return { efecto, sala: n, oficio: o, texto: `Caja de suministros para ${n}: +20.` }; }
    if (efecto === 3) { this.#vital(sala, 30); this.placas[sala] = usuario; return { efecto, sala: n, oficio: sala, texto: `Placa con su nombre en ${n}: +30.` }; }
    for (const k of Object.keys(OFICIOS)) this.#vital(k, 25); this.placas[sala] = usuario; return { efecto, sala: n, oficio: sala, texto: 'Fiesta en todo el refugio: +25 a cada sala.' };
  }
  seguir(usuario) { if (this.bloqueados.has(usuario)) return; this.#alCofre(5); this.#beneficio(usuario, { puestos: this.config.puestosPorSeguir, bonus: this.config.puntosPorSeguir }); }
  gustar(cantidad) {
    const n = Number(cantidad);
    if (!(n > 0)) return;
    this.likesRecientes += n; this.#avanza('likes', null, n); const k = this.cofre; k.likes += n; const suma = Math.floor(k.likes / 6); k.likes -= suma * 6; this.#alCofre(suma);
    if (this.apagon) this.apagon.van += n;
    if (this.emergencia) { const e = this.emergencia; e.likes = (e.likes ?? 0) + n; while (e.likes >= 8) { e.likes -= 8; e.van++; } }
  }

  #beneficio(usuario, { primero = false, puestos = 0, bonus = 0 }) {
    if (this.residentes.some((p) => p.usuario === usuario)) return;
    const suma = (x) => { x.bonus = Math.min(70, (x.bonus ?? 0) + bonus); };
    if (this.ventana?.usuario === usuario) return suma(this.ventana);
    const g = this.grupo.find((p) => p.usuario === usuario); if (g) return suma(g);
    const persona = this.cola.find((p) => p.usuario === usuario);
    if (persona) { suma(persona); if (primero) this.#alFrente(persona); else this.#adelantar(persona, puestos); return; }
    const e = this.pendientes.get(usuario) ?? { primero: false, puestos: 0, bonus: 0 };
    suma(e); this.pendientes.set(usuario, { primero: e.primero || primero, puestos: e.puestos + puestos, bonus: e.bonus });
  }
  #adelantar(persona, puestos) {
    const i = this.cola.indexOf(persona);
    let destino = Math.max(0, i - puestos);
    while (destino < i && this.cola[destino].primero) destino++; // no pasa a quien va el primero
    this.cola.splice(i, 1);
    this.cola.splice(destino, 0, persona);
    persona.adelantados += i - destino;
  }
  #alFrente(persona) {
    this.cola.splice(this.cola.indexOf(persona), 1);
    persona.primero = true;
    let destino = 0;
    while (this.cola[destino]?.primero) destino++;
    this.cola.splice(destino, 0, persona);
  }

  siguiente() {
    const p = this.cola.shift();
    if (!p) return null;
    this.decidido = false;
    return (this.ventana = this.#presentar(p));
  }
  #presentar(p) {
    const intento = (this.intentos.get(p.usuario) ?? 0) + 1;
    this.intentos.set(p.usuario, intento);
    // Quién es Imitador se sortea aquí: nunca depende de lo que la persona escribió
    if (!this.bolsa.length) this.bolsa = mezclar([true, false, false, false, false, false, false, false, false, false]);
    return Object.assign(p, { numero: this.numero++, intento, imitador: this.bolsa.pop() });
  }
  // Con fila, el sargento recibe a varios en la puerta y decide uno por uno
  tocaGrupo() { return this.cola.length >= this.config.filaParaGrupo && !this.cola[0].primero && this.vinoGrupo < (this.cola.length >= this.config.filaParaGrupo * 2 ? 3 : 1); }
  siguienteGrupo() { this.vinoGrupo++; return (this.grupo = this.cola.splice(0, this.config.personasPorGrupo).map((p) => this.#presentar(p))); }
  cerrarGrupo() { this.grupo = []; this.#turnoHecho(); }

  escuchar() { this.escucha = true; this.opiniones = new Map(); }
  balance() { let aFavor = 0, enContra = 0; for (const bien of this.opiniones?.values() ?? []) bien ? aFavor++ : enContra++; return { aFavor, enContra }; }
  situacion() { return { faltan: this.faltan(), dia: this.dia, dias: this.config.dias, dentro: this.residentes.length, reservas: this.reservas }; }
  // Todo lo que el sargento necesita para decidir. final: ya no puede volver a preguntar
  caso(final = false, p = this.ventana) {
    const m = this.memoria.get(p.usuario), tarde = Boolean(p.previo);
    return { motivo: p.previo ?? p.motivo, respuesta: tarde ? p.motivo : p.respuesta ?? '', antes: m?.oficio ?? null, examen: p.examen ?? null, racha: this.racha ?? 0, intento: p.intento, bonus: p.bonus ?? 0, fiel: p.fiel ?? 0, ...this.balance(), ...this.situacion(), minima: this.config.notaMinima, rapido: final || tarde, esperada: final };
  }
  // El permiso siempre lo da el sargento: nadie entra sin pasar por aquí
  resolver({ accion, oficio, reserva = 0 }, p = this.ventana) {
    const solo = p === this.ventana, lleno = this.residentes.length >= this.config.maximoTripulacion;
    const dentro = accion === 'entra' && !this.bloqueados.has(p.usuario) && !lleno;
    this.racha = dentro ? Math.max(this.racha ?? 0, 0) + 1 : Math.min(this.racha ?? 0, 0) - 1; // cuántos seguidos
    this.memoria.set(p.usuario, { oficio, motivo: p.motivo, callado: !dentro && solo && this.escucha && !p.respuesta });
    if (this.memoria.size > 3000) this.memoria.delete(this.memoria.keys().next().value);
    if (solo) { this.ventana = null; this.opiniones = null; this.escucha = false; this.vinoGrupo = 0; } else p.visto = true;
    if (dentro) {
      // Quien entra sin oficio va de aprendiz a la sala con menos gente
      const n = (o) => this.residentes.filter((q) => q.oficio === o).length;
      const cabe = oficio && n(oficio) < this.config.cupoPorPuesto;
      p.aprendiz = !cabe; p.oficio = cabe ? oficio : Object.keys(OFICIOS).sort((a, b) => n(a) - n(b))[0]; p.hechas = 0; p.apodo = apodo(p.oficio, new Set(this.residentes.map((q) => q.apodo)));
      this.#avanza('nuevos'); this.residentes.push(p); this.cola = this.cola.filter((q) => q.usuario !== p.usuario); this.#sumar(reserva);
    } else this.fuera++;
    if (solo) this.#turnoHecho();
    return { dentro, lleno };
  }
  #turnoHecho() { this.turno++; if (this.turno % this.config.personasPorDia === 0) this.#pasarDia(); }

  #pasarDia() {
    const c = this.config, gasto = (c.gastoPorDia + this.residentes.length * c.gastoPorPersona) * (this.mejorado('estufa') ? .85 : 1);
    // Los primeros de cada sala son los que más aportan; el resto cubre lo que come
    const aporta = this.puestos().reduce((t, p) => t + Math.min(4, p.hay) * c.aportePorPuesto + Math.max(0, Math.min(p.hay, p.cupo) - 4) * c.aportePorExtra, 0);
    this.#sumar(aporta + (this.mejorado('invernadero') ? 4 : 0) - gasto);
    this.obra += 2 + this.puestos().find((p) => p.oficio === 'obrero').hay;
    // Las necesidades bajan cada día; una sala vacía gasta menos. En cero cuestan reservas, llenas las regalan
    const C = CLIMAS.find((x) => x.id === this.clima), frio = this.vitales.obrero < 25;
    for (const o of Object.keys(OFICIOS)) {
      const n = this.residentes.filter((p) => p.oficio === o).length;
      this.#vital(o, (n ? -c.bajaPorDia + Math.min(9, n) + 3 * (this.nivelSala(o) - 1) : -4) + (C?.oficio === o ? C.cambio : 0) - (frio && o !== 'obrero' ? 2 : 0));
      this.#sumar(this.vitales[o] <= 5 ? (n ? -2 : -.5) : this.vitales[o] >= 70 ? 1 : 0);
    }
    if (this.dia % 3 === 1) { const n = elegir(CLIMAS.filter((x) => x.id !== this.clima)); this.clima = n.id; this.novedad = n; }
  }
  // Lo nuevo del mundo que falta enseñar, de uno en uno
  siguienteNovedad() { if (this.cumplidos.length) return { tipo: 'objetivo', ...this.cumplidos.shift() }; if (this.subidas.length) return { tipo: 'salaSube', ...this.subidas.shift() }; const c = this.novedad; this.novedad = null; return c ? { tipo: 'clima', icono: c.icono, nombre: c.nombre, texto: c.texto, lugar: this.lugar } : null; }

  tocaRecuento() { return this.turno % (this.config.diasEntreRecuentos * this.config.personasPorDia) === 0 && this.residentes.length > 1 && !this.acabo(); }
  // Cada tanto pasa algo: casi siempre una emergencia en una sala; a veces, un apagón
  tocaEmergencia() { return this.turno % this.config.turnosEntreEmergencias === 4 && !this.acabo(); }
  tocaColecta() { return this.turno % this.config.turnosEntreColectas === 6 && !this.acabo(); }
  monedas() { return { total: [...this.donantes.values()].reduce((a, b) => a + b, 0), personas: this.donantes.size }; }
  tocaDecision() { return this.turno % this.config.turnosEntreDecisiones === 2 && !this.acabo(); }
  tocaApagon() { return this.turno % (this.config.turnosEntreEmergencias * 3) === 18; }
  acabo() { return this.turno >= this.config.dias * this.config.personasPorDia || this.reservas <= 0; }

  abrirApagon() {
    // La meta se ajusta al público: una parte de los likes que llegaron desde el apagón anterior
    const meta = Math.min(5000, Math.max(this.config.likesMinimosApagon, Math.round(this.likesRecientes * .15)));
    this.likesRecientes = 0;
    return (this.apagon = { meta, van: 0 });
  }
  cerrarApagon() { const exito = this.apagon.van >= this.apagon.meta; this.apagon = null; if (!exito) this.intrusos++; return exito; }

  // Recuento: el chat acusa por nombre, se echa a quien más acusen y luego se apaga la luz
  abrirRecuento() {
    const im = this.residentes.filter((p) => p.imitador), resto = mezclar(this.residentes.filter((p) => !p.imitador));
    this.elenco = mezclar([...im.slice(0, 2), ...resto].slice(0, 6));
    const usados = { raro: mezclar(DETALLES.raro), normal: mezclar(DETALLES.normal) };
    for (const p of this.elenco) { const raro = Math.random() < (p.imitador ? .85 : .15); p.detalle = usados[raro ? 'raro' : 'normal'].pop(); }
    this.acusaciones = new Map();
    return this.elenco.map(({ usuario, motivo, detalle }) => ({ usuario, motivo, detalle }));
  }
  #acusado(texto) {
    const dicho = letras(texto);
    if (dicho.length < 3) return null;
    const c = this.elenco.map((p) => [p.usuario, letras(p.usuario)]).filter(([, n]) => n.length > 1 && (dicho.includes(n) || n.startsWith(dicho) || (dicho.length > 3 && n.includes(dicho))));
    return c.sort((a, b) => b[1].length - a[1].length)[0]?.[0] ?? (/^(nadie|ninguno)/.test(dicho) ? '@nadie' : null);
  }
  // Chispa olfatea: una pista verdadera que deja más o menos a la mitad. Si no hay Imitador, lo dice
  pista() {
    const im = this.elenco.find((p) => p.imitador); if (!im) return { texto: 'Chispa no huele nada raro. O está resfriada. Pueden escribir NADIE.', quedan: null };
    const L = (p) => letras(p.usuario), pr = [...new Set(L(im))].map((c) => ({ si: (p) => L(p).includes(c), texto: `Su nombre lleva la letra ${c.toUpperCase()}` }));
    const k = L(im).length; pr.push({ si: (p) => p.oficio === im.oficio, texto: `Trabaja en ${SALAS[im.oficio].sala}` }, { si: (p) => L(p).length >= k, texto: `Su nombre tiene ${k} letras o más` }, { si: (p) => L(p).length <= k, texto: `Su nombre tiene ${k} letras o menos` });
    const ideal = Math.max(2, Math.ceil(this.elenco.length / 2)), x = mezclar(pr).map((q) => ({ ...q, n: this.elenco.filter(q.si).length })).sort((a, b) => Math.abs(a.n - ideal) - Math.abs(b.n - ideal))[0];
    return { texto: `Chispa olfatea: ${x.texto}.`, quedan: this.elenco.filter(x.si).map((p) => p.usuario) };
  }
  acusados() { const t = {}; for (const a of this.acusaciones?.values() ?? []) t[a] = (t[a] ?? 0) + 1; return t; }
  expulsar() {
    const t = Object.entries(this.acusados()).sort((a, b) => b[1] - a[1]);
    if (!t.length || t[0][1] === t[1]?.[1]) return null; // nadie acusó, o empate
    const p = this.residentes.find((r) => r.usuario === t[0][0]);
    if (!p) return null;
    this.residentes = this.residentes.filter((r) => r !== p);
    if (p.imitador) this.reservas = Math.min(100, this.reservas + this.config.reservasPorImitador); // lo que tenía escondido
    return { usuario: p.usuario, imitador: p.imitador };
  }
  // Se apaga la luz: si queda algún Imitador, se lleva a un humano y queda al descubierto
  recuento() {
    const im = new Set(this.elenco.filter((p) => p.imitador).map((p) => p.usuario));
    for (const [u, a] of this.acusaciones) if ((im.has(a) || (!im.size && a === '@nadie')) && !this.bloqueados.has(u)) this.ojos.set(u, (this.ojos.get(u) ?? 0) + 1);
    this.acusaciones = null;
    const antes = this.residentes, imitadores = antes.filter((p) => im.has(p.usuario)), intrusos = this.intrusos;
    const perdidos = mezclar(antes.filter((p) => !p.imitador && !this.escudos.has(p.usuario))).slice(0, Math.min(1, imitadores.length) + intrusos);
    const robado = Math.min(this.reservas, (imitadores.length + intrusos) * this.config.reservasPorImitador);
    this.reservas -= robado;
    this.intrusos = 0;
    this.residentes = antes.filter((p) => !imitadores.includes(p) && !perdidos.includes(p));
    return { imitadores: imitadores.map((p) => p.usuario), perdidos: perdidos.map((p) => p.usuario), intrusos, robado: Math.round(robado), quedan: this.residentes.length };
  }

  terminar() {
    const necesarios = this.necesarios(), meta = this.meta, gano = this.reservas > 0 && necesarios >= meta, r = { gano, necesarios, meta, hambre: this.reservas <= 0, invierno: this.invierno, dia: this.dia, dentro: this.residentes.length, fuera: this.fuera, residentes: this.residentes.map((p) => p.usuario), ojos: this.mejores(), trabajadores: [...this.residentes].sort((a, b) => (b.hechas ?? 0) - (a.hechas ?? 0)).slice(0, 3).filter((p) => p.hechas).map((p) => p.usuario), padrinos: [...this.donantes].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([n]) => n) };
    if (gano) this.record = Math.max(this.record, this.residentes.length);
    this.invierno++;
    return { ...r, record: this.record };
  }
  mejores() { return [...this.ojos].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([usuario, puntos]) => ({ usuario, puntos })); }

  // Lo que ve la pantalla. No incluye quién es Imitador
  estado() {
    if (!this.objetivo) this.#nuevoObjetivo();
    const c = this.config, puestos = this.puestos();
    const C = CLIMAS.find((x) => x.id === this.clima) ?? CLIMAS[0];
    return {
      clima: { id: C.id, icono: C.icono, nombre: C.nombre }, lugar: this.lugar, lugares: LUGARES.length, invierno: this.invierno, record: this.record, dia: this.dia, dias: c.dias, reservas: Math.ceil(this.reservas), mapa: this.lugar, faltanRecuento: Math.ceil(c.diasEntreRecuentos - (this.turno / c.personasPorDia % c.diasEntreRecuentos)),
      necesarios: this.necesarios(), meta: this.meta, obra: Math.min(100, this.obra), mejoras: this.mejoras, proxima: MEJORAS[this.mejoras.length]?.nombre ?? null, estrellas: this.residentes.filter((p) => p.hechas).sort((a, b) => b.hechas - a.hechas).slice(0, 3).map((p) => `${p.usuario} ${p.hechas}`),
      puestos, dentro: this.residentes.length, cupo: c.maximoTripulacion, fuera: this.fuera, minima: c.notaMinima,
      enCola: this.cola.length, proximos: this.cola.slice(0, 3).map((p) => ({ usuario: p.usuario, motivo: p.motivo })), ojos: this.mejores(),
      placas: this.placas, cofre: { van: this.cofre.van, meta: this.cofre.meta, nivel: this.cofre.nivel }, ley: this.leyActiva() ? { icono: this.ley.icono, corto: this.ley.corto, texto: this.ley.texto, van: this.ley.van } : null, objetivo: this.objetivo ? { icono: this.objetivo.icono, texto: this.objetivo.texto, van: Math.min(this.objetivo.meta, this.objetivo.van), meta: this.objetivo.meta } : null, encargoFila: this.encargoFila, lideres: this.clasificacion(3).map((x) => `${x.usuario} ${x.puntos}`), top: [...this.donantes].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([n]) => n),
    };
  }
}
