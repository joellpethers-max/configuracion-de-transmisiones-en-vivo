// El mundo del refugio: necesidades de cada sala, tareas personales, clima, mapa y decisiones.
// Aquí se añaden tareas, lugares e historias sin tocar el resto del juego.
const verbo = (raiz) => new RegExp(`\\b(${raiz})(a|o|e|ar|er|ir|ando|iendo|amos|emos|e?mos)\\b`);
const T = (palabra, raiz, texto, pista = /(?!)/) => ({ palabra, re: verbo(raiz), texto, pista });

// Lo que cada sala mantiene vivo
export const VITALES = { medico: ['❤️', 'SALUD'], chef: ['🥫', 'COMIDA'], obrero: ['⚡', 'ENERGÍA'], guerra: ['🛡️', 'DEFENSA'], campo: ['🌿', 'COSECHA'], musica: ['😄', 'ÁNIMO'] };
// Tareas personales. pista: si la persona lo mencionó al entrar, le toca esa
export const TAREAS = {
  medico: [T('CURAR', 'cur', 'curar un resfriado', /doctor|medic|cur/), T('VENDAR', 'vend', 'vendar una rodilla', /vend|botiquin/), T('ABRIGAR', 'abrig', 'abrigar a los enfermos', /manta|abrig|frio/), T('LIMPIAR', 'limpi', 'limpiar las camillas', /limpi|enfermer/), T('PESAR', 'pes', 'pesar a un bebé'), T('MEDIR', 'med|mid', 'medir la fiebre'), T('CALMAR', 'calm', 'calmar a un asustado'), T('LAVAR', 'lav', 'lavar los uniformes'), T('MEZCLAR', 'mezcl', 'mezclar el jarabe'), T('ORDENAR', 'orden', 'ordenar el botiquín'), T('SOPLAR', 'sopl', 'soplar una herida'), T('CONTAR', 'cont|cuent', 'contar pastillas')],
  chef: [T('COCINAR', 'cocin', 'cocinar la sopa', /sopa|cocin|chef/), T('PELAR', 'pel', 'pelar papas', /papa|verdura/), T('AMASAR', 'amas', 'amasar el pan', /pan|pizza|pastel/), T('SERVIR', 'serv|sirv', 'servir la cena', /taco|comida|restauran/), T('HORNEAR', 'horne', 'hornear galletas'), T('PROBAR', 'prob|prueb', 'probar el guiso'), T('CORTAR', 'cort', 'cortar cebolla sin llorar'), T('BATIR', 'bat', 'batir los huevos'), T('TOSTAR', 'tost|tuest', 'tostar el café'), T('REPARTIR', 'repart', 'repartir los platos'), T('ESCONDER', 'escond', 'esconder el chocolate de Chispa'), T('FREGAR', 'freg|frieg', 'fregar la olla quemada')],
  obrero: [T('REPARAR', 'repar', 'reparar el generador', /mecanic|repar|generador/), T('SOLDAR', 'sold|sueld', 'soldar una tubería', /solda|plom|fontan/), T('MARTILLAR', 'martill', 'martillar las repisas', /carpint|constru|martillo/), T('APRETAR', 'apret|apriet', 'apretar los tornillos', /tornillo|electric/), T('PINTAR', 'pint', 'pintar la escalera'), T('CARGAR', 'carg', 'cargar las baterías'), T('ENGRASAR', 'engras', 'engrasar la puerta'), T('SERRAR', 'serr|sierr', 'serrar los tablones'), T('PULIR', 'pul', 'pulir las tuercas'), T('CONECTAR', 'conect', 'conectar los cables'), T('PATEAR', 'pate', 'patear el generador con cariño'), T('PEGAR', 'peg', 'pegar todo con cinta')],
  guerra: [T('VIGILAR', 'vigil', 'vigilar la valla', /vigil|guardia/), T('PATRULLAR', 'patrull', 'patrullar el pasillo', /polic|soldad|militar/), T('ALUMBRAR', 'alumbr', 'alumbrar el bosque', /linterna|luz/), T('CERRAR', 'cerr|cierr', 'cerrar las ventanas', /fuerte|proteg/), T('ESCUCHAR', 'escuch', 'escuchar la radio'), T('CONTAR', 'cont|cuent', 'contar a los lobos'), T('AFILAR', 'afil', 'afilar las estacas'), T('SALUDAR', 'salud', 'saludar al sargento'), T('CAVAR', 'cav', 'cavar la trinchera'), T('REVISAR', 'revis', 'revisar las cámaras'), T('ASUSTAR', 'asust', 'asustar a un lobo'), T('CORRER', 'corr', 'correr alrededor de la valla')],
  campo: [T('REGAR', 'reg|rieg', 'regar los tomates', /agua|huerto|planta/), T('SEMBRAR', 'sembr|siembr', 'sembrar maíz', /semilla|sembr|granj/), T('COSECHAR', 'cosech', 'cosechar lechugas', /cosech|agricul/), T('ABONAR', 'abon', 'abonar la tierra', /vaca|gallina|animal/), T('PODAR', 'pod', 'podar las fresas'), T('ORDEÑAR', 'ordeñ|orden', 'ordeñar la vaca'), T('ALIMENTAR', 'aliment', 'alimentar a Coronel, la gallina'), T('CAVAR', 'cav', 'cavar los surcos'), T('RECOGER', 'recog|recoj', 'recoger los huevos'), T('ESPANTAR', 'espant', 'espantar a los topos'), T('HABLAR', 'habl', 'hablar con las plantas'), T('PESCAR', 'pesc', 'pescar en el lago')],
  musica: [T('CANTAR', 'cant', 'cantar la canción del refugio', /cant|voz/), T('BAILAR', 'bail', 'bailar para todos', /bail|fiesta/), T('TOCAR', 'toc', 'tocar la guitarra', /guitarra|piano|music|toco/), T('CONTAR', 'cont|cuent', 'contar un chiste', /chiste|cuento|histori/), T('SILBAR', 'silb', 'silbar una melodía'), T('ACTUAR', 'actu', 'actuar en la obra'), T('AFINAR', 'afin', 'afinar la guitarra'), T('DIBUJAR', 'dibuj', 'dibujar en la pared'), T('APLAUDIR', 'aplaud', 'aplaudir a los héroes'), T('IMITAR', 'imit', 'imitar al sargento'), T('CONCURSAR', 'concurs', 'concursar en el karaoke'), T('ANIMAR', 'anim', 'animar a los tristes')],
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
  D('🎻', 'LLEGÓ UN MÚSICO', 'Toca bien, pero come por tres.', 'Que se quede', { musica: 24, r: -5 }, 'Hubo concierto. Y cena doble.', 'Que siga', { chef: 10, musica: -8 }, 'Se fue tocando algo muy triste.'),
  D('🕳️', 'UN SÓTANO ESCONDIDO', 'Chispa encontró una trampilla.', 'Bajar', { r: 9, medico: -6 }, 'Había conservas y muchas arañas.', 'Usarlo de huerto', { campo: 20 }, 'Hongos gigantes. Saben a pollo.'),
  D('🛠️', 'HAY UNA PIEZA', 'Sirve para una sola máquina.', 'La radio', { guerra: 20, musica: 6 }, 'Se oye el parte del tiempo.', 'El horno', { chef: 24 }, 'El pan salió redondo por fin.'),
  D('🐺', 'UN LOBEZNO PERDIDO', 'Llora detrás de la valla.', 'Cuidarlo', { musica: 22, chef: -8 }, 'Duerme con Chispa. Ronca igual.', 'Llevarlo con su manada', { guerra: 22 }, 'Los lobos ya no molestan. Por ahora.'),
  D('🧪', 'UN FRASCO VERDE', 'La etiqueta está en ruso.', 'Al huerto', { campo: 24, medico: -6 }, 'Tomates del tamaño de un casco.', 'A la enfermería', { medico: 22 }, 'Era jarabe. Sabe horrible, pero cura.'),
  D('💡', 'SOBRA UN POCO DE LUZ', '¿Para qué la usamos?', 'Película', { musica: 24, obrero: -6 }, 'Lloró el sargento. Dice que era polvo.', 'Calefacción', { medico: 20 }, 'Todos en manga corta. Un sueño.'),
  D('🚙', 'UN CAMIÓN VARADO', 'Está lleno, pero lejos.', 'Ir ya', { r: 12, medico: -10 }, 'Volvieron cargados y congelados.', 'Esperar al sol', { r: 5 }, 'Quedaban unas cuantas latas.'),
  D('🧹', 'DÍA DE LIMPIEZA', 'Esto huele a calcetín.', 'Todos a limpiar', { medico: 20, musica: -6 }, 'Se ve el suelo. Era azul.', 'Abrir ventanas', { medico: 8, obrero: -6, musica: 8 }, 'Aire fresco. Demasiado fresco.'),
  D('📷', 'FOTO DE GRUPO', 'Hay una cámara con un solo disparo.', 'Foto con todos', { musica: 22 }, 'Salió movida, pero preciosa.', 'Foto a la valla', { guerra: 18 }, 'Se vio un hueco. Ya está tapado.'),
  D('🧙', 'UN VENDEDOR DE SUEÑOS', 'Vende una «manta invisible».', 'Comprarla', { r: -4, musica: 22 }, 'No abriga, pero nadie la ha visto.', 'Pedir prueba', { guerra: 14 }, 'Huyó. Tampoco se le vio.'),
  D('🐐', 'UNA CABRA ALCALDESA', 'Se subió a la mesa y no baja.', 'Obedecerla', { campo: 20, chef: -6 }, 'Prohibió la sopa. Mejoró todo.', 'Convocar elecciones', { musica: 20 }, 'Ganó la cabra. Por mucho.'),
  D('🎭', 'DOS SARGENTOS', 'Hay dos iguales en la puerta.', 'Creer al gruñón', { guerra: 22 }, 'Era el de verdad. El otro saludaba.', 'Creer al amable', { musica: 12, r: -5 }, 'Error. Robó tres latas y sonrió.'),
  D('🛁', 'AGUA CALIENTE PARA UNO', 'Solo alcanza para un baño.', 'Para el sargento', { medico: 20, musica: -4 }, 'El pasillo huele a persona.', 'Para Chispa', { musica: 24 }, 'Quedó como una nube. Mojó a todos.'),
  D('🧦', 'EL CALCETÍN VIVIENTE', 'Se mueve solo en la lavandería.', 'Adoptarlo', { musica: 20, medico: -8 }, 'Se llama Gustavo. Muerde poco.', 'Quemarlo', { medico: 18, obrero: 6 }, 'Gritó. Los calcetines no gritan.'),
  D('📺', 'LA TELE FUNCIONA', 'Solo se ve un canal.', 'Telenovela', { musica: 24, obrero: -6 }, 'Nadie trabajó. Todos lloraron.', 'El tiempo', { campo: 14, guerra: 8 }, 'Anuncian nieve. Menuda exclusiva.'),
  D('🍄', 'HONGOS EN LA PARED', 'Son azules y brillan.', 'Cocinarlos', { chef: 22, medico: -10 }, 'Riquísimos. Dos vieron dragones.', 'Usarlos de lámpara', { obrero: 20 }, 'Luz gratis para el pasillo.'),
];

