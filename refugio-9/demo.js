// Espectadores inventados para probar el juego sin estar en directo.
import { elegir as al } from './contenido.js';
const NOMBRES = ['luna', 'pepe', 'gatito', 'sol', 'nico', 'vale', 'max', 'iris', 'leo', 'cami', 'tomi', 'fer', 'dani', 'ale', 'santi', 'mía', 'bruno', 'abril', 'teo', 'juli', 'rocco', 'nina', 'gael', 'zoe'].map((n) => `${n}_demo`);
const MOTIVOS = ['soy doctora y curo con abrazos', 'soy chef y hago tacos', 'soy mecánico, arreglo el generador', 'mi abuela está dentro', 'tengo mucho frío', 'toco la guitarra', 'soy granjero y traigo semillas', 'soy soldado y sé hacer guardia',
  'traigo mi perro', 'sé contar chistes', 'soy electricista', 'hago pizza sin horno', 'vengo de muy lejos', 'soy profe de historia', 'solo quiero dormir', 'sé programar robots'];
export function iniciarDemo({ alComentar, alRegalar, alSeguir, alGustar }, votando) {
  console.log('MODO DEMO: el chat es simulado.');
  for (let i = 0; i < 6; i++) alComentar(al(NOMBRES), al(MOTIVOS));
  setInterval(() => alComentar(al(NOMBRES), votando() && Math.random() < .85 ? al(['1', '1', '2']) : al(MOTIVOS)), 450);
  setInterval(() => alRegalar(al(NOMBRES), al([1, 1, 5, 30, 30, 100, 200])), 15000);
  setInterval(() => alSeguir(al(NOMBRES)), 9000);
  setInterval(() => alGustar(3 + Math.floor(Math.random() * 9)), 1000);
}
