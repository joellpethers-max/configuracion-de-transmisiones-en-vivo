# Refugio 9: juego para TikTok LIVE

Quedan 30 días de nieve y quien siga fuera no lo cuenta. La gente del chat pide entrar al búnker, y el Sargento Morsa solo abre a quien sirva para sobrevivir… o traiga una excusa muy buena. **Es gratis: no usa claves de pago.**

## Cómo se juega
1. El espectador escribe por qué debería entrar: qué sabe hacer, qué trae o qué le pasa. Sale su muñeco con el nombre que se ve en el chat y el juego lee su comentario en voz alta.
2. El sargento le contesta. Si duda o desconfía, pregunta, y la persona tiene 13 segundos para responder en el chat. Los demás opinan **sí** o **no**. Quien contesta tarde pasa el siguiente.
3. El sargento puntúa de 0 a 100. Con 62 o más, entra. Se fija en los puestos que faltan (medicina, cocina, reparación, defensa, cultivo y ánimo), en lo que traen, en las excusas y en si cambian de versión.
4. Cada persona atendida es **un día**. Cada día se gastan **reservas**; las suben la gente útil y quien trae comida, agua o medicinas. Si llegan a cero, se acaba.
5. **Recuento** cada 6 días: uno puede ser un Imitador. El chat escribe el **nombre** de quien sospecha y el más acusado sale. Un Imitador descubierto devuelve comida; uno que se quede roba reservas y se lleva a alguien.
6. **Apagón** los días 9 y 21: el chat llena una barra de likes o se cuela una criatura.
7. El día 30 salen los nombres de los supervivientes y empieza otro invierno.

El juego reacciona a los comentarios reales. Si nadie escribe, el sargento llama a la gente y, tras 75 segundos en silencio, aparece **un** personaje simulado. Quién es Imitador se sortea: no depende de lo que escriba la persona.

| Regalo | Efecto |
|---|---|
| 1+ monedas | +15 puntos y adelanta 5 puestos |
| 10+ | +30 puntos y pasa el primero |
| 50+ | +45 puntos y pasa el primero |
| 200+ | +60 puntos, pasa el primero y nadie se lo lleva en el recuento |
| Seguir | +5 puntos y adelanta 3 puestos |
| Regalo de quien ya está dentro | +8 de reservas para todos |

## Ponerlo en marcha (Windows)
1. Instala [Node.js LTS](https://nodejs.org/es/download).
2. Abre `probar-demo.bat`: el juego con un chat simulado.
3. Abre `iniciar.bat`. La primera vez aparece `.env`: escribe tu usuario de TikTok, guarda y cierra.
4. No minimices la ventana del juego; otra ventana sí puede taparla.
5. En TikTok LIVE Studio: escena vertical, captura de la ventana «Refugio 9», audio del escritorio, y **720p a 30 cuadros** si tu ordenador va justo.
6. Inicia el directo. El juego se conecta solo; lo intenta cada 15 segundos.

## Ajustes y moderación
- Tiempos, dificultad, regalos y palabras prohibidas: `config.json`. Para que entre menos gente, sube `notaMinima`.
- Frases, oficios, objetos y excusas que entiende el sargento: `contenido.js`.
- Para expulsar a alguien, escribe `bloquear nombre` en la ventana negra.
- Arriba a la izquierda pone 🟢 CHAT cuando está conectado al directo. Si algo falla, mira `registro.txt`.
- No cierres la ventana negra: es el motor. Si se para, vuelve a arrancar solo.
- Comprobar las reglas: `npm test`.
