// El criterio del sargento. Lee lo que escribe la gente, contesta y decide. Es gratis: funciona dentro de tu computadora.
import * as C from './contenido.js';
import * as S from './sargento.js';
import * as S2 from './espectaculo.js';
const { OFICIOS, elegir, mezclar, limpio, nombres } = C;

// No repite una frase hasta haber usado las demás
const usadas = [];
function decir(lista) {
  const libres = lista.filter((x) => !usadas.includes(x)), x = elegir(libres.length ? libres : lista);
  usadas.push(x); if (usadas.length > 260) usadas.shift();
  return x;
}
// Perdona una letra cambiada en palabras largas: «mecanioc», «cosinero», «medisina»
const CLAVES = { mecanico: 1, mecanica: 1, cocinera: 1, doctora: 1, ingeniera: 1, bombera: 1, panadera: 1, soldador: 1, cocinero: 1, cocinar: 1, doctor: 1, enfermera: 1, enfermero: 1, medicina: 1, medicinas: 1, soldado: 1, policia: 1, militar: 1, ingeniero: 1, electricista: 1, carpintero: 1, granjero: 1, agricultor: 1, bombero: 1, comida: 1, musico: 1, cantante: 1, linterna: 1, herramientas: 1, semillas: 1, gasolina: 1, baterias: 1, veterinario: 1, programador: 1, panadero: 1 };
function distancia(a, b) {
  let f = Array.from({ length: b.length + 1 }, (_, i) => i), g = f;
  for (let i = 1; i <= a.length; i++) { const n = [i]; for (let j = 1; j <= b.length; j++) { n[j] = Math.min(f[j] + 1, n[j - 1] + 1, f[j - 1] + (a[i - 1] !== b[j - 1])); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) n[j] = Math.min(n[j], g[j - 2] + 1); } g = f; f = n; }
  return f[b.length];
}
export function entender(t) {
  return limpio(t).replace(/\bk\b|\bq\b/g, 'que').replace(/\bxq\b|\bpq\b/g, 'por que').replace(/\bxfa\b/g, 'porfa').replace(/en latada/g, 'enlatada')
    .replace(/[a-z]{6,}/g, (p) => (p in CLAVES ? p : Object.keys(CLAVES).find((k) => Math.abs(k.length - p.length) < 2 && distancia(p, k) <= 1) ?? p));
}

export function analizar(texto) {
  // Lo que va detrás de «no soy», «no tengo»… no cuenta
  const todo = entender(texto), t = todo.replace(/\bno (se|soy|tengo|traigo|puedo)\b.*?(?=$|[,.;]| pero | aunque | soy | traigo | tengo | se )/g, '').trim() || '-', tiene = (x) => x.re.test(t);
  // «quiero comida» o «cuéntame un chiste» es pedir, no ofrecer
  const pide = /\b(quiero|dame|denme|necesito|me da[sn]?|cuentame|hazme|dime|tengo hambre)\b/.test(t) && !/\b(traigo|llevo|se|soy|puedo|hago|cocino)\b/.test(t);
  const negado = (t !== todo && t.length < 12) || pide;
  return {
    t, negado, oficio: negado ? null : Object.keys(OFICIOS).find((o) => OFICIOS[o].re.test(t)) ?? null, cosas: negado ? [] : C.COSAS.filter(tiene), excusa: C.EXCUSAS.find(tiene),
    pena: tiene(C.PENA), mala: tiene(C.MALAS), orden: tiene(C.ORDENES), regalo: tiene(C.REGALO), piropo: tiene(C.PIROPO), burla: tiene(C.BURLA), risa: tiene(C.RISA), saludo: tiene(C.SALUDO), entrar: tiene(C.ENTRAR),
    pregunta: /[¿?]/.test(texto) || /^(que|quien|como|cuant|donde|por que|cual)/.test(todo), palabras: new Set(t.split(/[^a-z]+/).filter((p) => p.length > 3)).size,
  };
}

