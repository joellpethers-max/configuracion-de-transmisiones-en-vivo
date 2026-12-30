// El mundo del refugio: necesidades de cada sala, tareas personales, clima, mapa y decisiones.
// Aquí se añaden tareas, lugares e historias sin tocar el resto del juego.
const verbo = (raiz) => new RegExp(`\\b(${raiz})(a|o|e|ar|er|ir|ando|iendo|amos|emos|e?mos)\\b`);
const T = (palabra, raiz, texto, pista) => ({ palabra, re: verbo(raiz), texto, pista });

// Lo que cada sala mantiene vivo
export const VITALES = { medico: ['❤️', 'SALUD'], chef: ['🥫', 'COMIDA'], obrero: ['⚡', 'ENERGÍA'], guerra: ['🛡️', 'DEFENSA'], campo: ['🌿', 'COSECHA'], musica: ['😄', 'ÁNIMO'] };
// Tareas personales. pista: si la persona lo mencionó al entrar, le toca esa
export const TAREAS = {
  medico: [T('CURAR', 'cur', 'curar un resfriado', /doctor|medic|cur/), T('VENDAR', 'vend', 'vendar una rodilla', /vend|botiquin/), T('ABRIGAR', 'abrig', 'abrigar a los enfermos', /manta|abrig|frio/), T('LIMPIAR', 'limpi', 'limpiar las camillas', /limpi|enfermer/)],
  chef: [T('COCINAR', 'cocin', 'cocinar la sopa', /sopa|cocin|chef/), T('PELAR', 'pel', 'pelar papas', /papa|verdura/), T('AMASAR', 'amas', 'amasar el pan', /pan|pizza|pastel/), T('SERVIR', 'serv|sirv', 'servir la cena', /taco|comida|restauran/)],
  obrero: [T('REPARAR', 'repar', 'reparar el generador', /mecanic|repar|generador/), T('SOLDAR', 'sold|sueld', 'soldar una tubería', /solda|plom|fontan/), T('MARTILLAR', 'martill', 'martillar las repisas', /carpint|constru|martillo/), T('APRETAR', 'apret|apriet', 'apretar los tornillos', /tornillo|electric/)],
  guerra: [T('VIGILAR', 'vigil', 'vigilar la valla', /vigil|guardia/), T('PATRULLAR', 'patrull', 'patrullar el pasillo', /polic|soldad|militar/), T('ALUMBRAR', 'alumbr', 'alumbrar el bosque', /linterna|luz/), T('CERRAR', 'cerr|cierr', 'cerrar las ventanas', /fuerte|proteg/)],
  campo: [T('REGAR', 'reg|rieg', 'regar los tomates', /agua|huerto|planta/), T('SEMBRAR', 'sembr|siembr', 'sembrar maíz', /semilla|sembr|granj/), T('COSECHAR', 'cosech', 'cosechar lechugas', /cosech|agricul/), T('ABONAR', 'abon', 'abonar la tierra', /vaca|gallina|animal/)],
  musica: [T('CANTAR', 'cant', 'cantar la canción del refugio', /cant|voz/), T('BAILAR', 'bail', 'bailar para todos', /bail|fiesta/), T('TOCAR', 'toc', 'tocar la guitarra', /guitarra|piano|music|toco/), T('CONTAR', 'cont|cuent', 'contar un chiste', /chiste|cuento|histori/)],
};
export const FICHA = /^(yo|ficha|estado|perfil|nivel)$|mi (tarea|ficha|nivel|estado)|que hago|que tengo que hacer/;

// Clima: cambia cada tres días y afecta a una necesidad
export const CLIMAS = [
  { id: 'nieve', icono: '🌨️', nombre: 'NEVADA', texto: 'Nieva suave. Un día tranquilo.' },
  { id: 'tormenta', icono: '⛈️', nombre: 'TORMENTA', oficio: 'obrero', cambio: -9, texto: 'La ENERGÍA baja más rápido. ¡Taller, a trabajar!' },
  { id: 'helada', icono: '🥶', nombre: 'HELADA', oficio: 'medico', cambio: -9, texto: 'La SALUD baja más rápido. ¡Enfermería, atentos!' },
  { id: 'niebla', icono: '🌫️', nombre: 'NIEBLA', oficio: 'guerra', cambio: -9, texto: 'La DEFENSA baja más rápido. ¡Guardia, ojos abiertos!' },
  { id: 'sol', icono: '🌤️', nombre: 'SOL', oficio: 'campo', cambio: 9, texto: '¡Sale el sol! El huerto crece solo.' },
  { id: 'aurora', icono: '🌌', nombre: 'AURORA', oficio: 'musica', cambio: 9, texto: 'El cielo brilla. Todos están más contentos.' },
];

