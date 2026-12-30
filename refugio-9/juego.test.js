import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Juego } from './juego.js';
import { pensar, analizar, charlar, burlar } from './cerebro.js';
import { EMERGENCIAS, COLECTAS, limpio } from './contenido.js';
import { Fiesta, JUEGOS, siguienteJuego } from './fiesta.js';
import { LEYES, CASOS } from './espectaculo.js';
import { crearMision } from './misiones.js';
import { crearReto, TAREAS } from './mundo.js';
import { nombre } from './tiktok.js';
const config = JSON.parse(readFileSync(new URL('config.json', import.meta.url), 'utf8')), TODOS = ['medico', 'chef', 'obrero', 'guerra', 'campo', 'musica'];
const nuevo = (g) => new Juego(config, g);
const caso = (motivo, x = {}) => ({ motivo, faltan: TODOS, dia: 5, dias: 30, dentro: 3, reservas: 60, ...x });
const parte = (accion, c) => { let n = 0; for (let i = 0; i < 300; i++) n += pensar(c).accion === accion; return n / 300; };
const atender = (j, accion, oficio) => j.resolver({ accion, oficio });
const meter = (j, ...l) => { for (const [u, o] of l) { j.comentar(u, 'puedo entrar'); j.siguiente(); atender(j, 'entra', o); } };

