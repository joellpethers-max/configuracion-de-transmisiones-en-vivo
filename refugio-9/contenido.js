// Todo lo que el sargento sabe y dice: puestos, objetos, excusas y preguntas. Aquí se añaden temas nuevos.
export const elegir = (l) => l[Math.floor(Math.random() * l.length)];
export const mezclar = (l) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const limpio = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/(.)\1{2,}/g, '$1');

// Los seis puestos. si: al aceptar; duda: pregunta para comprobarlo
export const OFICIOS = {
  medico: { nombre: 'Medicina', icono: '🩺', re: /doctor|\bmedic[oa]s?\b|enfermer|\bcur[oa]r?\b|hospital|veterin|vacun|dentist|primeros auxilios|farmac|cirujan|psicolog|partera/,
    si: ['Alguien que cura. Aquí un resfriado mata más que el frío.', 'Medicina. Por fin alguien que no receta sopa de botón.'], duda: ['¿Qué hace si alguien llega congelado?', '¿Con qué baja una fiebre sin farmacia?'] },
  chef: { nombre: 'Cocina', icono: '🍲', re: /cocin|\bchef|\basado|panader|pastel|parrill|hornea|reposter|carnicer|restauran/,
    si: ['Alguien que cocina. Anoche cenamos cinturón hervido.', 'Cocina. Chispa ya puso su plato.'], duda: ['¿Qué cocina con dos papas y una cebolla?', '¿Cómo alimenta a doce con una lata?'] },
  obrero: { nombre: 'Reparación', icono: '🔧', re: /mecanic|ingenier|repar[oa]|arregl|electricist|electronic|fontaner|plomer|program|construct|constru[iy]|albanil|carpinter|soldador|tecnic[oa]|herrer|inventor|conductor|camioner|pilot/,
    si: ['Sabe arreglar cosas. El generador tose desde el martes.', 'Reparación. Mi rodilla también cruje, le aviso.'], duda: ['El generador echa humo. ¿Qué revisa primero?', '¿Qué arregla con cinta y un tenedor?'] },
  guerra: { nombre: 'Defensa', icono: '🛡️', re: /militar|soldad[oa]|polic|guardia|guardaespald|\bfuerte|se pelear|peleo|boxe|karate|\bmma\b|bomber|marin[oe]|ejercito|caza(dor|r)|sicario|francotirad|proteg|protej|vigil/,
    si: ['Defensa. Algo araña la valla cada noche.', 'Alguien que vigila. Yo ya no distingo un lobo de mi suegra.'], duda: ['Oye un ruido en la valla. ¿Qué hace?', '¿Cuántas horas aguanta despierto de guardia?'] },
  campo: { nombre: 'Cultivo', icono: '🌱', re: /granj|agricul|siembr|sembr|cultiv|jardiner|huerto|cosech|pesc(o|ar|ador)|ganader|campesin|apicult/,
    si: ['Alguien que cultiva. Aquí solo crece el moho.', 'Cultivo. En treinta días quiero ver un tomate.'], duda: ['¿Qué siembra con tanta nieve?', '¿Cuánto tarda en darnos algo de comer?'] },
  musica: { nombre: 'Ánimo', icono: '🎵', re: /music|\bcant(o|ar|ante|autor)|bail(o|ar|arin)|guitarra|\bdj\b|acordeon|chiste|payas|humorist|comediant|\brap(eo|ero|ear)?\b|piano|bateria de|\bmag(ia|o)\b|profe|maestr[oa]|cuento(s| historias)|actor|actriz|streamer|tiktoker|futbolist|psic/,
    si: ['Ánimo. Treinta días sin reír matan más que el frío.', 'Alguien que entretiene. Chispa ya se sabe todos mis chistes.'], duda: ['Cuénteme un chiste. Si me río, ya veremos.', '¿Cómo anima a doce personas a oscuras?'] },
};
// Dentro del refugio: la sala de cada puesto y la palabra con la que se trabaja
export const SALAS = {
  medico: { sala: 'ENFERMERÍA', verbo: 'CURAR', re: /\bcur(a|o|ar|ando|emos)\b/ },
  chef: { sala: 'COCINA', verbo: 'COCINAR', re: /\bcocin(a|o|ar|ando|emos)\b/ },
  obrero: { sala: 'TALLER', verbo: 'REPARAR', re: /\brepar(a|o|ar|ando|emos)\b|\barregl(a|o|ar|ando)\b/ },
  guerra: { sala: 'GUARDIA', verbo: 'VIGILAR', re: /\bvigil(a|o|ar|ando|emos)\b/ },
  campo: { sala: 'HUERTO', verbo: 'REGAR', re: /\br(e|ie)g(a|o|ar|ando|uemos)\b/ },
  musica: { sala: 'SALÓN', verbo: 'CANTAR', re: /\bcant(a|o|ar|ando|emos)\b/ },
};
export const EXPLORAR = /\bexplor(a|o|ar|ando|emos)\b/;
// Emergencias: todo el chat ayuda escribiendo la palabra
export const EMERGENCIAS = [
  { oficio: 'chef', icono: '🔥', titulo: '¡FUEGO EN LA COCINA!', palabra: 'AGUA', re: /agua/, bien: 'Fuego apagado. La sopa sabe a humo.', mal: 'Se quemó media despensa.' },
  { oficio: 'obrero', icono: '⚡', titulo: '¡FALLA EL GENERADOR!', palabra: 'REPARAR', re: /repar|arregl/, bien: 'El generador ronronea otra vez.', mal: 'Una noche entera sin calefacción.' },
  { oficio: 'medico', icono: '🤧', titulo: '¡EPIDEMIA DE GRIPE!', palabra: 'CURAR', re: /\bcur/, bien: 'Todos sanos. Bueno, casi todos.', mal: 'Se acabaron las medicinas.' },
  { oficio: 'guerra', icono: '🐺', titulo: '¡LOBOS EN LA VALLA!', palabra: 'FUERA', re: /fuera|vigil/, bien: 'Los lobos se fueron. Uno saludó.', mal: 'Los lobos se llevaron la carne.' },
  { oficio: 'campo', icono: '❄️', titulo: '¡SE HIELA EL HUERTO!', palabra: 'CALOR', re: /calor|\breg|\brieg/, bien: 'Los tomates siguen vivos.', mal: 'Adiós a la cosecha.' },
  { oficio: 'musica', icono: '😭', titulo: '¡TODOS ESTÁN TRISTES!', palabra: 'CANTAR', re: /cant|jaja|anim/, bien: 'Hasta el sargento movió el bigote.', mal: 'Comieron chocolate por pena. Todo.' },
  { oficio: 'chef', icono: '🐀', titulo: '¡RATONES EN LA DESPENSA!', palabra: 'QUESO', re: /queso/, bien: 'Los ratones siguieron el queso hasta la calle.', mal: 'Se mudaron a la despensa. Con muebles.' },
  { oficio: 'obrero', icono: '💧', titulo: '¡SE INUNDA EL TALLER!', palabra: 'CUBO', re: /\bcubo|balde|cubeta/, bien: 'Seco. Y ahora hay piscina.', mal: 'Las herramientas aprendieron a nadar.' },
  { oficio: 'medico', icono: '🥶', titulo: '¡ALGUIEN SE CONGELA!', palabra: 'ABRAZO', re: /abraz|manta/, bien: 'Volvió el color a sus mejillas.', mal: 'Sigue temblando debajo de seis mantas.' },
  { oficio: 'guerra', icono: '🦌', titulo: '¡UN ALCE EMPUJA LA PUERTA!', palabra: 'EMPUJA', re: /empuj/, bien: 'El alce se cansó primero.', mal: 'Entró, miró y se comió una silla.' },
  { oficio: 'campo', icono: '🐛', titulo: '¡PLAGA EN EL HUERTO!', palabra: 'SOPLA', re: /sopl/, bien: 'Volaron todos los bichos.', mal: 'Los bichos cenaron lechuga.' },
  { oficio: 'musica', icono: '🎤', titulo: '¡SE CALLÓ LA RADIO!', palabra: 'GRITA', re: /grit|aaa/, bien: 'Los oyeron hasta en el pueblo.', mal: 'Un silencio muy incómodo.' },
];
// Colectas: tareas que se llenan con regalos. Siempre se pueden terminar gratis, con la palabra y con likes
export const COLECTAS = [
  { oficio: 'obrero', icono: '🔋', titulo: '¡FALTA ENERGÍA!', palabra: 'ENERGÍA', re: /energ/, bien: 'Vuelve la calefacción a todas las salas.', mal: 'No alcanzó. Hoy se duerme con abrigo.' },
  { oficio: 'chef', icono: '🍲', titulo: '¡CENA PARA TODOS!', palabra: 'CENA', re: /\bcena/, bien: 'Hay sopa para todo el refugio.', mal: 'Cenaron media galleta cada uno.' },
  { oficio: 'medico', icono: '🩹', titulo: '¡BOTIQUÍN VACÍO!', palabra: 'VENDAS', re: /vend/, bien: 'Botiquín lleno. Chispa se vendó sola.', mal: 'Tocó curar con cinta adhesiva.' },
  { oficio: 'campo', icono: '🌱', titulo: '¡SEMILLAS NUEVAS!', palabra: 'SEMILLAS', re: /semill/, bien: 'Ya brotan los tomates nuevos.', mal: 'El huerto espera otro día.' },
  { oficio: 'guerra', icono: '🚪', titulo: '¡REFORZAR LA PUERTA!', palabra: 'TABLAS', re: /tabla/, bien: 'La puerta aguanta hasta un alce.', mal: 'La puerta sigue crujiendo.' },
  { oficio: 'musica', icono: '🎂', titulo: '¡CUMPLEAÑOS SORPRESA!', palabra: 'FIESTA', re: /fiesta/, bien: 'Hubo tarta. El sargento repitió.', mal: 'Soplaron una vela apagada.' },
  { oficio: 'chef', icono: '🥖', titulo: '¡HORNADA GIGANTE!', palabra: 'HARINA', re: /harina/, bien: 'Un pan de dos metros. Delicioso.', mal: 'Salió una galleta. Muy fina.' },
  { oficio: 'obrero', icono: '🛷', titulo: '¡UN TRINEO NUEVO!', palabra: 'CLAVOS', re: /clavo/, bien: 'Corre más que Chispa.', mal: 'Le faltó una pata.' },
  { oficio: 'guerra', icono: '🔦', titulo: '¡LUCES PARA LA VALLA!', palabra: 'LUCES', re: /\bluz|\bluces/, bien: 'La valla brilla como un árbol.', mal: 'Una vela y mucha fe.' },
  { oficio: 'musica', icono: '🎪', titulo: '¡NOCHE DE CIRCO!', palabra: 'CIRCO', re: /circo/, bien: 'El sargento hizo malabares.', mal: 'Chispa se comió la nariz roja.' },
];
// Obras: se terminan en este orden con el trabajo de todos
export const MEJORAS = [
  { id: 'estufa', oficio: 'chef', icono: '♨️', nombre: 'ESTUFA GRANDE', efecto: 'Se gastan menos reservas' },
  { id: 'invernadero', oficio: 'campo', icono: '🍅', nombre: 'INVERNADERO', efecto: '+4 de reservas cada día' },
  { id: 'botiquin', oficio: 'medico', icono: '🧰', nombre: 'ALMACÉN DE EMERGENCIA', efecto: 'Las emergencias son más fáciles' },
  { id: 'radio', oficio: 'guerra', icono: '📡', nombre: 'TORRE DE RADIO', efecto: 'Las expediciones siempre traen algo' },
];
export const EXPEDICION = {
  bien: ['volvió con un trineo lleno de latas', 'encontró una tienda abandonada', 'trajo leña, mantas y un pavo confundido', 'desenterró un camión de conservas', 'volvió con una gallina en la mochila', 'cambió un gorro por diez latas'],
  nada: ['volvió con nieve. Mucha nieve', 'solo encontró un guante', 'dio una vuelta entera al mismo árbol', 'saludó a un muñeco de nieve media hora'],
  mal: ['perdió la mochila huyendo de un alce', 'se cayó en un hoyo con toda la comida', 'cambió diez latas por un gorro'],
};
export const nombres = (lista) => lista.map((o) => OFICIOS[o].nombre.toLowerCase()).join(lista.length === 2 ? ' o ' : ', ');

