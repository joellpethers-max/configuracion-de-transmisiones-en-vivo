// El criterio del sargento. Lee lo que escribe la gente, contesta y decide. Es gratis: funciona dentro de tu computadora.
import * as C from './contenido.js';
const { OFICIOS, elegir, mezclar, limpio, nombres } = C;

// No repite una frase hasta haber usado las demás
const usadas = [];
function decir(lista) {
  const libres = lista.filter((x) => !usadas.includes(x)), x = elegir(libres.length ? libres : lista);
  usadas.push(x); if (usadas.length > 40) usadas.shift();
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
  const negado = t !== todo && t.length < 12;
  return {
    t, negado, oficio: negado ? null : Object.keys(OFICIOS).find((o) => OFICIOS[o].re.test(t)) ?? null, cosas: negado ? [] : C.COSAS.filter(tiene), excusa: C.EXCUSAS.find(tiene),
    pena: tiene(C.PENA), mala: tiene(C.MALAS), orden: tiene(C.ORDENES), regalo: tiene(C.REGALO), piropo: tiene(C.PIROPO), burla: tiene(C.BURLA), risa: tiene(C.RISA), saludo: tiene(C.SALUDO), entrar: tiene(C.ENTRAR),
    pregunta: /[¿?]/.test(texto) || /^(que|quien|como|cuant|donde|por que|cual)/.test(todo), palabras: new Set(t.split(/[^a-z]+/).filter((p) => p.length > 3)).size,
  };
}

const cita = (t) => `«${t.length > 42 ? t.slice(0, 41).trim() + '…' : t}»`;
const que = (o) => OFICIOS[o].nombre.toLowerCase();

/* caso: { motivo, respuesta, antes (oficio que dijo otra vez), intento, bonus, aFavor, enContra, faltan, minima, rapido, dia, dias, dentro, reservas }
   accion: 'entra', 'fuera' o 'duda' (pregunta y espera respuesta) */
