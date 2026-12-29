# Refugio 9: juego para TikTok LIVE

Es de noche y nieva. La gente del chat pide entrar al refugio, pero algunos son **Imitadores**. El Sargento Morsa interroga, la perra Chispa olfatea y **el chat vota**.

## Cómo se juega
1. El espectador escribe qué sabe hacer. Sale su muñeco y el juego lee su comentario en voz alta.
2. El Sargento Morsa le hace una pregunta. La persona contesta en el chat y los demás opinan **sí** o **no**.
3. El sargento puntúa de 0 a 100 lo útil que es para la tripulación. Con 60 o más, entra. Hay seis puestos: medicina, cocina, reparación, defensa, cultivo y ánimo. La pantalla dice cuáles faltan.
4. A quien rechaza le explica por qué, y puede intentarlo otra vez.
5. **Recuento** cada 4 turnos: uno puede ser un Imitador. El chat escribe el **nombre** de quien sospecha y el más acusado sale. Si queda un Imitador, desaparece un humano.
6. **Apagón** dos veces por noche: el chat llena una barra de likes o se cuela una criatura.
7. A las 06:00 hacen falta suficientes puestos cubiertos para pasar a la noche siguiente.

Si no hay nadie en la fila, el sargento llama por su nombre a quien acaba de entrar al directo. Quién es Imitador se sortea: no depende de la persona ni de lo que escriba.

**Con clave de Claude** la IA lee los comentarios, pregunta y decide. **Sin clave** lo hacen reglas incluidas: reconocen oficios y palabras, pero no entienden todo lo que se escribe.

| Regalo | Efecto |
|---|---|
| 1+ monedas | Adelanta un puesto por moneda |
| 30+ | Carta de recomendación: +15 puntos |
| 100+ | Pasa el primero |
| 200+ | Pasa el primero y nadie se lo lleva en el recuento |
| Seguir | Adelanta 3 puestos |

## Ponerlo en marcha (Windows)
1. Instala [Node.js LTS](https://nodejs.org/es/download).
2. Abre `probar-demo.bat`. Se abre el juego con un chat simulado.
3. Abre `iniciar.bat`. La primera vez aparece `.env`: escribe tu usuario de TikTok y, si quieres diálogos inventados por la IA, tu clave de Claude. Guarda y cierra.
4. **Haz un clic sobre el juego** para activar las voces. No minimices su ventana; otra ventana sí puede taparla.
5. En TikTok LIVE Studio: escena vertical de 1080×1920, captura de la ventana «Refugio 9» y audio del escritorio.
6. Inicia el directo. El juego se conecta solo; reintenta cada 20 segundos.

Si nadie escribe, llegan vecinos del bosque para que el directo no se pare.

## Ajustes y moderación
- Tiempos, dificultad, regalos y palabras prohibidas: `config.json`.
- Para expulsar a alguien, escribe `bloquear usuario` en la ventana negra.
- Si algo falla, mira `registro.txt`. Arriba a la izquierda del juego pone 🟢 CHAT cuando está conectado al directo.
- No cierres la ventana negra: es el motor. Si se para, vuelve a arrancar solo.
- Comprobar las reglas: `npm test`.