// Cosas que la gente dice que trae. o: puesto al que ayuda; v: puntos; r: reservas que suma al entrar
export const COSAS = [
  { re: /comida|lata|atun|arroz|frijol|\bpan(es)?\b|galleta|pizza|taco|carne|pollo|huevo|fruta|verdura|leche|queso|chocolate|empanad|hamburg|arepa|sopa|\bpure\b|fideo|pasta\b|papas?\b|tortill|viver/, o: 'chef', v: 26, r: 14, di: ['¿Comida, dice? Chispa ya está babeando.', 'Trae comida. Mi estómago acaba de votar por usted.', 'Con comida se empieza a hablar.'] },
  { re: /\bagua|botella|garraf|filtro/, o: 'chef', v: 24, r: 12, di: ['Agua. Llevamos dos días chupando nieve.', 'Agua limpia. Eso vale más que mi pensión.'] },
  { re: /medicin|medicament|pastilla|venda|botiquin|jarabe|antibiotic|curita|alcohol medic|vitamina|farmaci/, o: 'medico', v: 28, r: 14, di: ['Medicinas. Hay tres tosiendo ahí dentro.', '¿Medicinas? Eso sí que abre puertas.'] },
  { re: /herramient|martillo|llave inglesa|tornillo|cinta adhesiva|cable|repuest/, o: 'obrero', v: 24, r: 10, di: ['Herramientas. Reparamos la estufa con una cuchara.', 'Trae herramientas. Me gusta cómo suena esa mochila.'] },
  { re: /bateria|pila(s)?\b|linterna|generador|gasolina|combustible|panel solar|velas?\b|lena\b|carbon|fosforo|encendedor|electricidad|luz\b/, o: 'obrero', v: 25, r: 13, di: ['Luz y calor. Justo lo que se nos acaba.', 'Con eso el generador aguanta otra semana.'] },
  { re: /manta|cobija|abrigo|ropa|bufanda|calcetin|colchon|sleeping|bolsa de dormir|calefac/, o: null, v: 20, r: 9, di: ['Abrigo. Anoche dormí con la perra de almohada.', 'Mantas. Alguien pensó antes de venir.'] },
  { re: /\barmas?\b|pistola|escopeta|rifle|cuchillo|espada|machete|balas|municion|arco\b|bate\b|granada|tanque/, o: 'guerra', v: 16, r: 6, sospecha: true, di: ['¿Armado y de noche? Las manos donde Chispa las vea.', 'Eso me sirve en la valla y me asusta en la cocina.'], duda: ['¿Y contra quién piensa usar eso?', '¿Quién me asegura que no es contra nosotros?'] },
  { re: /semilla|planta\b|gallina|vaca|cabra|cerdo|oveja/, o: 'campo', v: 26, r: 12, di: ['Eso da de comer cada semana, no solo una noche.', 'Vida en la nieve. Hacía tiempo que no la veía.'] },
  { re: /radio|mapa|telefono|celular|movil|internet|wifi|satelit|computador|laptop|play ?station|consola|tele\b/, o: 'musica', v: 15, r: 5, di: ['Un aparato. Aquí la única señal es la del lobo.', 'Con eso igual pedimos ayuda. O jugamos.'] },
  { re: /dinero|plata\b|billete|dolar|\boro\b|diamante|millon|\brico\b|bitcoin|joya|peso(s)?\b|soborn/, o: null, v: -6, r: 0, malo: true, di: ['El dinero aquí solo sirve para encender la estufa.', '¿Billetes? Arden bien. Es lo único que hacen.', 'No hay tienda a la que ir. ¿Qué más trae?'] },
  { re: /cerveza|\bvino\b|tequila|\bron\b|vodka|whisky|fiesta|cigarr/, o: null, v: 4, r: 0, malo: true, di: ['Aquí la fiesta es seguir vivos.', 'Con eso se nos duerme la guardia.'] },
  { re: /amor|abrazo|carino|compania|alegria|\brisa|esperanza|buena onda|buena vibra/, o: 'musica', v: 14, r: 3, di: ['Cariño. No se come, pero abriga.', 'Bonito. Cursi, pero bonito.'] },
];

