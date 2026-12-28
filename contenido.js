// Todo el texto del mundo del juego: cambialo a tu gusto.
export const ROLES = {
  energia: { nombre: 'ENERGÍA', icono: '⚡', pide: '¡FALTAN MECÁNICOS E INGENIEROS!' },
  comida: { nombre: 'COMIDA', icono: '🌮', pide: '¡FALTAN COCINEROS Y GRANJEROS!' },
  salud: { nombre: 'SALUD', icono: '💊', pide: '¡FALTAN MÉDICOS Y CUIDADORES!' },
  animo: { nombre: 'ÁNIMO', icono: '🎉', pide: '¡FALTAN ARTISTAS Y GRACIOSOS!' },
};
export const PLANETAS = [
  { nombre: 'Planeta Taco', color: '#f2b544', color2: '#5fae4b' },
  { nombre: 'Luna Karaoke', color: '#ff6fb5', color2: '#7a4dff' },
  { nombre: 'Siestópolis', color: '#6fa8ff', color2: '#dfe9ff' },
  { nombre: 'Mundo Croqueta', color: '#c98242', color2: '#ffdc9a' },
  { nombre: 'Gatuno Prime', color: '#9b6bff', color2: '#ffb3e6' },
  { nombre: 'Playa Infinita', color: '#2ec7c9', color2: '#ffe08a' },
  { nombre: 'Lunes Nunca', color: '#ff7058', color2: '#ffd166' },
];
export const CRISIS = [
  { rol: 'energia', titulo: 'EL PULPO ENAMORADO', texto: 'Un pulpo espacial se ha enamorado del motor y no lo suelta.', color: '#ff6fa8' },
  { rol: 'energia', titulo: 'MOTOR CON HIPO', texto: 'El motor tiene hipo y la nave avanza a saltitos.', color: '#ffb03c' },
  { rol: 'energia', titulo: 'COMECABLES', texto: 'Un bicho confundió los cables con espaguetis.', color: '#5fd0ff' },
  { rol: 'comida', titulo: 'HUELGA DE PAPAS', texto: 'Las papas del huerto formaron un sindicato y no se dejan freír.', color: '#c99a5b' },
  { rol: 'comida', titulo: 'SOPA VIVIENTE', texto: 'La sopa de ayer cobró vida y exige un camarote propio.', color: '#7ed957' },
  { rol: 'comida', titulo: 'EL CRÍTICO GASTRONÓMICO', texto: 'Un crítico intergaláctico se coló y amenaza con cero estrellas.', color: '#b06ee0' },
  { rol: 'salud', titulo: 'EPIDEMIA DE COSQUILLAS', texto: 'Nadie puede parar de reír y nadie está pilotando.', color: '#ffd84d' },
  { rol: 'salud', titulo: 'GRIPE DE GELATINA', texto: 'La enfermería se llenó de una gelatina que estornuda.', color: '#4ee0b2' },
  { rol: 'salud', titulo: 'RONQUIDOS CÓSMICOS', texto: 'Un gigante dormido en la enfermería hace temblar la nave.', color: '#7c9cff' },
  { rol: 'animo', titulo: 'KARAOKE MALDITO', texto: 'La máquina de karaoke solo canta la misma canción. Muy mal.', color: '#ff5d8f' },
  { rol: 'animo', titulo: 'EL FANTASMA ABURRIDO', texto: 'Un fantasma bosteza tan fuerte que contagia a todos.', color: '#d6e4ff' },
  { rol: 'animo', titulo: 'SE ACABÓ EL WIFI', texto: 'Un bicho se sentó en el router y dice que está calentito.', color: '#ff8c42' },
];

