// Espectadores inventados para probar el juego sin estar en directo.
import { elegir as al } from './contenido.js';
const NOMBRES = ['luna', 'pepe', 'gatito', 'sol', 'nico', 'vale', 'max', 'iris', 'leo', 'cami', 'tomi', 'fer', 'dani', 'ale', 'santi', 'mía', 'bruno', 'abril', 'teo', 'juli', 'rocco', 'nina', 'gael', 'zoe'].map((n) => `${n}_demo`);
const MOTIVOS = ['traigo comida en latada y mucho mas', 'más dinero', 'traigo a una farmacia', '¿cuántos días faltan?', 'tengo un bebé y mucho frío', 'soy mecanioc', 'jajaja', 'traigo agua y mantas', 'mi hermana está ahí dentro', '¿quién eres?', 'soy doctora y curo con abrazos', 'soy chef y hago tacos', 'puedo entrar', 'mi abuela está dentro', 'hola', 'toco la guitarra', 'soy granjero y traigo semillas', 'soy soldado y sé hacer guardia', 'tengo mucho frío', 'sé contar chistes', 'soy electricista', 'hago pizza sin horno', 'vengo de muy lejos', 'solo quiero dormir', 'sé programar robots'];
const RESPUESTAS = ['primero reviso el filtro y luego la batería', 'con dos papas hago un puré para todos', 'pues no sé', 'les canto una de cuna y listo', 'me quedo despierto con café toda la noche', 'traigo vendas y una sopa caliente'];
const R = Number(process.env.RITMO) || 1;
const cada = (f, ms) => setInterval(f, ms / R);
export function iniciarDemo({ alComentar, alRegalar, alSeguir, alGustar, alUnirse }, juego) {
  console.log('MODO DEMO: el chat es simulado.');
  cada(() => alUnirse(al(NOMBRES)), 5000);
  cada(() => { if (juego.cola.length < 4) alComentar(al(NOMBRES), al(MOTIVOS)); }, 6000);
  cada(() => {
    if (juego.acusaciones) alComentar(al(NOMBRES), juego.elenco[0] ? al(juego.elenco).usuario : 'nadie');
    else if (juego.escucha) Math.random() < .3 ? alComentar(juego.ventana.usuario, al(RESPUESTAS)) : alComentar(al(NOMBRES), al(['sí, que entre', 'no, miente', 'dale']));
  }, 1500);
  cada(() => alRegalar(al(NOMBRES), al([1, 1, 1, 10, 50, 200])), 70000);
  cada(() => alSeguir(al(NOMBRES)), 15000);
  cada(() => alGustar(3 + Math.floor(Math.random() * 9)), 1000);
}
