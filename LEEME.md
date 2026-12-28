# Última Nave: juego interactivo para TikTok LIVE

Una nave cruza el espacio recogiendo náufragos: tus espectadores.

## Cómo se juega
- **Subir:** escribe qué sabes hacer. El capitán Bip y su gata Nébula deciden.
- **Vivir a bordo:** si te admiten, tu personaje se queda en la nave. Lo que escribas sale en su bocadillo; «baila», «salta» u «hola» lo mueven.
- **Votar:** cuando Bip duda, el chat decide con 1 (sube) o 2 (fuera). El empate es para subir.
- **Crisis:** cada 5 turnos algo se descontrola. El mejor plan del chat salva la nave y su autor sube directo.
- **Turbo:** los likes llenan una barra que acelera la nave.
- **Objetivo:** llegar al planeta sin que energía, comida, salud o ánimo bajen a cero. Cada planeta es más difícil.

## Probar sin TikTok
1. Instala Node.js LTS (20.12 o superior): https://nodejs.org/es/download
2. Windows: doble clic en `probar-demo.bat`. Mac: `npm install`, `npm run demo` y abre http://localhost:3000
3. Haz un clic en la página para activar voces, música y sonidos.

## Usarlo en directo
1. Windows: doble clic en `iniciar.bat`. La primera vez abre `.env`: escribe tu usuario y tu clave, guarda y cierra.
   Mac: copia `.env.example` como `.env`, rellénalo y ejecuta `npm start`.
2. Añade http://localhost:3000 a tu programa de directo (vertical, 1080x1920).
3. Empieza el directo. El juego se conecta solo; reintenta cada 30 segundos.

## Moderar
En la ventana negra escribe `bloquear usuario` y pulsa Enter: esa persona sale de la nave y no vuelve hasta que reinicies.

## Si va lento
La calidad baja sola. Para forzarla: http://localhost:3000/?calidad=baja (o `alta`).

## Cambiar cosas
- `config.json`: tiempos, dificultad, regalos y palabras prohibidas.
- `contenido.js`: planetas, crisis y frases sin IA.
- `capitan.js`: personalidad de Bip y Nébula.
- `public/personajes.js` y `public/escena.js`: personajes y nave en 3D.

No compartas `.env`: contiene tu clave. El juego nunca necesita tu contraseña de TikTok.
La lectura del chat usa `tiktok-live-connector`, una librería no oficial que puede fallar si TikTok cambia algo.
