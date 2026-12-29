// Misiones: retos que se resuelven escribiendo en el chat. Cada una pertenece a una sala.
import { elegir, mezclar } from './contenido.js';
const simple = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9ñ]+/g, ' ').trim();
const n = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const palabra = (p) => (t) => ` ${simple(t)} `.includes(` ${simple(p)} `);
const numero = (x) => (t) => (simple(t).match(/\d+/g) ?? []).includes(String(x));
const revuelta = (p) => { let r = p; while (r === p) r = mezclar([...p]).join(''); return [...r].join(' ').toUpperCase(); };

const LETRAS = { medico: ['venda', 'jarabe', 'fiebre', 'pastilla', 'doctor', 'corazon'], chef: ['sopa', 'tomate', 'cuchara', 'cebolla', 'arroz', 'tortilla'], obrero: ['martillo', 'tornillo', 'cable', 'motor', 'tuerca', 'pinza'], guerra: ['linterna', 'valla', 'radio', 'lobo', 'escudo', 'nieve'], campo: ['semilla', 'huerto', 'tierra', 'maiz', 'gallina', 'papa'], musica: ['guitarra', 'cancion', 'fiesta', 'chiste', 'tambor', 'baile'] };
const INGREDIENTES = 'ajo,arroz,apio,atun,aceite,aceituna,agua,aguacate,azucar,banana,brocoli,calabaza,camaron,canela,carne,cebolla,cerdo,champiñon,chile,chocolate,choclo,cilantro,crema,durazno,elote,espinaca,fideo,fideos,fresa,frijol,frijoles,garbanzo,huevo,huevos,jamon,leche,lechuga,lenteja,lentejas,limon,maiz,mango,mantequilla,manzana,mayonesa,miel,mostaza,naranja,oregano,pan,papa,papas,pasta,pepino,pera,perejil,pescado,pimienta,pimiento,piña,platano,pollo,queso,sal,salchicha,salmon,sandia,tocino,tomate,trigo,uva,vinagre,yogur,yuca,zanahoria,zapallo'.split(',');
const ADIVINANZAS = [
  ['Blanca por dentro, verde por fuera. Si quieres que te lo diga, espera.', ['pera']], ['Oro parece, plata no es. ¿Qué es?', ['platano', 'banana']], ['Tiene agujas y no pincha. ¿Qué es?', ['reloj']], ['Cuanto más seca, más mojada. ¿Qué es?', ['toalla']],
  ['Tiene dientes y no come. ¿Qué es?', ['peine', 'ajo']], ['Vuela sin alas y llora sin ojos. ¿Qué es?', ['nube']], ['Cuanto más le quitas, más grande es.', ['agujero', 'hoyo', 'hueco', 'pozo']], ['Tiene patas y no camina. ¿Qué es?', ['mesa', 'silla', 'cama']],
  ['Todos la pisan y ella no se queja. Es blanca y fría.', ['nieve']], ['Sube cuando llueve y no es el agua.', ['paraguas']], ['Tiene hojas y no es árbol. ¿Qué es?', ['libro', 'cuaderno']], ['Tiene cuello y no tiene cabeza. ¿Qué es?', ['botella', 'camisa']],
  ['¿Qué se rompe al decir su nombre?', ['silencio']], ['De noche salen y de día se van. Brillan mucho.', ['estrellas', 'estrella']],
];
const uno = (l) => (t) => l.some((p) => palabra(p)(t));

const RETOS = {
  medico: [() => { const g = n(37, 41); return { titulo: 'TERMÓMETRO', reto: `El paciente tiene ${g} grados y sube 2 más. ¿Cuántos tiene?`, ok: numero(g + 2), respuesta: String(g + 2) }; }],
  chef: [() => { const l = elegir(['a', 'c', 'p', 'm', 't', 's', 'l']), v = INGREDIENTES.filter((x) => x[0] === l); return { titulo: 'SOPA DEL DÍA', reto: `Falta un ingrediente que empiece por ${l.toUpperCase()}. ¿Cuál?`, ok: uno(v), respuesta: elegir(v) }; },
    () => { const a = n(2, 6), b = n(2, 5); return { titulo: 'REPARTIR LATAS', reto: `${a * b} latas para ${b} personas. ¿Cuántas a cada una?`, ok: numero(a), respuesta: String(a) }; }],
  obrero: [() => { const c = String(n(1023, 9876)); return { titulo: 'CÓDIGO DEL GENERADOR', reto: `Copia el código para encenderlo:  ${c}`, ok: numero(c), respuesta: c }; },
    () => { const c = elegir(['rojo', 'azul', 'verde', 'negro']), o = mezclar(['rojo', 'azul', 'verde', 'negro'].filter((x) => x !== c)); return { titulo: 'CORTAR EL CABLE', reto: `No es el ${o[0]}, ni el ${o[1]}, ni el ${o[2]}. Hay rojo, azul, verde y negro. ¿Cuál es?`, ok: palabra(c), respuesta: c }; }],
  guerra: [() => { const c = n(4, 11), l = mezclar([...Array(c).fill('🐺'), ...Array(n(2, 5)).fill('🌲')]).join(''); return { titulo: 'VIGILANCIA', reto: `¿Cuántos lobos hay?  ${l}`, ok: numero(c), respuesta: String(c) }; },
    () => { const p = elegir(['nieve', 'fuego', 'chispa', 'bigote', 'refugio']); return { titulo: 'CONTRASEÑA', reto: `Alguien llama. Di la contraseña al revés: ${[...p].reverse().join('').toUpperCase()}`, ok: palabra(p), respuesta: p }; }],
  campo: [() => { const a = n(3, 7), b = n(2, 6); return { titulo: 'SEMBRAR', reto: `${a} filas de ${b} semillas. ¿Cuántas semillas son?`, ok: numero(a * b), respuesta: String(a * b) }; },
    () => { const a = n(12, 24), b = n(3, 9); return { titulo: 'COSECHA', reto: `Había ${a} tomates y Chispa se comió ${b}. ¿Cuántos quedan?`, ok: numero(a - b), respuesta: String(a - b) }; }],
  musica: [() => { const [reto, r] = elegir(ADIVINANZAS); return { titulo: 'ADIVINANZA', reto, ok: uno(r), respuesta: r[0] }; }, () => { const [reto, r] = elegir(ADIVINANZAS); return { titulo: 'ADIVINANZA', reto, ok: uno(r), respuesta: r[0] }; }],
};
const recientes = [];
export function crearMision(salas = Object.keys(RETOS)) {
  let m, oficio;
  for (let i = 0; i < 12; i++) {
    oficio = elegir(salas);
    const p = elegir(LETRAS[oficio]);
    m = Math.random() < .35 ? { titulo: 'LETRAS REVUELTAS', reto: `Ordena las letras:  ${revuelta(p)}`, ok: palabra(p), respuesta: p } : elegir(RETOS[oficio])();
    if (!recientes.includes(m.reto) && recientes.at(-1)?.split(' ')[0] !== m.reto.split(' ')[0]) break;
  }
  recientes.push(m.reto); if (recientes.length > 12) recientes.shift();
  return { oficio, ...m };
}
