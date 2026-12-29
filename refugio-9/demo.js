// Espectadores inventados para probar el juego sin estar en directo.
import { elegir as al } from './contenido.js';
const NOMBRES = ['luna', 'pepe', 'gatito', 'sol', 'nico', 'vale', 'max', 'iris', 'leo', 'cami', 'tomi', 'fer', 'dani', 'ale', 'santi', 'mía', 'bruno', 'abril', 'teo', 'juli', 'rocco', 'nina', 'gael', 'zoe'].map((n) => `${n}_demo`);
const MOTIVOS = ['soy doctora y curo con abrazos', 'soy chef y hago tacos', 'puedo entrar', 'mi abuela está dentro', 'hola', 'toco la guitarra', 'soy granjero y traigo semillas', 'soy soldado y sé hacer guardia', 'tengo mucho frío', 'sé contar chistes', 'soy electricista', 'hago pizza sin horno', 'vengo de muy lejos', 'solo quiero dormir', 'sé programar robots'];
const RESPUESTAS = ['primero reviso el filtro y luego la batería', 'con dos papas hago un puré para todos', 'pues no sé', 'les canto una de cuna y listo', 'me quedo despierto con café toda la noche', 'traigo vendas y una sopa caliente'];
export function iniciarDemo({ alComentar, alRegalar, alSeguir, alGustar, alUnirse }, juego) {
  console.log('MODO DEMO: el chat es simulado.');
  setInterval(() => alUnirse(al(NOMBRES)), 5000);
  setInterval(() => { if (juego.cola.length < 4) alComentar(al(NOMBRES), al(MOTIVOS)); }, 6000);
  setInterval(() => {
    if (juego.acusaciones) alComentar(al(NOMBRES), juego.elenco[0] ? al(juego.elenco).usuario : 'nadie');
    else if (juego.escucha) Math.random() < .3 ? alComentar(juego.ventana.usuario, al(RESPUESTAS)) : alComentar(al(NOMBRES), al(['sí, que entre', 'no, miente', 'dale']));
  }, 1500);
  setInterval(() => alRegalar(al(NOMBRES), al([1, 1, 5, 30, 100, 200])), 25000);
  setInterval(() => alSeguir(al(NOMBRES)), 15000);
  setInterval(() => alGustar(3 + Math.floor(Math.random() * 9)), 1000);
}
