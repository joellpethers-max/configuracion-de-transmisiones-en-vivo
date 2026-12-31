# El Tomatazo: club de comedia para TikTok LIVE

El público escribe un chiste, sube al escenario con su propio personaje y el chat decide: risas u abucheo. Si abuchean, tomates y trampilla.

## Abrirlo
Doble clic en `iniciar.bat`. Usa el mismo usuario (`.env`) y las mismas piezas que `refugio-9`, así que esa carpeta tiene que estar al lado. Para probar sin TikTok: `probar-demo.bat` (ese público es inventado y solo sale ahí).
En LIVE Studio: captura de la ventana **El Tomatazo** en vertical 1080×1920 y **audio del escritorio**.

## Qué escribe la gente
| Escriben | Pasa |
|---|---|
| `CHISTE` y su chiste | Suben a contarlo, con voz y personaje propios |
| `YO` | Suben con un chiste prestado de la casa |
| `JAJA` o `BUU` | Risas o tomates. Un voto por persona, y nadie se vota a sí mismo |
| 🍅 | Cada tomate del comentario le da en la cara a quien actúa. Cada 20, tomate gigante |
| 😂 🤣 | Cada carita le rebota en la cabeza y por el escenario. Cada 20, lluvia de risas |
| `QUÉMAME` | Doña Carcajada se burla de su personaje (del dibujo, nunca de la persona) |
| `LOOK` | Cambian de personaje |

Cada pocos números hay **Termina la frase** o un **duelo**. Cada 10 números se corona a la persona más graciosa y entra en el muro de la fama.
Los regalos son solo espectáculo (flores, confeti, fuegos): no dan ventaja ni premio.

## Clips
Se graban solos en `Vídeos\Clips El Tomatazo`: vertical, con subtítulos, voz y risas. Se guardan los números con 2 risas o más, los tomatazos y las burlas, hasta 40 por noche (quedan los mejores). `textos para publicar.txt` trae una frase para cada uno. **Se graba todo lo que suene en el ordenador**: no pongas música ajena.

## Ventana negra
`saltar` corta el número. `bloquear nombre` echa a alguien. Los chistes se filtran, pero escucha siempre: algo puede colarse.

## Cambiar cosas
`config.json` (tiempos, clips, regalos, palabras prohibidas) y `contenido.js` (chistes, frases, burlas). Pruebas: `npm test`.