const que = (o) => OFICIOS[o].nombre.toLowerCase();
const mayus = (x) => x[0].toUpperCase() + x.slice(1), poner = (f, d) => f.replace(/\{(\w)\}/g, (_, k) => d[k] ?? '');
const junta = (...l) => l.filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
// Al repetir lo que dijo, «mi perro» pasa a ser «su perro»
const GIRO = { mi: 'su', mis: 'sus', me: 'se', tu: 'mi', tus: 'mis', te: 'me', soy: 'es', estoy: 'está', tengo: 'tiene', yo: 'usted', conmigo: 'consigo' };
const girar = (x) => x.replace(/[\p{L}]+/gu, (p) => GIRO[p.toLowerCase()] ?? p);
const corta = (x, n) => { if (x.length <= n) return x; const p = x.slice(0, n + 1).split(' '); p.pop(); return p.join(' ').replace(/ (de|la|el|un|una|y|con|que|a|en|los|las|para|por|mi|su)$/i, '') || x.slice(0, n); };
// Saca lo que dijo ser, traer o saber, para contestarle con sus propias palabras
export function eco(texto) {
  const limpia = texto.replace(/[^\p{L}\p{N}\s,.;!?¿¡]/gu, ' ').replace(/\s+/g, ' ').trim(), fin = '(?=\\s*(?:[,.;!?]|\\b(?:y|pero|porque|para que|asi que|así que)\\b|$))';
  const saca = (re) => limpia.match(new RegExp(re + fin, 'iu'))?.[1]?.trim();
  for (const [k, re] of [['soy', '(?:^|\\s)(?:soy|trabajo (?:de|como))\\s+(?:un\\s+|una\\s+|el\\s+|la\\s+)?([\\p{L}\\p{N}\\s]{3,}?)'], ['traigo', '(?:^|\\s)(?:traigo|tengo|llevo|te doy|les traigo)\\s+([\\p{L}\\p{N}\\s]{3,}?)'], ['se', '(?:^|\\s)(?:s[eé]|puedo)\\s+(\\p{L}+(?:ar|er|ir)\\b[\\p{L}\\p{N}\\s]*?)']]) {
    const x = saca(re); if (x && !/^(entrar|pasar|yo|de|que|muy|frio|frío|hambre)\b/i.test(x)) return { k, x: corta(girar(x), 30) };
  }
  const x = corta(limpia.replace(/[«».]/g, ''), 36); return x.length > 3 ? { k: 'otro', x } : null;
}
const repetir = (texto) => { const e = eco(texto); return e && poner(decir(S.ECO[e.k]), { x: e.k === 'otro' ? e.x : e.x.toLowerCase(), X: mayus(e.x.toLowerCase()) }); };
const responde = (l, caso) => { const p = l; return p && decir(typeof p.di === 'function' ? p.di(caso) : p.di); };

// Lo primero que se le ocurre: siempre sobre algo concreto de lo que escribió
function ocurrencia(texto, a, caso) {
  const t = limpio(texto), buena = a.cosas.find((c) => !c.malo), mala = a.cosas.find((c) => c.malo), sabe = S.SABE.find((x) => x.re.test(t)), tema = S.TEMAS.find((x) => x.re.test(t)), vacio = !a.oficio && !buena && !a.excusa;
  if (a.mala) return decir(C.MALAS.di);
  if (sabe && vacio) return responde(sabe, { ...caso, texto });
  if (a.orden) return decir(C.ORDENES.di);
  if (a.burla) return decir([...S.INSULTO, ...C.BURLA.di]);
  if (buena && !a.oficio) return Math.random() < .65 ? decir(buena.di) : repetir(texto) ?? decir(buena.di);
  if (a.excusa) return decir(a.excusa.di);
  if (a.pregunta && vacio) { const p = C.PREGUNTAS.find((x) => x.re.test(a.t)); if (p) return responde(p, caso); if (tema) return decir(tema.di); return decir(C.RARA_PREGUNTA); }
  if (mala) return decir(mala.di);
  if (tema) return decir(tema.di);
  if (a.oficio) return (eco(texto)?.k !== 'otro' && repetir(texto)) || decir(OFICIOS[a.oficio].si);
  const num = t.match(/^\D{0,12}(\d{1,3})\D{0,12}$/)?.[1]; if (num) return poner(decir(S.NUMERO), { n: num });
  for (const [si, l] of [[a.regalo, C.REGALO], [a.saludo, C.SALUDO], [a.piropo, C.PIROPO], [a.risa, C.RISA], [a.entrar, C.ENTRAR], [a.pena, C.PENA]]) if (si) return decir(l.di);
  return repetir(texto) ?? decir(['Eso no es una respuesta, es un estornudo.', '¿Se le congeló el teclado o el cerebro?', 'Le faltan letras y le sobra frío.']);
}

/* caso: { motivo, respuesta, examen (pregunta que se le hizo), antes (oficio que dijo otra vez), intento, bonus, aFavor, enContra, racha, faltan, minima, rapido, dia, dias, dentro, reservas }
   accion: 'entra', 'fuera' o 'duda' (pregunta y espera respuesta) */
