# Refugio 9: juego para TikTok LIVE

Es de noche y nieva. La gente del chat pide entrar al refugio, pero algunos son **Imitadores**. El Sargento Morsa interroga, la perra Chispa olfatea y **el chat vota**.

## Cómo se juega
1. El espectador escribe por qué debe entrar. Sale en pantalla con su propio muñeco, vestido según lo que escribió (chef, médico, granjero…).
2. El sargento lo interroga y aparecen tres pistas. Una pista rara puede ser casualidad; dos, mala señal.
3. El chat escribe **1** (entra) o **2** (fuera). El empate lo decide el sargento.
4. Si queda fuera, se sabe la verdad al momento. Si entra, **nadie la sabe hasta el recuento**.
5. **Recuento** cada 4 turnos: se apaga la luz. Cada Imitador que esté dentro hace desaparecer a un humano y queda al descubierto.
6. **Apagón** dos veces por noche: el chat llena una barra de likes o se cuela una criatura.
7. A las 06:00 hacen falta suficientes humanos para pasar a la noche siguiente, que es más difícil.

Quien vota bien sube a **Mejor ojo**, gratis. Quién es Imitador se sortea: no depende de la persona ni de lo que escriba.

| Regalo | Efecto |
|---|---|
| 1+ monedas | Adelanta un puesto por moneda |
| 30+ | Escáner: una pista más para todos |
| 100+ | Pasa el primero |
| 200+ | Guardia de honor: su voto vale 3 durante 6 turnos |
| Seguir | Adelanta 3 puestos |
| Likes | Energía. Con menos del 25 % falta una pista |

## Ponerlo en marcha (Windows)
1. Instala [Node.js LTS](https://nodejs.org/es/download).
2. Abre `probar-demo.bat`. Se abre el juego con un chat simulado.
3. Abre `iniciar.bat`. La primera vez aparece `.env`: escribe tu usuario de TikTok y, si quieres diálogos inventados por la IA, tu clave de Claude. Guarda y cierra.
4. **Haz un clic sobre el juego** para activar las voces. No minimices su ventana; otra ventana sí puede taparla.
5. En TikTok LIVE Studio: escena vertical de 1080×1920, captura de la ventana «Refugio 9» y audio del escritorio.
6. Inicia el directo. El juego se conecta solo; reintenta cada 30 segundos.

Si nadie escribe, llegan vecinos del bosque para que el directo no se pare.

## Ajustes y moderación
- Tiempos, dificultad, regalos y palabras prohibidas: `config.json`.
- Para expulsar a alguien, escribe `bloquear usuario` en la ventana negra.
- Comprobar las reglas: `npm test`.
