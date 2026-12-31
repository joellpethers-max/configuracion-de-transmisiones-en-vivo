// Público inventado, SOLO para probar sin TikTok
const N = ['Mariana López', 'beto_99', 'carlitos.gamer', 'Doña Elena', 'fabi', 'ElPrimoLucho', 'user8273648273', 'user1192837465', 'nico', 'Valentina', 'tío_rober', 'Kari Kari', 'sofi.ve', 'Don Ramiro'], al = (l) => l[Math.floor(Math.random() * l.length)];
const C = ['duelo', 'duelo', '¿Qué le dijo un techo a otro techo?', 'Techo de menos', 'como se juega?', 'puntos', 'Mi casa es tan pequeña que hay que salir para cambiar de idea', 'chiste ¿Qué hace un león en la peluquería? Esperar su melena', 'yo', 'chiste mi suegra es tan amable que me deja hablar cuando duerme', 'yo', 'quémame', 'chiste ¿Por qué el perro llevó reloj? Porque era perro guardián de la hora', 'chiste entra un pez al bar y el mesero pregunta qué toma. Agua, dice, y se ahoga la conversación', 'look', 'hola desde Perú', 'Había un perrito se callo y se pego 🥺', 'mi primo vende hielo en el polo norte', 'que le dijo un pato a otro pato', 'buenas noches a todos', 'hola', 'por que no leen', 'qué risa este live'];
const I = ['encontré polvo en la billetera', 'mi perro me prestó dinero', 'la nevera me pidió perdón', 'hasta el eco me dejó en visto', 'el gato pagó la cena'];
export function simular(e, club, ritmo) {
  N.slice(0, 6).forEach((n) => e.alUnirse(n));
  setInterval(() => { if (club.fila.length < 4) e.alComentar(al(N), al(C)); if (club.pedido) e.alComentar(al(N), al(I)); if (club.duelo) e.alComentar(al(N), al(['1', '2'])); }, 2600 / ritmo);
  let malo = false; setInterval(() => { if (!club.acto) { malo = Math.random() < .35; return; } if (Math.random() < .6) e.alComentar(al(N), malo ? al(['buu', '🍅', '🍅🍅🍅', 'fuera']) : al(['jajaja', '👏👏', '😱', '😂😂', '🤣🤣🤣🤣', 'jaja', 'xd', 'buu'])); }, 700 / ritmo);
  setInterval(() => { e.alGustar(20); if (Math.random() < .3) e.alRegalar(al(N), al([1, 10, 100])); else if (Math.random() < .3) e.alSeguir(al(N)); }, 11_000 / ritmo);
}
