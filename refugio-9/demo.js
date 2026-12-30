// Espectadores inventados para probar el juego sin estar en directo.
import { elegir as al, SALAS } from './contenido.js';
const NOMBRES = [...'ana,beto,caro,dario,elena,fabi,gonza,hugo,ines,jorge,karla,lucho,mora,nahuel,olga,pablo,quique,rita,sergio,tania,uma,victor,wanda,ximena,yago'.split(','), 'luna', 'pepe', 'gatito', 'sol', 'nico', 'vale', 'max', 'iris', 'leo', 'cami', 'tomi', 'fer', 'dani', 'ale', 'santi', 'mía', 'bruno', 'abril', 'teo', 'juli', 'rocco', 'nina', 'gael', 'zoe'].flatMap((n) => ['', 2, 3, 4, 5, 6].map((k) => `${n}${k}_demo`));
const MOTIVOS = ['traigo comida en latada y mucho mas', 'más dinero', 'traigo a una farmacia', '¿cuántos días faltan?', 'tengo un bebé y mucho frío', 'soy mecanioc', 'jajaja', 'traigo agua y mantas', 'mi hermana está ahí dentro', '¿quién eres?', 'soy doctora y curo con abrazos', 'soy chef y hago tacos', 'puedo entrar', 'mi abuela está dentro', 'hola', 'toco la guitarra', 'soy granjero y traigo semillas', 'soy soldado y sé hacer guardia', 'tengo mucho frío', 'sé contar chistes', 'soy electricista', 'hago pizza sin horno', 'vengo de muy lejos', 'solo quiero dormir', 'sé programar robots'];
const RESPUESTAS = ['primero reviso el filtro y luego la batería', 'con dos papas hago un puré para todos', 'pues no sé', 'les canto una de cuna y listo', 'me quedo despierto con café toda la noche', 'traigo vendas y una sopa caliente'];
const R = Number(process.env.RITMO) || 1;
const cada = (f, ms) => setInterval(f, ms / R);
const clave = (e) => e.clave ?? e.palabra;
export function iniciarDemo({ alComentar, alRegalar, alSeguir, alGustar, alUnirse, alCompartir }, juego) {
  console.log('MODO DEMO: el chat es simulado.');
  cada(() => alUnirse(al(NOMBRES)), 5000);
  cada(() => { if (juego.cola.length < 14) alComentar(al(NOMBRES), al(MOTIVOS)); }, 2500);
  cada(() => {
    if (juego.emergencia) { alComentar(al(NOMBRES), juego.emergencia.palabra); if (juego.emergencia.colecta && Math.random() < .12) alRegalar(juego.residentes.length ? al(juego.residentes).usuario : al(NOMBRES), al([1, 5, 10])); return alGustar(5); }
    if (juego.grupo.length) for (const p of juego.grupo) if (!p.respuesta && Math.random() < .25) alComentar(p.usuario, al([...MOTIVOS, ...RESPUESTAS]));
    if (juego.residentes.length && Math.random() < .5) { const p = al(juego.residentes); alComentar(p.usuario, al([clave(juego.encargoDe(p)), clave(juego.encargoDe(p)), SALAS[p.oficio].verbo, 'explorar', 'mi tarea', 'qué rico huele', 'tengo sueño jaja'])); }
    if (juego.mision && Math.random() < .2) alComentar(al(NOMBRES), juego.mision.respuesta);
    if (juego.chistes) for (let i = 0; i < 3; i++) alComentar(al(NOMBRES), juego.chistes.actual ? al(['jaja', 'jajaja', '😂', 'qué malo']) : al(['va un pingüino y se resbala con su sombra', 'qué hace una papa en la nieve, papa helada', 'mi sopa tiene frío y le puse bufanda']));
    if (juego.ley && Math.random() < .5) alComentar(al(NOMBRES), `hola ${juego.ley.corto.toLowerCase()}`);
    if (Math.random() < .03) alComentar(al(NOMBRES), al(['morsa búrlate de mí', 'sargento qué comes?', 'morsa cuéntame un chiste']));
    if (juego.decision) alComentar(al(NOMBRES), al(['1', '2', '1']));
    if (juego.acusaciones) alComentar(al(NOMBRES), juego.elenco[0] ? al(juego.elenco).usuario : 'nadie');
    else if (juego.escucha) Math.random() < .3 ? alComentar(juego.ventana.usuario, al(RESPUESTAS)) : alComentar(al(NOMBRES), al(['sí, que entre', 'no, miente', 'dale']));
  }, 1500);
  cada(() => alRegalar(al(NOMBRES), al([1, 1, 1, 10, 50, 200])), 70000);
  cada(() => alCompartir(al(NOMBRES)), 40000);
  cada(() => { if (juego.duelo) for (let i = 0; i < 2; i++) { const p = juego.residentes.length && Math.random() < .5 ? al(juego.residentes) : null; alComentar(p ? p.usuario : al(NOMBRES), p ? clave(juego.encargoDe(p)) : al(['1', '2'])); } }, 900);
  cada(() => { const f = juego.fiesta; if (!f?.abierta) return; for (let i = 0; i < 3; i++) { const u = f.vivos?.size ? al([...f.vivos]) : juego.residentes.length && Math.random() < .5 ? al(juego.residentes).usuario : al(NOMBRES); alComentar(u, f.id === 'secreto' ? String(f.de + Math.floor(Math.random() * (f.a - f.de + 1))) : f.id === 'simon' ? (f.vale || Math.random() < .2 ? f.orden : 'jajaja') : f.buena != null && Math.random() < .55 ? 'ABCD'[f.buena] : 'ABCD'[Math.floor(Math.random() * f.opciones.length)]); } }, 500);
  cada(() => { if (juego.cola.length < 14) alComentar(al(NOMBRES), juego.encargoFila[0]); }, 9000);
  cada(() => alSeguir(al(NOMBRES)), 15000);
  cada(() => alGustar(3 + Math.floor(Math.random() * 9)), 1000);
}
