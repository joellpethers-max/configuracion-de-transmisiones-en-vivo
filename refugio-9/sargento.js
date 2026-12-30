// El carácter del sargento: malo, listo y gracioso. Se burla de las excusas, nunca del cuerpo, el origen ni la vida de nadie.
// Aquí se añaden temas, preguntas trampa y frases sin tocar el resto del juego.

// Temas de los que entiende. re: cómo lo dice la gente; v: puntos; o: sala donde serviría; di: lo que suelta
const T = (re, v, o, ...di) => ({ re, v, o, di });
export const TEMAS = [
  T(/influencer|tiktoker|youtuber|streamer|seguidores/, 12, 'musica', '¿Seguidores? Aquí el único que sigue a la gente es el lobo.', 'Influencer. Perfecto, influya en la nieve para que pare.', 'Muchos seguidores y ninguno le prestó un abrigo.'),
  T(/gamer|videojueg|free ?fire|fortnite|minecraft|roblox|call of duty|\bcod\b|valorant|\bgta\b|play ?station|xbox|nintendo/, 12, 'guerra', 'Mil partidas ganadas y aquí solo hay una vida. Mala noticia.', '¿Construye refugios en Minecraft? Este no se guarda solo.', 'Gamer. Reflejos de gato y horario de murciélago. Me interesa a medias.'),
  T(/futbol|messi|cristiano|\bcr7\b|barca|madrid|boca|river|mundial|\bgol(es)?\b|portero|delantero/, 10, 'guerra', '¿Fútbol? Chispa patea mejor y no se tira al suelo.', 'Aquí el partido dura treinta días y no hay cambios.', 'Portero ya hay. Soy yo, y no me meten ninguna.'),
  T(/estudiant|estudio|escuela|colegio|universidad|tarea del cole|examen/, 9, 'medico', 'Estudiante. O sea, experto en sobrevivir con fideos.', '¿Estudia? Entonces ya sabe pasar noches sin dormir y sin resultados.', 'Yo también dejé cosas para el último día. Mire dónde vivo.'),
  T(/abogad|\bley(es)?\b|notari|\bjuez/, 9, 'guerra', 'Un abogado. Defienda su caso, pero sin cobrarme la hora.', 'Los lobos no firman contratos. Lo intenté.'),
  T(/politic|president|alcalde|diputad|senador|goberna/, 2, null, 'Promete mucho y trae poco. Le reconozco el oficio.', 'Político. Aquí las promesas se comen, y saben a nada.'),
  T(/contador|banco|economi|administra|oficin|secretari|marketing/, 9, 'chef', '¿Números? Cuente las latas. Va a terminar pronto.', 'Gente de oficina. Aquí las reuniones son con lobos y tampoco sirven.'),
  T(/vend(o|edor)|ventas|comerci|tienda|negocio|emprend/, 10, 'chef', 'Vendedor. Véndame una razón, y que no sea en cuotas.', 'Emprendedor en la nieve. Eso ya es valor o es fiebre.'),
  T(/taxi|chofer|uber|repartidor|delivery|\bmoto\b|manejo/, 18, 'obrero', '¿Reparte? Ojalá hubiera llegado con la cena.', 'Conduce. El trineo no tiene frenos, le va a encantar.'),
  T(/limpi(o|ar|eza)|barr(o|er)|\blav(o|ar)/, 20, 'medico', 'Limpieza. Hay un calcetín que ya se mueve solo.', '¿Limpia? Dentro hay una esquina que me gruñe.'),
  T(/\bcos(o|er|tur)|sastre|modist|tej(o|er)/, 20, 'medico', 'Cose. Mis pantalones llevan tres inviernos esperándole.', 'Si teje, ya vale más que la mitad de los de dentro.'),
  T(/gimnasio|\bgym\b|musculos|pesas|crossfit|entren(o|ador)/, 16, 'guerra', '¿Gimnasio? Bien. La puerta pesa y yo ya no.', 'Mucho músculo. A ver si también carga leña o solo espejos.'),
  T(/dibuj|pint(o|or|ar)|artist|fotograf|disen/, 14, 'musica', 'Artista. Pínteme una ventana con sol, que falta hace.', 'Dibuja. El último dibujó un sándwich y casi hay pelea.'),
  T(/peluquer|barber|maquill|estilist|unas acrilicas/, 13, 'musica', '¿Peluquería? El bigote no se toca. Lo demás, negociable.', 'Barbero en el fin del mundo. Al menos moriremos peinados.'),
  T(/hacker|hackear|computadora|informatic|sistemas|robot/, 16, 'obrero', '¿Hacker? La única red de aquí es la de pescar.', 'Pruebe a reiniciar el invierno, a ver si funciona.'),
  T(/astronaut|cientific|quimic|fisic[oa]\b|\bnasa\b|biolog/, 20, 'medico', 'Un cerebro. Los de dentro discuten con una tostadora.', 'Ciencia. Explíqueme por qué mi café se congela y yo no.'),
  T(/niner|\bcuid(o|ar|ador)|abuelit|guarderia/, 18, 'medico', 'Cuida gente. Ahí dentro hay treinta adultos portándose como niños.', 'Paciencia profesional. Eso no se encuentra ni debajo de la nieve.'),
  T(/\bnad(o|ar|ador)|buce/, 8, 'guerra', '¿Nadar? El lago está duro como mi corazón.', 'Nadador en invierno. Tiene valor o no miró el termómetro.'),
  T(/\bcorr(o|er|edor)|rapido|velo(z|cidad)|atlet/, 12, 'guerra', '¿Corre rápido? Bien. No hace falta ganar al lobo, basta con ganarle a otro.', 'Rápido para correr. Para contestar, veremos.'),
  T(/dormir|duermo|sueno|flojer|perez|siesta/, -4, null, 'Dormir. Vaya, un especialista. De esos ya me sobran siete.', '¿Sueño? Aquí se duerme por turnos y el suyo es en marzo.'),
  T(/nada\b|no se\b|ni idea|cualquier cosa|lo que sea/, -8, null, 'Al menos es sincero. Inútil, pero sincero.', 'No sabe. Perfecto, ya somos dos: yo tampoco sé por qué sigo aquí.', '«Lo que sea». Muy bien: sea usted un muñeco de nieve.'),
  T(/com(o|er) mucho|tengo hambre|dame comida|quiero comida/, -6, null, 'Viene a comer, no a ayudar. Eso ya lo hace el ratón.', 'Hambre traen todos. ¿Alguien trae una olla?'),
  T(/\bex\b|me dejo|me dejaron|solter|divorci|corazon roto|despech/, 10, 'musica', 'Le dejaron y vino a la nieve. Drama con buena ambientación.', 'Un corazón roto. Échelo a la estufa, que falta leña.', 'Su ex se quedó con el sofá y usted con el frío. Mal acuerdo.'),
  T(/navidad|\bsanta\b|papa noel|reyes magos|villancico/, 12, 'musica', 'Santa pasó ayer. No dejé que entrara: sin oficio fijo.', 'Navidad. Aquí el único regalo es que no le muerdan.'),
  T(/magia|poderes|superheroe|batman|spider|goku|naruto|superman|vengador/, 9, 'guerra', '¿Superpoderes? Caliéntese usted solo y me ahorro la leña.', 'Un héroe sin capa y sin guantes. Mal planificado.', 'Goku comería por veinte. Prefiero a alguien que cocine.'),
  T(/rey\b|reina\b|princesa|principe|\bdios\b|leyenda/, 3, null, 'Majestad, el trono es un cubo. Y está ocupado.', 'Mucha corona para tan poco abrigo.'),
  T(/invisible|fantasma|estoy muert[oa]\b|espirit/, -10, 'guerra', 'Si está muerto, come poco. Empieza a interesarme.', 'Un fantasma que pide permiso. Educado, pero raro.'),
  T(/suegra/, 6, null, 'No me hable de suegras. Vine aquí huyendo de la mía.', 'Si trae a la suegra, los lobos se van solos.'),
  T(/reggaeton|corrido|cumbia|salsa\b|bachata|\brock\b|\btrap\b|bad bunny|peso pluma/, 14, 'musica', 'Música. Póngala bajita, que el oso tiene mal despertar.', 'Si canta como escribe, prefiero el viento. Demuéstreme lo contrario.'),
  T(/instagram|whatsapp|facebook|\blive\b|\btik ?tok\b/, 4, null, 'Aquí las historias también duran un día. Si hay suerte.', 'Lo veo en directo, sí. Y desde aquí también se le nota el frío.'),
  T(/argentin|mexican|colombian|peruan|chilen|venezolan|ecuatorian|espanol\b|bolivian|uruguay|paraguay|guatemal|hondur|salvador|cuban|dominican|puertorri/, 8, null, 'De lejos viene. La nieve no pide pasaporte, yo pido un oficio.', 'Bonita tierra. ¿Y la dejó por esto? Empiezo a dudar de su criterio.'),
  T(/dinero facil|loteria|casino|apuesta/, 2, null, 'Apostó por venir sin abrigo. Va perdiendo.', '¿Suerte? Aquí la suerte es encontrar el otro calcetín.'),
  T(/dentista|dientes|muela/, 16, 'medico', 'Dentista. El oso tiene una caries. ¿Se anima usted?', 'Aquí los dientes castañetean solos, sin cita previa.'),
  T(/psicolog|terapia|terapeuta/, 18, 'medico', 'Psicólogo. Siéntese: lo mío va para largo.', 'Cuénteme usted qué ve en esta mancha. Es sopa.'),
  T(/azafat|avion|pilot|aeropuerto|viaj/, 14, 'obrero', '¿Volar? Ayer voló el tejado. Sin escalas.', 'Su vuelo se canceló. Su abrigo también, por lo que veo.'),
  T(/arbitro|entrenador|\bdt\b/, 12, 'guerra', 'Un árbitro. Los lobos tampoco le van a hacer caso.', 'Tarjeta roja. Perdón, siempre quise decirlo.'),
  T(/bruj[oa]|tarot|adivin|vident|horoscopo/, 11, 'musica', '¿Vidente? Entonces ya sabía que iba a hacerle esperar.', 'Adivine qué número pienso. No. Tampoco.'),
  T(/pirata|vikingo|ninja|samurai|caballero/, 15, 'guerra', '¿Un ninja? Lo vi venir desde el puente. Tropezó dos veces.', 'Muy épico. ¿Y sabe fregar?'),
  T(/cafe\b|\bmate\b|\bte\b caliente|chocolatada/, 17, 'chef', '¿Café? No diga esa palabra en vano. Me emociono.', 'Quien trae algo caliente ya es medio familia.'),
  T(/lunes|trabajo mucho|mi jefe|explotad|renunci/, 9, 'obrero', 'Huye de su jefe y viene a mí. Salto de la sartén al congelador.', 'Aquí también es lunes. Todos los días.'),
  T(/dieta|adelgaz|vegan|vegetarian/, 9, 'campo', '¿Dieta? Aquí la hacemos todos. Obligatoria.', 'Vegetariano. El oso no, le aviso.'),
  T(/extraterrestre|marcian|\bovni|otro planeta/, 8, 'obrero', 'De otro planeta. Se le nota en el calzado.', '¿Vino en nave y no trajo calefacción? Qué civilización.'),
  T(/aburrid|no tengo nada que hacer/, 6, null, 'Se aburre. Tengo una pala que quiere conocerle.', 'Aburrido y congelado. Lo tiene todo.'),
  T(/chispa|la perra/, 9, null, 'A Chispa no me la distraiga, que está trabajando. Más que usted.', 'Chispa le olió. Hizo una mueca, pero es su cara.'),
  T(/bigote|morsa|sargento/, 7, null, 'El bigote es de servicio. No firma autógrafos.', 'Sí, soy yo. En persona impresiono más: huelo a sopa.'),
];
// Lo que sabe contestar. h: hora de verdad
export const SABE = [
  { re: /que hora/, di: () => { const d = new Date(); const h = d.getHours() % 12 || 12, m = d.getMinutes(); return [`${h === 1 ? 'Es la' : 'Son las'} ${h}${m ? ` y ${m}` : ' en punto'}. Tarde para venir sin abrigo.`]; } },
  { re: /chiste|hazme reir|algo gracioso/, di: () => ['¿Un chiste? Ayer vino uno con chanclas. Fin.', 'Va un lobo y pide entrar. Le pedí oficio: ahora es el contable.', 'Mi psicólogo me dijo que abriera más la puerta. Está fuera.', '¿Qué hace una abeja en la nieve? Zumbar de frío. Me pagan por esto.'] },
  { re: /(eres|sos|es) (una? )?(ia|bot|robot|real|persona|humano|de verdad)|inteligencia artificial/, di: () => ['Soy un programa con bigote y mal genio. Pero la puerta la abro yo.', 'No soy persona, soy sargento. Y usted sigue fuera.'] },
  { re: /cuant[oa]s? anos|que edad|tu edad/, di: () => ['Tengo la edad de esta puerta y crujo igual.', 'Los suficientes para reconocer una excusa a cien metros.'] },
  { re: /tienes (novia|esposa|pareja|hijos)|estas (casado|soltero)/, di: () => ['Estoy casado con esta puerta. Tenemos nuestros roces.', 'Tuve novia. Le pedí tres referencias y un oficio.'] },
  { re: /por que (eres|estas|tan) .*(mal|enoj|gru|amarg|serio|bravo)|sonrie|se(a)? amable/, di: () => ['Soy amable los martes. Vuelva un martes.', 'Sonreí en 2009. Me dolió dos semanas.', 'No soy malo. Soy selectivo con cara de pocos amigos.'] },
  { re: /que comes|tu comida|desayun/, di: () => ['Desayuno café frío y excusas como la suya.', 'Sopa. De qué, no lo pregunte, que yo no pregunté.'] },
  { re: /cuanto es|\d+ ?[x*+] ?\d+/, di: (c) => { const m = c.texto.match(/(\d{1,4}) ?([x*+-]) ?(\d{1,4})/i); if (!m) return ['Cuentas a esta hora no. Bueno, dos y dos son cuatro y usted está fuera.']; const a = +m[1], b = +m[3], r = m[2] === '+' ? a + b : m[2] === '-' ? a - b : a * b; return [`${r}. ¿Ve? Pensar no duele. Pruébelo.`, `Eso da ${r}. Lo que no me cuadra es usted.`]; } },
  { re: /te sab(es|e)|sabes (algo|bailar|cantar|cocinar|contar)/, di: () => ['Sé decir que no en once idiomas.', 'Sé abrir puertas. Lo bonito es que también sé no hacerlo.'] },
  { re: /como estas|como te va|que tal estas/, di: () => ['Con frío, sin café y hablando con usted. Imagínese.', 'Mejor que usted: yo estoy dentro.'] },
];
// Preguntas trampa por oficio: [pregunta, respuestas buenas, si acierta, si falla]
export const EXAMEN = {
  medico: [['Llega uno congelado. ¿Qué hace primero?', /manta|abrig|calent|calor|tibi|seco|quit.*ropa|cobij/, 'Calor poco a poco. Vaya, sí que estudió.', 'Con eso me lo termina de congelar.'], ['¿Con qué baja una fiebre sin farmacia?', /agua|pano|trapo|compres|hidrat|reposo|bano|nieve/, 'Paño húmedo y agua. Mi abuela aprueba.', 'Con eso le sube la fiebre y a mí la tensión.'], ['Alguien se cortó y sangra. ¿Qué hace?', /presion|apret|presion|vend|tela|limpi|lav/, 'Presión y venda. Bien, no se desmayó al leerlo.', 'Entre su idea y el corte, me quedo con el corte.']],
  chef: [['Dos papas y una cebolla. ¿Qué cena?', /tortilla|sopa|pure|guis|caldo|frit|asad|estof|crema|ensalad/, 'Eso alimenta a doce y a mí me pone de buen humor.', 'Eso no es una cena, es una amenaza.'], ['Una lata para doce personas. ¿Qué hace?', /sopa|caldo|agua|arroz|repart|estir|guis|fideo/, 'Alargarla con agua. Un clásico de la miseria. Me gusta.', 'Once se quedan mirando. Mal plan.'], ['¿Cómo sabe si un huevo está malo?', /agua|flot|hund|hue?l|olor|vaso/, 'En agua: si flota, fuera. Como usted hasta ahora.', 'No quiero cenar nunca con usted.']],
  obrero: [['El generador echa humo. ¿Qué hace primero?', /apag|desconect|cort|desench|aceite|filtro|par(o|ar)/, 'Apagarlo. No es genio, pero sigue teniendo cejas.', 'Y así perdimos al técnico anterior.'], ['Se fue la luz. ¿Qué mira primero?', /fusible|breaker|interrup|caja|tablero|cable|llave|pastilla|generador/, 'Fusibles. Alguien que mira antes de golpear.', 'Mirar al cielo no arregla la luz.'], ['La tubería se congeló. ¿Qué hace?', /calor|calent|agua (tibia|caliente)|secador|trapo|abrig|aisl/, 'Calor despacio. Sabe más que mi cuñado.', 'Con eso revienta la tubería y mi paciencia.']],
  guerra: [['Oye un ruido en la valla. ¿Qué hace?', /avis|mir|linterna|luz|silenc|escuch|alarma|escond|despac|grit/, 'Primero mira y avisa. Vivirá más que el anterior.', 'Eso hizo el anterior. Bonito casco, lo conservamos.'], ['Viene un lobo de frente. ¿Corre?', /\bno\b|quiet|despac|grande|ruido|fuego|espalda|retroc|mir/, 'No correr. Exacto. El lobo aprecia el detalle.', 'Correr. El lobo le da las gracias.'], ['Un Imitador con mi cara llama a la puerta. ¿Cómo lo nota?', /pregunt|clave|contrasen|bigote|chispa|perr|detall|sombra|chiste/, 'Preguntarle algo. Astuto. Ahora dudo de usted también.', 'O sea que le abre. Estupendo. Todos muertos.']],
  campo: [['¿Qué siembra con esta nieve?', /invernad|dentro|papa|zanahoria|hongo|seta|lechuga|ajo|col\b|repollo|raba|macet|espinaca/, 'Dentro y en macetas. Alguien con tierra en el cerebro, y es un elogio.', 'Eso se muere antes de que termine la frase.'], ['La gallina dejó de poner. ¿Qué le pasa?', /frio|luz|estres|edad|vieja|comida|calor|calcio|invierno|muda/, 'Falta de luz o frío. Coronel le manda saludos.', 'Se lo diré a la gallina. Se va a ofender.'], ['¿Cuánto tarda un rábano en salir?', /mes|semana|2\d|3\d|veint|treint|dias/, 'Un mes. Justo lo que nos queda. Qué poesía.', 'Con esas cuentas comemos en julio.']],
  musica: [['Están todos llorando. ¿Qué hace?', /cant|chiste|bail|music|abraz|jueg|cuent|anim|tocar|escuch|fiesta/, 'Eso levanta a un muerto. Y dentro hay candidatos.', 'Con eso lloramos más y con motivo.'], ['Cuénteme un chiste. Si me río, ya veremos.', /.{14,}/, 'Casi se me mueve el bigote. Casi.', '¿Ese era el chiste? Avise la próxima vez.'], ['Adivine: ¿qué se rompe al nombrarlo?', /silenc/, 'El silencio. Listo y callado: mi tipo de persona.', 'No. Pero lo dijo con mucha seguridad, y eso asusta.']],
};
// Usa las palabras de la persona. {x} es lo que dijo ser, traer o saber
export const ECO = {
  soy: ['¿{X}? Ayer vino otro igual y resultó ser un perchero.', '{X}. Suena bien. También sonaba bien el Titanic.', 'Conque {x}. ¿Con diploma o de oído?', '¿{X}, dice? Chispa, busca eso en el diccionario.', '{X}. En veinte años de puerta no me había tocado uno.', 'Ajá, {x}. Y yo soy bailarina los domingos.'],
  traigo: ['Trae {x}. Los lobos van a morirse… de risa.', '¿{X}? Y yo que esperaba algo útil, como una pala.', 'De todo lo que había en su casa, eligió {x}. Fascinante.', '{X}. No sé si es un plan o un accidente.', 'Me trae {x}. Mi cumpleaños es en agosto, pero gracias.'],
  se: ['¿Sabe {x}? Yo sé roncar y nadie me dio una medalla.', '{X}. Bien. El invierno tiembla.', 'Conque sabe {x}. Eso lo puso en el currículum o se le escapó.', 'Si sabe {x} tan bien como llama a puertas, estamos perdidos.'],
  otro: ['«{x}». Lo he leído dos veces y la segunda dolió más.', '«{x}». Chispa ladra con más argumentos.', '«{x}». Qué profundo. Como la nieve en la que está parado.', '¿«{x}»? He visto carámbanos con mejores ideas.', '«{x}». Tomo nota. En la nieve, para que se borre.', '«{x}». Y pensar que madrugué para esto.'],
};
// Según cómo va la noche
export const HUMOR = {
  rechazos: ['Van {n} seguidos en la nieve. Hoy estoy inspirado.', '{n} fuera uno detrás de otro. ¿Hay una convención?'], entradas: ['Ya entraron {n} seguidos. Me estoy ablandando, qué asco.', '{n} seguidos dentro. Mi reputación se derrite.'],
  vuelve: ['Usted otra vez.', 'Vaya, regresó. La nieve no quiso quedárselo.', '¿De nuevo? Tiene más insistencia que mi reuma.', 'Me suena esa cara de frío.'], mentira: ['Antes era {a} y ahora {b}. ¿Mañana qué, astronauta?', 'Hace un rato dijo {a}. Yo olvido cumpleaños, no mentiras.', '{a}, {b}… Elija un disfraz y quédese con él.'],
  chatNo: ['El chat dice que no. Por una vez tienen criterio.', 'Hasta el chat le ve raro.'], chatSi: ['El chat le defiende. ¿Les pagó o son familia?', 'El chat insiste. Son muchos y yo tengo sueño.'], hambre: ['Con lo poco que queda, cada boca me cuesta un disgusto.'], fiel: ['A usted le conozco. Eso no es bueno, pero cuenta.'],
};
export const FINAL = {
  entra: ['Pase, antes de que me arrepienta.', 'Adentro. Y límpiese esas botas.', 'Entre. No toque nada, sobre todo a mí.', 'Pase. Si ronca, vuelve a la nieve.', 'Adentro. No se acostumbre a que sea amable.', 'Le abro. Chispa le vigila y yo a Chispa.', 'Entre ya, que se escapa el calor y mi buen humor.'],
  fuera: ['A la nieve.', 'Fuera. Y cierre el invierno al salir.', 'La respuesta es no, con cariño: no.', 'Siguiente. Usted, por la derecha, hacia el frío.', 'No. Y lo digo con la boca llena de sopa.', 'Hoy no. Mañana tampoco, pero pregunte.'],
  pista: ['Busco {b}.', 'Vuelva sabiendo algo de {b}.', 'Me falta {b}, no poesía.', 'Tráigame algo útil: {b}.', 'Piense, que es gratis, y vuelva. Necesito {b}.'],
};
export const DUDAS = ['¿Y eso en qué me salva del invierno?', 'Deme una razón que no me haga suspirar.', '¿Qué hace usted que no haga ya una estufa?', 'Convénzame en una frase. Que tenga verbo.', '¿Y si le dejo fuera, qué pierdo yo?', '¿Qué sabe hacer con las manos, además de escribir?', 'Busco {b}. ¿Sabe algo o vino a mirar?', 'Me falta {b}. ¿Le suena o llamo al siguiente?', '¿Qué sabe hacer? Y «respirar» ya me lo dijeron hoy.', 'Dígame un talento. El que sea. Me conformo con poco.', '¿Qué lleva en la mochila, además de esperanza?'];
export const NUMERO = ['¿{n}? Yo conté más. Y eso que me quité un guante para contar.', '{n}. Bonito número. No abre puertas.', '{n}, dice. ¿Con testigos o de memoria?'];
export const INSULTO = ['Me insulta desde la nieve. Valiente estrategia.', 'Eso me dolió. No, espere: era hambre.', 'Mi abuela insulta mejor, y ella es amable.', 'Qué carácter. Lástima que no caliente.', 'Lo apunto en mi lista de cosas que no me importan.', 'Con esa boca y sin bufanda. Usted improvisa mucho.'];
// Si alguien lo está pasando mal de verdad, se acaba la broma
export const SERIO = { re: /(quiero|voy a|ganas de) (morir|desaparecer)|no quiero (seguir )?vivi|quitarme la vida|hacerme dano|no aguanto mas/, di: ['Aquí paro la broma. Si va en serio, hable hoy con alguien de confianza o con emergencias. Pase, hay sitio.'] };
