# El Tomatazo: club de comedia para TikTok LIVE

El público escribe un chiste, sube al escenario con su propio personaje y el chat decide: risas u abucheo. Si abuchean, tomates y trampilla.

## Abrirlo
Doble clic en `iniciar.bat`. Usa el mismo usuario (`.env`) y las mismas piezas que `refugio-9`, así que esa carpeta tiene que estar al lado. Para probar sin TikTok: `probar-demo.bat` (ese público es inventado y solo sale ahí).
En LIVE Studio: captura de la ventana **El Tomatazo** en vertical 1080×1920 y **audio del escritorio**.

## Qué escribe la gente
| Escriben | Pasa |
|---|---|
| Su chiste, tal cual | Suben solos a contarlo, con voz y personaje propios. Si escriben solo la pregunta, el club les pide el final |
| `DUELO` | Retan a quien acepte escribiendo `DUELO`. Sin rival en 45 s, suben solos |
| `PUNTOS` | Ven sus puntos: votar 1, terminar la frase 3, cada risa 5, subir 10, ganar duelo 30. Quien más tenga se lleva la corona cada 10 números |
| `AYUDA` o "¿cómo se juega?" | Sale el cartel con las reglas |
| `YO` | Suben con un chiste prestado de la casa |
| `JAJA` o `BUU` | Risas o tomates. Un voto por persona, y nadie se vota a sí mismo |
| 🍅 | Cada tomate del comentario le da en la cara a quien actúa. Cada 20, tomate gigante |
| 😂 🤣 | Cada carita le rebota en la cabeza y por el escenario. Cada 20, lluvia de risas |
| 👏 `bravo` · 😱 `wow` · 🦗 `cri cri` | La sala aplaude, se asusta o suena a grillos. Cuanta más gente se suma, más grande suena |
| `QUÉMAME` | Doña Carcajada se burla de su personaje (del dibujo, nunca de la persona) |
| `LOOK` | Cambian de personaje |

Cada pocos números hay **Termina la frase** o un **duelo**. Cada 10 números se corona a la persona más graciosa y entra en el muro de la fama.
Los regalos son solo espectáculo (flores, confeti, fuegos): no dan ventaja ni premio.

## Sonido
Risas, abucheos y aplausos son grabaciones reales de público con licencia CC0 (`public/audio/ORIGEN.md`). Las tres músicas son propias (`public/musica.js`).

## Clips
Se graban solos en `Vídeos\Clips El Tomatazo`: vertical, con subtítulos, voz y risas. Se guardan hasta 40 por noche (quedan los de más risas) y los 5 mejores del día se copian en `PARA PUBLICAR`. `textos para publicar.txt` trae una frase para cada uno. Doble clic en `publicar-clips.bat` abre los clips, los textos y la página de subida de TikTok. **Se graba todo lo que suene en el ordenador**: no pongas música ajena.

## Ventana negra
`saltar` corta el número. `bloquear nombre` echa a alguien. Los chistes se filtran, pero escucha siempre: algo puede colarse.

## Cambiar cosas
`config.json` (tiempos, clips, regalos, palabras prohibidas) y `contenido.js` (chistes, frases, burlas). Pruebas: `npm test`.
