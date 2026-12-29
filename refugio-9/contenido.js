// Pistas, vecinos y frases incluidas. Con clave de Claude, los diálogos los inventa la IA.
export const elegir = (l) => l[Math.floor(Math.random() * l.length)];
export const mezclar = (l) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// Cada prueba tiene resultados normales y raros. Un humano también puede dar uno raro.
export const PRUEBAS = {
  temperatura: { nombre: 'Termómetro', icono: '🌡️', normal: ['36,5°: tibio', '36,8°: normal', '37°: calentito'], rara: ['4°: como un helado', '12°: está helado', '61°: hierve como sopa'] },
  corazon: { nombre: 'Corazón', icono: '💓', normal: ['72 latidos', '80 latidos: nervios', '68 latidos'], rara: ['Late hacia atrás', 'Suena como un tambor', 'No se oye nada'] },
  espejo: { nombre: 'Espejo', icono: '🪞', normal: ['El reflejo coincide', 'Se peina: normal'], rara: ['El reflejo llega tarde', 'El reflejo guiña un ojo'] },
  perro: { nombre: 'Olfato de Chispa', icono: '🐶', normal: ['Mueve la cola', 'Le da la patita'], rara: ['¡Gruñe!', 'Se esconde y tiembla'] },
  sombra: { nombre: 'Sombra', icono: '👤', normal: ['Sombra normal', 'Sombra con frío'], rara: ['La sombra saluda sola', 'Tiene dos sombras'] },
  trampa: { nombre: 'Pregunta trampa', icono: '❓', normal: ['2 + 2: «cuatro»', 'Un perro dice: «guau»'], rara: ['2 + 2: «pez»', 'Un perro dice: «buenas»'] },
};
export const ESCANER = {
  humano: ['81 % humano', '87 % humano', '78 % humano'],
  imitador: ['34 % humano', '22 % humano', '41 % humano'],
};

export const VECINOS = [
  ['Don Ramón', 'vengo por el pan, siempre vengo por el pan'], ['Abuela Lola', 'traigo empanadas para todo el refugio'], ['El cartero', 'tengo una carta para alguien de ahí dentro'],
  ['Profe Tomás', 'enseño matemáticas y sé hacer fogatas'], ['Señora Pilar', 'perdí a mi gato y creo que entró aquí'], ['Beto el músico', 'toco el acordeón y sé doce canciones'],
  ['La panadera', 'mi horno se congeló, necesito el suyo'], ['Capitán Remo', 'busco un sitio seco para mi barca'], ['Tía Chela', 'solo quiero sentarme cinco minutitos'], ['El fontanero', 'arreglo tuberías hasta dormido'],
];

const TEMAS = [
  [/doctor|medic|enfermer|cura|hospital|veterin/, ['¿Medicina? Perfecto: a mí me duele la paciencia.', 'Un doctor a medianoche. Qué casualidad tan sana.'], ['Puedo curar resfriados y corazones rotos.', 'Traigo vendas, jarabe y mucha calma.'], ['Curo humanos. Es decir, a otros humanos.', 'Conozco los cuerpos. Tienen dos piernas, ¿verdad?']],
  [/cocin|chef|taco|pizza|pan|comida|receta|empanad|panader/, ['¿Comida? Chispa ya votó que sí, y yo casi.', 'Cocina, dice. Anoche cenamos sopa de botón.'], ['Hago una sopa que levanta a cualquiera.', 'Con dos papas le hago un banquete.'], ['Cocino comida de personas. Muy de personas.', 'Mi receta secreta son ustedes. ¡Para ustedes!']],
  [/mecanic|ingenier|repar|electric|motor|fontaner|tuberi|programa|constru/, ['El generador tose desde el martes. Interesante.', '¿Arregla cosas? Mi rodilla cruje, es urgente.'], ['Con cinta adhesiva arreglo medio mundo.', 'Ese generador canta otra vez en una hora.'], ['Arreglo máquinas. Los huesos también son máquinas.', 'He desarmado muchos. Generadores, digo.']],
  [/music|cant|baila|guitarra|dj|acordeon|chiste|payas/, ['Artista. Justo lo que faltaba en el fin del mundo.', '¿Música? Aquí solo suena la alarma.'], ['Una canción quita el frío, sargento.', 'Le dedico la primera a su bigote.'], ['Canto la canción de los humanos: la, la, humano.', 'Bailo igual que usted. Exactamente igual que usted.']],
  [/perr|gat|animal|granj|vaca|semilla|campo/, ['Chispa opina de animales más que yo.', 'Gente de campo. Huele a heno o a mentira.'], ['A los animales les caigo bien, mire.', 'Traigo semillas para sembrar en primavera.'], ['Los animales me ven y se callan. Qué educados.', 'Sembré algo. Ya casi despierta.']],
  [/militar|soldad|polic|guard|fuerte|pele|defen/, ['Otro valiente. El último valiente lloró con un búho.', '¿Fuerza? Abra este frasco y hablamos.'], ['Puedo hacer guardia toda la noche.', 'Protejo la puerta y no pido mucho.'], ['Vigilo de noche. Nunca cierro los ojos. Nunca.', 'Déjeme cuidar a todos mientras duermen.']],
  [/mama|abuel|famili|hij|herman|tia|amig|novi/, ['La familia. Con eso me ablandan, qué trampa.', '¿Familia dentro? Todos dicen lo mismo a esta hora.'], ['Mi familia me espera con la cena.', 'Solo quiero darles un abrazo.'], ['Mi mamá está dentro. ¿Cómo era que se llamaba?', 'Tengo familia. La tengo muy bien guardada.']],
];
const GENERAL = [['«{m}». He oído excusas peores. Pocas.', 'Dice «{m}». Chispa, toma nota.', 'Son las tantas y me viene con eso. A ver.', '¿Eso lo ensayó en el bosque o le salió solo?'],
  ['Tengo frío y buenas intenciones, sargento.', 'Es la verdad, lo juro por mis calcetines.', 'Si me deja entrar, lavo los platos.'],
  ['Soy una persona. Una sola. Contando desde ahora.', 'Tengo frío. Los humanos tienen frío, ¿no?', 'Qué bonita puerta. ¿Se abre desde dentro?']];
const limpio = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
export function hablarLocal({ motivo, imitador }) {
  const tema = TEMAS.find(([r]) => r.test(limpio(motivo)))?.slice(1);
  const [s, h, i] = tema && Math.random() < .8 ? tema : GENERAL;
  // Un humano también suena raro a veces: la respuesta nunca es prueba segura
  const raro = imitador ? Math.random() < .65 : Math.random() < .12;
  return { sargento: elegir(s).replace('{m}', motivo.length > 45 ? motivo.slice(0, 44) + '…' : motivo), visitante: elegir(raro ? i : h) };
}

export const CIERRE = {
  entra: ['Adentro, y límpiese las botas.', 'Pase. Chispa lo está mirando.', 'Bienvenido el calor humano… si es humano.', 'Adelante. Yo no firmé nada.'],
  fueraImitador: ['¡Lo sabía! ¡Mi bigote nunca falla!', '¡Un Imitador! ¡Buen ojo, chat!', '¡Ajá! ¡Al bosque con esa sonrisa!'],
  fueraHumano: ['Ay. Era una persona de verdad.', 'Uy… ese era humano. Chispa, no me mires así.', 'Era humano. Hoy no duermo.'],
  recuentoLimpio: ['Todos humanos. Por ahora.', 'Nadie falta. Qué raro se siente ganar.'],
  recuentoMal: ['¡Dormían entre nosotros!', '¿Quién votó por dejarlo pasar?'],
};
