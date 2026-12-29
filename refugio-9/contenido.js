// Oficios, vecinos, frases y criterio incluidos. Con clave de Claude, todo esto lo piensa la IA.
export const elegir = (l) => l[Math.floor(Math.random() * l.length)];
export const mezclar = (l) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const limpio = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const recorta = (t, n = 45) => (t.length > n ? t.slice(0, n - 1) + '…' : t);

// Los seis puestos de la tripulación. s: lo que dice el sargento; h/i: lo que contesta un vecino humano/Imitador
export const OFICIOS = {
  medico: { nombre: 'Medicina', icono: '🩺', re: /doctor|medic|enfermer|\bcur[oa]|hospital|veterin|vacun|venda|dentist|primeros auxilios|farmac/,
    s: ['¿Medicina? A mí me duele la paciencia.', 'Un doctor a medianoche. Qué casualidad tan sana.'], p: ['¿Qué hace si alguien llega congelado?', '¿Con qué cura un resfriado aquí dentro?'], h: ['Manta, sopa y mucha calma, sargento.', 'Traigo vendas y jarabe.'], i: ['Los humanos tienen dos piernas, ¿verdad?', 'Curo humanos. A otros humanos, digo.'] },
  chef: { nombre: 'Cocina', icono: '🍲', re: /cocin|chef|taco|pizza|\bpan(es)?\b|comida|receta|empanad|panader|sopa|hornea|pastel|arepa|parrill|hamburg/,
    s: ['¿Comida? Chispa ya votó que sí. Yo todavía no.', 'Cocina, dice. Anoche cenamos sopa de botón.'], p: ['¿Qué cocina con dos papas y una cebolla?', '¿Cuál es su mejor plato para nueve personas?'], h: ['Con dos papas le hago un banquete.', 'Una sopa que levanta a cualquiera.'], i: ['Cocino comida de personas. Muy de personas.', 'Mi receta secreta son ustedes. ¡Para ustedes!'] },
  obrero: { nombre: 'Reparación', icono: '🔧', re: /mecanic|ingenier|repar|arregl|electric|motor|fontaner|plomer|tuberi|program|constru|albanil|carpinter|soldador|robot|computador/,
    s: ['El generador tose desde el martes. Interesante.', '¿Arregla cosas? Mi rodilla cruje, es urgente.'], p: ['El generador echa humo. ¿Qué revisa primero?', '¿Qué arregla sin tener ninguna pieza?'], h: ['Con cinta adhesiva arreglo medio mundo.', 'Primero apago, luego miro el filtro.'], i: ['He desarmado muchos. Generadores, digo.', 'Los huesos también son máquinas.'] },
  guerra: { nombre: 'Defensa', icono: '🛡️', re: /militar|soldad|polic|guardia|fuerte|pele[ao]|defen|protej|proteg|vigil|boxe|karate|bomber|valiente|caza/,
    s: ['Otro valiente. El último lloró con un búho.', '¿Fuerza? Abra este frasco y hablamos.'], p: ['Oye un ruido en la valla. ¿Qué hace?', '¿Cuántas horas aguanta sin dormirse?'], h: ['Despierto a todos y cierro la puerta.', 'Toda la noche, con café.'], i: ['Nunca cierro los ojos. Nunca.', 'Déjeme cuidarlos mientras duermen.'] },
  campo: { nombre: 'Cultivo', icono: '🌱', re: /granj|vaca|semilla|campo|agricul|siembr|sembr|cultiv|jardin|plantas|huerto|gallina|cosech|pesc/,
    s: ['Gente de campo. Huele a heno o a mentira.', 'Aquí solo crece el moho. Le escucho.'], p: ['¿Qué siembra con tanta nieve?', '¿Cuánto tarda en darnos la primera ensalada?'], h: ['Rábanos junto a la estufa: tres semanas.', 'Traigo semillas en el bolsillo.'], i: ['Sembré algo. Ya casi despierta.', 'Los animales me ven y se callan. Qué educados.'] },
  musica: { nombre: 'Ánimo', icono: '🎵', re: /music|\bcant[aoe]|bail|guitarra|\bdj\b|acordeon|chiste|payas|cuent[oa]s|risa|\brap|piano|anim(o|ar|ador)|magia|mago|profe|maestr|ensen/,
    s: ['Artista. Justo lo que faltaba en el fin del mundo.', 'Aquí solo suena la alarma. A ver qué trae.'], p: ['Cuénteme un chiste. Si me río, ya veremos.', '¿Qué canta para que nadie llore esta noche?'], h: ['¿Qué hace una abeja en el gimnasio? ¡Zum-ba!', 'Le dedico la primera canción a su bigote.'], i: ['Canto la canción de los humanos: la, la, humano.', 'Bailo igual que usted. Exactamente igual.'] },
};
export const oficioDe = (t) => { const x = limpio(t); return Object.keys(OFICIOS).find((o) => OFICIOS[o].re.test(x)) ?? null; };
export const nombres = (lista) => lista.map((o) => OFICIOS[o].nombre.toLowerCase()).join(lista.length === 2 ? ' o ' : ', ');

