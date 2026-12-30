// Lo que hace único al directo: apodos, leyes absurdas, noche de chistes, noticias, crímenes ridículos y burlas a petición.
// Aquí se añaden chistes, leyes y casos sin tocar el resto del juego.

// ---- Apodos: el sargento bautiza a quien entra ----
const COSA = {
  medico: ['Tirita', 'Jarabe', 'Termómetro', 'Doctor Croqueta', 'Venda', 'Aspirina'], chef: ['Cucharón', 'Croqueta', 'Sopa', 'Fideo', 'Sartén', 'Empanada'], obrero: ['Tuerca', 'Martillo', 'Cinta', 'Enchufe', 'Alicate', 'Bujía'],
  guerra: ['Linterna', 'Centinela', 'Casco', 'Escoba', 'Silbato', 'Bota'], campo: ['Rábano', 'Tomate', 'Maceta', 'Gallina', 'Pepino', 'Calabaza'], musica: ['Maraca', 'Trompeta', 'Pandereta', 'Gallo', 'Bombo', 'Karaoke'],
};
const COMO = ['de Acero', 'Misterio', 'del Terror', 'a Reacción', 'con Patas', 'sin Frenos', 'de Medianoche', 'bajo Cero', 'de Lujo', 'en Pijama', 'del Norte', 'Turbo', 'con Bigote', 'de Leyenda', 'de Emergencia', 'Segunda Parte', 'sin Azúcar', 'de Ocasión'];
const azar = (l) => l[Math.floor(Math.random() * l.length)];
export function apodo(oficio, usados = new Set()) { for (let i = 0; i < 30; i++) { const a = `${azar(COSA[oficio])} ${azar(COMO)}`; if (!usados.has(a)) return a; } return `${azar(COSA[oficio])} ${2 + Math.floor(Math.random() * 98)}`; }
export const BAUTIZO = ['{n}, aquí será {a}. No se discute.', '{n} suena normal. Desde hoy, {a}.', 'Apunten: {n} ahora es {a}.', '{a}. Le queda mejor que {n}, y lo sabe.', 'Bienvenido sea {a}, antes conocido como {n}.'];

// ---- Leyes absurdas: el chat vota una y todos la cumplen en sus comentarios ----
export const LEYES = [
  { id: 'cuac', icono: '🦆', corto: 'CUAC', texto: 'Todo comentario termina en CUAC', re: /\bcua+c+\b/gi, fin: 'Desde hoy el refugio habla pato.' },
  { id: 'miau', icono: '🐱', corto: 'MIAU', texto: 'Aquí se habla con MIAU al final', re: /\bmia+u+\b/gi, fin: 'Chispa está muy ofendida.' },
  { id: 'sargento', icono: '🫡', corto: 'MI SARGENTO', texto: 'Todo termina en MI SARGENTO', re: /\bmi sargento\b/gi, fin: 'Por fin una ley con sentido.' },
  { id: 'papas', icono: '🍟', corto: 'CON PAPAS', texto: 'A todo se le añade CON PAPAS', re: /\bcon papas\b/gi, fin: 'Hasta la medicina, con papas.' },
  { id: 'pijama', icono: '🩳', corto: 'EN PIJAMA', texto: 'Todo se hace EN PIJAMA', re: /\ben (pijama|piyama)\b/gi, fin: 'La guardia nunca fue tan cómoda.' },
  { id: 'jojojo', icono: '🎅', corto: 'JO JO JO', texto: 'Hay que reír como Santa: JO JO JO', re: /\bjo+[ ,]*jo+([ ,]*jo+)*\b/gi, fin: 'Alguien va a pedir regalos.' },
  { id: 'oink', icono: '🐷', corto: 'OINK', texto: 'Quien hable, que diga OINK', re: /\boi+nk\b/gi, fin: 'Coronel, la gallina, pide el divorcio.' },
  { id: 'capitan', icono: '🏴‍☠️', corto: 'ARRR', texto: 'Hablamos como piratas: ARRR', re: /\ba+r{2,}\b/gi, fin: 'No hay mar, pero hay actitud.' },
  { id: 'abuela', icono: '👵', corto: 'DICE MI ABUELA', texto: 'Todo lo DICE MI ABUELA', re: /\b(como )?dice mi abuela\b/gi, fin: 'Nadie discute con una abuela.' },
  { id: 'robot', icono: '🤖', corto: 'BIP BIP', texto: 'Los humanos no dicen BIP BIP. Hoy sí', re: /\bbip([ ,]*bip)*\b/gi, fin: 'Así no hay quien encuentre al Imitador.' },
];

