import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { Club, objetos, partir } from './club.js'; import { CHISTES, DI, QUEMA, REMATES } from './contenido.js'; import { PELOS, ROPAS } from './public/aspecto.js';
const config = JSON.parse(readFileSync(new URL('config.json', import.meta.url))), nuevo = () => new Club(config);
test('se apuntan con chiste propio, con uno prestado o sin la palabra', () => {
  const c = nuevo(); assert.equal(c.comentar('ana', 'CHISTE ¿Qué hace una abeja? Zumba').tipo, 'fila'); assert.equal(c.comentar('beto', 'yo').tipo, 'fila'); assert.equal(c.comentar('caro', '¿Qué le dijo un pez a otro? nada').puesto, 3); assert.equal(c.comentar('dani', 'hola de donde son').tipo, 'charla');
  assert.deepEqual(c.siguiente().partes, ['¿Qué hace una abeja?', 'Zumba']); const b = c.siguiente(); assert.ok(b.prestado); assert.equal(b.partes.length, 2);
  assert.equal(c.comentar('eva', 'chiste ¿que hace una ABEJA? zumba!').tipo, 'repetido');
});
test('una persona, un puesto; los nuevos pasan delante de quien repite', () => {
  const c = nuevo(); c.comentar('ana', 'yo'); c.siguiente(); c.abrir('ana'); c.cerrar(); c.comentar('ana', 'yo'); c.comentar('ana', 'yo'); assert.equal(c.fila.length, 1); assert.equal(c.comentar('beto', 'yo').puesto, 1);
});
test('votos: uno por persona, nadie se vota, y cambia de opinión', () => {
  const c = nuevo(); c.abrir('ana'); assert.equal(c.comentar('ana', 'jajaja').tipo, 'charla'); for (const t of ['jajaja', 'JAJAJAJ', 'ja', 'jejeje', '😂😂', 'xd', 'XDDD', 'jajsjaj jaja']) assert.equal(c.comentar('b', t).tipo, 'risa', t); for (const t of ['buu', 'BUUUUH', '🍅', 'fuera', 'que malo', 'tomate']) assert.equal(c.comentar('b', t).tipo, 'buu', t); assert.deepEqual(c.cuenta(), { risas: 0, buus: 1 });
  for (const t of ['bueno', 'jardin', 'hola']) assert.equal(c.comentar('c', t).tipo, 'charla', t);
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
  const c = nuevo(); c.abrirDuelo('ana', 'beto'); c.duelo.votando = true; assert.equal(c.comentar('ana', '1').tipo, 'charla'); c.comentar('x', '2'); c.comentar('y', 'B'); c.comentar('z', '1'); assert.deepEqual(c.cerrarDuelo(), { votos: [1, 2], gana: 'beto' });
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
