// Reglas: cola, regalos, votos, pistas, recuentos y noches. No sabe nada de TikTok, de la IA ni de la pantalla.
import { PRUEBAS, ESCANER, VECINOS, elegir, mezclar } from './contenido.js';

const normalizar = (t) =>
  t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/0/g, 'o').replace(/1/g, 'i').replace(/3/g, 'e').replace(/4/g, 'a');
const tope = (n) => Math.max(0, Math.min(100, n));

export class Juego {
  constructor(config, { noche = 1, record = 0 } = {}) {
    this.config = config;
    this.cola = [];
    this.pendientes = new Map(); // ventajas de quien aún no escribió su motivo
    this.donantes = new Map();
    this.bloqueados = new Set();
    this.ojos = new Map(); // aciertos por espectador
    this.guardia = { nombre: null, turnos: 0 };
    this.noche = noche;
    this.record = record;
    this.numero = 1;
    this.likes = 0;
    this.likesRecientes = 0;
    this.votos = null;
    this.ventana = null; // persona ante el sargento
    this.nuevaNoche();
  }

  nuevaNoche() {
    this.turno = 0;
    this.residentes = [];
    this.fuera = 0;
    this.energia = 100;
    this.intrusos = 0;
    this.bolsa = [];
  }
  get meta() { return Math.min(this.config.maximoHumanosParaGanar, this.config.humanosParaGanar + this.noche - 1); }

  permitido(texto) {
    const palabras = normalizar(texto).split(/[^a-z]+/);
    return !palabras.some((p) => this.config.palabrasProhibidas.some((x) => p.startsWith(normalizar(x))));
  }

  bloquear(usuario) {
    this.bloqueados.add(usuario);
    this.cola = this.cola.filter((p) => p.usuario !== usuario);
    this.residentes = this.residentes.filter((p) => p.usuario !== usuario);
    for (const m of [this.donantes, this.ojos, this.pendientes, this.votos]) m?.delete(usuario);
    if (this.guardia.nombre === usuario) this.guardia = { nombre: null, turnos: 0 };
  }

