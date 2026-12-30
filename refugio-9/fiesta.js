// Las pruebas del refugio: juega TODO el chat a la vez y ganan todos los que aciertan.
// Salen por turnos, sin repetirse hasta que han salido todos. Nada de esto depende de regalos.
import { CASOS, CASA } from './espectaculo.js';
import { elegir, mezclar } from './contenido.js';
const n = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const simple = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9ñ]+/g, ' ').trim();
const NUM = { uno: 1, dos: 2, tres: 3, cuatro: 4, a: 1, b: 2, c: 3, d: 4 };

// Lo usado se guarda para no repetir preguntas hasta agotar la lista
const vistos = new Map();
export const sacar = (clave, lista) => { let v = vistos.get(clave); if (!v?.length) vistos.set(clave, (v = mezclar(lista.map((_, i) => i)))); return lista[v.pop()]; };

const TRIVIA = [
  ['¿Cuál es el planeta más grande del sistema solar?', 'Júpiter', 'Marte', 'Tierra', 'Venus'], ['¿Cuántas patas tiene una araña?', '8', '6', '10', '4'], ['¿Cuál es la capital de Perú?', 'Lima', 'Quito', 'Bogotá', 'La Paz'],
  ['¿Qué animal es el más rápido en tierra?', 'Guepardo', 'León', 'Caballo', 'Liebre'], ['¿Cuántos corazones tiene un pulpo?', '3', '1', '2', '8'], ['¿Cuál es la capital de Australia?', 'Canberra', 'Sídney', 'Melbourne', 'Perth'],
  ['¿En qué país están las pirámides de Guiza?', 'Egipto', 'México', 'Grecia', 'India'], ['¿Qué gas respiramos para vivir?', 'Oxígeno', 'Helio', 'Metano', 'Neón'], ['¿Cuántos jugadores tiene en cancha un equipo de fútbol?', '11', '10', '9', '12'],
  ['¿Quién pintó la Mona Lisa?', 'Da Vinci', 'Picasso', 'Dalí', 'Van Gogh'], ['¿Cuál es el océano más grande?', 'Pacífico', 'Atlántico', 'Índico', 'Ártico'], ['¿Cuántos huesos tiene un adulto?', '206', '106', '306', '406'],
  ['¿Qué país tiene forma de bota?', 'Italia', 'Chile', 'España', 'Japón'], ['¿Cuál es el metal del símbolo Au?', 'Oro', 'Plata', 'Cobre', 'Hierro'], ['¿Cuántos días tiene un año bisiesto?', '366', '365', '364', '367'],
  ['¿Dónde viven los pingüinos emperador?', 'Antártida', 'Polo Norte', 'Canadá', 'Rusia'], ['¿Cuál es la montaña más alta sobre el mar?', 'Everest', 'Aconcagua', 'K2', 'Mont Blanc'], ['¿Qué fruta lleva las semillas por fuera?', 'Fresa', 'Uva', 'Kiwi', 'Melón'],
  ['¿Cuántos minutos hay en dos horas?', '120', '100', '90', '200'], ['¿Quién escribió Don Quijote?', 'Cervantes', 'Lorca', 'Borges', 'Neruda'], ['¿Cuál es la moneda de Japón?', 'Yen', 'Won', 'Peso', 'Euro'],
  ['¿Qué animal duerme de pie muchas veces?', 'Caballo', 'Perro', 'Gato', 'Oso'], ['¿Cuántos lados tiene un hexágono?', '6', '5', '7', '8'], ['¿Qué planeta tiene los anillos más famosos?', 'Saturno', 'Marte', 'Mercurio', 'Venus'],
  ['¿Cuál es el mamífero más grande?', 'Ballena azul', 'Elefante', 'Jirafa', 'Orca'], ['¿A cuántos grados hierve el agua al nivel del mar?', '100', '90', '120', '80'], ['¿Qué idioma se habla en Brasil?', 'Portugués', 'Español', 'Francés', 'Brasilero'],
  ['¿Cuántas cuerdas tiene una guitarra clásica?', '6', '5', '4', '8'], ['¿Qué ave no puede volar?', 'Avestruz', 'Águila', 'Loro', 'Halcón'], ['¿Cuál es la capital de Argentina?', 'Buenos Aires', 'Córdoba', 'Montevideo', 'Santiago'],
];
const VF = [
  ['Los murciélagos son mamíferos.', 1], ['La Gran Muralla china es una sola pared recta.', 0], ['El tomate es una fruta.', 1], ['Los caracoles tienen huesos.', 0], ['Un día en Venus dura más que un año en Venus.', 1], ['Los peces respiran por las branquias.', 1],
  ['La Luna tiene luz propia.', 0], ['Los koalas son osos.', 0], ['La miel bien guardada casi no se echa a perder.', 1], ['El sol es una estrella.', 1], ['Las ballenas son peces.', 0], ['Los delfines duermen con medio cerebro despierto.', 1],
  ['Los avestruces esconden la cabeza en la arena por miedo.', 0], ['El corazón de una ballena azul pesa más que una persona.', 1], ['Chile y Ecuador no tienen frontera con Brasil.', 1], ['El agua del mar se puede beber sin problema.', 0], ['Los pulpos tienen la sangre azul.', 1], ['Los plátanos crecen en árboles de madera.', 0],
];
const SOMBRAS = [['🐘', 'Elefante', 'Rinoceronte', 'Vaca', 'Oso'], ['🦒', 'Jirafa', 'Caballo', 'Llama', 'Avestruz'], ['🎸', 'Guitarra', 'Violín', 'Remo', 'Pala'], ['🚲', 'Bicicleta', 'Moto', 'Lentes', 'Patín'], ['🦀', 'Cangrejo', 'Araña', 'Pulpo', 'Escorpión'], ['🐊', 'Cocodrilo', 'Lagartija', 'Dragón', 'Tiburón'], ['🚁', 'Helicóptero', 'Avión', 'Libélula', 'Barco'], ['🦘', 'Canguro', 'Conejo', 'Ardilla', 'Zorro'], ['🍍', 'Piña', 'Pera', 'Cactus', 'Maíz'], ['🦞', 'Langosta', 'Cangrejo', 'Araña', 'Camarón'], ['🐿️', 'Ardilla', 'Conejo', 'Zorro', 'Ratón'], ['🛵', 'Moto', 'Bicicleta', 'Tractor', 'Silla'], ['🦆', 'Pato', 'Gallina', 'Cisne', 'Loro'], ['🌵', 'Cactus', 'Tenedor', 'Mano', 'Árbol']];
const COSITAS = ['🐧', '🦊', '🐻', '🥫', '🔦', '🧣', '🎸', '🌲', '⛄', '🍕', '🐔', '🔧', '🩹', '🎁', '🍎', '🕯️', '🧭', '🥕'];
const PARES = [['🐺', '🐶'], ['🌲', '🌳'], ['😀', '😎'], ['🍊', '🍑'], ['🐻', '🐻‍❄️'], ['🔒', '🔓'], ['🔥', '🍁'], ['🐧', '🐦'], ['🌕', '🌖'], ['🥔', '🥜'], ['🦆', '🦢'], ['🍋', '🍐']];
const ORDENES = ['HIELO', 'SOPA', 'BOTA', 'PERRO', 'LUZ', 'NIEVE', 'PAN', 'LOBO', 'MANTA', 'TÚNEL', 'LEÑA', 'GORRO'];

