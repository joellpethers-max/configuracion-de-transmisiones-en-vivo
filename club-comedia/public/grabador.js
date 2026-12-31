// Rotula los clips en su propio hilo: el juego solo entrega la foto y sigue dibujando
export const W = 720, H = 1280, K = .75;
export function rotulador(lienzo) {
  lienzo.width = W * K; lienzo.height = H * K; const g = lienzo.getContext('2d'); g.scale(K, K);
  const texto = (t, x, y, px, color, f = 'T', borde = 10) => { g.font = `${px}px ${f}, sans-serif`; const w = g.measureText(t).width; if (w > W - 60) g.font = `${px * (W - 60) / w}px ${f}, sans-serif`; g.lineWidth = borde; g.lineJoin = 'round'; g.strokeStyle = '#0c0710'; g.strokeText(t, x, y); g.fillStyle = color; g.fillText(t, x, y); };
  function rotular(s) {
    g.clearRect(0, 0, W, H); g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    if (s.titulo) texto(s.titulo, W / 2, 140, 48, '#ffd76a'); if (s.nombre) texto(s.nombre, W / 2, 190, 36, '#ffffff', 'B', 8);
    if (s.sub?.length) { let y = 850 - (s.sub.length - 1) * 30; for (const lin of s.sub) { g.font = '54px B, sans-serif'; const e = Math.min(1, (W - 70) / g.measureText(lin.map((p) => p.t).join(' ')).width), px = 54 * e; g.font = `${px}px B, sans-serif`; const esp = g.measureText(' ').width, an = lin.map((p) => g.measureText(p.t).width); let x = (W - an.reduce((a, b) => a + b, 0) - esp * (an.length - 1)) / 2; g.textAlign = 'left'; lin.forEach((p, i) => { g.lineWidth = 12; g.lineJoin = 'round'; g.strokeStyle = '#0c0710'; g.strokeText(p.t, x, y); x += an[i] + esp; }); x = (W - an.reduce((a, b) => a + b, 0) - esp * (an.length - 1)) / 2; lin.forEach((p, i) => { g.fillStyle = p.on ? '#ffd23f' : '#ffffff'; g.fillText(p.t, x, y); x += an[i] + esp; }); y += 62; } g.textAlign = 'center'; }
    if (s.votos) texto(`😂 ${s.votos.risas}     🍅 ${s.votos.buus}`, W / 2, 985, 50, '#ffffff', 'B'); if (s.cierre) { g.fillStyle = '#0c0710c0'; g.fillRect(0, 520, W, 190); texto('SUBE TU CHISTE', W / 2, 600, 60, '#ffd76a'); texto('EN VIVO 🎤', W / 2, 676, 54, '#ffffff'); }
  }
  return rotular;
}
if (typeof document === 'undefined') {
  let sale = null, hud = {}, sucio = true, listas = false; const o = new OffscreenCanvas(W * K, H * K), f = o.getContext('2d', { alpha: false }), capa = new OffscreenCanvas(1, 1), rotular = rotulador(capa);
  onmessage = async ({ data: d }) => {
    if (d.sale) { sale = d.sale.getWriter(); return; }
    if (d.letras) { try { for (const [n, b] of d.letras) { const l = new FontFace(n, b); await l.load(); self.fonts.add(l); } } catch (e) { console.error('letras de los clips', e); } listas = sucio = true; return; }
    if (d.hud) { hud = d.hud; sucio = true; return; }
    if (sucio && listas) { sucio = false; rotular(hud); } f.drawImage(d, 0, 0, W * K, H * K); f.drawImage(capa, 0, 0); const timestamp = d.timestamp; d.close(); const n = new VideoFrame(o, { timestamp }); try { await sale.write(n); } catch { n.close(); } postMessage(1);
  };
}