// ---- Chistes del sargento: el remate se dice tras una pausa ----
export const CHISTES = [
  ['¿Qué le dice un pingüino a otro?', 'Nada. Hace demasiado frío para conversar.'], ['¿Cómo se despiden los muñecos de nieve?', 'No se despiden. Se derriten de pena.'], ['Puse la sopa a enfriar en la ventana.', 'Ahora tengo una escultura.'],
  ['Mi reloj se congeló a las tres.', 'Llevo dos semanas a punto de merendar.'], ['¿Por qué el lobo no usa teléfono?', 'Porque prefiere aullar a cobro revertido.'], ['Le pregunté a Chispa si me quería.', 'Pidió la opinión de una salchicha.'],
  ['Compré unas botas para la nieve.', 'La nieve no las quiso. Le quedaban grandes.'], ['¿Qué hace un Imitador en el gimnasio?', 'Repeticiones.'], ['La gallina Coronel dejó de hablarme.', 'Dice que la trato como a un huevo.'], ['¿Cuál es el colmo de un electricista en el refugio?', 'Que nadie le siga la corriente.'],
  ['Ayer conté los latidos de la estufa.', 'No tenía. Llevaba apagada desde el lunes.'], ['¿Qué le dijo la cebolla al cocinero?', 'No llores, que la cortada soy yo.'], ['Fui a pescar al lago helado.', 'Pesqué un resfriado. Era enorme.'], ['¿Por qué la vela no fue a la fiesta?', 'Porque estaba consumida.'],
  ['Mi manta me abandonó.', 'Dice que siempre la dejo tirada.'], ['¿Cómo sabes que un yeti estuvo en tu nevera?', 'Porque dejó la puerta cerrada. Le molesta el calor.'], ['El médico me recetó reposo y calor.', 'Le devolví la receta. Aquí no tenemos ninguno.'], ['¿Qué pasa si te sientas en la nieve?', 'Que te quedas helado y ella, plantada.'],
  ['Intenté escribir un diario del invierno.', 'Día uno: frío. Día dos: ver día uno.'], ['Hice un muñeco de nieve igual a mí.', 'A él sí le hacen caso.'],
];

// ---- Noche de chistes ----
export const CRITICA = ['Ese chiste necesita una manta.', 'He visto apagones con más luz.', 'Chispa se tapó las orejas. Con las patas.', 'Me reí por dentro. Muy, muy adentro.', 'Casi sonrío. Fue un calambre.', 'Lo voy a contar yo mañana y diré que es mío.', 'Tan malo que es bueno. No, espere: es malo.', 'El bigote se movió. Fue el viento, seguramente.', 'Con ese remate se nos escapa el lobo de la vergüenza.', 'Guárdelo para mis enemigos.'];
export const RISA = ['¡Ja! Se me escapó. Que nadie lo grabe.', '¡Me dolió el bigote de reírme! Doble ración para todos.', '¡Basta, basta! Que tengo una reputación.'], SERIO_TOTAL = ['Nadie se rió. Yo tampoco. Empate.', 'Silencio total. Se oye crecer el hielo.'];

// ---- ¿Quién miente? El hecho, y tres coartadas: la primera no puede ser verdad ----
export const CASOS = [
  ['Se comieron el queso anoche, durante el apagón.', 'Estaba viendo la tele', 'Dormía junto a la estufa', 'Contaba ovejas a oscuras'],
  ['Alguien pisó la tarta. Afuera nevaba muchísimo.', 'Tomaba el sol en el patio', 'Quitaba nieve de la puerta', 'Tejía una bufanda dentro'],
  ['Robaron las galletas mientras todos cenaban.', 'Desayunaba tranquilamente', 'Servía la sopa', 'Repetía plato, como siempre'],
  ['Alguien soltó a la gallina a medianoche.', 'Me ponía crema para el sol', 'Hacía guardia con linterna', 'Roncaba, pregunten a todos'],
  ['Pintaron un bigote al retrato. El lago está helado.', 'Nadaba en el lago', 'Patinaba en el lago', 'Pescaba por un agujero'],
  ['Desapareció el jarabe. El teléfono lleva un mes roto.', 'Hablaba por teléfono', 'Escribía una carta', 'Gritaba por la ventana'],
  ['Apagaron la estufa. En el refugio no queda café.', 'Tomaba mi café recién hecho', 'Bebía agua de nieve', 'Soñaba con un café'],
  ['Escondieron las botas del sargento. No hay coches.', 'Aparcaba el coche', 'Arreglaba el trineo', 'Caminaba por el pasillo'],
  ['Alguien cantó a las cuatro. La guitarra no tiene cuerdas.', 'Tocaba la guitarra', 'Afinaba la garganta', 'Aplaudía dormido'],
  ['Vaciaron la olla. Era martes.', 'Es que los domingos descanso', 'Fregaba los platos', 'Pelaba papas'],
  ['Falta un abrigo. Chispa no ladró en toda la noche.', 'Me despertaron sus ladridos', 'Oí roncar a Chispa', 'No escuché nada'],
  ['Se bebieron la leche. No hay ventanas en el taller.', 'Miraba por la ventana del taller', 'Soldaba en el taller', 'Barría el taller'],
  ['Alguien mordió el jabón. Solo hay una ducha y está rota.', 'Me estaba duchando', 'Reparaba la ducha', 'Olía mal, pero lejos'],
  ['Rompieron el termómetro. Hacía veinte bajo cero.', 'Sudaba en manga corta afuera', 'Temblaba afuera', 'Temblaba adentro'],
];
export const CASA = ['Chispa', 'Coronel, la gallina', 'El Yeti']; // si hay poca gente, actúan los del refugio