// q: pregunta y opciones, la primera es la buena
const quiz = (id, icono, titulo, pregunta, buena, malas, extra = {}) => { const op = mezclar([buena, ...malas]); return { id, icono, titulo, pregunta, opciones: op, buena: op.indexOf(buena), segundos: 18, ...extra }; };
const quizDe = (id, icono, titulo, lista, arma) => () => { const [p, b, ...m] = sacar(id, lista); return quiz(id, icono, titulo, arma ? '' : p, b, m, arma?.(p)); };
const cercanos = (x) => { const s = new Set(); while (s.size < 3) { const y = x + n(1, 3) * (Math.random() < .5 ? -1 : 1); if (y > 0 && y !== x) s.add(String(y)); } return [...s]; };

export const JUEGOS = {
  trivia: quizDe('trivia', '🧠', 'LA RADIO PREGUNTA', TRIVIA),
  sombra: quizDe('sombra', '🔦', 'SOMBRAS EN LA VALLA', SOMBRAS, (p) => ({ pregunta: '¿Qué hay detrás de la luz?', escena: { tipo: 'sombra', texto: p } })),
  cierto: () => { const [p, v] = sacar('cierto', VF); return { id: 'cierto', icono: '⚖️', titulo: 'INTERROGATORIO', pregunta: p, opciones: ['VERDAD', 'MENTIRA'], buena: v ? 0 : 1, segundos: 16 }; },
  vasos: () => { let p = n(0, 2); const inicio = p, pasos = []; for (let i = 0; i < 7; i++) { const a = n(0, 2), b = (a + n(1, 2)) % 3; pasos.push([a, b]); p = p === a ? b : p === b ? a : p; } return { id: 'vasos', icono: '🐶', titulo: '¿DÓNDE ESTÁ CHISPA?', pregunta: 'No le quites los ojos a la caja', opciones: ['Izquierda', 'Centro', 'Derecha'], buena: p, segundos: 15, previa: 7, escena: { tipo: 'vasos', inicio, pasos } }; },
  memoria: () => { const l = mezclar(COSITAS).slice(0, 6), i = n(0, 5); return quiz('memoria', '🧩', 'EL ALMACÉN', `¿Qué había en el número ${i + 1}?`, l[i], mezclar(l.filter((x) => x !== l[i])).slice(0, 3), { previa: 6, segundos: 14, escena: { tipo: 'memoria', lista: l } }); },
  falta: () => { const l = mezclar(COSITAS).slice(0, 8), f = l[n(0, 7)]; return quiz('falta', '🕵️', 'ROBO EN LA DESPENSA', 'Falta una cosa. ¿Cuál?', f, mezclar(COSITAS.filter((x) => !l.includes(x))).slice(0, 3), { previa: 6, segundos: 14, escena: { tipo: 'falta', lista: l, quita: l.indexOf(f) } }); },
  contar: () => { const [a, b] = mezclar(COSITAS), c = n(6, 13); return quiz('contar', '👀', 'CONTAR LA DESPENSA', `¿Cuántos ${a} hay?`, String(c), cercanos(c), { segundos: 15, escena: { tipo: 'monton', lista: mezclar([...Array(c).fill(a), ...Array(n(8, 14)).fill(b)]) } }); },
  intruso: () => { const [a, b] = sacar('intruso', PARES), f = n(0, 3), c = n(0, 6); return { id: 'intruso', icono: '🔎', titulo: 'EL IMITADOR ESCONDIDO', pregunta: '¿En qué fila está el diferente?', opciones: ['Fila 1', 'Fila 2', 'Fila 3', 'Fila 4'], buena: f, segundos: 16, escena: { tipo: 'filas', lista: [0, 1, 2, 3].map((i) => [...Array(7)].map((_, k) => (i === f && k === c ? b : a))) } }; },
  puente: () => ({ id: 'puente', icono: '🧊', titulo: 'EL PUENTE DE HIELO', pregunta: 'Una placa aguanta y la otra se rompe', opciones: ['IZQUIERDA', 'DERECHA'], rondas: 4, buena: n(0, 1), segundos: 14 }),
  simon: () => ({ id: 'simon', icono: '🫡', titulo: 'EL SARGENTO DICE', rondas: 5, segundos: 14, ...orden(true) }),
  carrera: () => ({ id: 'carrera', icono: '🛷', titulo: 'CARRERA DE TRINEOS', pregunta: 'Elige trineo y escribe su letra muchas veces', opciones: ['🐧 Pingüinos', '🦊 Zorros', '🐻 Osos', '🐰 Conejos'], segundos: 32, escena: { tipo: 'carrera' } }),
  // Los sospechosos son gente de dentro; la primera coartada del caso es la imposible
  coartada: ({ gente = [] } = {}) => { const [hecho, mala, ...b] = sacar('coartada', CASOS), q = [...gente.map((p) => p.usuario), ...mezclar(CASA)].slice(0, 3), op = mezclar([mala, ...b]); return { id: 'coartada', icono: '🕵️', titulo: '¿QUIÉN MIENTE?', pregunta: hecho, opciones: q, buena: op.indexOf(mala), motivo: mala, segundos: 26, escena: { tipo: 'coartadas', lista: op.map((x, i) => [q[i], x]) } }; },
  quien: ({ gente = [] } = {}) => { const l = gente.filter((p) => p.motivo?.length > 7 && !/les traigo un regalo|para todos$/.test(p.motivo)), x = l[0], otros = [...new Set(gente.map((p) => p.usuario))].filter((u) => u !== x?.usuario && !l.some((p) => p.usuario === u && p.motivo === x?.motivo)); return x && otros.length > 1 ? quiz('quien', '💬', '¿QUIÉN LO DIJO?', `Alguien dijo en la puerta: «${x.motivo.slice(0, 70)}»`, x.usuario, otros.slice(0, 3), { segundos: 18 }) : JUEGOS.coartada({ gente }); },
  secreto: () => ({ id: 'secreto', icono: '🔐', titulo: 'LA CAJA FUERTE', pregunta: 'Se abre con un número del 1 al 100', numero: n(1, 100), segundos: 40, escena: { tipo: 'rango', de: 1, a: 100 } }),
};
// «El sargento dice»: solo se obedece si lo dice el sargento
let anterior = '';
function orden(primera) { let p; do p = elegir(ORDENES); while (p === anterior); anterior = p; const vale = primera || Math.random() < .55; return { orden: p, vale, pregunta: vale ? `El sargento dice: escribe ${p}` : elegir([`Escribe ${p}`, `¡Rápido! Escribe ${p}`, `Chispa dice: escribe ${p}`]) }; }