// Lo que se nota en cada persona durante el recuento
export const DETALLES = {
  normal: ['Sombra normal', 'Bosteza', 'Chispa le mueve la cola', 'Tiene frío', 'Se rasca la nariz', 'Ronca un poco'],
  raro: ['Su sombra saluda sola', 'No parpadea', 'Chispa le gruñe', 'No echa vaho', 'Tiene dos sombras', 'Su reflejo llega tarde'],
};

export const VECINOS = [
  ['Don Ramón', 'vengo por el pan, siempre vengo por el pan'], ['Abuela Lola', 'cocino empanadas para todo el refugio y no pido nada'], ['El cartero', 'tengo una carta para alguien de ahí dentro'],
  ['Señora Pilar', 'perdí a mi gato y creo que entró aquí'], ['Beto', 'toco el acordeón y sé doce canciones de fiesta'], ['Capitán Remo', 'busco un sitio seco para mi barca'],
  ['Tía Chela', 'solo quiero sentarme cinco minutitos'], ['El fontanero', 'arreglo tuberías hasta dormido, traigo mis llaves'], ['Doctora Inés', 'curo resfriados y traigo vendas para todos'],
  ['Primo Nacho', 'soy muy bueno durmiendo'], ['Rosa', 'sé sembrar tomates dentro de casa con poca luz'], ['El influencer', 'traigo muchos seguidores pero ningún abrigo'],
  ['Bombera Sol', 'vigilo de noche y sé apagar fuegos'], ['Don Anselmo', 'mi suegra me echó de casa'], ['Lalo', 'colecciono piedras y he traído todas'],
];

export const invitar = (faltan, nombre) => {
  const o = faltan.length ? OFICIOS[elegir(faltan)].nombre.toLowerCase() : 'alguien útil';
  return elegir(nombre ? [`${nombre}, le veo ahí parado. ¿Qué sabe hacer?`, `¡${nombre}! Escriba su oficio y le abro… quizá.`, `Bienvenido el calor, ${nombre}. Necesito ${o}. ¿Se anima?`, `${nombre}, ¿va a mirar o va a entrar? Escríbame.`]
    : [`Me falta ${o}. ¿Quién sabe de eso? ¡Escríbanlo!`, 'Hace frío ahí fuera. Díganme qué saben hacer.', `Chispa busca ${o}. Escriban su mejor razón.`, 'No abro a cualquiera. Convénzanme en un comentario.', 'Ustedes, los que miran callados: ¿para qué sirven?']);
};