// ---- Noticias: a, b: gente de dentro; todo es broma salvo los números ----
export const NOTICIAS = [
  (d) => d.mejor && ['🏆', 'EMPLEADO DEL MES', `${d.mejor.usuario}, con ${d.mejor.hechas} tareas. Pide aumento. Le dimos un calcetín.`], (d) => d.ultimo && ['🚪', 'NUEVO VECINO', `Llegó ${d.ultimo.usuario}. Ya preguntó por el wifi. Pobre criatura.`],
  (d) => ['❄️', 'ECONOMÍA', `${d.fuera} personas siguen en la nieve. El sargento lo llama «ventilar».`], (d) => ['🥫', 'COCINA', d.reservas > 55 ? `Reservas al ${d.reservas}%. Hoy se repite sopa. Lo sentimos.` : `Reservas al ${d.reservas}%. El menú de hoy es mirar una lata.`],
  (d) => d.floja && ['🚨', 'ESCÁNDALO', `La sala ${d.floja} está al ${d.flojaVital}%. Dicen que la vieron llorar.`], (d) => d.a && d.b && ['💥', 'SUCESOS', `${d.a} y ${d.b} discuten por la misma manta. La manta pide respeto.`],
  (d) => d.a && ['💘', 'CORAZÓN', `${d.a} fue visto hablando con una papa. La papa no hizo declaraciones.`], (d) => d.b && ['🔮', 'HORÓSCOPO', `Para ${d.b}: hoy hará frío. Mañana, sorpresa: también.`],
  (d) => d.a && ['🎬', 'ESPECTÁCULOS', `${d.a} cantó en la ducha. No hay ducha. Investigamos.`], (d) => d.b && ['⚖️', 'JUSTICIA', `${d.b} niega haber roncado. Hay catorce testigos y una grieta.`],
  () => ['🌨️', 'EL TIEMPO', 'Nieve por la mañana, nieve por la tarde y, de noche, una nevadita.'], (d) => d.apodo && ['🏷️', 'SOCIEDAD', `${d.apodo[0]} ya firma como «${d.apodo[1]}». Se le ha subido a la cabeza.`],
  (d) => d.a && ['🐔', 'DEPORTES', `Coronel, la gallina, ganó a ${d.a} una carrera. Con ventaja y sin despeinarse.`], (d) => d.b && ['🧦', 'MODA', `${d.b} impone el calcetín doble. París no responde.`],
];

// ---- «Morsa, búrlate de mí» ----
export const BURLAS = ['{n}, si la flojera calentara, seríamos una sauna.', '{n}, usted no llega tarde: amenaza con venir.', '{n}, le puse a vigilar la puerta y se fue con la puerta.', '{n} es como la señal de aquí: nadie sabe cuándo aparece.', '{n}, su plan B es el plan A pero llorando.', '{n}, hasta el muñeco de nieve tiene más prisa que usted.',
  '{n}, le conté un secreto y ya lo sabe el oso.', '{n}, trabaja tan despacio que el musgo le adelanta.', '{n}, le di una pala y preguntó dónde se enchufa.', '{n}, usted no ronca: negocia con las paredes.', '{n}, cuando piensa, baja la luz del generador.', '{n}, es el único que se pierde en una sala con una puerta.',
  '{n}, pidió diez minutos más en 2019 y ahí sigue.', '{n}, su comida favorita es la de los demás.', '{n}, si fuera un copo de nieve, caería en la sopa.', '{n}, Chispa trae el palo. Usted trae excusas.', '{n}, le pedí silencio y me dio su opinión.', '{n}, usted cocina tan mal que los lobos piden la cuenta.', '{n}, tiene madera de líder. Falta tallarla. Y encontrarla.', '{n}, usted es de los que saludan al maniquí. Y esperan.'];
export const PIDE_BURLA = /burlat|burlese|burlate|insultame|dime algo feo|humillame|\broast|metete conmigo|metase conmigo/;