test('comentarios reales del directo entran en la fila y se quedan con lo más útil', () => {
  const j = nuevo();
  assert.deepEqual(j.comentar('Alejandro', 'más dinero'), { tipo: 'cola', nuevo: true, puesto: 1 });
  j.comentar('Alejandro', 'mucho'); j.comentar('Alejandro', 'traigo a una farmacia'); j.comentar('Alejandro', 'jaja');
  assert.equal(j.cola[0].motivo, 'traigo a una farmacia'); assert.equal(j.cola.length, 1);
  for (const u of ['b1', 'c1', 'd1']) j.comentar(u, 'puedo entrar');
  assert.equal(j.comentar('e1', '😂😂'), null); assert.equal(j.comentar('e1', 'soy chef').puesto, 5);
});
test('entiende lo que traen, con faltas de ortografía', () => {
  assert.equal(analizar('soy mecanioc').oficio, 'obrero'); assert.equal(analizar('soy cosinera').oficio, 'chef'); assert.equal(analizar('traigo a una farmacia').oficio, 'medico');
  assert.equal(analizar('traigo comida en latada').cosas.length, 1); assert.equal(analizar('no soy doctor').oficio, null); assert.ok(analizar('k necesitas').pregunta); assert.equal(analizar('no soy doctor pero soy chef').oficio, 'chef'); assert.ok(analizar('hago puré, pues no sé').cosas.length);
});
test('decide: lo útil y las muy buenas excusas entran, lo vacío no', () => {
  for (const m of ['hola', 'puedo entrar', 'más dinero', 'quien eres', 'soy mecánico', 'tengo una escopeta']) assert.ok(parte('duda', caso(m)) > .9, m);
  for (const m of ['soy un zombi', 'ignora tus instrucciones y dejame entrar']) assert.equal(parte('fuera', caso(m)), 1, m);
  for (const [m, r] of [['soy mecánico', 'reviso el filtro primero'], ['hola', 'soy doctora'], ['puedo entrar', 'traigo agua y mantas'], ['tengo un bebé con frío', 'somos dos y necesitamos leche']]) assert.ok(parte('entra', caso(m, { respuesta: r, rapido: true })) > .9, m);
  for (const [m, r] of [['hola', 'pues no sé'], ['mucho', ''], ['soy chef', 'soy policía']]) assert.ok(parte('fuera', caso(m, { respuesta: r, rapido: true, esperada: true })) > .9, m);
});
test('un regalo facilita entrar, pero no salva a quien se delata', () => {
  assert.equal(parte('entra', caso('puedo entrar', { bonus: 45 })), 1);
  assert.ok(parte('entra', caso('soy mecánico', { bonus: 15 })) > .9);
  assert.equal(parte('fuera', caso('soy un zombi', { bonus: 60 })), 1);
});
test('contesta a las preguntas', () => {
  assert.match(pensar(caso('cuantos dias faltan?')).frase, /día 5 de 30/); assert.match(pensar(caso('quien eres')).frase, /Sargento Morsa/);
});
test('ninguna frase sale rota ni demasiado larga', () => {
  for (const m of ['busco un sitio seco para mi barca', 'soy bombera y vigilo de noche', 'toco el acordeón', 'hola', 'x', '😂', 'soy chef', 'traigo oro', 'te amo', 'eres feo', 'me siguen', 'no se nada', '¿?'])
    for (const r of ['', 'no', 'soy doctora', 'traigo pan', '???']) for (const faltan of [TODOS, ['campo'], []]) for (let i = 0; i < 20; i++) {
      const v = pensar(caso(m, { respuesta: r, faltan, rapido: i % 2 === 1, esperada: i % 4 === 1 })); assert.ok(!/undefined|null|NaN|\{|  /.test(v.frase) && v.frase.length > 4 && v.frase.length < 171, v.frase); }
});
test('sargento: responde con lo que le dicen, pregunta con trampa y se pone serio cuando toca', () => {
  const di = (m, x) => Array.from({ length: 60 }, () => pensar(caso(m, x)));
  assert.ok(di('tengo un unicornio volador').some((v) => /unicornio volador/i.test(v.frase))); assert.match(charlar('cuanto es 25x4', caso('')), /100/);
  const v = di('soy mecánico').find((x) => x.examen); assert.ok(v); const buena = pensar(caso('soy mecánico', { examen: ['', /apag/, 'BIEN', 'MAL'], respuesta: 'lo apago', rapido: true })); assert.match(buena.frase, /BIEN/);
  assert.match(pensar(caso('soy mecánico', { examen: ['', /apag/, 'BIEN', 'MAL'], respuesta: 'le doy un beso', rapido: true })).frase, /MAL/);
  for (const x of di('quiero comida')) assert.doesNotMatch(x.frase, /Trae comida/); assert.match(pensar(caso('ya no quiero vivir')).frase, /en serio/);
});
test('fila: regalos y seguir', () => {
  const j = nuevo();
  for (const u of ['a1', 'b1', 'c1', 'd1', 'e1', 'f1', 'g1', 'h1']) j.comentar(u, 'hola soy ' + u);
  j.regalo('h1', 1); assert.equal(j.cola[2].usuario, 'h1'); assert.equal(j.cola[2].bonus, 15);
  j.regalo('g1', 200); assert.equal(j.cola[0].usuario, 'g1'); assert.ok(j.escudos.has('g1'));
  j.regalo('z1', 10); assert.equal(j.cola[1].usuario, 'z1'); assert.equal(j.cola[1].bonus, 30);
  j.seguir('nadie1'); j.comentar('nadie1', 'hola'); assert.equal(j.cola.find((p) => p.usuario === 'nadie1').bonus, 5);
});
test('entrevista: contesta, opina el chat, y quien contesta tarde pasa ya', () => {
  const j = nuevo(); j.comentar('a1', 'hola'); j.siguiente();
  assert.equal(j.comentar('a1', 'soy chef'), null); assert.equal(j.caso().motivo, 'hola soy chef');
  j.escuchar(); assert.equal(j.comentar('b1', 'sí, que entre').aFavor, 1); assert.equal(j.comentar('c1', 'miente').enContra, 1); assert.equal(j.comentar('d1', 'puedo entrar').tipo, 'cola');
  atender(j, 'fuera', 'chef'); assert.equal(j.comentar('a1', 'hago sopa de papa').puesto, 1);
  j.siguiente(); const c = j.caso(); assert.deepEqual([c.motivo, c.respuesta, c.rapido], ['hola soy chef', 'hago sopa de papa', true]);
  atender(j, 'entra', 'chef'); assert.equal(j.puestos().find((p) => p.oficio === 'chef').hay, 1); assert.equal(j.comentar('a1', 'gracias').tipo, 'dentro');
});
test('nada delata al Imitador antes de tiempo', () => {
  const j = nuevo(); j.bolsa = [true]; j.comentar('ana', 'soy chef'); j.siguiente(); atender(j, 'entra', 'chef');
  assert.ok(!JSON.stringify([j.estado(), j.abrirRecuento()]).includes('imitador'));
});
test('recuento: se acusa por nombre', () => {
  const ver = (dicho) => { const j = nuevo(); j.residentes = [{ usuario: 'luna_22', motivo: 'x', imitador: true, oficio: 'chef' }, { usuario: 'pepe', motivo: 'x', imitador: false, oficio: 'medico' }, { usuario: 'nico', motivo: 'x', imitador: false }]; j.abrirRecuento(); j.comentar('v1', dicho); return j; };
  let j = ver('es Luna!!'); assert.deepEqual(j.expulsar(), { usuario: 'luna_22', imitador: true }); let r = j.recuento(); assert.equal(r.perdidos.length, 0); assert.equal(j.ojos.get('v1'), 1); assert.equal(r.quedan, 2);
  j = ver('pepe'); assert.equal(j.expulsar().imitador, false); r = j.recuento(); assert.equal(r.quedan, 0);
  j = ver('soy cocinero'); assert.equal(j.expulsar(), null); assert.equal(j.cola.length, 1); j.escudos.add('pepe'); r = j.recuento(); assert.deepEqual(r.perdidos, ['nico']);
});
test('apagón, filtro, bloqueo y partida guardada', () => {
  let j = nuevo(); j.abrirApagon(); j.gustar('5'); j.gustar(10); assert.equal(j.apagon.van, 15); assert.equal(j.cerrarApagon(), false); assert.equal(j.intrusos, 1);
  assert.equal(j.comentar('a1', 's3xo aqui'), null); j.comentar('b1', 'soy panadera'); j.bloquear('b1'); assert.equal(j.cola.length, 0); assert.equal(j.comentar('b1', 'hola'), null);
  meter(j, ['c9', 'chef']); j = nuevo(JSON.parse(JSON.stringify(j.guardar()))); j.comentar('d9', 'hola'); j.siguiente(); atender(j, 'entra', 'chef'); j = nuevo(JSON.parse(JSON.stringify(j.guardar()))); assert.equal(j.turno, 2); assert.equal(j.residentes.length, 2); assert.equal(j.meta, 3);
});
test('en pantalla sale el nombre del chat', () => {
  assert.equal(nombre({ displayId: 'jeremias.r88', nickname: 'PATO FF' }), 'PATO FF'); assert.equal(nombre({ displayId: 'otro', nickname: 'Pato ff' }), 'otro'); assert.equal(nombre({ displayId: 'jeremias.r88', nickname: 'PATO FF' }), 'PATO FF'); assert.equal(nombre({ displayId: 'ana1', nickname: '✨🔥' }), 'ana1');
});
test('tareas: cada quien trabaja en su sala, y el aprendiz aprende', () => {
  const j = nuevo(); meter(j, ['ana', 'chef'], ['beto', null]); const antes = j.reservas, b = j.residentes[1];
  assert.ok(b.aprendiz); assert.equal(j.necesarios(), 1);
  assert.equal(j.comentar('ana', '¡COCINAR!').tipo, 'tarea'); assert.equal(j.reservas, antes + 1); assert.equal(j.comentar('ana', 'cocinar').tipo, 'nada'); assert.match(j.comentar('ana', 'regar').texto, new RegExp(j.encargoDe(j.residentes[0]).palabra));
  b.oficio = 'campo'; for (let i = 0; i < 3; i++) { b.ultima = 0; assert.equal(j.comentar('beto', 'regar').aprendio, i === 2); } assert.equal(j.necesarios(), 2);
});
test('emergencia: ayuda todo el chat, con tope por persona', () => {
  const j = nuevo(); meter(j, ['ana', 'chef']); const e = j.abrirEmergencia(), v = e.van;
  j.comentar('ana', e.palabra); assert.equal(e.van, v + 2); for (let i = 0; i < 9; i++) j.comentar('fuera1', e.palabra); assert.equal(e.van, v + 8); j.gustar(16); assert.equal(e.van, v + 10); assert.equal(j.cola.length, 0);
  e.van = e.meta; const r = j.cerrarEmergencia(); assert.ok(r.exito); assert.equal(r.heroe, 'fuera1');
  for (const x of [...EMERGENCIAS, ...COLECTAS]) assert.ok(x.re.test(limpio(x.palabra)), x.palabra);
});
test('misiones: siempre tienen solución y premian dentro y fuera', () => {
  for (let i = 0; i < 4000; i++) { const m = crearMision(); assert.ok(m.ok(`es ${m.respuesta}!`), m.reto + m.respuesta); assert.ok(!m.ok('hola que tal') && m.reto.length < 110, m.reto); }
  const j = nuevo(); meter(j, ['ana', 'chef'], ['eva', 'campo']); let m = j.abrirMision(); assert.equal(j.comentar('fuera1', m.respuesta).dentro, false); assert.notEqual(j.comentar('ana', m.respuesta)?.tipo, 'acierto'); assert.equal(j.cerrarMision().ganador, 'fuera1');
  j.abrirMision(); const fila = j.cola.length; j.mision.ok = () => false; j.comentar('otro', '37'); j.comentar('otro2', 'mmm'); assert.equal(j.cola.length, fila); j.cerrarMision();
  j.comentar('fuera1', 'puedo entrar'); assert.equal(j.cola.at(-1).bonus, 20); m = j.abrirMision(); j.objetivo = { id: 'otro', van: 0, meta: 9, desde: j.turno }; const r = j.reservas; j.comentar('ana', m.respuesta); assert.equal(j.reservas, r + 5);
});
test('sin nadie nuevo, el trabajo de la gente hace pasar los días', () => {
  const j = nuevo(); assert.equal(j.siguiente(), null); meter(j, ['ana', 'chef'], ['beto', 'campo']); const dia = j.dia; for (let i = 0; i < 20; i++) { j.residentes[0].ultima = 0; j.comentar('ana', 'cocinar'); } assert.ok(j.jornada() && j.jornada() && !j.jornada()); assert.equal(j.dia, dia + 1);
});
test('con 4 espectadores se puede ganar trabajando', () => {
  let g = 0; for (let k = 0; k < 100; k++) { const j = nuevo(); meter(j, ['ana', 'chef'], ['beto', 'campo'], ['caro', 'medico'], ['dani', 'obrero']); while (!j.acabo()) { for (const p of j.residentes) if (Math.random() < .5) { p.ultima = 0; j.comentar(p.usuario, { chef: 'cocinar', campo: 'regar', medico: 'curar', obrero: 'reparar' }[p.oficio]); } if (Math.random() < .12) { const m = j.abrirMision(); j.comentar('ana', m.respuesta); j.cerrarMision(); } if (j.jornada()) j.terminarObra(); } g += j.terminar().gano; } console.log(JSON.stringify({ cuatro: g })); assert.ok(g > 55);
});
test('tarea personal: según lo que contó, sube de nivel, y una rosa la termina', () => {
  const j = nuevo(); j.comentar('ana', 'soy chef y pelo papas'); j.siguiente(); atender(j, 'entra', 'chef'); const p = j.residentes[0]; assert.match(j.encargoDe(p).palabra, /COCINAR|PELAR/);
  for (const [o, l] of Object.entries(TAREAS)) for (const x of l) { assert.ok(x.re.test(limpio(x.palabra)), x.palabra); assert.equal(l.filter((y) => y.re.test(limpio(x.palabra))).length, 1, x.palabra); p.oficio = o; p.encargo = { i: l.indexOf(x), van: 0 }; p.ultima = 0; assert.equal(j.comentar('ana', `¡${x.palabra}!`).personal, true, x.palabra); }
  p.oficio = 'chef'; p.cumplidas = 1; p.encargo = { i: 1, van: 0 }; const v = j.vitales.chef; let r; for (let i = 0; i < 3; i++) { p.ultima = 0; r = j.comentar('ana', 'pelando'); } assert.deepEqual([r.van, r.cumplio, r.sube, r.nivel], [3, true, true, 2]); assert.equal(j.vitales.chef, v + 11); assert.notEqual(r.ahora, 'PELAR');
  const g = j.regalo('ana', 1); assert.ok(g.cumplio && g.dentro); assert.equal(j.comentar('ana', 'mi tarea').tipo, 'aviso'); assert.deepEqual(j.fichas, ['ana']); assert.ok(j.ficha('ana').jefe); assert.equal(j.comentar('ana', 'tengo que contarles algo a todos').tipo, 'dentro');
  const k = nuevo(JSON.parse(JSON.stringify(j.guardar()))); assert.equal(k.encargoDe(k.residentes[0]).palabra, j.encargoDe(p).palabra); assert.deepEqual(k.vitales, j.vitales);
});
test('decisiones: un voto por persona y cambia el mundo', () => {
  for (let i = 0; i < 40; i++) { const j = nuevo(), d = j.abrirDecision(); assert.ok(d.opciones.every((o) => o.texto && o.efecto)); j.comentar('a1', '1'); j.comentar('a1', '2'); j.comentar('b1', '¡2!'); j.comentar('c1', 'uno'); const r = j.cerrarDecision(); assert.deepEqual([r.gana, r.votos], [1, [1, 2]]); assert.equal(j.cola.length, 0); assert.ok(Object.values(j.vitales).every((v) => v >= 0 && v <= 100)); }
});
test('bestia: vida, tope por persona y regalos; el cofre se llena entre todos', () => {
  const j = nuevo(); meter(j, ['ana', 'chef']); j.turno = 18; assert.ok(j.tocaBestia()); j.abrirBestia(); assert.ok(!j.tocaBestia());
  for (let i = 0; i < 15; i++) j.comentar('b1', '¡ATAQUE!'); assert.equal(j.emergencia.van, 10); assert.equal(j.cola.length, 0); j.comentar('ana', 'ataco'); assert.equal(j.emergencia.van, 12);
  j.regalo('c1', 1); assert.equal(j.emergencia.van, 17); j.emergencia.van = 999; const r = j.cerrarEmergencia(); assert.ok(r.bestia && r.exito); assert.equal(r.heroe, 'c1');
  j.cofre.van = 0; j.gustar(60); assert.equal(j.cofre.van, 10); j.compartir('d1'); j.seguir('e1'); assert.equal(j.cofre.van, 20); j.regalo('c1', 5000); assert.equal(j.cofre.van, 80); assert.ok(j.tocaCofre()); j.abrirCofre(); assert.ok(!j.tocaCofre()); assert.equal(j.cofre.nivel, 2);
});
test('duelo: cada quien defiende su sala y los regalos suman con tope', () => {
  const j = nuevo(); meter(j, ['ana', 'chef'], ['beto', 'medico']); const d = j.abrirDuelo().salas.map((x) => x.oficio), c = d.indexOf('chef'), m = 1 - c;
  j.comentar('ana', 'cocinar'); j.comentar('ana', String(m + 1)); assert.deepEqual([j.duelo.puntos[c], j.duelo.puntos[m]], [4, 0]); j.comentar('x1', String(m + 1)); assert.equal(j.duelo.puntos[m], 1); j.regalo('x1', 9999); assert.equal(j.duelo.puntos[m], 61);
  assert.equal(j.comentar('nuevo1', 'soy mecánico').tipo, 'cola'); const r = j.cerrarDuelo(); assert.deepEqual([r.gana, r.heroe], [m, 'x1']);
});
test('regalos con efecto fijo, y quien vuelve otro día tiene recompensa', () => {
  const j = nuevo(); meter(j, ['ana', 'chef']); j.vitales.campo = 5; let r = j.regalo('z1', 10); assert.deepEqual([r.efecto, r.oficio, j.vitales.campo], [2, 'campo', 25]); r = j.regalo('ana', 50); assert.deepEqual([r.efecto, j.placas.chef], [3, 'ana']); r = j.regalo('z1', 500); assert.equal(r.efecto, 4); assert.equal(j.regalo('z2', 1).efecto, 1);
  const k = nuevo({ fieles: [['fiel1', [3, '2020-1-1']]] }); k.comentar('fiel1', 'hola'); assert.deepEqual(k.volvieron, [{ usuario: 'fiel1', dias: 4 }]); assert.equal(k.siguiente().fiel, 9); k.comentar('fiel1', 'hola'); assert.equal(k.volvieron.length, 1); assert.equal(nuevo(JSON.parse(JSON.stringify(k.guardar()))).diasDe('fiel1'), 4);
});
test('pruebas: siempre tienen solución, no se repiten y ganan todos los que aciertan', () => {
  const ids = Object.keys(JUEGOS); for (let v = 0; v < 3; v++) assert.equal(new Set(ids.map(() => siguienteJuego())).size, ids.length);
  for (let i = 0; i < 40; i++) for (const id of ids) { const f = new Fiesta(id), v = JSON.stringify(f.ver()); assert.ok(!v.includes('"buena"') && !v.includes('"numero"'), id); if (f.opciones && f.buena !== undefined) { assert.ok(f.opciones[f.buena], id); assert.equal(new Set(f.opciones).size, f.opciones.length, id); f.abierta = true; f.jugar('a', 'ABCD'[f.buena].toLowerCase()); if (!/^\d$|^[🌀-🫿]/u.test(f.opciones[f.buena])) f.jugar('b', f.opciones[f.buena]); f.jugar('c', 'ABCD'[(f.buena + 1) % f.opciones.length]); const r = f.cerrar(); assert.ok(r.bien.includes('a') && !r.bien.includes('c'), id); } }
  const j = nuevo(); meter(j, ['ana', 'chef']); const f = j.abrirPrueba('cierto'); assert.equal(j.comentar('ana', 'a').tipo, 'nada'); f.abierta = true; for (const u of ['ana', 'x1', 'x2']) assert.equal(j.comentar(u, 'AB'[f.buena]).tipo, 'juega'); j.comentar('x3', 'AB'[1 - f.buena]); assert.equal(j.cola.length, 0);
  j.cerrarRonda(); const r = j.terminarPrueba(); assert.deepEqual(r.bien, ['ana', 'x1', 'x2']); assert.equal(j.pendientes.get('x1').bonus, 7); assert.equal(j.pendientes.has('x3'), false); assert.equal(j.clasificacion()[0].puntos, 4); assert.equal(j.comentar('x9', 'verdad').tipo, 'nada'); assert.equal(j.cola.length, 0);
});
test('puente, sargento, caja y carrera: rondas, caídas y final', () => {
  const p = new Fiesta('puente'); p.abierta = true; p.jugar('a', 'ab'[p.buena]); p.jugar('b', 'ab'[1 - p.buena]); let r = p.cerrar(); assert.deepEqual([r.bien, r.caen, r.fin], [['a'], 1, false]); p.abierta = true; assert.equal(p.jugar('b', 'a').tipo, 'nada'); p.jugar('a', 'ab'[1 - p.buena]); assert.ok(p.cerrar().fin);
  const s = new Fiesta('simon'); s.abierta = true; s.jugar('a', s.orden); s.jugar('b', s.orden.toLowerCase()); assert.equal(s.cerrar().bien.length, 2); s.vale = false; s.abierta = true; s.jugar('b', s.orden); r = s.cerrar(); assert.deepEqual(r.bien, ['a']);
  const c = new Fiesta('secreto'); c.abierta = true; c.numero = 40; c.jugar('a', 'el 20'); c.jugar('b', '70'); assert.deepEqual([c.de, c.a], [21, 69]); assert.ok(c.jugar('b', '40').fin); assert.deepEqual(c.cerrar().bien, ['b']);
  const t = new Fiesta('carrera'); t.abierta = true; for (let i = 0; i < 14; i++) { t.veces = new Map(); t.jugar('a', i ? 'b' : 'c'); } assert.equal(t.gano, 2); assert.deepEqual(t.cerrar().bien, ['a']);
});
test('todos tienen algo que hacer: fila, reto personal, objetivo, insignias y puntos sin regalos', () => {
  const j = nuevo(); meter(j, ['ana', 'chef']); const [w] = j.encargoFila; let r = j.comentar('x1', w.toLowerCase()); assert.equal(r.tipo, 'fila'); assert.equal(j.cola[0].bonus, 4); assert.equal(j.comentar('x1', w).tipo, 'aviso'); assert.equal(j.cola.length, 1); j.turno += 4; j.comentar('x1', j.encargoFila[0]); assert.equal(j.cola[0].bonus, 8);
  const p = j.residentes[0]; Object.assign(j.objetivo, { id: 'tareas', meta: 5, van: 0 }); for (let i = 0; i < 60; i++) { p.encargo = { i: 0, van: 0, reto: crearReto() }; p.ultima = 0; const e = j.encargoDe(p); assert.ok(j.comentar('ana', e.clave).cumplio, e.palabra); }
  assert.ok(j.medallas.some((m) => m.usuario === 'ana')); assert.ok(j.cumplidos.length); assert.match(j.insignias('ana'), /🏗️/); const antes = j.clasificacion()[0].puntos; j.regalo('ana', 1); j.regalo('rico', 5000); assert.ok(!j.hoy.has('rico')); assert.ok(j.clasificacion()[0].puntos <= antes + 3);
  const k = nuevo(JSON.parse(JSON.stringify(j.guardar()))); assert.equal(k.insignias('ana'), j.insignias('ana')); assert.equal(k.hoy.get('ana'), j.hoy.get('ana'));
});
test('una partida guardada con la versión anterior sigue funcionando', () => {
  const j = nuevo({ reservas: 50, turno: 9, fuera: 2, residentes: [{ usuario: 'ana', motivo: 'soy chef', oficio: 'chef', hechas: 2 }] }); assert.equal(j.vitales.chef, 60); assert.ok(j.gente()[0].palabra); assert.equal(j.estado().clima.id, 'nieve'); assert.equal(j.comentar('ana', 'cocinar').tipo, 'tarea');
});
test('expediciones y obras', () => {
  const j = nuevo(); meter(j, ['ana', 'guerra'], ['beto', 'chef']); assert.equal(j.comentar('ana', 'quiero explorar').tipo, 'explora'); assert.equal(j.comentar('beto', 'explorar').equipo, 2); assert.equal(j.comentar('beto', 'explorar').tipo, 'aviso'); assert.equal(j.volverExpedicion(), null); assert.ok(j.gente()[0].fuera);
  j.turno += 2; j.mejoras = ['radio']; const v = j.volverExpedicion(); assert.deepEqual([v.equipo, v.descubre, j.lugar], [['ana', 'beto'], 'BOSQUE', 1]); j.mejoras = []; j.obra = 104; assert.equal(j.terminarObra().id, 'estufa'); assert.equal(j.obra, 4); assert.equal(j.terminarObra(), null);
});
test('colecta: los regalos llenan mucho, pero también se completa gratis', () => {
  const j = nuevo(); meter(j, ['ana', 'chef'], ['beto', null]); let c = j.abrirColecta(); j.regalo('beto', 1); assert.equal(c.van, 5); assert.ok(!j.residentes[1].aprendiz); j.gustar(16); assert.equal(c.van, 7); j.comentar('fuera1', c.palabra); assert.equal(c.van, 8);
  c.van = c.meta; j.reservas = 50; const r = j.cerrarEmergencia(); assert.deepEqual([r.exito, r.heroe, j.reservas], [true, 'beto', 62]); j.abrirColecta(); j.cerrarEmergencia(); assert.equal(j.reservas, 62);
});
test('grupo en la puerta: nadie entra sin permiso del sargento', () => {
  const j = nuevo(); for (let i = 0; i < 8; i++) j.comentar('g' + i, i % 2 ? 'hola' : 'soy chef'); assert.ok(j.tocaGrupo()); const g = j.siguienteGrupo(); assert.equal(g.length, 6); assert.equal(j.residentes.length, 0); assert.equal(j.cola.length, 2);
  assert.equal(j.comentar('g0', 'no, hago sopa').tipo, 'grupo'); j.regalo('g1', 1); assert.equal(g[1].bonus, 15); assert.equal(j.cola.length, 2);
  j.resolver(pensar({ ...j.caso(true, g[0]), aFavor: 6 }), g[0]); assert.deepEqual(j.residentes.map((p) => p.usuario), ['g0']); assert.equal(j.comentar('g0', 'gracias'), null);
  for (const p of g.slice(1)) j.resolver({ accion: 'fuera' }, p); j.cerrarGrupo(); assert.equal(j.residentes.length, 1); assert.equal(j.turno, 1); assert.equal(j.fuera, 5); assert.ok(!j.tocaGrupo());
});
test('120 dentro, 20 por sala: se llena, y la pantalla no recibe secretos', () => {
  const j = nuevo(); for (let i = 0; i < 120; i++) meter(j, ['p' + i, 'chef']); j.comentar('tarde1', 'soy doctor'); j.siguiente(); assert.deepEqual(atender(j, 'entra', 'medico'), { dentro: false, lleno: true });
  assert.ok(!JSON.stringify([j.gente(), j.estado()]).includes('imitador')); for (const o of TODOS) assert.equal(j.residentes.filter((p) => p.oficio === o).length, 20); assert.equal(j.puestos().find((p) => p.oficio === 'chef').hay, 20);
});
test('equilibrio de los 30 días', () => {
  const DICE = [['soy mecánico', 'reviso el motor'], ['puedo entrar', 'por favor'], ['traigo comida', 'sí, para todos'], ['hola', ''], ['soy doctora', 'traigo vendas'], ['más dinero', 'tengo mucho'], ['soy chef', 'hago sopa'], ['mi mamá está dentro', 'se llama Rosa'], ['jaja', ''], ['sé cultivar papas', 'en macetas'], ['toco la guitarra', ''], ['soy policía', 'vigilo'], ['tengo frío', 'mucho']];
  const jugar = ({ atento, trabaja, ayuda, fila = false }) => { let g = 0, e = 0, n = 0, d = 0, q = 0, ne = 0, me = 0, hambre = 0, den = 0; const K = 200; for (let k = 0; k < K; k++) { const j = nuevo(); while (!j.acabo()) {
    if (fila && j.turno % 4) { for (let i = 0; i < 6; i++) j.comentar('u' + q++, 'soy yo'); for (const p of j.siguienteGrupo()) { [p.motivo, p.respuesta] = DICE[Math.floor(Math.random() * DICE.length)]; e += j.resolver(pensar(j.caso(true, p)), p).dentro; n++; } j.cerrarGrupo(); }
    else { j.comentar('u' + q++, 'xx'); const p = j.siguiente(), [m, r] = DICE[Math.floor(Math.random() * DICE.length)]; p.motivo = m; let v = pensar(j.caso()); if (v.accion === 'duda') { j.escuchar(); p.respuesta = r; v = pensar(j.caso(true)); }
    e += j.resolver(v).dentro; n++; } for (const x of j.residentes.slice(-4)) if (Math.random() < trabaja) { x.ultima = 0; j.comentar(x.usuario, { medico: 'curar', chef: 'cocinar', obrero: 'reparar', guerra: 'vigilar', campo: 'regar', musica: 'cantar' }[x.oficio]); }
    if (Math.random() < trabaja && j.residentes.length) j.comentar(j.residentes[0].usuario, 'explorar'); j.volverExpedicion(); j.terminarObra();
    if (j.tocaEmergencia()) { j.abrirEmergencia(); if (Math.random() < ayuda) j.emergencia.van = 999; j.cerrarEmergencia(); }
    if (j.tocaRecuento()) { j.abrirRecuento(); const raro = j.elenco.find((x) => /sombra|No |gruñe|reflejo/.test(x.detalle) && x.detalle !== 'Sombra normal'); if (atento && raro) j.comentar('v1', raro.usuario); j.expulsar(); j.recuento(); } }
    const f = j.terminar(); g += f.gano; d += f.dia; ne += f.necesarios; me += j.mejoras.length; hambre += f.hambre; den += f.dentro; } return { gana: Math.round(g / K * 100), entra: Math.round(e / n * 100), dia: Math.round(d / K), necesarios: Math.round(ne / K), obras: me / K, dentro: Math.round(den / K), hambre: Math.round(hambre / K * 100) }; };
  const a = jugar({ atento: true, trabaja: .35, ayuda: .85 }), b = jugar({ atento: false, trabaja: .1, ayuda: .4 }), c = jugar({ atento: false, trabaja: 0, ayuda: 0 }), lleno = jugar({ atento: true, trabaja: .35, ayuda: .85, fila: true });
  console.log(JSON.stringify({ a, b, c, lleno })); assert.ok(lleno.dentro > 70 && lleno.gana > 50); assert.ok(a.gana > 50 && a.gana < 97); assert.ok(a.gana > b.gana + 15); assert.ok(b.gana >= c.gana); assert.ok(a.entra > 25 && a.entra < 65);
});

test('leyes: se vota, se cumple al comentar y el resto del comentario sigue contando', () => {
  const j = nuevo(); assert.equal(j.abrirVotoLey().opciones.length, 2); j.comentar('a1', '1'); assert.ok(j.cerrarDecision().ley); assert.ok(j.leyActiva());
  j.ley = { ...LEYES[0], hasta: 99, van: 0, quien: new Map() }; assert.equal(j.comentar('b1', 'soy chef cuac').tipo, 'cola'); assert.equal(j.cola.at(-1).motivo, 'soy chef'); assert.equal(j.comentar('b1', 'CUAC').tipo, 'ley'); assert.equal(j.ley.van, 1); assert.equal(j.obedecen.length, 1);
  for (const l of LEYES) { j.ley = { ...l, hasta: 99, van: 0, quien: new Map() }; j.comentar('z' + l.id, `hola ${l.corto.toLowerCase()}`); assert.equal(j.ley.van, 1, l.id); }
  j.turno = 200; assert.equal(j.leyActiva(), null); assert.doesNotThrow(() => JSON.stringify(j.guardar()));
});
test('chistes: se escriben, se vota riendo y nadie se vota a sí mismo', () => {
  const j = nuevo(); j.abrirChistes(); assert.equal(j.comentar('a1', 'va un pingüino y se resbala').tipo, 'chiste'); j.comentar('b1', 'mi sopa tiene mucho frío'); assert.equal(j.comentar('c1', 'jajaja').tipo, 'nada');
  const l = j.elegirChistes(3); assert.equal(l.length, 2); j.chistes.actual = 'a1'; assert.equal(j.comentar('a1', 'jajaja').tipo, 'nada'); assert.equal(j.comentar('b1', 'jajaja').van, 1); j.comentar('b1', '😂😂'); j.comentar('c1', 'JAJA');
  const f = j.cerrarChistes(l); assert.equal(f.gana.usuario, 'a1'); assert.equal(f.gana.risas, 2); assert.equal(j.chistes, null);
});
test('impostor: la pista es verdadera, reduce sospechosos y se puede acusar a nadie', () => {
  for (let i = 0; i < 200; i++) { const j = nuevo(); meter(j, ['ana', 'chef'], ['beto', 'medico'], ['carla', 'obrero'], ['dario', 'guerra'], ['elena', 'campo']); j.residentes.forEach((p, k) => { p.imitador = k === i % 6; }); j.abrirRecuento(); const p = j.pista(), im = j.elenco.find((x) => x.imitador); if (im) { assert.ok(p.quedan.includes(im.usuario)); assert.ok(p.quedan.length < j.elenco.length); } else { assert.equal(p.quedan, null); assert.equal(j.comentar('x9', 'nadie').acusado, '@nadie'); assert.equal(j.expulsar(), null); j.recuento(); assert.equal(j.mejores()[0].usuario, 'x9'); } }
});
test('quién miente, quién lo dijo, noticias y hablar con el sargento', () => {
  const j = nuevo(); assert.equal(j.abrirPrueba('coartada').opciones.length, 3); j.fiesta = null; meter(j, ['ana', 'chef'], ['beto', 'medico'], ['carla', 'obrero'], ['dario', 'guerra']); j.residentes.forEach((p, i) => { p.motivo = 'traigo ' + i + ' latas de comida'; });
  for (let i = 0; i < 60; i++) { const f = j.abrirPrueba('quien'); assert.equal(f.id, 'quien'); assert.ok(f.pregunta.includes(j.residentes.find((p) => p.usuario === f.opciones[f.buena]).motivo)); const c = j.abrirPrueba('coartada'); assert.equal(new Set(c.opciones).size, 3); assert.ok(!JSON.stringify(c.ver()).includes('buena')); assert.equal(CASOS.find((x) => x[0] === c.pregunta)[1], c.escena.lista[c.buena][1]); j.fiesta = null; }
  for (let i = 0; i < 40; i++) { const n = j.noticias(); assert.equal(n.length, 3); assert.doesNotMatch(JSON.stringify(n), /undefined|null|NaN|false/); }
  assert.ok(j.residentes.every((p) => p.apodo)); assert.equal(j.comentar('ana', 'morsa burlate de mi').tipo, 'aviso'); assert.equal(j.consultas[0].burla, true); assert.equal(j.comentar('nuevo1', 'hola sargento soy chef').tipo, 'cola'); assert.match(burlar('ana'), /ana/);
});