const PISTAS = {
  energia: /ingenier|mecanic|electric|solda|repar|motor|program|piloto|plomer|carpint|cable|bater|robot|informat/,
  comida: /cocin|chef|taque|taco|panader|granj|agricul|pizza|comida|semilla|parrill|barista|reposter|salsa|cafe/,
  salud: /medic|doctor|enfermer|dentist|veterin|psicolog|curar|farmac|masaj|limpi|bomber|entrenador/,
  animo: /cant|bail|chist|music|guitarr|payas|actor|dj|pint|dibuj|cuent|magia|mago|youtub|tiktok|divert|fiesta|profesor/,
};
export const elegir = (l) => l[Math.floor(Math.random() * l.length)];
const llano = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

// ---- Capitan sin IA: elige por palabras clave ----
const SI = {
  energia: [['¡Por mis tuercas! El motor lleva tres días sujeto con chicle.', 'Era MI chicle.'], ['¡Al reactor! Si algo brilla, no lo lamas.', 'Lo dice por experiencia.']],
  comida: [['¡Al fin! Llevamos una semana cenando el manual de instrucciones.', 'El capítulo cuatro estaba seco.'], ['¡La cocina es tuya! El horno muerde, pero con cariño.', 'Yo quiero atún. No es negociable.']],
  salud: [['¡Bendita seas, ciencia! Ayer me receté aceite y sigo chirriando.', 'Chirría hasta dormido.'], ['¡A la enfermería! El último paciente era una lámpara.', 'La perdimos.']],
  animo: [['¡Alegría! La última fiesta fuimos yo y una escoba.', 'La escoba se fue temprano.'], ['¡Sube! Esta tripulación aplaude hasta a la tostadora.', 'La tostadora tiene talento.']],
};
const NO = [
  ['He cruzado nueve galaxias y jamás oí un motivo tan flojito.', 'Y eso que oyó el tuyo, capitán.'],
  ['¡Mi bigote dice que no! Y mi bigote nunca falla.', 'Su bigote es una brocha.'],
  ['Vuelve con algo mejor, el vacío es paciente.', 'Yo no. ¡Siguiente!'],
  ['¡Imposible! Ese puesto ya lo ocupa una planta.', 'Y la planta sí saluda.'],
];
const DUDA = [
  ['Mi corazón dice sí, mi manual dice «error cuarenta y dos».', 'Que decida el chat, él no sabe leer.'],
  ['¡Por todos los cometas, no sé qué hacer contigo!', 'Chat, sálvanos de este silencio.'],
];
export function decidirLocal({ motivo, simpatia }, { necesita }) {
  const t = llano(motivo);
  const rol = Object.keys(PISTAS).find((r) => PISTAS[r].test(t));
  const suerte = Math.random() + (simpatia ? 0.35 : 0) + (rol ? 0.4 : 0) + (rol === necesita ? 0.2 : 0) + (motivo.length > 40 ? 0.15 : 0);
  const veredicto = suerte > 0.85 ? 'sube' : suerte > 0.6 ? 'duda' : 'fuera';
  const r = rol ?? elegir(Object.keys(ROLES));
  const [capitan, gata] = elegir(veredicto === 'sube' ? SI[r] : veredicto === 'duda' ? DUDA : NO);
  return { veredicto, rol: r, oficio: { energia: 'Maquinista', comida: 'Cocina', salud: 'Enfermería', animo: 'Animación' }[r], capitan, gata };
}
export function resolverLocal(propuestas) {
  if (!propuestas.length) return SIN_IDEAS;
  const largas = [...propuestas].sort((a, b) => b.idea.length - a.idea.length).slice(0, 4);
  const [capitan, gata] = elegir([
    ['¡Es una locura! ¡Es absurdo! ¡Háganlo ya mismo!', 'Funcionó. Estoy tan decepcionada.'],
    ['¡Exactamente lo que yo iba a decir!', 'Estabas llorando bajo la mesa.'],
    ['¡Ese plan merece una estatua! Pequeña. De plastilina.', 'Con lo que sobró de la cena.'],
  ]);
  return { ganador: propuestas.indexOf(elegir(largas)), capitan, gata };
}
export const SIN_IDEAS = { ganador: -1, capitan: '¿Nadie tiene un plan? ¡Usaré mi grito de emergencia!', gata: 'No sirvió. Nunca sirve.' };
