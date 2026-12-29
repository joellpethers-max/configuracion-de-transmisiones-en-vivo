// Reglas: fila, entrevistas, tripulación, reservas, recuentos y los 30 días. No sabe nada de TikTok ni de la pantalla.
import { OFICIOS, DETALLES, VECINOS, elegir, mezclar } from './contenido.js';
import { analizar } from './cerebro.js';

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
    this.llegados = []; // acaban de unirse al directo
    this.memoria = new Map(); // lo que cada quien dijo la última vez
    this.invierno = g.invierno ?? 1;
    this.record = g.record ?? 0; // más supervivientes en un invierno
    this.numero = g.numero ?? 1;
    this.likesRecientes = 0;
    this.ultimos = [];
    this.ventana = null; // persona ante el sargento
    this.escucha = false;
    this.nuevoInvierno();
    if (g.residentes && g.reservas > 0) { this.residentes = g.residentes; this.turno = g.turno; this.fuera = g.fuera; this.reservas = g.reservas; }
  }
  guardar() { return { invierno: this.invierno, record: this.record, numero: this.numero, turno: this.turno, fuera: this.fuera, reservas: this.reservas, residentes: this.residentes, ojos: [...this.ojos].sort((a, b) => b[1] - a[1]).slice(0, 50) }; }

  nuevoInvierno() { this.turno = 0; this.reservas = this.config.reservasIniciales; this.residentes = []; this.fuera = 0; this.intrusos = 0; this.bolsa = []; this.escudos = new Set(); }
  get dia() { return Math.min(this.config.dias, this.turno + 1); }
  puestos() { return Object.keys(OFICIOS).map((o) => ({ oficio: o, icono: OFICIOS[o].icono, nombre: OFICIOS[o].nombre, quien: this.residentes.find((p) => p.oficio === o)?.usuario ?? null })); }
  faltan() { return this.puestos().filter((p) => !p.quien).map((p) => p.oficio); }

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

  unirse(usuario) {
    if (this.bloqueados.has(usuario) || !this.permitido(usuario) || this.llegados.includes(usuario) || this.#conocido(usuario)) return false;
    this.llegados.push(usuario);
    if (this.llegados.length > 12) this.llegados.shift();
    return true;
  }
  #conocido(u) { return this.ventana?.usuario === u || this.cola.some((p) => p.usuario === u) || this.residentes.some((p) => p.usuario === u); }

  // Devuelve qué se hizo con el comentario, para enseñarlo en pantalla al momento
  comentar(usuario, bruto) {
    const texto = bruto.replace(/\s+/g, ' ').trim().slice(0, 110);
    if (texto.length < 2 || this.bloqueados.has(usuario) || !this.permitido(texto) || !this.permitido(usuario)) return null;
    this.llegados = this.llegados.filter((n) => n !== usuario);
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
    if (SI.test(n) || NO.test(n)) {
      if (this.ventana && this.escucha) { this.opiniones.set(usuario, SI.test(n)); return { tipo: 'opinion', ...this.balance() }; }
      if (!a.oficio && !a.cosas.length && !a.excusa && !a.entrar) return null;
    }
    if (this.residentes.some((p) => p.usuario === usuario)) return { tipo: 'dentro', texto };
    const util = a.oficio || a.cosas.length || a.excusa, algo = util || a.entrar || a.saludo || a.pregunta || a.pena || a.piropo || texto.split(' ').length > 2;
    const existente = this.cola.find((p) => p.usuario === usuario);
    if (existente) { if (util || !existente.util) { existente.motivo = texto; existente.util = Boolean(util); } return { tipo: 'cola', puesto: this.cola.indexOf(existente) + 1 }; }
    // Con mucha fila no pierde turnos con «jaja» o emojis
    if (!algo && this.cola.length > 3) return null;
    const persona = this.#nueva(usuario, texto, util), m = this.memoria.get(usuario);
    if (!persona) return null;
    if (m?.callado) { persona.previo = m.motivo; m.callado = false; this.#alFrente(persona); persona.primero = false; } // contestó tarde: pasa ya
    return { tipo: 'cola', nuevo: true, puesto: this.cola.indexOf(persona) + 1 };
  }
  #nueva(usuario, motivo, util) {
    const extra = this.pendientes.get(usuario);
    if (this.cola.length >= this.config.maximoEnCola && !extra) return null;
    const persona = { usuario, motivo, util: Boolean(util), adelantados: 0, primero: false, bonus: extra?.bonus ?? 0 };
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
    if (this.residentes.some((p) => p.usuario === usuario)) { this.reservas = Math.min(100, this.reservas + 8); return { texto: '+8 de reservas para todos. ¡Gracias!' }; }
    this.#beneficio(usuario, { primero: nivel.primero, bonus: nivel.puntos, puestos: 5 });
    // Quien regala sin haber escrito también tiene su turno
    if (this.ventana?.usuario !== usuario && !this.cola.some((p) => p.usuario === usuario)) this.#nueva(usuario, 'les traigo un regalo', false);
    return { texto: nivel.texto };
  }
  seguir(usuario) { if (!this.bloqueados.has(usuario)) this.#beneficio(usuario, { puestos: this.config.puestosPorSeguir, bonus: this.config.puntosPorSeguir }); }
  gustar(cantidad) {
    const n = Number(cantidad);
    if (!(n > 0)) return;
    this.likesRecientes += n;
    if (this.apagon) this.apagon.van += n;
  }

  #beneficio(usuario, { primero = false, puestos = 0, bonus = 0 }) {
    if (this.residentes.some((p) => p.usuario === usuario)) return;
    const suma = (x) => { x.bonus = Math.min(70, (x.bonus ?? 0) + bonus); };
    if (this.ventana?.usuario === usuario) return suma(this.ventana);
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

  siguiente(conVecinos = false) {
    let p = this.cola.shift();
    if (!p && conVecinos) {
      const libres = VECINOS.filter(([n]) => n !== this.ultimoVecino && !this.residentes.some((r) => r.usuario === n));
      const [usuario, motivo] = elegir(libres.length ? libres : VECINOS);
      this.ultimoVecino = usuario;
      p = { usuario, motivo, adelantados: 0, primero: false, vecino: true };
    }
    if (!p) return null;
    const intento = (this.intentos.get(p.usuario) ?? 0) + 1;
    this.intentos.set(p.usuario, intento);
    this.decidido = false;
    // Quién es Imitador se sortea aquí: nunca depende de lo que la persona escribió
    if (!this.bolsa.length) this.bolsa = mezclar([true, false, false, false]);
    this.ventana = Object.assign(p, { numero: this.numero++, intento, imitador: this.bolsa.pop() });
    return this.ventana;
  }

  escuchar() { this.escucha = true; this.opiniones = new Map(); }
  balance() { let aFavor = 0, enContra = 0; for (const bien of this.opiniones?.values() ?? []) bien ? aFavor++ : enContra++; return { aFavor, enContra }; }
  situacion() { return { faltan: this.faltan(), dia: this.dia, dias: this.config.dias, dentro: this.residentes.length, reservas: this.reservas }; }
  // Todo lo que el sargento necesita para decidir. final: ya no puede volver a preguntar
  caso(final = false) {
    const p = this.ventana, m = this.memoria.get(p.usuario), tarde = Boolean(p.previo);
    return { motivo: p.previo ?? p.motivo, respuesta: tarde ? p.motivo : p.respuesta ?? '', antes: m?.oficio ?? null, intento: p.intento, bonus: p.bonus ?? 0, ...this.balance(), ...this.situacion(), minima: this.config.notaMinima, rapido: final || tarde || Boolean(p.vecino), esperada: final };
  }
  // Cada persona atendida es un día de invierno
  resolver({ accion, oficio, reserva = 0 }) {
    const p = this.ventana, lleno = this.residentes.length >= this.config.maximoTripulacion;
    const dentro = accion === 'entra' && !this.bloqueados.has(p.usuario) && !lleno;
    if (!p.vecino) this.memoria.set(p.usuario, { oficio, motivo: p.motivo, callado: !dentro && this.escucha && !p.respuesta });
    if (this.memoria.size > 3000) this.memoria.delete(this.memoria.keys().next().value);
    this.ventana = null; this.opiniones = null; this.escucha = false; this.turno++;
    if (dentro) { p.oficio = oficio; this.residentes.push(p); this.cola = this.cola.filter((q) => q.usuario !== p.usuario); } else this.fuera++;
    const cubiertos = this.puestos().filter((x) => x.quien).length;
    this.reservas = Math.max(0, Math.min(100, Math.round((this.reservas + (dentro ? reserva : 0) + cubiertos * this.config.aportePorPuesto - this.config.gastoPorDia - this.residentes.length * this.config.gastoPorPersona) * 10) / 10));
    return { dentro, lleno };
  }

  tocaRecuento() { return this.turno % this.config.diasEntreRecuentos === 0 && this.residentes.length > 1 && !this.acabo(); }
  tocaApagon() { return this.config.diasDeApagon.includes(this.turno); }
  acabo() { return this.turno >= this.config.dias || this.reservas <= 0; }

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
    this.elenco = mezclar([...im, ...resto].slice(0, 6));
    const usados = { raro: mezclar(DETALLES.raro), normal: mezclar(DETALLES.normal) };
    for (const p of this.elenco) { const raro = Math.random() < (p.imitador ? .85 : .15); p.detalle = usados[raro ? 'raro' : 'normal'].pop(); }
    this.acusaciones = new Map();
    return this.elenco.map(({ usuario, motivo, detalle }) => ({ usuario, motivo, detalle }));
  }
  #acusado(texto) {
    const dicho = letras(texto);
    if (dicho.length < 3) return null;
    const c = this.elenco.map((p) => [p.usuario, letras(p.usuario)]).filter(([, n]) => n.length > 1 && (dicho.includes(n) || n.startsWith(dicho) || (dicho.length > 3 && n.includes(dicho))));
    return c.sort((a, b) => b[1].length - a[1].length)[0]?.[0] ?? null;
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
  // Se apaga la luz: cada Imitador que siga dentro se lleva a un humano y queda al descubierto
  recuento() {
    const im = new Set(this.elenco.filter((p) => p.imitador).map((p) => p.usuario));
    for (const [u, a] of this.acusaciones) if (im.has(a) && !this.bloqueados.has(u)) this.ojos.set(u, (this.ojos.get(u) ?? 0) + 1);
    this.acusaciones = null;
    const antes = this.residentes, imitadores = antes.filter((p) => p.imitador), intrusos = this.intrusos;
    const perdidos = mezclar(antes.filter((p) => !p.imitador && !this.escudos.has(p.usuario))).slice(0, imitadores.length + intrusos);
    const robado = Math.min(this.reservas, (imitadores.length + intrusos) * this.config.reservasPorImitador);
    this.reservas -= robado;
    this.intrusos = 0;
    this.residentes = antes.filter((p) => !p.imitador && !perdidos.includes(p));
    return { imitadores: imitadores.map((p) => p.usuario), perdidos: perdidos.map((p) => p.usuario), intrusos, robado: Math.round(robado), quedan: this.residentes.length };
  }

  terminar() {
    const gano = this.reservas > 0 && this.residentes.length > 0, r = { gano, invierno: this.invierno, dia: this.turno, dentro: this.residentes.length, fuera: this.fuera, residentes: this.residentes.map((p) => p.usuario), ojos: this.mejores() };
    if (gano) this.record = Math.max(this.record, this.residentes.length);
    this.invierno++;
    return { ...r, record: this.record };
  }
  mejores() { return [...this.ojos].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([usuario, puntos]) => ({ usuario, puntos })); }

  // Lo que ve la pantalla. No incluye quién es Imitador
  estado() {
    const c = this.config, puestos = this.puestos();
    return {
      invierno: this.invierno, record: this.record, dia: this.dia, dias: c.dias, reservas: Math.ceil(this.reservas), faltanRecuento: c.diasEntreRecuentos - (this.turno % c.diasEntreRecuentos),
      puestos, dentro: this.residentes.length, cupo: c.maximoTripulacion, fuera: this.fuera, minima: c.notaMinima,
      enCola: this.cola.length, proximos: this.cola.slice(0, 3).map((p) => ({ usuario: p.usuario, motivo: p.motivo })), ojos: this.mejores(),
      top: [...this.donantes].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([n]) => n),
    };
  }
}
