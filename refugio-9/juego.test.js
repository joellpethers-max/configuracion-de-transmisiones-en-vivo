import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Juego } from './juego.js';
import { veredictoLocal } from './contenido.js';
const config = JSON.parse(readFileSync(new URL('config.json', import.meta.url), 'utf8'));
const nuevo = (g) => new Juego(config, g);
const nota = (motivo, respuesta = '', faltan = ['medico', 'chef', 'obrero', 'guerra', 'campo', 'musica'], x = {}) => { let e = 0; for (let i = 0; i < 400; i++) e += veredictoLocal({ persona: { motivo }, respuesta, faltan, ...x }).entra; return e / 400; };

test('comentarios cortos y corrientes del directo real entran en la fila', () => {
  const j = nuevo();
  assert.deepEqual(j.comentar('a1', 'Puedo entrar'), { tipo: 'cola', nuevo: true, puesto: 1 });
  assert.equal(j.comentar('b1', 'Hol').puesto, 2);
  j.comentar('b1', 'soy mecánico'); assert.equal(j.cola[1].motivo, 'soy mecánico'); assert.equal(j.cola.length, 2);
});
test('fila: regalos y seguir', () => {
  const j = nuevo();
  for (const u of ['a1', 'b1', 'c1', 'd1', 'e1']) j.comentar(u, 'hola soy ' + u);
  j.regalo('e1', 2); assert.equal(j.cola[2].usuario, 'e1');
  j.regalo('d1', 100); assert.equal(j.cola[0].usuario, 'd1');
  j.regalo('c1', 20); assert.equal(j.cola[1].usuario, 'c1');
  j.regalo('z1', 30); j.comentar('z1', 'soy chef'); assert.ok(j.cola.find((p) => p.usuario === 'z1').recomendado);
});
test('entrevista: contesta la persona, opina el chat y los demás siguen entrando en la fila', () => {
  const j = nuevo(); j.comentar('a1', 'soy chef'); j.siguiente();
  assert.equal(j.comentar('a1', 'aún no me escuchan'), null);
  j.escuchar();
  assert.equal(j.comentar('a1', 'hago sopa').tipo, 'respuesta'); assert.equal(j.comentar('b1', 'sí, que entre').aFavor, 1); assert.equal(j.comentar('c1', 'miente').enContra, 1);
  assert.equal(j.comentar('d1', 'puedo entrar').tipo, 'cola');
  const e = j.expediente(); assert.equal(e.respuesta, 'hago sopa'); assert.deepEqual([e.aFavor, e.enContra], [1, 1]);
  assert.ok(j.resolver({ entra: true, oficio: 'chef' })); assert.ok(!j.faltan().includes('chef')); assert.equal(j.comentar('a1', 'gracias').tipo, 'dentro');
});
test('criterio incluido: exige, pero premia lo útil', () => {
  assert.ok(nota('hola') < .03); assert.ok(nota('puedo entrar') < .03); assert.ok(nota('tengo mucho frio dejame entrar') < .05);
  assert.ok(nota('soy mecánico', 'reviso el filtro y cambio la correa') > .85);
  assert.ok(nota('hola', 'soy doctora y curo resfriados con sopa') > .6);
  assert.ok(nota('soy chef', 'hago tacos para todos', ['medico']) < .4);
});
test('nada delata al Imitador antes de tiempo', () => {
  const j = nuevo(); j.bolsa = [true]; j.comentar('ana', 'soy chef'); j.siguiente(); j.resolver({ entra: true, oficio: 'chef' });
  assert.ok(!JSON.stringify([j.estado(), j.abrirRecuento()]).includes('imitador'));
});
test('recuento: se acusa por nombre', () => {
  const caso = (dicho) => { const j = nuevo(); j.residentes = [{ usuario: 'luna_22', motivo: 'x', imitador: true, oficio: 'chef' }, { usuario: 'pepe', motivo: 'x', imitador: false, oficio: 'medico' }, { usuario: 'nico', motivo: 'x', imitador: false }]; j.abrirRecuento(); j.comentar('v1', dicho); return j; };
  let j = caso('es Luna!!'); assert.deepEqual(j.expulsar(), { usuario: 'luna_22', imitador: true }); let r = j.recuento(); assert.equal(r.perdidos.length, 0); assert.equal(j.ojos.get('v1'), 1); assert.equal(r.quedan, 2);
  j = caso('pepe'); assert.equal(j.expulsar().imitador, false); r = j.recuento(); assert.equal(r.quedan, 0);
  j = caso('soy cocinero'); assert.equal(j.expulsar(), null); assert.equal(j.cola.length, 1); j.escudos.add('pepe'); r = j.recuento(); assert.deepEqual(r.perdidos, ['nico']);
});
test('apagón, filtro, bloqueo y partida guardada', () => {
  let j = nuevo(); j.abrirApagon(); j.gustar('5'); j.gustar(10); assert.equal(j.apagon.van, 15); assert.equal(j.cerrarApagon(), false); assert.equal(j.intrusos, 1);
  assert.equal(j.comentar('a1', 's3xo aqui'), null); j.comentar('b1', 'soy panadera'); j.bloquear('b1'); assert.equal(j.cola.length, 0); assert.equal(j.comentar('b1', 'hola'), null);
  j.siguiente(true); j.resolver({ entra: true, oficio: 'chef' }); j = nuevo(JSON.parse(JSON.stringify(j.guardar()))); assert.equal(j.turno, 1); assert.equal(j.residentes.length, 1);
});
test('equilibrio: solo con vecinos entra una parte y un chat atento gana más', () => {
  const jugar = (atento) => { let g = 0, e = 0, n = 0; for (let k = 0; k < 500; k++) { const j = nuevo(); while (!j.amanece()) { const p = j.siguiente(true); const v = veredictoLocal({ persona: p, faltan: j.faltan() }); e += j.resolver(v); n++; if (j.tocaApagon() && !atento) j.intrusos++;
    if (j.tocaRecuento()) { j.abrirRecuento(); const raro = j.elenco.find((q) => /sombra|No |gruñe|reflejo/.test(q.detalle) && q.detalle !== 'Sombra normal'); if (atento && raro) j.comentar('v1', raro.usuario); j.expulsar(); j.recuento(); } } g += j.amanecer().gano; } return [Math.round(g / 5), Math.round(e / n * 100)]; };
  const a = jugar(true), b = jugar(false); console.log('% noches ganadas, % aceptados · atento', a, '· callado', b);
  assert.ok(a[0] > b[0] + 15); assert.ok(a[1] > 25 && a[1] < 60);
});