export function pensar(caso) {
  const { motivo, respuesta = '', examen = null, antes = null, intento = 1, bonus = 0, fiel = 0, aFavor = 0, enContra = 0, racha = 0, faltan, minima = 60, rapido = false } = caso;
  if (S.SERIO.re.test(limpio(`${motivo} ${respuesta}`))) return { accion: 'entra', nota: 99, oficio: null, frase: S.SERIO.di[0], reserva: 0 };
  const a = analizar(motivo), r = respuesta ? analizar(respuesta) : null, todas = [...new Set([...a.cosas, ...(r?.cosas ?? [])])], buenas = todas.filter((c) => !c.malo), malas = todas.filter((c) => c.malo);
  const temas = [motivo, respuesta].map((x) => x && S.TEMAS.find((y) => y.re.test(limpio(x)))).filter(Boolean), ia = S.SABE.some((x) => x.re.test(limpio(motivo)));
  const dicho = r?.oficio ?? a.oficio, excusa = r?.excusa ?? a.excusa, mala = a.mala || r?.mala, orden = !ia && (a.orden || r?.orden);
  const oficio = dicho ?? buenas.map((c) => c.o).find((o) => o && faltan.includes(o)) ?? buenas.find((c) => c.o)?.o ?? temas.find((x) => x.o)?.o ?? null;
  const cambia = Boolean((antes && dicho && antes !== dicho) || (a.oficio && r?.oficio && a.oficio !== r.oficio)), cubierto = Boolean(dicho && !faltan.includes(dicho));
  const busca = faltan.length ? nombres(mezclar(faltan).slice(0, 2)) : 'alguien excepcional', ctx = { ...caso, busca };
  const prueba = examen && r ? examen[1].test(limpio(respuesta)) : null; // acertó o no la pregunta trampa

  let n = 20 + Math.min(14, (a.palabras + (r?.palabras ?? 0)) * 2.5);
  if (dicho) n += cubierto ? 10 : 34;
  if (buenas.length) n += buenas.slice(0, 3).reduce((s, c, i) => s + c.v / (i + 1), 0) * (dicho ? .55 : 1) + (oficio && faltan.includes(oficio) && !dicho ? 7 : 0);
  if (excusa) n += excusa.v * (dicho || buenas.length ? .5 : 1);
  if (temas.length) n += Math.max(...temas.map((x) => x.v)) * (dicho || buenas.length || excusa ? .4 : 1);
  if (malas.length) n -= 6;
  if (cambia) n -= 24;
  if (prueba !== null) n += prueba ? 14 : -13;
  if (a.piropo) n += 5; if (a.risa) n += 3; if (a.burla) n -= 15; if (orden) n -= 40; if (mala) n -= 70;
  if (r) n += r.saludo || r.negado || r.t.length < 3 ? (prueba ? 6 : -8) : 7 + Math.min(12, r.t.split(' ').length * 2) + (r.risa ? 3 : 0);
  n += Math.max(-12, Math.min(12, (aFavor - enContra) * 4)) + Math.random() * 8 - 4 + (intento > 2 ? 3 : 0) + fiel;
  if (bonus && !mala) n = Math.max(n, 15) + bonus;
  const nota = Math.round(Math.max(2, Math.min(99, n)));

  let accion = nota >= minima ? 'entra' : 'fuera';
  if (!r && !rapido && !mala && !orden) {
    if (nota < minima + 5 && !(a.burla && nota < 30) && !bonus) accion = 'duda';
    else if (nota < minima) accion = 'duda';
    else if ((cambia || buenas.some((c) => c.sospecha)) && bonus < 30) accion = 'duda';
  }
  // Se acuerda de quien vuelve, de quien miente, del chat y de cómo va la noche
  const mentira = () => poner(decir(S.HUMOR.mentira), { a: que(a.oficio && r?.oficio && a.oficio !== r.oficio ? a.oficio : antes ?? a.oficio), b: que(dicho) }).replace(/^./, (x) => x.toUpperCase());
  const pide = () => poner(decir(S.FINAL.pista), { b: busca });
  if (accion === 'duda') {
    const quien = intento > 1 && Math.random() < .6 ? decir(S.HUMOR.vuelve) : fiel && Math.random() < .5 ? decir(S.HUMOR.fiel) : '';
    let ex = null, pregunta;
    if (cambia) pregunta = '¿En qué quedamos?';
    else if (cubierto) pregunta = `De ${que(dicho)} ya tengo. ¿Qué más sabe hacer?`;
    else if (a.oficio) { const textos = S.EXAMEN[a.oficio].map((x) => x[0]), t = decir(textos), e = S.EXAMEN[a.oficio].find((x) => x[0] === t); pregunta = t; ex = [e[0], e[1], e[2], e[3]]; }
    else if (buenas[0]?.duda) pregunta = decir(buenas[0].duda);
    else if (buenas.length) pregunta = decir(['¿Y además de traer eso, qué sabe hacer?', '¿De dónde lo sacó? Y no mienta.', '¿Lo comparte o se lo va a comer a escondidas?', '¿Y quién lo sabe usar, usted o Chispa?']);
    else if (excusa?.duda) pregunta = decir(excusa.duda);
    else pregunta = poner(decir(S.DUDAS), { b: busca });
    const antesDe = cambia ? mentira() : ocurrencia(motivo, a, ctx);
    let frase = junta(quien, antesDe, pregunta);
    if (frase.length > 150) frase = junta(antesDe, pregunta);
    if (frase.length > 165) frase = junta(quien, pregunta);
    return { accion, nota, oficio, frase, examen: ex, sospecha: cambia || buenas.some((c) => c.sospecha) };
  }
  const noche = () => { // de vez en cuando comenta lo que está pasando
    if (accion === 'entra' && aFavor - enContra > 2 && Math.random() < .5) return decir(S.HUMOR.chatSi);
    if (accion === 'fuera' && enContra - aFavor > 1 && Math.random() < .6) return decir(S.HUMOR.chatNo);
    if (accion === 'fuera' && racha <= -3 && Math.random() < .4) return poner(decir(S.HUMOR.rechazos), { n: 1 - racha });
    if (accion === 'entra' && racha >= 3 && Math.random() < .4) return poner(decir(S.HUMOR.entradas), { n: racha + 1 });
    return '';
  };
  const sobre = () => prueba !== null && !mala && !orden ? decir([prueba ? examen[2] : examen[3]]) : r ? ocurrencia(respuesta, r, ctx) : ocurrencia(motivo, a, ctx);
  const cierra = (x, ...fin) => { const e = noche(), larga = junta(x, e, ...fin); return larga.length <= 145 ? larga : junta(x, fin.join(' ').length + x.length <= 145 ? fin.join(' ') : fin.at(-1)); };
  if (accion === 'entra') {
    const f = bonus && nota - bonus < minima ? decir(['Trae detalles, y los detalles abren puertas.', 'Con ese gesto, hasta Chispa le hace sitio.', 'Me ha comprado la simpatía. Barata, pero comprada.']) : dicho && !cubierto && !r ? (Math.random() < .5 ? decir(OFICIOS[dicho].si) : ocurrencia(motivo, a, ctx)) : sobre();
    return { accion, nota, oficio, frase: cierra(f, decir(S.FINAL.entra)), reserva: Math.min(20, buenas.reduce((s, c) => s + c.r, 0)) };
  }
  const frase = mala || orden ? junta(r?.mala || r?.orden ? ocurrencia(respuesta, r, ctx) : ocurrencia(motivo, a, ctx), decir(S.FINAL.fuera))
    : !r && caso.esperada ? junta(decir(['Se quedó sin palabras. Yo no.', 'Quien calla, se congela.', 'Silencio. Mi parte favorita de usted.', 'Le pregunté a usted, no al viento.']), pide())
    : cambia ? junta(mentira(), decir(S.FINAL.fuera)) : cubierto && prueba === null ? junta(`De ${que(dicho)} voy servido.`, decir(S.FINAL.fuera), pide()) : cierra(sobre(), Math.random() < .5 ? decir(S.FINAL.fuera) : '', pide());
  return { accion, nota, oficio, frase };
}

// Burlas a petición y nombres nuevos, sin repetir
export const burlar = (n) => decir(S2.BURLAS).replaceAll('{n}', n);
export const bautizar = (n, a) => decir(S2.BAUTIZO).replace('{n}', n).replace('{a}', a);
export const criticar = () => decir(S2.CRITICA), chiste = () => decir(S2.CHISTES);
export const llamar = ({ faltan, nombre, quedan }) => decir(C.LLAMADAS[nombre ? 'nombre' : 'todos']).replace('{n}', nombre ?? '').replace('{b}', faltan.length ? que(elegir(faltan)) : 'alguien excepcional').replace('{q}', quedan);
export const charlar = (texto, caso) => { const t = limpio(texto); if (S.SERIO.re.test(t)) return S.SERIO.di[0].replace(' Pase, hay sitio.', ''); const a = analizar(texto); return Math.random() < .25 && !a.pregunta ? decir(C.DENTRO) : ocurrencia(texto, a, { ...caso, busca: nombres(caso.faltan.slice(0, 2)) || 'nada' }); };