// La batalla: toda la gente contra la bestia, tres noches por partida
export const BESTIAS = { 10: ['EL YETI', 'Tiene hambre y huele la sopa.'], 20: ['LA GALLINA GIGANTE', 'Coronel comió algo raro del huerto.'], 29: ['EL REY YETI', 'La última noche. ¡Ahora o nunca!'] };

// ---- Objetivo común: siempre hay uno en marcha y cambia al cumplirse ----
export const OBJETIVOS = [
  { id: 'tareas', icono: '🛠️', texto: 'Hagan {n} tareas', meta: (a) => 5 + a * 1.2 }, { id: 'gente', icono: '🙌', texto: 'Que trabajen {n} personas distintas', meta: (a) => 2 + a * .35 },
  { id: 'aciertos', icono: '🧠', texto: 'Consigan {n} aciertos en las pruebas', meta: (a) => 3 + a * .4 }, { id: 'likes', icono: '❤️', texto: 'Junten {n} likes', meta: (a) => 60 + a * 12 },
  { id: 'nuevos', icono: '🚪', texto: 'Que entren {n} personas nuevas', meta: (a) => 2 + a * .08 }, { id: 'fila', icono: '📋', texto: 'Que ayuden {n} personas de la fila', meta: (a) => 2 + a * .15 },
];
// Mientras se espera fuera también se ayuda. La palabra cambia cada pocos turnos
export const FILA = [['LEÑA', 'traer leña'], ['MANTA', 'repartir mantas'], ['PALA', 'quitar la nieve'], ['FAROL', 'alumbrar el camino'], ['HUELLA', 'seguir unas huellas'], ['SOGA', 'atar el trineo'], ['TERMO', 'llevar café caliente'], ['BOTAS', 'secar las botas'], ['MAPA', 'marcar el camino'], ['CAMPANA', 'avisar si vienen lobos']];
// Insignias: se ganan jugando y se quedan para los próximos directos
export const INSIGNIAS = { tarea: [[5, '🛠️', 'MANOS A LA OBRA'], [25, '🏗️', 'MANOS DE ORO'], [100, '👑', 'LEYENDA DEL REFUGIO']], prueba: [[3, '🧠', 'BUENA CABEZA'], [15, '🎓', 'CEREBRO DEL REFUGIO'], [50, '🦉', 'SABIO DEL INVIERNO']], ayuda: [[10, '🚒', 'RESCATISTA'], [60, '🦸', 'HÉROE DEL CHAT']], explora: [[1, '🥾', 'PRIMERA SALIDA'], [8, '🧭', 'GRAN EXPLORADOR']], voto: [[8, '🗳️', 'CONSEJERO']], risa: [[3, '🎤', 'COMEDIANTE'], [15, '🤡', 'REY DEL CHISTE']], ley: [[5, '📜', 'BUEN CIUDADANO'], [25, '⚖️', 'LA LEY SOY YO']], charla: [[5, '😈', 'AMIGO DEL SARGENTO']], dias: [[2, '🏠', 'VOLVISTE'], [5, '⭐', 'DE LA CASA'], [15, '💎', 'FUNDADOR']] };
// A veces la tarea personal es un pequeño reto de una sola respuesta
const azar = (l) => l[Math.floor(Math.random() * l.length)], PAL = ['sopa', 'nieve', 'refugio', 'chispa', 'linterna', 'manta', 'huerto', 'bigote', 'trineo', 'galleta'];
export function crearReto() {
  const k = Math.floor(Math.random() * 3);
  if (!k) { const a = 6 + Math.floor(Math.random() * 14), b = 4 + Math.floor(Math.random() * 9); return { palabra: `❓${a}+${b}`, texto: `calcular las raciones: ¿${a}+${b}?`, clave: String(a + b) }; }
  const p = azar(PAL); if (k === 1) return { palabra: `❓${[...p].reverse().join('').toUpperCase()} ↩️`, texto: 'leer un mensaje escrito al revés', clave: p };
  const i = 1 + Math.floor(Math.random() * (p.length - 2)); return { palabra: `❓${p.slice(0, i)}_${p.slice(i + 1)}`.toUpperCase(), texto: 'completar una palabra borrada', clave: p };
}
