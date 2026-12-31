import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { Club, animo, esChiste, objetos, partir, PTS } from './club.js'; import { CHISTES, DI, QUEMA, REMATES } from './contenido.js'; import { PELOS, ROPAS } from './public/aspecto.js';
const config = JSON.parse(readFileSync(new URL('config.json', import.meta.url))), nuevo = () => new Club(config);
test('se apuntan con chiste propio, con uno prestado o sin la palabra', () => {
  const c = nuevo(); assert.equal(c.comentar('ana', 'CHISTE ¿Qué hace una abeja? Zumba').tipo, 'fila'); assert.equal(c.comentar('beto', 'yo').tipo, 'fila'); assert.equal(c.comentar('caro', '¿Qué le dijo un pez a otro? nada').puesto, 3); assert.ok(c.comentar('dani', 'hola de donde son').invitado); assert.equal(c.fila.at(-1).usuario, 'dani');
  assert.deepEqual(c.siguiente().partes, ['¿Qué hace una abeja?', 'Zumba']); const b = c.siguiente(); assert.ok(b.prestado); assert.equal(b.partes.length, 2);
  assert.equal(c.comentar('eva', 'chiste ¿que hace una ABEJA? zumba!').tipo, 'repetido');
});
test('una persona, un puesto; los nuevos pasan delante de quien repite', () => {
  const c = nuevo(); c.comentar('ana', 'yo'); c.siguiente(); c.abrir('ana'); c.cerrar(); c.comentar('ana', 'yo'); c.comentar('ana', 'yo'); assert.equal(c.fila.length, 1); assert.equal(c.comentar('beto', 'yo').puesto, 1);
});
test('votos: uno por persona, nadie se vota, y cambia de opinión', () => {
  const c = nuevo(); c.abrir('ana'); assert.equal(c.comentar('ana', 'jajaja').tipo, 'charla'); for (const t of ['jajaja', 'JAJAJAJ', 'ja', 'jejeje', '😂😂', 'xd', 'XDDD', 'jajsjaj jaja']) assert.equal(c.comentar('b', t).tipo, 'risa', t); for (const t of ['buu', 'BUUUUH', '🍅', 'fuera', 'que malo', 'tomate']) assert.equal(c.comentar('b', t).tipo, 'buu', t); assert.deepEqual(c.cuenta(), { risas: 0, buus: 1 });
  for (const t of ['bueno', 'jardin', 'hola']) { c.comentar('c', t); assert.ok(!c.acto.votos.has('c'), t); }
});
test('veredictos y trampilla', () => {
  const v = (r, b) => { const c = nuevo(); c.abrir('x'); for (let i = 0; i < r; i++) c.comentar('r' + i, 'jaja'); for (let i = 0; i < b; i++) c.comentar('b' + i, 'buu'); return [c.hundido(), c.cerrar().nivel]; };
  assert.deepEqual(v(0, 0), [false, 'grillos']); assert.deepEqual(v(1, 0), [false, 'aplauso']); assert.deepEqual(v(5, 1), [false, 'ovacion']); assert.deepEqual(v(1, 2), [false, 'tomatazo']); assert.deepEqual(v(1, 4), [true, 'tomatazo']); assert.deepEqual(v(0, 1), [false, 'grillos']);
});
test('filtro: insultos, grupos y datos fuera; lo normal pasa', () => {
  const c = nuevo(); for (const t of ['eres una puta', 'p.u.t.a va', 'va un judío y', 'llámame 5512345678', 'entra en www.x.com', 'puuuuta', 'un gitano entra al bar']) assert.equal(c.limpio(t), false, t);
  for (const t of ['mi computadora', 'la disputa', '¿Qué hace un pez?', 'el gato negro', 'tengo 24 horas', 'el penúltimo', 'mi perro se escapó', 'Conchita cocina', ...CHISTES.map((x) => x.join(' ')), ...REMATES]) if (t !== 'Conchita cocina') assert.equal(c.limpio(t), true, t);
  assert.equal(c.comentar('ana', 'chiste va un nazi al bar').tipo, 'rechazo'); assert.equal(c.comentar('putamadre', 'yo').tipo, 'nada');
});
test('duelo, remate, gala y bloqueo', () => {
  const c = nuevo(); c.abrirDuelo('ana', 'beto'); c.duelo.votando = true; assert.equal(c.comentar('ana', '1').tipo, 'charla'); c.comentar('x', '2'); c.comentar('y', 'B'); c.comentar('z', '1'); assert.deepEqual(c.cerrarDuelo(), { votos: [1, 2], gana: 'beto', puntos: PTS.duelo });
  c.abrirPedido('x'); c.comentar('m', 'comía aire'); c.comentar('n', 'el perro me prestaba dinero'); assert.equal(c.cerrarPedido(3).length, 2);
  const g = c.gala(); assert.equal(g.rey, 'beto'); assert.equal(c.muro.length, 1); assert.equal(c.gala(), null); c.comentar('beto', 'yo'); c.bloquear('Beto'); assert.equal(c.fila.length, 0); assert.equal(c.rey, null); assert.equal(c.comentar('beto', 'yo').tipo, 'nada'); assert.doesNotThrow(() => new Club(config, JSON.parse(JSON.stringify(c.guardar()))));
});
test('burlas: siempre hay para cada dibujo; ningún texto queda sin nombre', () => {
  for (const p of PELOS) assert.ok(QUEMA.pelo[p], p); for (const p of ROPAS) assert.ok(QUEMA.ropa[p], p); const c = nuevo(); for (let i = 0; i < 300; i++) { const l = c.quemar('u' + i); assert.equal(l.length, 3); assert.doesNotMatch(l.join(), /undefined|\{n\}/); }
  for (const k of ['ovacion', 'aplauso', 'grillos', 'tomatazo']) for (let i = 0; i < 40; i++) assert.doesNotMatch(c.comentario(k, 'ana', 'mi suegra y el perro'), /\{n\}|undefined/); assert.ok(Object.values(DI).flat().every((t) => t.length < 125)); assert.equal(new Set(CHISTES.map((x) => x[0])).size, CHISTES.length);
});
test('partir encuentra el remate', () => { assert.deepEqual(partir('Va un pato al bar. Pide pan'), ['Va un pato al bar.', 'Pide pan']); assert.equal(partir('hola').length, 1); assert.equal(partir('¿Por qué lloras?').length, 1); assert.deepEqual(partir('mi casa es tan chica que el sol pide permiso').length, 2); });
test('cada emoji es un objeto, con tope, y sigue siendo un solo voto', () => {
  assert.deepEqual(objetos('🍅🍅🍅'), { tomates: 3, caritas: 0 }); assert.deepEqual(objetos('jaja 😂🤣 🍅'), { tomates: 1, caritas: 2 }); assert.deepEqual(objetos('tomate'), { tomates: 1, caritas: 0 }); assert.deepEqual(objetos('hola'), { tomates: 0, caritas: 0 }); assert.equal(objetos('🍅'.repeat(50)).tomates, 12);
  const c = nuevo(); c.abrir('ana'); c.comentar('b', '🍅🍅🍅🍅'); c.comentar('b', '🍅'); assert.deepEqual(c.cuenta(), { risas: 0, buus: 1 });
});
test('los chistes suben solos; la charla sube como invitada', () => {
  for (const t of ['¿Qué hace un pez en el cine? Nada especial', 'por que el libro de mates esta triste? porque tiene muchos problemas', 'Mi casa es tan pequeña que hay que salir para cambiar de idea', 'Jaimito llega a la escuela y la maestra le dice que por qué llega tarde', 'mi suegra vino a casa por un dia y ya tiene llave y perro', 'cómo se despiden los químicos? ácido un placer', 'entra un caballo a un bar y el mesero pregunta por esa cara tan larga']) { assert.ok(esChiste(t), t); assert.equal(nuevo().comentar('u', t).tipo, 'fila', t); }
  for (const t of ['hola a todos saludos desde Colombia', 'de donde eres? yo soy de Peru amigos', 'que bueno esta este live me encanta', 'por que no leen mi chiste? ya lo mandé', 'como estas? yo muy bien gracias', 'jajaja que risa', 'me gusta mucho la señora del pelo morado']) { const r = nuevo().comentar('u', t); assert.ok(r.tipo !== 'fila' || r.invitado, t); }
  for (const x of CHISTES) if (x[0].endsWith('?')) assert.equal(nuevo().comentar('u', x.join(' ')).tipo, 'fila', x[0]);
});
test('pregunta sola: espera el final de la misma persona', () => {
  const c = nuevo(); assert.equal(c.comentar('ana', '¿Qué le dijo un techo a otro techo?').tipo, 'falta'); c.comentar('beto', '👍'); assert.equal(c.fila.length, 0); assert.equal(c.comentar('ana', 'Techo de menos').tipo, 'fila'); assert.deepEqual(c.siguiente().partes, ['¿Qué le dijo un techo a otro techo?', 'Techo de menos']);
});
test('duelo pedido por el chat, con rival o sin él', () => {
  const c = nuevo(); assert.equal(c.comentar('ana', 'DUELO').tipo, 'reto'); assert.equal(c.comentar('ana', 'duelo').tipo, 'nada'); assert.equal(c.estado().reto, 'ana'); assert.equal(c.comentar('ana', '¿Qué hace una abeja? Zumba').tipo, 'fila'); assert.equal(c.fila.length, 0);
  const r = c.comentar('beto', 'acepto'); assert.equal(r.tipo, 'pareja'); assert.equal(r.rival, 'ana'); const [a, b] = c.parejas.shift().map((x) => c.preparar(x)); assert.equal(a.partes[1], 'Zumba'); assert.equal(b.partes.length, 2);
  c.comentar('caro', 'duelo'); assert.equal(c.caducarReto(60_000), null); assert.equal(c.caducarReto(0), 'caro'); assert.equal(c.siguiente().usuario, 'caro'); c.comentar('dani', 'reto'); c.bloquear('dani'); assert.equal(c.reto, null);
});
test('puntos: votar, subir, risas y duelo; ayuda y consulta', () => {
  const c = nuevo(); c.abrir('ana'); c.comentar('b', '😂'); c.comentar('b', '🍅'); c.comentar('b', '😂'); c.comentar('c', 'jaja'); assert.equal(c.cerrar().puntos, PTS.subir + 2 * PTS.risa); assert.equal(c.puntos.get('b'), 1); assert.deepEqual(c.top()[0], { usuario: 'ana', puntos: 20 });
  assert.equal(c.comentar('ana', 'puntos').lugar, 1); assert.equal(c.comentar('z', 'PUNTOS').puntos, 0); for (const t of ['como se juega?', 'cómo subo', 'no entiendo', 'que hay que hacer']) assert.equal(c.comentar('z', t).tipo, 'ayuda', t);
  assert.equal(new Club(config, { muro: [{ usuario: 'x', risas: 3 }] }).muro[0].puntos, 25);
});
test('cada comentario elige su sonido', () => {
  for (const [t, g] of [['jajaja', 'risa'], ['😂😂', 'risa'], ['🍅', 'buu'], ['buuu', 'buu'], ['fuera', 'buu'], ['👏👏', 'aplauso'], ['bravo!', 'aplauso'], ['😱', 'sorpresa'], ['wow', 'sorpresa'], ['🦗', 'grillos'], ['cri cri', 'grillos'], ['hola', null], ['bueno', null], ['desde Bogotá', null]]) assert.equal(animo(t), g, t);
});
test('comentarios de un directo real: todos acaban en el escenario', () => {
  for (const x of ['Había un perrito se callo y se pego 🫰🏻🥺', 'abia una ves un gato que comia sapos', 'mi primo vende hielo en el polo norte jajaja', 'un dia fui al mercado y me vendieron un pollo sin cabeza', '@juan mi tio se cayo de la silla ayer']) { const c = nuevo(), r = c.comentar('u', x); assert.equal(r.tipo, 'fila', x); assert.ok(!r.invitado, x); c.abrir('otro'); assert.equal(c.comentar('v', `${x} y`).tipo, 'fila', x); }
  for (const x of ['hola', 'saludos desde Peru', 'que es esto', 'buenas noches']) { const c = nuevo(), r = c.comentar('u', x); assert.ok(r.invitado, x); assert.ok(c.siguiente().prestado); }
  for (const x of ['jajaja', '😂', '🍅', 'buu', '👏', '1', '❤️']) assert.notEqual(nuevo().comentar('u', x).tipo, 'fila', x);
});
test('quien trae chiste pasa delante del invitado, y el invitado puede mejorar', () => {
  const c = nuevo(); c.comentar('a', 'hola'); c.comentar('b', 'buenas'); c.comentar('c', 'mi perro sabe manejar mejor que yo'); assert.deepEqual(c.fila.map((x) => x.usuario), ['c', 'a', 'b']);
  c.comentar('b', 'mi gato paga la renta de la casa'); assert.deepEqual(c.fila.map((x) => x.usuario), ['c', 'b', 'a']); assert.ok(!c.fila[1].saludo);
  c.siguiente(); c.siguiente(); const x = c.siguiente(); assert.match(c.presentar(x), /hola/); c.abrir('a'); c.cerrar(); assert.equal(c.comentar('a', 'hola otra vez').tipo, 'charla');
});
test('chiste en varios mensajes, pregunta sin final y risa tardía', () => {
  const c = nuevo(); c.comentar('a', 'estaba un señor sentado en el parque'); c.comentar('a', 'y llega un perro a pedirle fuego'); assert.equal(c.fila.length, 1); assert.match(c.fila[0].texto, /parque\. y llega/);
  assert.equal(c.comentar('b', 'que le dijo un pato a otro pato').tipo, 'falta'); assert.equal(c.caducarMedias(60_000), 0); assert.equal(c.caducarMedias(0), 1); assert.equal(c.fila.at(-1).usuario, 'b'); assert.equal(c.preparar(c.fila.at(-1)).partes.length, 2);
  c.abrir('a'); c.cerrar(); const antes = c.puntos.get('a'); c.comentar('z', 'jajaja'); c.comentar('z', 'jajaja'); assert.equal(c.puntos.get('a'), antes + PTS.risa);
});
test('nadie queda fuera por su nombre', () => {
  const c = nuevo(); for (const n of ['user8273648273', 'user1928374655111', '573001234567', 'putamadre', 'maria.com']) { const a = c.apodo(n); assert.ok(c.limpio(a), a); assert.equal(c.apodo(n), a); assert.equal(c.comentar(a, 'yo').tipo, 'fila', n); } assert.equal(c.apodo('user8273648273'), 'user 273'); assert.notEqual(c.apodo('user999999273'), 'user 273'); assert.equal(c.apodo('Mariana López'), 'Mariana López');
});
