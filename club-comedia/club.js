// Las reglas del club, sin pantalla ni internet
import { CHISTES, DI, QUEMA, TEMAS, elegir, llano, sacar } from './contenido.js';
import { aspecto } from './public/aspecto.js';

const RISA = /(?:^|\W)(?:j[aeio]+j[aeioj]*|ja|a?ha(?:ha)+|x+d+|lol|jsjs\w*)(?:\W|$)|[😂🤣😹😆😄😁]/iu, ABUCHEO = /(?:^|\W)(?:b+u+h*|fuera|tomate|tomatazo|mal[oa]|malisimo|aburrid[oa]|abajo)(?:\W|$)|[🍅👎🥱]/iu;
const EMPIEZA = /^\W*(?:chiste|ahi va|va uno|c)\b[\s:.,-]*/iu, PARECE = /^\W*(?:que (?:le )?(?:dijo|dice|hace)|cual es el colmo|cual es la|como se (?:dice|llama)|por ?que .*\?|habia una vez|esto es un|iba un|va un|toc,? toc|mama,? mama|doctor,? doctor|sabes? (?:que|por))/;
const SUBE = /^\W*(?:yo|subo|quiero subir|me subo|dame uno|un chiste|chiste|yo quiero|yo subo|participo)\W*$/, QUEMAME = /quema?me|quemenme|burlate de mi|roast|insultame|criticame/, LOOK = /^\W*(?:look|cambio|otro look|cambiame)\W*$/;
// Un chiste sube solo, sin palabra clave: pregunta con respuesta, exageración o cuentito
const PREGUNTA = /^\W*(?:y )?(?:que|cual|como|por ?que|en que|cuantos?|cuantas?|cuando|donde|quien)\b[^?]*\?\W*\w/, TAN = /\b(?:es|era|soy|estoy|esta|tengo|tiene|son)\b.*\btan(?:t[oa]s?)?\b.+\bque\b/, CUENTO = /\b(?:jaimito|pepito|borrach[oa]|(?:le|me) (?:dice|dijo|pregunta|pregunto|contesta|responde)|entra(?:n)? (?:un|una|dos|tres)|llega (?:un|una)|iba[n]? (?:un|una|dos|tres)|estaba[n]? (?:un|una|dos|tres)|va[n]? (?:un|una|dos|tres)|habia una vez|resulta que|mi (?:suegra|ex|espos[oa]|novi[oa]|marido|mujer|jefe|abuel[oa]|perr[oa]|gat[oa]))\b/;
const CHARLA = /\b(?:live|directo|jueg[oa]s?|juegan?|jugar|leen|lees?|leer|leiste|mi chiste|hola|saludos?|saludame|de donde|sigan?me|sigueme|gracias|por favor|no entiendo|presentadora|eres|estas|estan|vives|tienes|te llamas)\b/;
const SEGURO = /^\W*(?:que le (?:dijo|dice)|cual es el colmo|en que se parece|habia una vez|(?:va|iba|entra) un|toc,? toc|doctor,? |mama,? |jaimito|pepito)/, YO = /^\W*(?:mi|me|le|fui|hice|compre|llame|quise|sone|empece|conoci|ayer|una vez|tengo|estoy|anoche|hoy)\b.*[.,…:;]\s*\w/, DATO = /\b(?:anos|soy de|aqui en|desde)\b/;
export const esChiste = (t) => { const s = llano(t), n = s.split(' ').length; return (SEGURO.test(s) && n >= 6) || (!CHARLA.test(s) && YO.test(s) && !DATO.test(s) && n >= 7) || !CHARLA.test(s) && ((PREGUNTA.test(s) && n >= 6) || (TAN.test(s) && n >= 7) || (CUENTO.test(s) && n >= 9)); };
// Cualquier frase con algo que contar también vale; lo demás (saludos, opiniones) sube como invitado, con chiste de la casa
const OPINA = /^\W*(?:que (?:buen|mal|risa|gracios|lind|bonit|chever|divertid)|me (?:gusta|encanta|rei|rio|muero|hizo)|muy (?:buen|mal)|(?:buen[oa]?s?|mal[oa]?s?|ese|esa|este|esta|esto|si|no|ok|like|bien)\b)/, RISAS = /\b(?:j[aeiou]+j[aeiouj]*|ja|a?ha(?:ha)+|x+d+|lol|jsjs\w*)\b/g;
const palabras = (s) => s.replace(RISAS, ' ').match(/[a-zñ]{2,}|\b[yaeo]\b/g)?.length ?? 0;
export const contable = (t) => { const s = llano(t); return palabras(s) >= 5 && !CHARLA.test(s) && !OPINA.test(s) && !DATO.test(s); };
const SINFIN = /^\W*(?:que le (?:dijo|dice)|cual es el colmo|en que se parece|por ?que|como se (?:dice|llama)|que hace)\b/, OLVIDO = ['Se me olvidó el final.', 'Y ya. Es que soy tímido.', 'El final lo dejo a su imaginación.'];
const AYUDA = /como (?:se )?(?:juega|juego|subo|sube|participo|participa|funciona|hago|entro|va esto)|que (?:hay que|tengo que|se) hac|no entiendo|^\W*(?:ayuda|reglas|instrucciones)\W*$/, DUELO = /^\W*(?:duelo|reto|combate|batalla|pelea|versus|vs|acepto)\b[\s:.,-]*/i, PUNTOS = /^\W*(?:mis )?puntos\W*$/;
// Una sola cuenta para todo: los puntos. Quien más tenga se lleva la corona
export const PTS = { voto: 1, idea: 3, risa: 5, subir: 10, duelo: 30 };
// Chistes a costa de grupos: en un directo cuestan la cuenta
const GRUPOS = /\b(?:un|una|el|la|los|las|dos|tres) (?:negr[oa]s?|judi[oa]s?|gitan[oa]s?|moros?|chin[oa]s?|gays?|homosexual\w*|lesbianas?|trans|travest\w*|enan[oa]s?|retrasad\w*|mongolic\w*|down|discapacitad\w*|autistas?)\b/, DATOS = /\d[\d\s.-]{6,}\d|@\w|\.com|https?|www/;