let bolsa = [], salidos = '';
export function siguienteJuego() {
  if (!bolsa.length) { bolsa = mezclar(Object.keys(JUEGOS)); if (bolsa.at(-1) === salidos) bolsa.unshift(bolsa.pop()); }
  return (salidos = bolsa.pop());
}

export class Fiesta {
  constructor(id = siguienteJuego(), mundo = {}) { Object.assign(this, JUEGOS[id](mundo)); id = this.id; this.rondas ??= 1; this.ronda = 1; this.abierta = false; this.jugadas = new Map(); this.jugaron = new Set(); this.vivos = null; this.puntos = new Map(); this.avance = [0, 0, 0, 0]; this.gano = null; if (id === 'secreto') { this.de = 1; this.a = 100; } }
  // Lo que ve la pantalla: nunca viaja la respuesta (los vasos sí enseñan sus movimientos)
  ver() { const { id, icono, titulo, pregunta, opciones, segundos, previa = 0, rondas, ronda, escena } = this; return { id, icono, titulo, pregunta, opciones, segundos, previa, rondas, ronda, escena, vivos: this.vivos?.size ?? null }; }
  opcion(t) {
    if (!this.opciones) return -1;
    const s = simple(t), igual = this.opciones.findIndex((o) => simple(o) === s && s); if (igual >= 0) return igual;
    const k = NUM[s] ?? (/^\d$/.test(s) ? Number(s) : 0); if (k >= 1 && k <= this.opciones.length) return k - 1;
    return s.length < 2 ? -1 : this.opciones.findIndex((o) => { const x = simple(o); return x && (x === s || (x.length > 3 && ` ${s} `.includes(` ${x} `))); });
  }
  // ¿Este texto es una jugada? También sirve para no confundir respuestas tardías con gente que pide entrar
  es(t) { return this.id === 'secreto' ? /^\D{0,12}\d{1,3}\D{0,3}$/.test(t) : this.id === 'simon' ? ORDENES.some((o) => ` ${simple(t)} `.includes(` ${simple(o)} `)) && t.length < 24 : this.opcion(t) >= 0; }
  jugar(usuario, t) {
    if (!this.es(t)) return null; if (!this.abierta || this.gano) return { tipo: 'nada' };
    if (this.vivos && !this.vivos.has(usuario)) return { tipo: 'nada' }; // ya cayó: vuelve en el próximo juego
    const nueva = !this.jugaron.has(usuario); this.jugaron.add(usuario);
    if (this.id === 'secreto') { const k = Number(t.match(/\d+/)[0]); if (k < 1 || k > 100) return { tipo: 'nada' }; if (k === this.numero) { this.gano = usuario; this.puntos.set(usuario, 5); return { tipo: 'juega', usuario, texto: k, fin: true }; } if (k < this.numero) this.de = Math.max(this.de, k + 1); else this.a = Math.min(this.a, k - 1); return { tipo: 'juega', usuario, texto: `${k} ${k < this.numero ? '⬆️' : '⬇️'}` }; }
    if (this.id === 'simon') { if (` ${simple(t)} `.includes(` ${simple(this.orden)} `)) this.jugadas.set(usuario, 0); return { tipo: 'juega', usuario }; }
    let k = this.opcion(t);
    if (this.id === 'carrera') { // el equipo no se cambia; un equipo grande no corre más por ser grande
      k = this.jugadas.get(usuario) ?? k; const z = Date.now(); this.veces ??= new Map(); if (z - (this.veces.get(usuario) ?? 0) < 900) return { tipo: 'nada' }; this.veces.set(usuario, z); this.jugadas.set(usuario, k);
      const son = [...this.jugadas.values()].filter((x) => x === k).length; this.avance[k] = Math.min(100, this.avance[k] + 9 / son ** .85); if (this.avance[k] >= 100) this.gano = k;
      return { tipo: 'juega', usuario, lado: k, nueva };
    }
    this.jugadas.set(usuario, k); return { tipo: 'juega', usuario, nueva };
  }
  va() { return { id: this.id, jugando: this.jugadas.size || this.jugaron.size, avance: this.avance, de: this.de, a: this.a, vivos: this.vivos?.size ?? null }; }
  // Cierra la ronda y dice quién sigue o quién ganó
  cerrar() {
    this.abierta = false; const J = this.jugadas; let bien = [], buena = this.buena;
    if (this.id === 'secreto') return { fin: true, buena: null, respuesta: String(this.numero), bien: this.gano ? [this.gano] : [], cuantos: null };
    if (this.id === 'carrera') { const m = Math.max(...this.avance); buena = m > 0 ? this.avance.indexOf(m) : null; }
    const cuantos = (this.opciones ?? ['']).map((_, i) => [...J.values()].filter((v) => v === i).length);
    if (this.id === 'simon') { const base = this.vivos ?? this.jugaron; bien = this.vale ? [...J.keys()] : [...base].filter((u) => !J.has(u)); } else bien = [...J].filter(([, v]) => v === buena).map(([u]) => u);
    const antes = this.vivos?.size ?? this.jugaron.size, fin = this.ronda >= this.rondas || (this.rondas > 1 && !bien.length);
    for (const u of bien) this.puntos.set(u, (this.puntos.get(u) ?? 0) + (this.rondas > 1 ? 2 : 3));
    const r = { fin, buena, respuesta: this.id === 'simon' ? (this.vale ? `Había que escribir ${this.orden}` : '¡No lo dijo el sargento!') : buena === null ? null : this.id === 'coartada' ? `${this.opciones[buena]}: «${this.motivo}». ¡Imposible!` : this.opciones[buena], bien, cuantos: this.id === 'simon' ? null : cuantos, caen: this.rondas > 1 ? antes - bien.length : null, ronda: this.ronda };
    if (this.rondas > 1) this.vivos = new Set(bien);
    if (!fin) { this.ronda++; this.jugadas = new Map(); if (this.id === 'puente') this.buena = n(0, 1); else Object.assign(this, orden(false)); }
    return r;
  }
}
