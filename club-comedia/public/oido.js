// Hilo aparte: recibe el sonido del ordenador y se lo pasa directo a la mezcla, sin depender de la imagen
let puerto; onmessage = (e) => { puerto = e.data; oir(); };
async function oir() {
  try {
    const r = await fetch('/sonido'); if (!r.ok) return; const l = r.body.getReader(); let hz = 0, resto = new Uint8Array(0);
    for (;;) { const { value, done } = await l.read(); if (done) break; let d = value; if (resto.length) { d = new Uint8Array(resto.length + value.length); d.set(resto); d.set(value, resto.length); } if (!hz) { const i = d.indexOf(10); if (i < 0) { resto = d; continue; } hz = parseInt(new TextDecoder().decode(d.subarray(0, i))); puerto.postMessage(hz); d = d.subarray(i + 1); } const n = d.length >> 2; resto = d.slice(n * 4); if (n) { const x = new Int16Array(d.slice(0, n * 4).buffer); puerto.postMessage(x, [x.buffer]); } }
  } catch { /* reintenta */ } setTimeout(oir, 3000);
}
