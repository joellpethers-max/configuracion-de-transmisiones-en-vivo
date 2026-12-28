// Reglas del juego: cola, regalos, votos, crisis y viaje. No sabe nada de TikTok ni de la IA.
import { ROLES, PLANETAS, CRISIS } from './contenido.js';

const normalizar = (t) =>
  t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/0/g, 'o').replace(/1/g, 'i').replace(/3/g, 'e').replace(/4/g, 'a');
const CLAVES = Object.keys(ROLES);
const POR_SALA = 3;
const ACCIONES = [[/\bbail/, 'baila'], [/\bsalt/, 'salta'], [/\b(hola|salud|chau|adios)/, 'saluda']];
const tope = (n) => Math.max(0, Math.min(100, n));

export class Juego {
  constructor(config, { planetas = 0 } = {}) {
    this.config = config;
    this.cola = [];
    this.pendientes = new Map(); // ventajas de quien aun no escribio su motivo
    this.donantes = new Map();
    this.bloqueados = new Set();
    this.capitan = { nombre: null, turnos: 0 };
    this.planetas = planetas;
    this.numero = 1;
    this.likes = 0;
    this.votos = null;
    this.propuestas = null;
    this.ultimaCrisis = -1;
    this.nuevoViaje();
  }

  nuevoViaje() {
    this.destino = PLANETAS[this.planetas % PLANETAS.length];
    this.progreso = 0;
    this.vitales = Object.fromEntries(CLAVES.map((k) => [k, 70]));
    this.tripulacion = [];
    this.subieron = 0;
  }

  permitido(texto) {
    const palabras = normalizar(texto).split(/[^a-z]+/);
    return !palabras.some((p) => this.config.palabrasProhibidas.some((x) => p.startsWith(normalizar(x))));
  }

  bloquear(usuario) {
    this.bloqueados.add(usuario);
    this.cola = this.cola.filter((p) => p.usuario !== usuario);
    this.tripulacion = this.tripulacion.filter((p) => p.usuario !== usuario);
    this.donantes.delete(usuario);
    this.propuestas?.delete(usuario);
    if (this.capitan.nombre === usuario) this.capitan = { nombre: null, turnos: 0 };
  }

  comentar(usuario, bruto) {
    const texto = bruto.replace(/\s+/g, ' ').trim().slice(0, 110);
    if (!texto || this.bloqueados.has(usuario)) return null;
    if (this.votos && /^[12]$/.test(texto)) {
      this.votos.set(usuario, texto);
      return { tipo: 'voto' };
    }
    if (texto.length < 3 || !this.permitido(texto) || !this.permitido(usuario)) return null;
    if (this.propuestas) {
      if (this.propuestas.size >= 60 && !this.propuestas.has(usuario)) return null;
      this.propuestas.set(usuario, texto);
      return { tipo: 'propuesta', usuario, texto };
    }
    if (this.tripulacion.some((p) => p.usuario === usuario)) {
      const accion = ACCIONES.find(([r]) => r.test(normalizar(texto)))?.[1] ?? null;
      return { tipo: 'tripulante', usuario, texto: texto.slice(0, 60), accion };
    }
    const existente = this.cola.find((p) => p.usuario === usuario);
    if (existente) { existente.motivo = texto; return { tipo: 'cola' }; }
    const extra = this.pendientes.get(usuario);
    if (this.cola.length >= this.config.maximoEnCola && !extra) return null;
    const persona = { usuario, motivo: texto, adelantados: 0, primero: false, simpatia: false };
    this.cola.push(persona);
    if (extra) {
      this.pendientes.delete(usuario);
      persona.simpatia = extra.simpatia;
      if (extra.primero) this.#alFrente(persona); else this.#adelantar(persona, extra.puestos);
    }
    return { tipo: 'cola' };
  }

  regalo(usuario, monedas) {
    if (!(monedas > 0) || this.bloqueados.has(usuario) || !this.permitido(usuario)) return null;
    this.donantes.set(usuario, (this.donantes.get(usuario) ?? 0) + monedas);
    const nivel = [...this.config.regalos].sort((a, b) => b.monedasMinimas - a.monedasMinimas)
      .find((r) => monedas >= r.monedasMinimas);
    if (!nivel) return null;
    if (nivel.accion === 'capitan') this.capitan = { nombre: usuario, turnos: this.config.turnosDeCapitan };
    // Quien ya vive a bordo no necesita puestos: su regalo es combustible
    if (this.tripulacion.some((p) => p.usuario === usuario)) {
      this.vitales.energia = tope(this.vitales.energia + Math.min(10, 1 + monedas / 10));
      return { texto: nivel.accion === 'capitan' ? nivel.texto : '¡Combustible para la nave!' };
    }
    if (nivel.accion !== 'capitan') {
      this.#beneficio(usuario, { primero: nivel.accion === 'primero', simpatia: nivel.accion === 'simpatia', puestos: monedas });
    }
    return { texto: nivel.texto };
  }