export const partir = (t) => { // preparación y remate, para hacer la pausa
  const s = t.replace(/\s+/g, ' ').trim(); let i = s.search(/\?[^?]*$/) + 1;
  if (!i || i > s.length - 3) { const m = [...s.matchAll(/(?:\.{2,}|…|[.!:;])\s+(?=\S)/g)].filter((x) => x.index > 8).at(-1); i = m ? m.index + m[0].length : 0; }
  if (!i) { const m = [...s.matchAll(/,\s+|\s+(?=(?:porque|y (?:le|me|el|ella)|que )\b)/gi)].filter((x) => x.index > s.length * .4 && x.index < s.length - 5)[0]; i = m ? m.index + m[0].length : 0; }
  return i ? [s.slice(0, i).trim(), s.slice(i).trim()] : [s];
};
// Cada emoji del comentario es un objeto de verdad en el escenario (hasta 12 por comentario)
export const objetos = (t) => { const s = String(t ?? ''), n = (re) => Math.min(12, s.match(re)?.length ?? 0), tomates = n(/🍅/gu); return { tomates: tomates || (/\btomat(?:e|es|azo|azos)\b/i.test(s) && s.length < 30 ? 1 : 0), caritas: n(/[😂🤣😹😆😄😁😅]/gu) }; };
// Qué hace la sala con cada comentario: risa, abucheo, aplauso, sorpresa o grillos
export const animo = (t) => { const s = llano(String(t ?? '')); if (s.length > 60) return null; return /[👏🙌]|\b(?:bravo|aplausos?|bravisimo|genial|crack)\b/u.test(s) ? 'aplauso' : /[😱😮😲🤯]|\b(?:wow|guau|no puede ser|oh+)\b/u.test(s) ? 'sorpresa' : /🦗|\bcri,? ?cri\b/u.test(s) ? 'grillos' : RISA.test(t) ? 'risa' : ABUCHEO.test(s) || ABUCHEO.test(t) ? 'buu' : null; };
const clave = (t) => llano(t).replace(/[^a-z0-9]/g, '');
export class Club {
  constructor(config, previo = {}) {
    this.config = config; this.malas = config.palabrasProhibidas.map(llano); this.muro = (previo.muro ?? []).map((m) => ({ usuario: m.usuario, fecha: m.fecha, puntos: m.puntos ?? PTS.subir + m.risas * PTS.risa })); this.looks = new Map(previo.looks ?? []); this.rey = previo.rey ?? null;
    this.fila = []; this.quemas = []; this.publico = new Map(); this.puntos = new Map(); this.actuaron = new Map(); this.usados = new Set(); this.invitados = new Map(); this.apodos = new Map(); this.ultimo = null; this.bloqueados = new Set(); this.actos = 0; this.acto = null; this.duelo = null; this.pedido = null; this.likes = 0; this.medias = new Map(); this.reto = null; this.parejas = [];
  }
  aspecto(n) { return aspecto(n, this.looks.get(n) ?? 0); }
  limpio(t) { const s = llano(t), junto = s.replace(/[^a-z0-9ñ ]/g, '').replace(/(.)\1{2,}/g, '$1'), pal = junto.split(' '); return !GRUPOS.test(s) && !DATOS.test(s) && !this.malas.some((m) => pal.some((p) => (m.endsWith('.') ? p === m.slice(0, -1) : p.startsWith(m))) || (m.length > 5 && junto.replace(/ /g, '').includes(m))); }
  // Todos pueden jugar: user82736482 pasa a ser «user 482», y un nombre feo sale con apodo
  apodo(n) {
    n = String(n ?? '').trim(); if (!n || this.limpio(n)) return n; const ya = this.apodos.get(n); if (ya) return ya;
    const usados = new Set(this.apodos.values()), base = n.replace(/\d[\d\s.-]{3,}\d/g, (x) => ` ${x.replace(/\D/g, '').slice(-3)}`).replace(/\s+/g, ' ').trim(); let a = this.limpio(base) && /\p{L}/u.test(base) ? base : /\p{L}/u.test(base) ? 'Misterio' : `Fan${base ? ` ${base}` : ''}`;
    if (usados.has(a)) { let i = 2; while (usados.has(`${a} ${i}`)) i++; a = `${a} ${i}`; } this.apodos.set(n, a); if (this.apodos.size > 3000) this.apodos.delete(this.apodos.keys().next().value); return a;
  }
  bloquear(n) { const k = llano(n); this.bloqueados.add(k); this.fila = this.fila.filter((x) => llano(x.usuario) !== k); this.quemas = this.quemas.filter((x) => llano(x) !== k); this.parejas = this.parejas.filter((p) => p.every((x) => llano(x.usuario) !== k)); if (this.reto && llano(this.reto.usuario) === k) this.reto = null; for (const x of [...this.puntos.keys()]) if (llano(x) === k) this.puntos.delete(x); for (const x of [...this.publico.keys()]) if (llano(x) === k) this.publico.delete(x); this.pedido?.lista.delete(n); if (this.rey && llano(this.rey) === k) this.rey = null; this.muro = this.muro.filter((m) => llano(m.usuario) !== k); }
  sentar(u) { const nuevo = !this.publico.has(u); this.publico.delete(u); this.publico.set(u, 1); if (this.publico.size > 400) this.publico.delete(this.publico.keys().next().value); return nuevo; }
  sumar(u, n) { if (u) this.puntos.set(u, (this.puntos.get(u) ?? 0) + n); }
  comentar(usuario, texto) {
    const t = String(texto ?? '').replace(/[\u200b-\u200f\u202a-\u202e]/g, '').replace(/@[\p{L}\p{N}._]+/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 260); if (!usuario || !t || this.bloqueados.has(llano(usuario)) || !this.limpio(usuario)) return { tipo: 'nada' };
    const nuevo = this.sentar(usuario), s = llano(t), r = (tipo, d = {}) => ({ tipo, usuario, nuevo, ...d });
    if (this.duelo?.votando) { const v = s.match(/^\W*([12ab])\W*$/)?.[1]; if (v && !this.duelo.quienes.includes(usuario)) { if (!this.duelo.votos.has(usuario)) this.sumar(usuario, PTS.voto); this.duelo.votos.set(usuario, v === '1' || v === 'a' ? 0 : 1); return r('voto', { votos: this.votosDuelo() }); } }
    if (LOOK.test(s)) { this.looks.set(usuario, (this.looks.get(usuario) ?? 0) + 1); return r('look'); }
    if (QUEMAME.test(s)) { if (this.quemas.includes(usuario) || this.quemas.length > 30) return r('nada'); this.quemas.push(usuario); return r('quema', { puesto: this.quemas.length }); }
    if (PUNTOS.test(s)) { const l = [...this.puntos].sort((a, b) => b[1] - a[1]), i = l.findIndex(([u]) => u === usuario); return r('puntos', { puntos: l[i]?.[1] ?? 0, lugar: i + 1 }); }
    if (AYUDA.test(s)) return r('ayuda');
    if (DUELO.test(s)) return this.#retar(usuario, t.replace(DUELO, '').replace(/@\S+/g, '').replace(/^\W*(?:chiste|con \S+|a \S+)\W*/i, '').trim(), /^\W*acepto/.test(s), r);
    // Dejó solo la pregunta: el siguiente comentario suyo es el final del chiste
    const media = this.medias.get(usuario); if (media) { if (Date.now() > media.hasta || EMPIEZA.test(s) || SUBE.test(s)) this.medias.delete(usuario); else if (/[a-z0-9]/.test(s) && !(this.acto && RISA.test(t) && s.length < 12) && !ABUCHEO.test(s)) { this.medias.delete(usuario); return this.#apuntar(usuario, `${media.t} ${t}`, r); } }
    if (SUBE.test(s)) return this.#apuntar(usuario, null, r);
    if (EMPIEZA.test(s) || (PARECE.test(s) && (SEGURO.test(s) || !CHARLA.test(s))) || esChiste(t)) { const c = t.replace(/^\W*(?:chiste|ah[ií] va|va uno|c)\b[\s:.,-]*/iu, ''); if (c.length >= 8) { if ((/\?\W*$/.test(c) && c.indexOf('?') >= c.replace(/\W+$/, '').length) || (!c.includes('?') && SINFIN.test(llano(c)) && partir(c).length < 2 && palabras(llano(c)) < 9)) { if (!this.limpio(c)) return r('rechazo'); this.medias.set(usuario, { t: c, hasta: Date.now() + 120_000, desde: Date.now() }); if (this.medias.size > 100) this.medias.delete(this.medias.keys().next().value); return r('falta'); } return this.#apuntar(usuario, c, r); } }
    if (this.acto && !this.acto.cerrado) {
      const v = RISA.test(t) ? 1 : ABUCHEO.test(s) || ABUCHEO.test(t) ? -1 : 0;
      if (v && usuario !== this.acto.usuario && !(v > 0 && contable(t))) { const antes = this.acto.votos.get(usuario); if (antes === undefined) this.sumar(usuario, PTS.voto); this.acto.votos.set(usuario, v); return r(v > 0 ? 'risa' : 'buu', { otra: antes === v, ...this.cuenta() }); }
    }
    if (this.pedido && t.length >= 3 && t.length <= 140 && !RISA.test(t)) { if (!this.limpio(t)) return r('rechazo'); if (!this.pedido.lista.has(usuario)) this.sumar(usuario, PTS.idea); this.pedido.lista.set(usuario, t); return r('idea', { van: this.pedido.lista.size }); }
    if (contable(t)) return this.#apuntar(usuario, t, r);
    const risa = RISA.test(t), gesto = risa || ABUCHEO.test(s) || ABUCHEO.test(t);
    // El directo llega con retraso: la risa que entra tarde también suma a quien contó el chiste
    if (risa && this.ultimo && Date.now() < this.ultimo.hasta && usuario !== this.ultimo.usuario && !this.ultimo.votos.has(usuario)) { this.ultimo.votos.add(usuario); this.sumar(this.ultimo.usuario, PTS.risa); }
    if (!gesto && /[a-z]{2}/.test(s) && !this.duelo?.votando && this.limpio(t)) return this.#invitar(usuario, t, r);
    return r('charla', { texto: this.limpio(t) ? t.slice(0, 60) : '' });
  }
  // Quien solo saluda también sube, una vez cada 10 minutos y sin hacer esperar a los que traen chiste
  #invitar(usuario, t, r) {
    const antes = this.invitados.get(usuario) ?? 0, ocupado = usuario === this.acto?.usuario || this.medias.has(usuario) || this.quemas.includes(usuario) || this.duelo?.quienes.includes(usuario) || [...this.fila, this.reto, ...this.parejas.flat()].some((x) => x?.usuario === usuario);
    if (ocupado || Date.now() - antes < 600_000 || this.actuaron.get(usuario) || this.fila.length >= 4) return r('charla', { texto: t.slice(0, 60) });
    this.invitados.set(usuario, Date.now()); if (this.invitados.size > 2000) this.invitados.delete(this.invitados.keys().next().value);
    return this.#apuntar(usuario, null, r, t.slice(0, 60));
  }
  // Preguntó y no dio el final: sube igual y queda como chiste sin final
  caducarMedias(ms) { let n = 0; for (const [u, m] of this.medias) if (Date.now() - m.desde >= ms) { this.medias.delete(u); if (this.#apuntar(u, `${m.t.replace(/[\s.,]+$/, '')}${/\?\W*$/.test(m.t) ? '' : '...'} ${elegir(OLVIDO)}`, (tipo) => ({ tipo })).tipo === 'fila') n++; } return n; }
  // Quien pide duelo espera rival; el siguiente que lo pida, se enfrenta
  #retar(usuario, texto, acepta, r) {
    if (texto.length < 8) texto = null; if (texto && !this.limpio(texto)) return r('rechazo');
    if (this.reto?.usuario === usuario || this.parejas.some((p) => p.some((x) => x.usuario === usuario))) return r('nada'); if (acepta && !this.reto) return r('charla', { texto: '' });
    const i = this.fila.findIndex((x) => x.usuario === usuario), x = i >= 0 ? this.fila.splice(i, 1)[0] : { usuario, texto: null, k: null, veces: 0 }; if (texto) { x.texto = texto; x.k = clave(texto); }
    if (!this.reto) { this.reto = { ...x, desde: Date.now() }; return r('reto'); } const rival = this.reto; this.reto = null; this.parejas.push([rival, x]); return r('pareja', { rival: rival.usuario });
  }
  // Si nadie acepta en un rato, sube igual por su cuenta
  caducarReto(ms) { const x = this.reto; if (!x || Date.now() - x.desde < ms) return null; this.reto = null; this.fila.unshift(x); return x.usuario; }
  #apuntar(usuario, texto, r, saludo = null) {
    if (texto && !this.limpio(texto)) return r('rechazo');
    const k = texto && clave(texto), ya = this.fila.find((x) => x.usuario === usuario) ?? [this.reto, ...this.parejas.flat()].find((x) => x?.usuario === usuario);
    if (texto && this.usados.has(k)) return r('repetido');
    if (ya) { if (texto) { // si lo escribe en varios mensajes, se juntan
      const sigue = ya.texto && Date.now() - ya.t < 45_000 && (!esChiste(texto) || /^\W*(?:y|pero|entonces|porque|pues|luego|despues)\b/.test(llano(texto))) && ya.texto.length + texto.length < 240; ya.texto = sigue ? `${ya.texto.replace(/[\s,]+$/, '')}${/[.?!…:]$/.test(ya.texto.trim()) ? '' : '.'} ${texto}` : texto; ya.k = clave(ya.texto); ya.t = Date.now(); if (ya.saludo) { ya.saludo = null; const j = this.fila.indexOf(ya); if (j >= 0) { this.fila.splice(j, 1); this.#colocar(ya); } } } return r('fila', { puesto: this.fila.indexOf(ya) + 1, cambio: true }); }
    if (this.fila.length >= 200) return r('nada');
    // Quien aún no ha subido pasa delante de quien repite
    return r('fila', { puesto: this.#colocar({ usuario, texto, k, saludo, t: Date.now(), veces: this.actuaron.get(usuario) ?? 0 }) + 1, invitado: !!saludo });
  }
  #colocar(x) { let i = this.fila.findIndex((y) => (y.saludo && !x.saludo) || (!!y.saludo === !!x.saludo && y.veces > x.veces)); if (i < 0) i = this.fila.length; this.fila.splice(i, 0, x); return i; }
  siguiente() { const x = this.fila.shift(); return x ? this.preparar(x) : null; }
  preparar(x) { if (x.k) this.usados.add(x.k); return { ...x, prestado: !x.texto, partes: x.texto ? partir(x.texto) : sacar(CHISTES) }; }
  cuenta() { let risas = 0, buus = 0; for (const v of this.acto?.votos.values() ?? []) v > 0 ? risas++ : buus++; return { risas, buus }; }
  abrir(usuario) { this.acto = { usuario, votos: new Map(), cerrado: false }; }
  // La trampilla se abre antes de tiempo si el abucheo es claro
  hundido() { const { risas, buus } = this.cuenta(); return buus >= 4 && buus > risas * 2; }
  cerrar(suma = true) {
    const { risas, buus } = this.cuenta(), usuario = this.acto.usuario; this.acto.cerrado = true; this.ultimo = suma && usuario ? { usuario, votos: new Set(this.acto.votos.keys()), hasta: Date.now() + 9000 } : null; this.acto = null; this.actos++;
    const nivel = buus >= 2 && buus > risas ? 'tomatazo' : risas >= 3 && risas >= buus * 2 ? 'ovacion' : risas > 0 ? 'aplauso' : 'grillos';
    const puntos = suma && usuario ? PTS.subir + risas * PTS.risa : 0; if (puntos) { this.actuaron.set(usuario, (this.actuaron.get(usuario) ?? 0) + 1); this.sumar(usuario, puntos); }
    return { usuario, risas, buus, nivel, puntos };
  }
  abrirDuelo(a, b) { this.duelo = { quienes: [a, b], votos: new Map(), votando: false }; }
  votosDuelo() { const v = [0, 0]; for (const x of this.duelo?.votos.values() ?? []) v[x]++; return v; }
  cerrarDuelo() { const v = this.votosDuelo(), q = this.duelo.quienes; this.duelo = null; const gana = v[0] === v[1] ? null : q[v[0] > v[1] ? 0 : 1]; for (const u of q) this.sumar(u, u === gana ? PTS.duelo : PTS.subir); return { votos: v, gana, puntos: PTS.duelo }; }
  abrirPedido(frase) { this.pedido = { frase, lista: new Map() }; }
  cerrarPedido(n) { const l = [...this.pedido.lista].filter(([u]) => !this.bloqueados.has(llano(u))).map(([usuario, texto]) => ({ usuario, texto, o: (this.actuaron.get(usuario) ?? 0) + Math.random() })).sort((a, b) => a.o - b.o).slice(0, n); this.pedido = null; return l; }
  top() { return [...this.puntos].filter((x) => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([usuario, puntos]) => ({ usuario, puntos })); }
  gala() { const top = this.top(); if (!top.length) return null; this.rey = top[0].usuario; this.muro = [...this.muro.filter((m) => m.usuario !== this.rey || m.puntos > top[0].puntos), ...(this.muro.some((m) => m.usuario === this.rey && m.puntos > top[0].puntos) ? [] : [{ ...top[0], fecha: new Date().toLocaleDateString('es') }])].sort((a, b) => b.puntos - a.puntos).slice(0, 10); this.puntos.clear(); this.usados.clear(); return { rey: this.rey, top, muro: this.muro }; }
  comentario(nivel, usuario, texto) { const tema = TEMAS.find(([re]) => re.test(llano(texto ?? ''))); return (tema && nivel !== 'ovacion' && nivel !== 'tomatazo' && Math.random() < .75 ? elegir(tema[1]) : sacar(DI[nivel])).replaceAll('{n}', usuario); }
  presentar(x) { if (x.saludo) return sacar(DI.invitado).replaceAll('{n}', x.usuario).replaceAll('{t}', x.saludo); if (this.fila.length) return sacar(DI.corto).replaceAll('{n}', x.usuario); const l = x.usuario === this.rey ? DI.rey : x.prestado ? DI.prestado : this.actuaron.get(x.usuario) ? DI.vuelve : DI.presenta; return sacar(l).replaceAll('{n}', x.usuario); }
  quemar(usuario) {
    const p = this.aspecto(usuario), l = [elegir(QUEMA.pelo[p.pelo]), elegir(QUEMA.ropa[p.ropa])]; if (p.bigote) l.push(elegir(QUEMA.bigote)); if (p.barba) l.push(elegir(QUEMA.barba)); if (p.gafas) l.push(elegir(QUEMA.gafas)); if (p.narizT > 1.15) l.push(elegir(QUEMA.nariz)); if (p.alto > .6) l.push(elegir(QUEMA.cabeza));
    return [...l.sort(() => Math.random() - .5).slice(0, 2), sacar(QUEMA.final).replaceAll('{n}', usuario)];
  }
  estado() { const top = this.top(); return { siguen: this.fila.slice(0, 3).map((x) => x.usuario), fila: this.fila.length, reto: this.reto?.usuario ?? null, top: top[0] ?? null, rey: this.rey, faltan: Math.max(0, this.config.actosPorGala - (this.actos % this.config.actosPorGala)) }; }
  sala() { return [...this.publico.keys()].slice(-8).map((usuario) => ({ usuario, look: this.looks.get(usuario) ?? 0 })); }
  guardar() { return { muro: this.muro, rey: this.rey, looks: [...this.looks].slice(-500) }; }
}