// ---- Criterio incluido: puntúa de 0 a 100 lo útil que es para la tripulación ----
const VACIO = /^(hola|hol|holi|buenas|hey|hello|hi|ola|que tal|puedo entrar|puedo pasar|quiero entrar|dejame entrar|dejeme entrar|entrar|yo|aqui|saludos|me dejas entrar|entro|abre|abreme|por favor|porfa)?[\s!?.,]*$/;
const QUEJA = /frio|hambre|dormir|sentarme|solo quiero|por favor|porfa|dejame|aburr/;
export function entrevistaLocal({ motivo, vecino }) {
  const o = oficioDe(motivo);
  if (o) return { sargento: `${elegir(OFICIOS[o].s)} ${vecino ? '' : elegir(OFICIOS[o].p)}`.trim() };
  if (VACIO.test(limpio(motivo))) return { sargento: elegir(['Hola no es un oficio. ¿Qué sabe hacer?', 'Entrar quiere todo el mundo. ¿En qué nos ayuda?', 'Muy educado. ¿Y para qué sirve usted?']) };
  return { sargento: elegir([`«${recorta(motivo)}». He oído excusas peores. ¿Y qué sabe hacer?`, `Dice «${recorta(motivo)}». ¿Eso en qué ayuda al refugio?`, 'Son las tantas y me viene con eso. ¿Qué nos aporta?']) };
}
export const respuestaVecino = ({ motivo, imitador }) => {
  const o = oficioDe(motivo), raro = imitador ? Math.random() < .6 : Math.random() < .1;
  return elegir(o ? OFICIOS[o][raro ? 'i' : 'h'] : raro ? ['Soy una persona. Una sola. Contando desde ahora.', 'Qué bonita puerta. ¿Se abre desde dentro?'] : ['Es la verdad, lo juro por mis calcetines.', 'Si me deja entrar, lavo los platos.', 'No sé hacer mucho, pero abrazo bien.']);
};
export function veredictoLocal({ persona, respuesta = '', faltan, aFavor = 0, enContra = 0, minima = 60 }) {
  const todo = `${persona.motivo} ${respuesta}`, t = limpio(todo), o = oficioDe(todo), palabras = new Set(t.split(/[^a-z]+/).filter((p) => p.length > 3)).size;
  let n = 12 + Math.min(18, palabras * 3), causa = 'vago';
  if (o) { n += 26 + (faltan.includes(o) ? 14 : -16); causa = faltan.includes(o) ? 'flojo' : 'repetido'; }
  if (/\b(se|hago|traigo|puedo|arreglo|curo|cocino|tengo|llevo|enseno|soy)\b/.test(t)) n += 5;
  if (respuesta && !VACIO.test(limpio(respuesta))) n += 8 + Math.min(10, respuesta.split(/\s+/).length * 2); else if (!persona.vecino) n -= 4;
  if (!o && VACIO.test(limpio(persona.motivo)) && !respuesta) causa = 'vacio';
  else if (!o && QUEJA.test(t)) causa = 'pena';
  n += Math.max(-12, Math.min(12, (aFavor - enContra) * 3)) + Math.round(Math.random() * 12 - 6);
  if (persona.recomendado) n += 15;
  const utilidad = Math.max(3, Math.min(98, n)), entra = utilidad >= minima;
  const f = faltan.length ? nombres(mezclar(faltan).slice(0, 2)) : 'alguien excepcional', nom = o && OFICIOS[o].nombre.toLowerCase();
  const frases = entra ? (o ? [`Nos hace falta ${nom}. Adentro, y límpiese las botas.`, `Me sirve para ${nom}. Pase antes de que me arrepienta.`, `${OFICIOS[o].nombre}: aceptado. Chispa lo vigila.`] : ['No sé por qué, pero me convenció. Pase.', 'Tiene labia. Eso también abriga. Adentro.'])
    : { repetido: [`De ${nom} ya voy servido. Busco ${f}.`, `Otro de ${nom}. No me cabe. Necesito ${f}.`], flojo: [`Dice ${nom}, pero no me convence. Vuelva con más detalle.`, 'Mucho título y poca prueba. Hoy no.'], vacio: [`No me dijo qué sabe hacer. Busco ${f}.`, 'Saludar no arregla el generador. Siguiente.'], pena: [`Frío tenemos todos. Yo busco ${f}.`, 'Me da pena, pero la pena no cocina.'], vago: [`Eso no me sirve para la tripulación. Busco ${f}.`, 'Suena bonito. Útil, no suena.'] }[causa];
  return { oficio: o, utilidad, entra, sargento: elegir(frases) };
}

export const CIERRE = {
  acierto: ['¡Lo sabía! ¡Mi bigote nunca falla!', '¡Un Imitador! ¡Buen ojo, chat!'],
  error: ['Ay. Era una persona de verdad.', 'Uy… ese era humano. Chispa, no me mires así.'],
  recuentoLimpio: ['Todos humanos. Por ahora.', 'Nadie falta. Qué raro se siente ganar.'],
  recuentoMal: ['¡Dormían entre nosotros!', '¿Y quién le abrió? Ah. Yo.'],
};
