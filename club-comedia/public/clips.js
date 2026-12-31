// Graba cada número en vertical (540x960: medido, a 720 frenaba el directo), con subtítulos y la voz real, sin que nadie toque nada.
const W = 720, H = 1280, K = .75, TIPOS = [['video/mp4;codecs=avc1.4d0028,mp4a.40.2', 'mp4'], ['video/mp4;codecs=avc1.42E028,mp4a.40.2', 'mp4'], ['video/webm;codecs=vp8,opus', 'webm']];
export function crearClips({ lienzo, hud, avisar, sonido }) {
  const c = document.createElement('canvas'); c.width = W * K; c.height = H * K; const tipo = TIPOS.find(([t]) => window.MediaRecorder?.isTypeSupported(t)); let rec = null, trozos = [], ultimo = 0, cierre = 0;
  // El sonido del ordenador llega por /sonido y se mete en el clip, sin volver a sonar
  const ac = new AudioContext({ sampleRate: 48000, latencyHint: 'interactive' }), dest = ac.createMediaStreamDestination(); let nivel = 0, volumen = null, oido = 0;
  async function oir() { try { await ac.audioWorklet.addModule('/mezcla.js'); const m = new AudioWorkletNode(ac, 'mezcla', { numberOfInputs: 0, outputChannelCount: [2] }), canal = new MessageChannel(), h = new Worker('/oido.js'); m.connect(dest); m.port.onmessage = (e) => { volumen = e.data; oido = performance.now(); nivel = Math.max(nivel, volumen); }; m.port.postMessage(canal.port1, [canal.port1]); h.postMessage(canal.port2, [canal.port2]); } catch (e) { console.error(e); } }
  if (sonido) oir(); addEventListener('pointerdown', () => ac.resume());
  const texto = (t, x, y, px, color, f = 'T', borde = 10) => { g.font = `${px}px ${f}, sans-serif`; const w = g.measureText(t).width; if (w > W - 60) g.font = `${px * (W - 60) / w}px ${f}, sans-serif`; g.lineWidth = borde; g.lineJoin = 'round'; g.strokeStyle = '#0c0710'; g.strokeText(t, x, y); g.fillStyle = color; g.fillText(t, x, y); };
  // Los textos van en su propia capa y solo se redibujan cuando cambian
  const fondo = c.getContext('2d', { alpha: false }), capa = document.createElement('canvas'); capa.width = W * K; capa.height = H * K; const g = capa.getContext('2d'); g.scale(K, K); let clave = '';
  function pintar() {
    const s = hud(), k = JSON.stringify([s, cierre]); if (k !== clave) { clave = k; rotular(s); } fondo.drawImage(lienzo, 0, 0, W * K, H * K); fondo.drawImage(capa, 0, 0);
  }
  function rotular(s) {
    g.clearRect(0, 0, W, H); g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    if (s.titulo) texto(s.titulo, W / 2, 140, 48, '#ffd76a'); if (s.nombre) texto(s.nombre, W / 2, 190, 36, '#ffffff', 'B', 8);
    if (s.sub?.length) { let y = 850 - (s.sub.length - 1) * 30; for (const lin of s.sub) { g.font = '54px B, sans-serif'; const e = Math.min(1, (W - 70) / g.measureText(lin.map((p) => p.t).join(' ')).width), px = 54 * e; g.font = `${px}px B, sans-serif`; const esp = g.measureText(' ').width, an = lin.map((p) => g.measureText(p.t).width); let x = (W - an.reduce((a, b) => a + b, 0) - esp * (an.length - 1)) / 2; g.textAlign = 'left'; lin.forEach((p, i) => { g.lineWidth = 12; g.lineJoin = 'round'; g.strokeStyle = '#0c0710'; g.strokeText(p.t, x, y); x += an[i] + esp; }); x = (W - an.reduce((a, b) => a + b, 0) - esp * (an.length - 1)) / 2; lin.forEach((p, i) => { g.fillStyle = p.on ? '#ffd23f' : '#ffffff'; g.fillText(p.t, x, y); x += an[i] + esp; }); y += 62; } g.textAlign = 'center'; }
    if (s.votos) texto(`😂 ${s.votos.risas}     🍅 ${s.votos.buus}`, W / 2, 985, 50, '#ffffff', 'B'); if (cierre) { g.fillStyle = '#0c0710c0'; g.fillRect(0, 520, W, 190); texto('SUBE TU CHISTE', W / 2, 600, 60, '#ffd76a'); texto('EN VIVO 🎤', W / 2, 676, 54, '#ffffff'); }
  }
  return {
    paso: 39, get graba() { return !!rec; }, get nivel() { return nivel; }, get volumen() { return performance.now() - oido < 400 ? volumen : null; },
    empezar() { if (!tipo || rec) return; ac.resume(); trozos = []; nivel = 0; cierre = 0; pintar(); const st = c.captureStream(25); dest.stream.getAudioTracks().forEach((t) => st.addTrack(t)); try { const r = new MediaRecorder(st, { mimeType: tipo[0], videoBitsPerSecond: 4_500_000, audioBitsPerSecond: 160_000 }); r.ondataavailable = (e) => { if (e.data.size) trozos.push(e.data); }; r.onerror = () => { rec = null; }; r.start(1000); rec = r; r.desde = performance.now(); } catch { rec = null; } },
    cuadro() { if (!rec) return; const t = performance.now(); if (t - ultimo < this.paso) return; ultimo = t; if (t - rec.desde > 110_000) return this.terminar({ vale: false }); pintar(); },
    terminar({ vale, nombre, risas, clase }) { const r = rec; if (!r) return; if (!vale) { rec = null; try { r.stop(); } catch { /* ya */ } trozos = []; return; } cierre = 1; const ts = trozos; r.onstop = () => { const b = new Blob(ts, { type: tipo[0] }); fetch(`/clip?${new URLSearchParams({ nombre, risas, clase, ext: tipo[1] })}`, { method: 'POST', body: b }).then((x) => x.ok && avisar?.(nombre)).catch(() => {}); }; setTimeout(() => { if (rec === r) rec = null; try { r.stop(); } catch { /* ya */ } cierre = 0; }, 1000); },
  };
}
