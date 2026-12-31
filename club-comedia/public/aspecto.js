// Nombre -> siempre el mismo personaje. Lo usan la pantalla (para dibujarlo) y la presentadora (para burlarse de él).
export function azar(nombre) {
  let h = 2166136261; for (const c of nombre) h = Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0;
  return () => { h = (h + 0x6D2B79F5) >>> 0; let t = Math.imul(h ^ (h >>> 15), h | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const PELOS = ['corto', 'afro', 'mono', 'largo', 'calvo', 'cresta', 'rizos', 'gorro', 'coleta', 'tupe', 'sombrero'];
export const ROPAS = ['flores', 'rayas', 'lunares', 'traje', 'cuero', 'sudadera', 'cuadros', 'pijama'];
const PIEL = ['#f3c7a4', '#e8b088', '#d99a6c', '#c07f52', '#9a5f3b', '#70412a', '#f0b99a', '#b87350'], PELO = ['#2a1d1a', '#4b2f22', '#7a4a28', '#b8742e', '#d9b25c', '#8d8f98', '#e8e4da', '#a8402c', '#3f6fd1', '#d14f9a', '#3fa67a'];
const TELA = ['#d8433b', '#2f7fd0', '#2e9d6b', '#f0a92e', '#8a4fc7', '#e0679d', '#25a5a8', '#e8703a'], FONDO = ['#fff3dc', '#f7d65a', '#bfe6f2', '#1f2740', '#ffd3df', '#d8f0c0'];
export function aspecto(nombre, version = 0) {
  const r = azar(`${nombre}#${version}`), de = (l) => l[Math.floor(r() * l.length)], a = r() < .5;
  const p = {
    a, voz: r(), tono: r(), ritmo: r(), piel: de(PIEL), pelo: de(PELOS), colorPelo: de(PELO), bigote: a && r() < .5, barba: a && r() < .22, gafas: r() < .3, cejas: .7 + r() * .9, nariz: Math.floor(r() * 3), narizT: .75 + r() * .7,
    ancho: .38 + r() * .12, alto: .5 + r() * .16, quijada: r() * 1.3 - .45, ojos: .8 + r() * .45, sep: .13 + r() * .05, parpado: r() * .5, cuerpo: .85 + r() * .5, ropa: de(ROPAS), c1: de(TELA), c2: de(FONDO), pantalon: de(['#3a4a6b', '#6b5a3e', '#2b2b35', '#8b8f6a', '#5a3b3b']), zapato: de(['#2a2020', '#d8433b', '#f2f2f2', '#7a4a28']),
  };
  // Voz de personaje: [tono, velocidad]
  const [t, v] = de([[.55, .95], [.7, 1.08], [.95, 1.12], [1.1, 1.05], [1.3, 1.25], [1.6, 1.12], [1.75, 1.2], [.8, .9]]); p.tono = t + (p.tono - .5) * .1; p.ritmo = v + (p.ritmo - .5) * .08;
  return p;
}