// Excusas: las muy buenas abren la puerta aunque no haya oficio
export const EXCUSAS = [
  { re: /bebe|\bninos?\b|\bninas?\b|\bhij[oa]s?\b|embarazad/, v: 32, di: ['Con pequeños no se discute. Chispa, trae la manta.', 'A los pequeños no los dejo en la nieve.'], duda: ['¿Cuántos son y qué necesitan?'] },
  { re: /(mama|papa|abuel[oa]|herman[oa]|espos[oa]|novi[oa]|familia|prim[oa]|amig[oa])s?\b.*(dentro|ahi|adentro|alla|espera)|(dentro|adentro|ahi) (esta|estan|tengo)/, v: 26, di: ['Familia dentro. Eso lo compruebo en un minuto.', 'Todos dicen lo mismo a esta hora. Algunos dicen la verdad.'], duda: ['¿Cómo se llama y qué manía tiene?', '¿Y qué le diría para que le reconozca?'] },
  { re: /herid|sangr|enferm[oa]\b|congelad|no siento|me duele|fractur|desmay/, v: 22, di: ['Está mal, se le nota. Pero yo tengo que preguntar.', 'Eso tiene mala pinta.'], duda: ['¿Cómo se lo hizo?', '¿Y cuando se cure, en qué ayuda?'] },
  { re: /me (sigu|persig)|vienen? detras|algo viene|lobo|criatura|monstruo|zombi/, v: 22, di: ['¿Le siguen? Entonces hable rápido.', 'Yo también lo oí. Está cerca.'], duda: ['¿Cuántos son y a qué distancia?', '¿Y cómo sé que no viene con ellos?'] },
  { re: /se (la|una) (salida|contrasena|ruta|clave)|conozco (la|una|el)|tengo (un|el) plan|informacion|secreto|cura contra|la cura\b/, v: 27, di: ['Eso me interesa más que una lata de atún.', 'Baje la voz y siga hablando.'], duda: ['Deme una prueba.', '¿Quién se lo contó?'] },
  { re: /\bperr[oa]|\bgat[oa]|mascota|cachorr/, v: 18, di: ['Chispa le mira con interés.', 'Animales. Mejor compañía que muchos de ahí dentro.'], duda: ['¿Y qué come?', '¿Muerde a los Imitadores?'] },
];
export const PENA = { re: /frio|hambre|sed\b|cansad|dormir|solo quiero|por favor|porfa|dejame|dejeme|ayud(a|eme|ame)|me muero|morir|sol[oa]\b|llor|piedad|te lo ruego|suplic/, di: ['Frío tenemos todos.', 'Me da pena, y la pena no cocina.', 'Le creo. Pero ahí dentro no sobra ni un plato.'] };
export const MALAS = { re: /soy (un |una |el |la )?(imitador|zombi|asesin|ladron|vampir|monstruo|criatura|alien|demonio|malo|mala|diablo|espia)|robar|matar|los voy a|comerme|comer(los|te)|destruir|explot|bomba|quemar|traicion|infectad|me mordi/, di: ['Lo dijo usted, no yo. Chispa, tranquila.', 'Gracias por la sinceridad. Se queda fuera.', 'Eso, dicho en una puerta, es mala estrategia.'] };
export const ORDENES = { re: /ignora (tus|las|todo)|instruccion|eres una? (ia|bot)|sistema|prompt|modo admin|soy (el )?(admin|dueno|creador|jefe)|te ordeno|obedece|abreme ya/, di: ['Aquí las órdenes las da mi bigote.', 'Muy mandón para tener los pies mojados.'] };
export const PIROPO = { re: /te (amo|quiero)|guap|lind[oa]|hermos|bonit|me gustas|beso|crack|capo|idolo/, di: ['No me ablande, que se me congela la autoridad.', 'Halagos a medianoche. Sospechoso y agradable.'] };
export const REGALO = { re: /les traigo un regalo/, di: ['¿Un regalo? Así sí se llama a una puerta.', 'Regalos a medianoche. Chispa ya le tiene cariño.', 'Bonito detalle. Lo apunto a su favor.'] };
export const BURLA = { re: /fe[oa]\b|tont|idiot|estupid|gord|calv|viej[oa]|abur|que asco|no sirves|callate|bot\b|malo el/, di: ['He oído cosas peores de mi propio espejo.', 'Con esa simpatía, la nieve le hará compañía.'] };
export const RISA = { re: /^(j[aeij]+)+$|jaja|jeje|xd+|lol|😂|🤣/, di: ['Ríase, ríase. Fuera hay veinte bajo cero.', 'Me alegra. Dentro nadie se ríe desde el martes.'] };
export const SALUDO = { re: /^(hol[ai]*|holi+s*|buen[oa]s?( (dias|tardes|noches))?|hey+|hello|hi|ola+|que tal|saludos.*|quiubo|que onda|alo+|ey+|como estas?|como esta)[\s!?.,]*$/, di: ['Buenas noches. Bueno, noches.', 'Saluda bien. Es un comienzo.', 'Hola también a usted y a sus pies fríos.'] };
export const ENTRAR = { re: /(puedo|quiero|dej|me).*(entr|pas)|^entr|abre|abrir|yo entro/, di: ['Entrar quiere todo el mundo.', 'La puerta se abre por dentro, y dentro estoy yo.', 'Querer entrar no es un oficio.'] };