  seguir(usuario) { this.#beneficio(usuario, { puestos: this.config.puestosPorSeguir }); }

  // Devuelve cuantos turbos se activaron
  gustar(cantidad) {
    if (!(cantidad > 0)) return 0;
    this.likes += cantidad;
    const turbos = Math.floor(this.likes / this.config.likesParaTurbo);
    this.likes %= this.config.likesParaTurbo;
    if (turbos) {
      this.progreso = Math.min(100, this.progreso + 1.5);
      this.vitales.energia = tope(this.vitales.energia + 4);
    }
    return turbos;
  }

  #beneficio(usuario, { primero = false, simpatia = false, puestos = 0 }) {
    if (this.tripulacion.some((p) => p.usuario === usuario)) return;
    const persona = this.cola.find((p) => p.usuario === usuario);
    if (persona) {
      persona.simpatia ||= simpatia;
      if (primero) this.#alFrente(persona); else this.#adelantar(persona, puestos);
      return;
    }
    const e = this.pendientes.get(usuario) ?? { primero: false, simpatia: false, puestos: 0 };
    this.pendientes.set(usuario, { primero: e.primero || primero, simpatia: e.simpatia || simpatia, puestos: e.puestos + puestos });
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
    const persona = this.cola.shift();
    return persona ? { ...persona, numero: this.numero++ } : null;
  }

  necesita() { return CLAVES.reduce((a, b) => (this.vitales[b] < this.vitales[a] ? b : a)); }

  embarcar({ usuario, rol, oficio }) {
    if (this.bloqueados.has(usuario) || this.tripulacion.some((p) => p.usuario === usuario)) return;
    const sala = this.tripulacion.filter((p) => p.rol === rol);
    if (sala.length >= POR_SALA) this.tripulacion.splice(this.tripulacion.indexOf(sala[0]), 1); // el mas antiguo se va a hibernar
    this.tripulacion.push({ usuario, rol, oficio });
    this.cola = this.cola.filter((p) => p.usuario !== usuario);
    this.subieron++;
    this.vitales[rol] = tope(this.vitales[rol] + 15);
  }

  abrirVotacion() { this.votos = new Map(); }
  recuento() {
    let si = 0, no = 0;
    for (const v of this.votos?.values() ?? []) if (v === '1') si++; else no++;
    return { si, no };
  }
  cerrarVotacion() { const r = this.recuento(); this.votos = null; return { ...r, sube: r.si >= r.no }; }

  abrirCrisis() {
    // Casi siempre ataca al azar, sin repetir la anterior
    let i;
    do i = Math.floor(Math.random() * CRISIS.length); while (i === this.ultimaCrisis);
    this.ultimaCrisis = i;
    this.propuestas = new Map();
    return CRISIS[i];
  }
  cerrarPropuestas() {
    const lista = [...this.propuestas].map(([usuario, idea]) => ({ usuario, idea }));
    this.propuestas = null;
    // Muestra al azar para que todos tengan opciones y la IA no reciba 60 textos
    for (let i = lista.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [lista[i], lista[j]] = [lista[j], lista[i]]; }
    return lista.slice(0, 15);
  }
  efectoCrisis(rol, exito) { this.vitales[rol] = tope(this.vitales[rol] + (exito ? 15 : -20)); }

  // Un turno de viaje. Devuelve 'llegada', 'averia' o null
  avanzar() {
    if (this.capitan.nombre && --this.capitan.turnos <= 0) this.capitan = { nombre: null, turnos: 0 };
    const gasto = this.config.desgastePorTurno + Math.min(1.5, this.planetas * 0.1);
    for (const k of CLAVES) this.vitales[k] = tope(this.vitales[k] - gasto);
    this.progreso = Math.min(100, this.progreso + this.config.avancePorTurno * (0.7 + 0.6 * this.vitales.energia / 100));
    if (CLAVES.some((k) => this.vitales[k] <= 0)) return 'averia';
    if (this.progreso >= 100) { this.planetas++; return 'llegada'; }
    return null;
  }

  estado() {
    return {
      enCola: this.cola.length, proximos: this.cola.slice(0, 3).map((p) => p.usuario),
      capitan: this.capitan.nombre, planetas: this.planetas, destino: this.destino, progreso: this.progreso,
      vitales: this.vitales, necesita: this.necesita(), tripulacion: this.tripulacion,
      likes: this.likes / this.config.likesParaTurbo,
      top: [...this.donantes].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([n]) => n),
    };
  }
}
