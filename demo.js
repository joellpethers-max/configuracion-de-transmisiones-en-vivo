// Espectadores inventados para probar el juego sin estar en directo.
import { elegir as al } from './contenido.js';
const NOMBRES = ['luna', 'pepe', 'gatito', 'sol', 'nico', 'vale', 'max', 'iris', 'leo', 'cami', 'tomi', 'fer', 'dani', 'ale', 'santi', 'mía', 'bruno', 'abril', 'teo', 'juli'].map((n) => `${n}_demo`);
const MOTIVOS = ['soy taquero y llevo la salsa secreta de mi tía', 'soy doctora y curo con abrazos', 'vamooooos', 'sé reparar motores con cinta adhesiva', 'porque sí',
  'mi abuela me enseñó a cocinar para 40 personas', 'soy ingeniero mecánico', 'tengo wifi', 'quiero ver el espacio', 'cuento chistes malos pero muchos', 'soy granjero y traigo semillas',
  'déjame pasar porfa', 'soy veterinario de dinosaurios', 'bailo cuando hay turbulencias', 'soy electricista y no me da miedo la luz', 'toco la guitarra con los pies', 'sé hacer pizza sin gravedad'];
const PLANES = ['cantarle una canción de cuna', 'ofrecerle un taco a cambio de paz', 'decirle que su mamá lo está buscando', 'distraerlo con videos de gatitos', 'nombrarlo empleado del mes', 'hacerle un contrato con vacaciones', 'apagar y encender la nave'];
const CHARLA = ['¡hola chat!', 'a bailar todos', 'saltemos', 'qué vista más linda', '¿quién cocina hoy?', 'hola mamá, estoy en la nave'];
export function iniciarDemo({ alComentar, alRegalar, alSeguir, alGustar }, fase) {
  console.log('MODO DEMO: el chat es simulado.');
  const hablar = () => {
    const f = fase();
    alComentar(al(NOMBRES), f === 'crisis' ? al(PLANES) : f === 'voto' ? al(['1', '1', '2']) : al(Math.random() < 0.6 ? MOTIVOS : CHARLA));
  };
  for (let i = 0; i < 6; i++) alComentar(al(NOMBRES), al(MOTIVOS));
  setInterval(hablar, 900);
  setInterval(() => alRegalar(al(NOMBRES), al([1, 1, 5, 30, 100, 200])), 13000);
  setInterval(() => alSeguir(al(NOMBRES)), 9000);
  setInterval(() => alGustar(5 + Math.floor(Math.random() * 15)), 1000);
}
