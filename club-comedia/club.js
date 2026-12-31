// Las reglas del club, sin pantalla ni internet
import { CHISTES, DI, QUEMA, TEMAS, elegir, llano, sacar } from './contenido.js';
import { aspecto } from './public/aspecto.js';

const RISA = /(?:^|\W)(?:j[aeio]+j[aeioj]*|ja|a?ha(?:ha)+|x+d+|lol|jsjs\w*)(?:\W|$)|[😂🤣😹😆😄😁]/iu, ABUCHEO = /(?:^|\W)(?:b+u+h*|fuera|tomate|tomatazo|mal[oa]|malisimo|aburrid[oa]|abajo)(?:\W|$)|[🍅👎🥱]/iu;
const EMPIEZA = /^\W*(?:chiste|ahi va|va uno|c)\b[\s:.,-]*/iu, PARECE = /^\W*(?:que (?:le )?(?:dijo|dice|hace)|cual es el colmo|cual es la|como se (?:dice|llama)|por ?que .*\?|habia una vez|esto es un|iba un|va un|toc,? toc|mama,? mama|doctor,? doctor|sabes? (?:que|por))/;
const SUBE = /^\W*(?:yo|subo|quiero subir|me subo|dame uno|un chiste|chiste|yo quiero|yo subo|participo)\W*$/, QUEMAME = /quema?me|quemenme|burlate de mi|roast|insultame|criticame/, LOOK = /^\W*(?:look|cambio|otro look|cambiame)\W*$/;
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
export class Club {
  constructor(config, previo = {}) {
    this.config = config; this.malas = config.palabrasProhibidas.map(llano); this.muro = previo.muro ?? []; this.looks = new Map(previo.looks ?? []); this.rey = previo.rey ?? null;
    this.fila = []; this.quemas = []; this.publico = new Map(); this.puntos = new Map(); this.actuaron = new Map(); this.usados = new Set(); this.bloqueados = new Set(); this.actos = 0; this.acto = null; this.duelo = null; this.pedido = null; this.likes = 0;
  }
  aspecto(n) { return aspecto(n, this.looks.get(n) ?? 0); }
  limpio(t) { const s = llano(t), junto = s.replace(/[^a-z0-9ñ ]/g, '').replace(/(.)\1{2,}/g, '$1'), pal = junto.split(' '); return !GRUPOS.test(s) && !DATOS.test(s) && !this.malas.some((m) => pal.some((p) => (m.endsWith('.') ? p === m.slice(0, -1) : p.startsWith(m))) || (m.length > 5 && junto.replace(/ /g, '').includes(m))); }
  bloquear(n) { const k = llano(n); this.bloqueados.add(k); this.fila = this.fila.filter((x) => llano(x.usuario) !== k); this.quemas = this.quemas.filter((x) => llano(x) !== k); for (const x of [...this.publico.keys()]) if (llano(x) === k) this.publico.delete(x); this.pedido?.lista.delete(n); if (this.rey && llano(this.rey) === k) this.rey = null; this.muro = this.muro.filter((m) => llano(m.usuario) !== k); }
  sentar(u) { const nuevo = !this.publico.has(u); this.publico.delete(u); this.publico.set(u, 1); if (this.publico.size > 400) this.publico.delete(this.publico.keys().next().value); return nuevo; }
  comentar(usuario, texto) {
    const t = String(texto ?? '').replace(/[\u200b-\u200f\u202a-\u202e]/g, '').replace(/\s+/g, ' ').trim().slice(0, 260); if (!usuario || !t || this.bloqueados.has(llano(usuario)) || !this.limpio(usuario)) return { tipo: 'nada' };
    const nuevo = this.sentar(usuario), s = llano(t), r = (tipo, d = {}) => ({ tipo, usuario, nuevo, ...d });
    if (this.duelo?.votando) { const v = s.match(/^\W*([12ab])\W*$/)?.[1]; if (v && !this.duelo.quienes.includes(usuario)) { this.duelo.votos.set(usuario, v === '1' || v === 'a' ? 0 : 1); return r('voto', { votos: this.votosDuelo() }); } }
    if (LOOK.test(s)) { this.looks.set(usuario, (this.looks.get(usuario) ?? 0) + 1); return r('look'); }
    if (QUEMAME.test(s)) { if (this.quemas.includes(usuario) || this.quemas.length > 30) return r('nada'); this.quemas.push(usuario); return r('quema', { puesto: this.quemas.length }); }
    if (SUBE.test(s)) return this.#apuntar(usuario, null, r);
    if (EMPIEZA.test(s) || PARECE.test(s)) { const c = t.replace(/^\W*(?:chiste|ah[ií] va|va uno|c)\b[\s:.,-]*/iu, ''); if (c.length >= 8) return this.#apuntar(usuario, c, r); }
    if (this.acto && !this.acto.cerrado) {
      const v = RISA.test(t) ? 1 : ABUCHEO.test(s) || ABUCHEO.test(t) ? -1 : 0;
      if (v && usuario !== this.acto.usuario) { const antes = this.acto.votos.get(usuario); this.acto.votos.set(usuario, v); return r(v > 0 ? 'risa' : 'buu', { otra: antes === v, ...this.cuenta() }); }
    }
    if (this.pedido && t.length >= 3 && t.length <= 140 && !RISA.test(t)) { if (!this.limpio(t)) return r('rechazo'); this.pedido.lista.set(usuario, t); return r('idea', { van: this.pedido.lista.size }); }
    return r('charla', { texto: this.limpio(t) ? t.slice(0, 60) : '' });
  }
  #apuntar(usuario, texto, r) {
    if (texto && !this.limpio(texto)) return r('rechazo');
    const k = texto && llano(texto).replace(/[^a-z0-9]/g, ''), ya = this.fila.find((x) => x.usuario === usuario);
    if (texto && this.usados.has(k)) return r('repetido');
    if (ya) { if (texto) { ya.texto = texto; ya.k = k; } return r('fila', { puesto: this.fila.indexOf(ya) + 1, cambio: true }); }
    if (this.fila.length >= 200) return r('nada');
    // Quien aún no ha subido pasa delante de quien repite
    const x = { usuario, texto, k, veces: this.actuaron.get(usuario) ?? 0 }; let i = this.fila.findIndex((y) => y.veces > x.veces); if (i < 0) i = this.fila.length; this.fila.splice(i, 0, x);
    return r('fila', { puesto: i + 1 });
  }
  siguiente() { const x = this.fila.shift(); if (!x) return null; if (x.k) this.usados.add(x.k); return { ...x, prestado: !x.texto, partes: x.texto ? partir(x.texto) : sacar(CHISTES) }; }
  cuenta() { let risas = 0, buus = 0; for (const v of this.acto?.votos.values() ?? []) v > 0 ? risas++ : buus++; return { risas, buus }; }
  abrir(usuario) { this.acto = { usuario, votos: new Map(), cerrado: false }; }
  // La trampilla se abre antes de tiempo si el abucheo es claro
  hundido() { const { risas, buus } = this.cuenta(); return buus >= 4 && buus > risas * 2; }
  cerrar(suma = true) {
    const { risas, buus } = this.cuenta(), usuario = this.acto.usuario; this.acto.cerrado = true; this.acto = null; this.actos++;
    const nivel = buus >= 2 && buus > risas ? 'tomatazo' : risas >= 3 && risas >= buus * 2 ? 'ovacion' : risas > 0 ? 'aplauso' : 'grillos';
    if (suma && usuario) { this.actuaron.set(usuario, (this.actuaron.get(usuario) ?? 0) + 1); this.puntos.set(usuario, Math.max(this.puntos.get(usuario) ?? 0, risas - buus)); }
    return { usuario, risas, buus, nivel };
  }
  abrirDuelo(a, b) { this.duelo = { quienes: [a, b], votos: new Map(), votando: false }; }
  votosDuelo() { const v = [0, 0]; for (const x of this.duelo?.votos.values() ?? []) v[x]++; return v; }
  cerrarDuelo() { const v = this.votosDuelo(), q = this.duelo.quienes; this.duelo = null; const gana = v[0] === v[1] ? null : q[v[0] > v[1] ? 0 : 1]; if (gana) this.puntos.set(gana, Math.max(this.puntos.get(gana) ?? 0, Math.max(...v))); return { votos: v, gana }; }
  abrirPedido(frase) { this.pedido = { frase, lista: new Map() }; }
  cerrarPedido(n) { const l = [...this.pedido.lista].filter(([u]) => !this.bloqueados.has(llano(u))).map(([usuario, texto]) => ({ usuario, texto, o: (this.actuaron.get(usuario) ?? 0) + Math.random() })).sort((a, b) => a.o - b.o).slice(0, n); this.pedido = null; return l; }
  top() { return [...this.puntos].filter((x) => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([usuario, risas]) => ({ usuario, risas })); }
  gala() { const top = this.top(); if (!top.length) return null; this.rey = top[0].usuario; this.muro = [...this.muro.filter((m) => m.usuario !== this.rey || m.risas > top[0].risas), ...(this.muro.some((m) => m.usuario === this.rey && m.risas > top[0].risas) ? [] : [{ ...top[0], fecha: new Date().toLocaleDateString('es') }])].sort((a, b) => b.risas - a.risas).slice(0, 10); this.puntos.clear(); return { rey: this.rey, top, muro: this.muro }; }
  comentario(nivel, usuario, texto) { const tema = TEMAS.find(([re]) => re.test(llano(texto ?? ''))); return (tema && nivel !== 'ovacion' && nivel !== 'tomatazo' && Math.random() < .75 ? elegir(tema[1]) : sacar(DI[nivel])).replaceAll('{n}', usuario); }
  presentar(x) { const l = x.usuario === this.rey ? DI.rey : x.prestado ? DI.prestado : this.actuaron.get(x.usuario) ? DI.vuelve : DI.presenta; return sacar(l).replaceAll('{n}', x.usuario); }
  quemar(usuario) {
    const p = this.aspecto(usuario), l = [elegir(QUEMA.pelo[p.pelo]), elegir(QUEMA.ropa[p.ropa])]; if (p.bigote) l.push(elegir(QUEMA.bigote)); if (p.barba) l.push(elegir(QUEMA.barba)); if (p.gafas) l.push(elegir(QUEMA.gafas)); if (p.narizT > 1.15) l.push(elegir(QUEMA.nariz)); if (p.alto > .6) l.push(elegir(QUEMA.cabeza));
    return [...l.sort(() => Math.random() - .5).slice(0, 2), sacar(QUEMA.final).replaceAll('{n}', usuario)];
  }
  estado() { const top = this.top(); return { siguen: this.fila.slice(0, 3).map((x) => x.usuario), fila: this.fila.length, top: top[0] ?? null, rey: this.rey, faltan: Math.max(0, this.config.actosPorGala - (this.actos % this.config.actosPorGala)) }; }
  sala() { return [...this.publico.keys()].slice(-8).map((usuario) => ({ usuario, look: this.looks.get(usuario) ?? 0 })); }
  guardar() { return { muro: this.muro, rey: this.rey, looks: [...this.looks].slice(-500) }; }
}
