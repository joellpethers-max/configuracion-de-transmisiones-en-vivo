// Graba cada número en vertical (540x960: medido, a 720 frenaba el directo), con subtítulos y la voz real, sin que nadie toque nada.
import { W, H, K, rotulador } from '/grabador.js';
const { max } = Math, LETRAS = [['T', '/titulo.woff2'], ['B', '/texto.woff2']], TIPOS = [['video/mp4;codecs=avc1.4d0028,mp4a.40.2', 'mp4'], ['video/mp4;codecs=avc1.42E028,mp4a.40.2', 'mp4'], ['video/webm;codecs=vp8,opus', 'webm']];
export function crearClips({ lienzo, hud, avisar, sonido }) {
  const c = document.createElement('canvas'); const tipo = TIPOS.find(([t]) => window.MediaRecorder?.isTypeSupported(t)); let rec = null, trozos = [], ultimo = 0, cierre = 0;
  // El sonido del ordenador llega por /sonido y se mete en el clip, sin volver a sonar
  const ac = new AudioContext({ sampleRate: 48000, latencyHint: 'interactive' }), dest = ac.createMediaStreamDestination(); let nivel = 0, volumen = null, oido = 0;
  async function oir() { try { await ac.audioWorklet.addModule('/mezcla.js'); const m = new AudioWorkletNode(ac, 'mezcla', { numberOfInputs: 0, outputChannelCount: [2] }), canal = new MessageChannel(), h = new Worker('/oido.js'); m.connect(dest); m.port.onmessage = (e) => { volumen = e.data; oido = performance.now(); nivel = Math.max(nivel, volumen); }; m.port.postMessage(canal.port1, [canal.port1]); h.postMessage(canal.port2, [canal.port2]); } catch (e) { console.error(e); } }
  if (sonido) oir(); addEventListener('pointerdown', () => ac.resume());
  // Los textos van en su propia capa y solo se redibujan cuando cambian
  let clave = '', hilo = null, pista = null, vuelo = 0, fondo, rotular, capa;
  try { pista = new MediaStreamTrackGenerator({ kind: 'video' }); hilo = new Worker('/grabador.js', { type: 'module' }); hilo.onmessage = () => { vuelo = max(0, vuelo - 1); }; hilo.onerror = () => { hilo = pista = null; clave = ''; }; hilo.postMessage({ sale: pista.writable }, [pista.writable]); Promise.all(LETRAS.map(async ([n, u]) => [n, await (await fetch(u)).arrayBuffer()])).catch(() => []).then((l) => hilo?.postMessage({ letras: l })); } catch { hilo = pista = null; }
  const aMano = () => { if (fondo) return; c.width = W * K; c.height = H * K; fondo = c.getContext('2d', { alpha: false }); capa = document.createElement('canvas'); rotular = rotulador(capa); clave = ''; };
  function pintar() {
    const s = { ...hud(), cierre }, k = JSON.stringify(s), nuevo = k !== clave; clave = k;
    if (hilo) { if (nuevo) hilo.postMessage({ hud: s }); if (vuelo > 2) return; const f = new VideoFrame(lienzo, { timestamp: Math.round(performance.now() * 1000) }); vuelo++; hilo.postMessage(f, [f]); return; }
    aMano(); if (nuevo) rotular(s); fondo.drawImage(lienzo, 0, 0, W * K, H * K); fondo.drawImage(capa, 0, 0);
  }
  return {
    paso: 39, get graba() { return !!rec; }, get nivel() { return nivel; }, get volumen() { return performance.now() - oido < 400 ? volumen : null; },
    empezar() { if (!tipo || rec) return; ac.resume(); trozos = []; nivel = 0; cierre = 0; vuelo = 0; clave = ''; if (!hilo) pintar(); const st = hilo ? new MediaStream([pista]) : c.captureStream(25); dest.stream.getAudioTracks().forEach((t) => st.addTrack(t)); try { const r = new MediaRecorder(st, { mimeType: tipo[0], videoBitsPerSecond: 4_500_000, audioBitsPerSecond: 160_000 }); r.ondataavailable = (e) => { if (e.data.size) trozos.push(e.data); }; r.onerror = () => { rec = null; }; r.start(1000); rec = r; r.desde = performance.now(); } catch { rec = null; } },
    cuadro() { if (!rec) return; const t = performance.now(); if (t - ultimo < this.paso) return; ultimo = t; if (t - rec.desde > 110_000) return this.terminar({ vale: false }); pintar(); },
    terminar({ vale, nombre, risas, clase }) { const r = rec; if (!r) return; if (!vale) { rec = null; try { r.stop(); } catch { /* ya */ } trozos = []; return; } cierre = 1; const ts = trozos; r.onstop = () => { const b = new Blob(ts, { type: tipo[0] }); fetch(`/clip?${new URLSearchParams({ nombre, risas, clase, ext: tipo[1] })}`, { method: 'POST', body: b }).then((x) => x.ok && avisar?.(nombre)).catch(() => {}); }; setTimeout(() => { if (rec === r) rec = null; try { r.stop(); } catch { /* ya */ } cierre = 0; }, 1000); },
  };
}