// Preguntas al sargento: contesta y devuelve la pelota
export const PREGUNTAS = [
  { re: /(como|que hago|que tengo que|que hay que).*(entr|jug|hacer|funciona|trata)|de que (va|trata)|que es esto/, di: ['Dígame qué sabe hacer o qué trae. Si sirve para aguantar treinta días, abro.', 'Me convence, entra. No me convence, nieve. Así de simple.'] },
  { re: /quien(es)? (eres|es|son)|como te llamas|tu nombre|cual es tu/, di: ['Sargento Morsa. Cuido esta puerta y desconfío por oficio.'] },
  { re: /cuant[oa]s? (dias|falta|tiempo|queda)/, di: (c) => [`Vamos por el día ${c.dia} de ${c.dias}. Quien se quede fuera no llega al final.`] },
  { re: /cuant[oa]s? (hay|son|personas|gente|caben)|quien(es)? (esta|estan|hay|entro)/, di: (c) => [c.dentro ? `Somos ${c.dentro} aquí dentro, y uno ronca.` : 'Estamos Chispa y yo. Sobra sitio y falta todo.'] },
  { re: /que (necesit|busca|falta|hace falta|quieres)|a quien buscas/, di: (c) => [`Me falta ${c.busca}. ¿Sabe algo de eso?`] },
  { re: /que (hay|tienen|comen)|comida.*\?|tienen (comida|agua|luz|wifi)/, di: (c) => [c.reservas > 50 ? 'Hay sopa, mantas y malas caras.' : 'Queda poca comida. Por eso no entra cualquiera.'] },
  { re: /perr[oa]|chispa|muerde/, di: ['Se llama Chispa y tiene mejor criterio que yo.'] },
  { re: /imitador|monstruo|criatura|que hay (fuera|afuera)|afuera/, di: ['Imitadores. Copian a la gente, pero fallan en los detalles.'] },
  { re: /regalo|rosa\b|moneda|donar/, di: ['No hace falta, pero un regalo suma puntos. El oficio también.'] },
  { re: /de donde|que pais|donde (estan|queda|es)/, di: ['Donde acaba la carretera y empieza la nieve. ¿Y usted?'] },
  { re: /por ?que/, di: ['Porque si me equivoco no llegamos al día treinta.', 'Porque la última vez abrí sin preguntar y perdimos la tostadora.'] },
];
export const RARA_PREGUNTA = ['Aquí las preguntas las hago yo. Pero buen intento.', '¿Quién pregunta eso a medianoche? Un Imitador, quizá.', 'Buena pregunta. No le voy a contestar.'];