export function pensar(caso) {
  const { motivo, respuesta = '', antes = null, intento = 1, bonus = 0, fiel = 0, aFavor = 0, enContra = 0, faltan, minima = 60, rapido = false } = caso;
  const a = analizar(motivo), r = respuesta ? analizar(respuesta) : null, buenas = [...new Set([...a.cosas, ...(r?.cosas ?? [])])].filter((c) => !c.malo), malas = [...a.cosas, ...(r?.cosas ?? [])].filter((c) => c.malo);
  const dicho = r?.oficio ?? a.oficio, excusa = r?.excusa ?? a.excusa, mala = a.mala || r?.mala, orden = a.orden || r?.orden;
  const oficio = dicho ?? buenas.map((c) => c.o).find((o) => o && faltan.includes(o)) ?? buenas.find((c) => c.o)?.o ?? null;
  const cambia = Boolean((antes && dicho && antes !== dicho) || (a.oficio && r?.oficio && a.oficio !== r.oficio)), cubierto = Boolean(dicho && !faltan.includes(dicho));
  const vacio = !a.oficio && !a.cosas.length && !a.excusa, busca = faltan.length ? nombres(mezclar(faltan).slice(0, 2)) : 'alguien excepcional';

  let n = 20 + Math.min(14, (a.palabras + (r?.palabras ?? 0)) * 2.5);
  if (dicho) n += cubierto ? 10 : 34;
  if (buenas.length) n += buenas.slice(0, 3).reduce((s, c, i) => s + c.v / (i + 1), 0) * (dicho ? .55 : 1) + (oficio && faltan.includes(oficio) && !dicho ? 7 : 0);
  if (excusa) n += excusa.v * (dicho || buenas.length ? .5 : 1);
  if (malas.length) n -= 6;
  if (cambia) n -= 24;
  if (a.piropo) n += 5; if (a.risa) n += 3; if (a.burla) n -= 15; if (orden) n -= 40; if (mala) n -= 70;
  if (r) n += r.saludo || r.negado || r.t.length < 3 ? -8 : 7 + Math.min(12, r.t.split(' ').length * 2) + (r.risa ? 3 : 0);
  n += Math.max(-12, Math.min(12, (aFavor - enContra) * 4)) + Math.random() * 8 - 4 + (intento > 2 ? 3 : 0) + fiel;
  if (bonus && !mala) n = Math.max(n, 15) + bonus;
  const nota = Math.round(Math.max(2, Math.min(99, n)));

  // Reacción: siempre a algo concreto de lo que escribió
  const contesta = () => { const p = C.PREGUNTAS.find((x) => x.re.test(a.t)); return p ? decir(typeof p.di === 'function' ? p.di({ ...caso, busca }) : p.di) : decir(C.RARA_PREGUNTA); };
  const reaccion = () => mala ? decir(C.MALAS.di) : orden ? decir(C.ORDENES.di) : a.burla ? decir(C.BURLA.di) : buenas.length && !a.oficio ? decir(buenas[0].di) : excusa ? decir(excusa.di) : malas.length ? decir(malas[0].di)
    : a.pregunta && vacio ? contesta() : a.regalo ? decir(C.REGALO.di) : a.saludo ? decir(C.SALUDO.di) : a.piropo ? decir(C.PIROPO.di) : a.risa ? decir(C.RISA.di) : a.entrar ? decir(C.ENTRAR.di) : a.pena ? decir(C.PENA.di) : decir([`${cita(motivo)}. He oído excusas peores.`, `Dice ${cita(motivo)}. Chispa, toma nota.`, `${cita(motivo)}. No sé si reír o llamar a la guardia.`]);

  let accion = nota >= minima ? 'entra' : 'fuera';
  if (!r && !rapido && !mala && !orden) {
    // Ante la duda pregunta: si no queda claro, si hay algo raro, o si solo saludó
    if (nota < minima + 5 && !(a.burla && nota < 30) && !bonus) accion = 'duda';
    else if (nota < minima) accion = 'duda';
    else if ((cambia || buenas.some((c) => c.sospecha)) && bonus < 30) accion = 'duda';
  }
  let frase;
  if (accion === 'duda') {
    const sosp = cambia || buenas.some((c) => c.sospecha);
    const pregunta = cambia ? `Antes dijo ${que(antes ?? a.oficio)} y ahora ${que(dicho)}. ¿En qué quedamos?` : cubierto ? `De ${que(dicho)} ya tengo. ¿Qué más sabe hacer?` : a.oficio ? decir(OFICIOS[a.oficio].duda) : buenas[0]?.duda ? decir(buenas[0].duda) : buenas.length ? decir(['¿De dónde lo sacó?', '¿Y además de traer eso, qué sabe hacer?', '¿Lo comparte con todos?']) : excusa?.duda ? decir(excusa.duda) : decir(['¿Qué sabe hacer?', '¿Y en qué nos ayuda?', '¿Qué trae en esa mochila?', `Busco ${busca}. ¿Sabe algo?`]);
    const antesDe = a.oficio && !cambia && !cubierto ? decir([`¿${OFICIOS[a.oficio].nombre}? Eso lo dice cualquiera.`, `Dice que sabe de ${que(a.oficio)}. A ver.`, `${OFICIOS[a.oficio].nombre}. Me interesa, pero no me fío.`]) : cambia ? 'Un momento.' : cubierto ? 'Mmm.' : reaccion();
    frase = /\?$/.test(antesDe) && a.pregunta && vacio ? antesDe : `${antesDe} ${pregunta}`;
    return { accion, nota, oficio, frase: frase.trim(), sospecha: Boolean(sosp) };
  }
  if (accion === 'entra') {
    const por = bonus && nota - bonus < minima ? decir(['Trae detalles, y los detalles abren puertas. Pase.', 'Con ese gesto, hasta Chispa le hace sitio. Adentro.', 'Me ha comprado la simpatía. Entre, entre.']) : null;
    frase = por ?? (dicho && !cubierto ? `${decir(OFICIOS[dicho].si)} ${decir(['Pase.', 'Adentro.', 'Entre ya.'])}` : buenas.length ? `${reaccion()} ${decir(['Adentro.', 'Pase, y no lo suelte.', 'Entre antes de que lo piense.'])}` : excusa ? `${decir(excusa.di)} Pase.` : decir(['No sé por qué, pero me convenció. Pase.', 'Tiene labia. Eso también abriga. Adentro.']));
    return { accion, nota, oficio, frase, reserva: Math.min(20, buenas.reduce((s, c) => s + c.r, 0)) };
  }
  const vuelta = decir([`Busco ${busca}.`, `Vuelva con algo de ${busca}.`, 'Piense algo mejor y vuelva.', 'Otra razón y le escucho.']);
  frase = mala || orden ? reaccion() : !r && caso.esperada ? decir([`Se quedó sin palabras. ${vuelta}`, `Quien calla, se congela. ${vuelta}`]) : r?.burla ? decir(C.BURLA.di) : cambia ? `Cambia mucho de versión. No me fío. ${vuelta}`
    : cubierto ? `De ${que(dicho)} voy servido. ${vuelta}` : r ? `${decir([`¿${cita(respuesta).slice(1, -1)}? No me convence.`, 'Esa respuesta no calienta a nadie.', 'Eso no me lo creo ni con dos cafés.'])} ${vuelta}` : `${reaccion()} ${vuelta}`;
  return { accion, nota, oficio, frase };
}

export const llamar = ({ faltan, nombre, quedan }) => decir(C.LLAMADAS[nombre ? 'nombre' : 'todos']).replace('{n}', nombre ?? '').replace('{b}', faltan.length ? que(elegir(faltan)) : 'alguien excepcional').replace('{q}', quedan);
export const charlar = (texto, caso) => { const a = analizar(texto), p = C.PREGUNTAS.find((x) => x.re.test(a.t)); return a.pregunta && p ? decir(typeof p.di === 'function' ? p.di({ ...caso, busca: nombres(caso.faltan.slice(0, 2)) || 'nada' }) : p.di) : a.piropo ? decir(C.PIROPO.di) : a.burla ? decir(C.BURLA.di) : a.risa ? decir(C.RISA.di) : decir(C.DENTRO); };