  comentar(usuario, bruto) {
    const texto = bruto.replace(/\s+/g, ' ').trim().slice(0, 110);
    if (!texto || this.bloqueados.has(usuario)) return null;
    if (this.votos) {
      const v = normalizar(texto);
      const voto = texto === '1' || v === 'entra' ? 1 : texto === '2' || v === 'fuera' ? 2 : 0;
      if (voto) {
        if (this.ventana?.usuario === usuario) return null; // nadie vota por sí mismo
        this.votos.set(usuario, voto);
        return { tipo: 'voto' };
      }
    }
    if (texto.length < 3 || !this.permitido(texto) || !this.permitido(usuario)) return null;
    if (this.ventana?.usuario === usuario || this.residentes.some((p) => p.usuario === usuario)) return null;
    const existente = this.cola.find((p) => p.usuario === usuario);
    if (existente) { existente.motivo = texto; return { tipo: 'cola' }; }
    const extra = this.pendientes.get(usuario);
    if (this.cola.length >= this.config.maximoEnCola && !extra) return null;
    const persona = { usuario, motivo: texto, adelantados: 0, primero: false };
    this.cola.push(persona);
    if (extra) {
      this.pendientes.delete(usuario);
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
    if (nivel.accion === 'guardia') { this.guardia = { nombre: usuario, turnos: this.config.turnosDeGuardia }; return { texto: nivel.texto }; }
    if (nivel.accion === 'escaner') {
      if (this.votos && !this.ventana.escaneado) { this.ventana.escaneado = true; return { texto: nivel.texto, pista: this.#escaner() }; }
      this.escanerGuardado = true;
      return { texto: 'Escáner listo para la próxima persona' };
    }
    if (this.residentes.some((p) => p.usuario === usuario)) {
      this.energia = tope(this.energia + Math.min(20, 2 + monedas));
      return { texto: '¡Energía para el refugio!' };
    }
    this.#beneficio(usuario, { primero: nivel.accion === 'primero', puestos: monedas });
    return { texto: nivel.texto };
  }

  seguir(usuario) { if (!this.bloqueados.has(usuario)) this.#beneficio(usuario, { puestos: this.config.puestosPorSeguir }); }

  gustar(cantidad) {
    if (!(cantidad > 0)) return;
    this.likes += cantidad;
    this.likesRecientes += cantidad;
    const n = Math.floor(this.likes / this.config.likesPorEnergia);
    this.likes %= this.config.likesPorEnergia;
    this.energia = tope(this.energia + n);
    if (this.apagon) this.apagon.van += cantidad;
  }

  #beneficio(usuario, { primero = false, puestos = 0 }) {
    if (this.residentes.some((p) => p.usuario === usuario)) return;
    const persona = this.cola.find((p) => p.usuario === usuario);
    if (persona) { if (primero) this.#alFrente(persona); else this.#adelantar(persona, puestos); return; }
    const e = this.pendientes.get(usuario) ?? { primero: false, puestos: 0 };
    this.pendientes.set(usuario, { primero: e.primero || primero, puestos: e.puestos + puestos });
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

  // Quién es Imitador se sortea aquí: nunca depende de lo que la persona escribió
  siguiente(conVecinos = false) {
    let p = this.cola.shift();
    if (!p && conVecinos) {
      const libres = VECINOS.filter(([n]) => !this.residentes.some((r) => r.usuario === n));
      const [usuario, motivo] = elegir(libres.length ? libres : VECINOS);
      p = { usuario, motivo, adelantados: 0, primero: false, vecino: true };
    }
    if (!p) return null;
    if (!this.bolsa.length) this.bolsa = mezclar([true, Math.random() < .35, false, false]);
    this.ventana = { ...p, numero: this.numero++, imitador: this.bolsa.pop(), escaneado: false };
    return this.ventana;
  }

  // Tres pruebas. Imitador: casi siempre dos raras. Humano: normalmente ninguna, a veces una.
  pistas() {
    const { imitador } = this.ventana;
    const raras = imitador ? (Math.random() < .7 ? 2 : 1) : (Math.random() < .55 ? 0 : 1);
    const signos = mezclar([0, 1, 2].map((i) => i < raras));
    const lista = mezclar(Object.keys(PRUEBAS)).slice(0, 3).map((prueba, i) => {
      const { nombre, icono, normal, rara } = PRUEBAS[prueba];
      return { prueba, nombre, icono, rara: signos[i], valor: elegir(signos[i] ? rara : normal) };
    });
    this.ventana.raras = raras;
    if (this.energia < 25) lista[2] = { prueba: 'oscuro', nombre: 'Sin energía', icono: '🔦', rara: false, valor: 'Faltan likes para ver' };
    if (this.escanerGuardado) { this.escanerGuardado = false; this.ventana.escaneado = true; lista.push(this.#escaner()); }
    return lista;
  }
  #escaner() {
    const parece = Math.random() < .88 ? this.ventana.imitador : !this.ventana.imitador;
    return { prueba: 'escaner', nombre: 'Escáner', icono: '📡', rara: parece, valor: elegir(parece ? ESCANER.imitador : ESCANER.humano) };
  }

  abrirVotacion() { this.votos = new Map(); }
  recuentoVotos() {
    let si = 0, no = 0;
    for (const [u, v] of this.votos ?? []) { const n = u === this.guardia.nombre ? this.config.votoDelGuardia : 1; if (v === 1) si += n; else no += n; }
    return { si, no };
  }
  cerrarVotacion() {
    const { si, no } = this.recuentoVotos();
    this.ventana.votos = this.votos;
    this.votos = null;
    const empate = si === no;
    return { si, no, empate, entra: empate ? this.ventana.raras < 2 : si > no };
  }

  #puntuar(p) {
    const bueno = p.imitador ? 2 : 1;
    for (const [u, v] of p.votos ?? []) if (v === bueno && !this.bloqueados.has(u)) this.ojos.set(u, (this.ojos.get(u) ?? 0) + 1);
  }
  resolver(entra) {
    const p = this.ventana;
    this.ventana = null;
    if (this.guardia.nombre && --this.guardia.turnos <= 0) this.guardia = { nombre: null, turnos: 0 };
    this.turno++;
    this.energia = tope(this.energia - this.config.energiaPorTurno);
    if (!entra) this.fuera++;
    if (!entra || this.bloqueados.has(p.usuario)) { this.#puntuar(p); return; }
    this.residentes.push(p);
    this.cola = this.cola.filter((q) => q.usuario !== p.usuario);
  }

  tocaRecuento() { return this.turno % this.config.turnosEntreRecuentos === 0; }
  tocaApagon() { return this.turno % 8 === 6; }
  amanece() { return this.turno >= this.config.turnosPorNoche; }

  abrirApagon() {
    // La meta se ajusta al público: una parte de los likes que llegaron desde el apagón anterior
    const meta = Math.min(5000, Math.max(this.config.likesMinimosApagon, Math.round(this.likesRecientes * .15)));
    this.likesRecientes = 0;
    this.apagon = { meta, van: 0 };
    return this.apagon;
  }
  cerrarApagon() {
    const exito = this.apagon.van >= this.apagon.meta;
    this.apagon = null;
    if (exito) this.energia = tope(this.energia + 25); else this.intrusos++;
    return exito;
  }

  // Se apaga la luz: cada Imitador de dentro se lleva a un humano y queda al descubierto
  recuento() {
    const antes = this.residentes;
    const imitadores = antes.filter((p) => p.imitador);
    const perdidos = mezclar(antes.filter((p) => !p.imitador)).slice(0, imitadores.length + this.intrusos);
    const intrusos = this.intrusos;
    for (const p of antes) if (p.votos) { this.#puntuar(p); p.votos = null; }
    this.intrusos = 0;
    this.residentes = antes.filter((p) => !p.imitador && !perdidos.includes(p));
    return { antes, imitadores: imitadores.map((p) => p.usuario), perdidos: perdidos.map((p) => p.usuario), intrusos, quedan: this.residentes.length };
  }

  amanecer() {
    const gano = this.residentes.length >= this.meta;
    const r = { gano, noche: this.noche, meta: this.meta, dentro: this.residentes.length, residentes: this.residentes.map((p) => p.usuario), ojos: this.mejores() };
    if (gano) { this.record = Math.max(this.record, this.noche); this.noche++; } else this.noche = 1;
    return { ...r, record: this.record };
  }

  mejores() { return [...this.ojos].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([usuario, puntos]) => ({ usuario, puntos })); }

  // Lo que ve la pantalla. No incluye quién es Imitador
  estado() {
    const c = this.config;
    return {
      noche: this.noche, record: this.record, turno: this.turno, turnos: c.turnosPorNoche,
      faltanRecuento: c.turnosEntreRecuentos - (this.turno % c.turnosEntreRecuentos),
      dentro: this.residentes.length, meta: this.meta, fuera: this.fuera, energia: Math.round(this.energia),
      enCola: this.cola.length, proximos: this.cola.slice(0, 3).map((p) => ({ usuario: p.usuario, motivo: p.motivo })), guardia: this.guardia.nombre, ojos: this.mejores(),
      top: [...this.donantes].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([n]) => n),
    };
  }
}
