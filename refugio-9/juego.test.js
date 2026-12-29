import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Juego } from './juego.js';
const config = JSON.parse(readFileSync(new URL('config.json', import.meta.url), 'utf8'));
const nuevo = () => new Juego(config);

test('cola: regalos, seguir y motivo corregido', () => {
  const j = nuevo();
  for (const u of ['a1', 'b1', 'c1', 'd1', 'e1']) j.comentar(u, 'hola soy ' + u);
  j.regalo('e1', 2); assert.equal(j.cola[2].usuario, 'e1');
  j.regalo('d1', 100); assert.equal(j.cola[0].usuario, 'd1');
  j.regalo('c1', 50 - 49 + 20); assert.equal(j.cola[1].usuario, 'c1'); // no pasa a quien va primero
  j.comentar('a1', 'otro motivo'); assert.equal(j.cola.find((p) => p.usuario === 'a1').motivo, 'otro motivo');
  assert.equal(j.cola.length, 5);
});
test('votos: guardia vale 3, nadie se vota, cambia de opinión', () => {
  const j = nuevo();
  j.comentar('a1', 'tengo frio'); j.siguiente(); j.pistas(); j.abrirVotacion();
  j.regalo('g1', 200);
  j.comentar('a1', '1'); j.comentar('b1', '1'); j.comentar('b1', '2'); j.comentar('c1', 'Fuera'); j.comentar('g1', '1');
  assert.deepEqual(j.recuentoVotos(), { si: 3, no: 2 });
});
test('el estado y la verdad: nada delata al Imitador antes del recuento', () => {
  const j = nuevo(); j.bolsa = [true];
  j.comentar('a1', 'tengo frio'); j.siguiente(); j.pistas(); j.abrirVotacion(); j.comentar('b1', '2'); j.comentar('c1', '1'); j.comentar('d1', '1');
  assert.ok(j.cerrarVotacion().entra); j.resolver(true);
  assert.ok(!JSON.stringify(j.estado()).includes('imitador')); assert.equal(j.ojos.size, 0); assert.equal(j.estado().dentro, 1);
  const r = j.recuento(); assert.deepEqual(r.imitadores, ['a1']); assert.equal(j.ojos.get('b1'), 1); assert.equal(j.ojos.get('c1'), undefined); assert.equal(r.quedan, 0);
});
test('escáner durante el voto y guardado', () => {
  const j = nuevo(); j.regalo('x1', 30); j.siguiente(true); assert.equal(j.pistas().length, 4);
  j.abrirVotacion(); assert.equal(j.regalo('x1', 30).pista, undefined); assert.ok(j.escanerGuardado);
});
test('sin energía se pierde una pista; el apagón fallido mete un intruso', () => {
  const j = nuevo(); j.energia = 10; j.siguiente(true); assert.equal(j.pistas()[2].prueba, 'oscuro');
  j.abrirApagon(); j.gustar(5); assert.equal(j.cerrarApagon(), false); assert.equal(j.intrusos, 1);
  j.abrirApagon(); j.gustar(5000); assert.equal(j.cerrarApagon(), true);
});
test('filtro y bloqueo', () => {
  const j = nuevo();
  assert.equal(j.comentar('a1', 'sexo gratis'), null); assert.equal(j.comentar('a1', 's3xo aqui'), null); assert.ok(j.comentar('b1', 'soy panadera'));
  j.bloquear('b1'); assert.equal(j.cola.length, 0); assert.equal(j.comentar('b1', 'hola otra vez'), null);
});
test('equilibrio: un chat que lee las pistas gana más que uno al azar', () => {
  const jugar = (listo, noche) => { let g = 0; for (let n = 0; n < 600; n++) { const j = new Juego(config, { noche }); while (!j.amanece()) { j.siguiente(true); j.pistas(); const { raras } = j.ventana;
    j.resolver(listo ? raras < 2 && !(raras === 1 && Math.random() < .3) : Math.random() < .5); if (j.tocaApagon() && Math.random() < .3) j.intrusos++; if (j.tocaRecuento()) j.recuento(); } g += j.amanecer().gano; } return Math.round(g / 6); };
  const t = [1, 3, 5].map((n) => [n, jugar(true, n), jugar(false, n)]); console.log('noche, % gana leyendo pistas, % gana al azar:', JSON.stringify(t));
  assert.ok(t[0][1] > 65 && t[0][2] < 40);
});
