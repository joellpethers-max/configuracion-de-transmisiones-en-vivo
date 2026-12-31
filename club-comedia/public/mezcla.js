// Hilo de sonido: una reserva de 0,12 s que absorbe los retrasos
class Mezcla extends AudioWorkletProcessor {
  constructor() { super(); this.L = 96000; this.b = new Float32Array(this.L * 2); this.e = 0; this.l = 0; this.paso = 1; this.va = false; this.pico = 0; this.n = 0;
    this.port.onmessage = ({ data: p }) => { p.onmessage = ({ data: x }) => { if (typeof x === 'number') { this.paso = x / sampleRate; return; } for (let i = 0; i < x.length; i += 2) { const k = (this.e++ % this.L) * 2; this.b[k] = x[i] / 32768; this.b[k + 1] = x[i + 1] / 32768; } if (this.e - this.l > 36000) this.l = this.e - 6000; }; }; }
  process(_, [s]) { const a = s[0], b = s[1] ?? s[0]; if (!this.va && this.e - this.l > 5760) this.va = true;
    for (let i = 0; i < a.length; i++) { if (this.va && this.l + 1 < this.e) { const f = Math.floor(this.l), t = this.l - f, k = (f % this.L) * 2, q = ((f + 1) % this.L) * 2; a[i] = this.b[k] * (1 - t) + this.b[q] * t; b[i] = this.b[k + 1] * (1 - t) + this.b[q + 1] * t; this.l += this.paso; const v = Math.abs(a[i]); if (v > this.pico) this.pico = v; } else this.va = false; }
    if ((this.n += a.length) >= 1536) { this.port.postMessage(this.pico); this.pico = 0; this.n = 0; } return true; }
}
registerProcessor('mezcla', Mezcla);