// Mapa: cada expedición que sale bien descubre el siguiente lugar
export const LUGARES = [
  { icono: '🌲', nombre: 'BOSQUE', oficio: 'obrero', premio: 'Hay leña para la estufa' }, { icono: '⛽', nombre: 'GASOLINERA', oficio: 'obrero', premio: 'Combustible para el generador' },
  { icono: '🎣', nombre: 'LAGO', oficio: 'chef', premio: 'Pescado fresco para todos' }, { icono: '🏥', nombre: 'HOSPITAL', oficio: 'medico', premio: 'Cajas enteras de medicinas' },
  { icono: '🏘️', nombre: 'PUEBLO', oficio: 'musica', premio: 'Una radio, juegos y una tarta' }, { icono: '🗼', nombre: 'FARO', oficio: 'guerra', premio: '¡La señal de rescate funciona!' },
];

// Decisiones: el chat vota 1 o 2. e: cambios (r: reservas; el resto, la necesidad de esa sala)
const D = (icono, titulo, texto, a, ea, fa, b, eb, fb) => ({ icono, titulo, texto, opciones: [{ texto: a, e: ea, fin: fa }, { texto: b, e: eb, fin: fb }] });
export const DECISIONES = [
  D('🧳', 'UN MERCADER', 'Trae medicinas y quiere latas.', 'Cambiar latas', { r: -6, medico: 25 }, 'Trato hecho. Ya nadie tose.', 'Echarlo', { guerra: 8, musica: -6 }, 'Se fue murmurando. La valla, más segura.'),
  D('📻', 'UNA VOZ EN LA RADIO', '«¿Hay alguien ahí?», dice.', 'Contestar', { musica: 20, obrero: -8 }, 'Era otro refugio. ¡No estamos solos!', 'Apagarla', { obrero: 12, musica: -8 }, 'Silencio y energía ahorrada.'),
  D('🐻', 'UN OSO EN LA PUERTA', 'Tiene hambre y muy poca paciencia.', 'Darle comida', { chef: -12, guerra: 20 }, 'Comió, se sentó y ahora vigila gratis.', 'Hacer ruido', { guerra: -12, musica: 12 }, 'Huyó. La valla quedó torcida.'),
  D('💧', 'SE ROMPIÓ UN TUBO', 'El agua se escapa por el taller.', 'Salvar el huerto', { campo: 22, obrero: -10 }, 'Los tomates bebieron de más.', 'Salvar el generador', { obrero: 22, campo: -10 }, 'Luz para todos. Lechugas secas.'),
  D('🎉', '¿FIESTA O DESCANSO?', 'La gente está agotada.', 'Fiesta', { musica: 25, r: -4 }, 'Bailó hasta el sargento. Nadie grabó.', 'Dormir', { medico: 20, musica: -5 }, 'Durmieron ocho horas. Un lujo.'),
  D('🐔', 'UNA GALLINA PERDIDA', 'Apareció sola entre la nieve.', 'Al huerto', { campo: 22 }, 'Pone huevos. Se llama Coronel.', 'A la olla', { chef: 22, musica: -10 }, 'Sopa buenísima. Chispa no la perdona.'),
  D('📦', 'UNA CAJA SIN NOMBRE', 'Hace tic, tac, tic, tac.', 'Abrirla', { r: 10 }, 'Un reloj… ¡y muchas latas!', 'Alejarla', { guerra: 14 }, 'Lejos y tranquilos. Nunca lo sabremos.'),
  D('🔥', 'QUEDA POCA LEÑA', '¿Qué sala calentamos hoy?', 'Enfermería', { medico: 22, chef: -8 }, 'Los enfermos duermen calentitos.', 'Cocina', { chef: 22, medico: -8 }, 'Hubo pan caliente. Y algún estornudo.'),
  D('👻', 'RUIDOS EN EL TÚNEL', 'Algo rasca detrás de la pared.', 'Investigar', { guerra: 18, medico: -6 }, 'Era un tejón. Mordió una bota.', 'Tapar el túnel', { obrero: -8, musica: 14 }, 'Tapado. Todos duermen mejor.'),
  D('🧥', 'FALTAN ABRIGOS', 'Hay mantas viejas y cortinas nuevas.', 'Coser cortinas', { medico: 18, musica: 6 }, 'Abrigos de flores. Muy elegantes.', 'Turnarse', { obrero: 10, medico: -6 }, 'Un abrigo, tres personas, muchas risas.'),
];

// La batalla: toda la gente contra la bestia, tres noches por partida
export const BESTIAS = { 10: ['EL YETI', 'Tiene hambre y huele la sopa.'], 20: ['EL YETI DE HIELO', '¡Volvió más grande!'], 29: ['EL REY YETI', 'La última noche. ¡Ahora o nunca!'] };
