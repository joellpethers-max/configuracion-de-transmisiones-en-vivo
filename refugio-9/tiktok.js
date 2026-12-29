// Lee chat, regalos y seguidores del directo. Solo necesita el usuario, nunca la contrasena.
import { TikTokLiveConnection, WebcastEvent, ControlEvent } from 'tiktok-live-connector';

const nombre = (u) => u?.displayId || u?.uniqueId || u?.nickname || '';

// Los regalos en racha (tipo 1) llegan muchas veces: solo cuenta el ultimo aviso.
export function leerRegalo(d) {
  const g = d.gift ?? d.giftDetails ?? {};
  if ((g.type ?? g.giftType) === 1 && !d.repeatEnd) return null;
  return { usuario: nombre(d.user), monedas: (g.diamondCount ?? 0) * Math.max(1, d.repeatCount ?? 1) };
}

export function conectarTikTok(usuario, { apiKey, alComentar, alRegalar, alSeguir, alGustar }) {
  let reintento = null;
  const reintentar = () => { clearTimeout(reintento); reintento = setTimeout(conectar, 30_000); };
  const conectar = async () => {
    // processInitialData:false evita volver a cobrar mensajes viejos al reconectar
    const c = new TikTokLiveConnection(usuario, { ...(apiKey && { apiKey }), processInitialData: false });
    c.on(WebcastEvent.CHAT, (d) => alComentar(nombre(d.user), d.content ?? d.comment ?? ''));
    c.on(WebcastEvent.GIFT, (d) => { const r = leerRegalo(d); if (r?.usuario) alRegalar(r.usuario, r.monedas); });
    c.on(WebcastEvent.FOLLOW, (d) => alSeguir(nombre(d.user)));
    c.on(WebcastEvent.LIKE, (d) => alGustar(d.count ?? d.likeCount ?? 0));
    c.on(ControlEvent.ERROR, (e) => console.error('[TikTok]', e?.info ?? e?.message ?? e));
    c.on(ControlEvent.DISCONNECTED, () => { console.log('[TikTok] Desconectado; reintento en 30 s.'); reintentar(); });
    try {
      await c.connect();
      console.log(`[TikTok] Conectado al directo de @${usuario}`);
    } catch (e) {
      console.log(`[TikTok] Aún no puedo conectar (¿ya estás en directo?): ${e.message}. Reintento en 30 s.`);
      reintentar();
    }
  };
  conectar();
}