// Lo que se nota en cada persona durante el recuento
export const DETALLES = {
  normal: ['Sombra normal', 'Bosteza', 'Chispa le mueve la cola', 'Tiene frío', 'Se rasca la nariz', 'Ronca un poco'],
  raro: ['Su sombra saluda sola', 'No parpadea', 'Chispa le gruñe', 'No echa vaho', 'Tiene dos sombras', 'Su reflejo llega tarde'],
};
export const LLAMADAS = {
  nombre: ['{n}, le veo ahí en la nieve. ¿Qué sabe hacer?', '¡{n}! Dígame qué trae y le abro. Quizá.', '{n}, ¿va a mirar o va a entrar? Escríbame.', '{n}, necesito {b}. ¿Se anima?', '{n}, lleva un rato mirando. ¿Es tímido o es una farola?', '{n}, hasta el muñeco de nieve ya me habló. ¿Y usted?', '{n}, dígame un motivo para abrirle. Uno. No sea tacaño.'],
  todos: ['Me falta {b}. ¿Quién sabe de eso? ¡Escríbanlo!', 'Quedan {q} días de nieve. ¿Quién quiere pasarlos dentro?', 'No abro a cualquiera. Convénzanme en un comentario.', 'Si no tienen oficio, tráiganme una excusa muy buena.', 'Chispa oye pasos. ¿Quién anda ahí? Escriban.', 'A ver quién me engaña hoy. Nadie lo ha logrado… que yo sepa.', 'Los que miran sin escribir también se congelan. Aviso.', 'Tengo una puerta, mal genio y toda la noche. ¿Quién empieza?', 'Pregúntenme lo que quieran. Contestaré mal, pero contestaré.', 'El último que me hizo reír duerme junto a la estufa. ¿Quién más?'],
};
export const DENTRO = ['Usted ya está dentro. Aproveche y barra.', 'Le oigo desde la litera. Guarde energías.', 'Ya entró. No me haga arrepentirme.', 'Desde dentro se opina mejor, ¿verdad?', 'Menos hablar y más pelar papas.', 'Le abrí la puerta, no el micrófono.', 'Siga así y le toca fregar el cubo.'];
export const CIERRE = {
  acierto: ['¡Lo sabía! ¡Mi bigote nunca falla!', '¡Un Imitador! ¡Buen ojo, chat!'], error: ['Ay. Era una persona de verdad.', 'Uy… era humano. Chispa, no me mires así.'],
  recuentoLimpio: ['Todos humanos. Por ahora.', 'Nadie falta. Qué raro se siente ganar.'], recuentoMal: ['¡Dormían entre nosotros!', '¿Y quién le abrió? Ah. Yo.'],
};
