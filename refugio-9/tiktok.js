// Lee chat, regalos y seguidores del directo. Solo necesita el usuario, nunca la contrasena.
import { TikTokLiveConnection, WebcastEvent, ControlEvent } from 'tiktok-live-connector';

const nombre = (u) => u?.displayId || u?.uniqueId || u?.nickname || '';

// Los regalos en racha (tipo 1) llegan muchas veces: solo cuenta el ultimo aviso.
export function leerRegalo(d) {
  const g = d.gift ?? d.giftDetails ?? {};
  if ((g.type ?? g.giftType) === 1 && !d.repeatEnd) return null;
  return { usuario: nombre(d.user), monedas: (g.diamondCount ?? 0) * Math.max(1, d.repeatCount ?? 1) };
}

// Un aviso raro de TikTok no debe parar el juego
const seguro = (f, registrar) => (d) => { try { f(d); } catch (e) { registrar(`[TikTok] aviso ignorado: ${e.message}`); } };

export function conectarTikTok(usuario, { apiKey, registrar, alComentar, alRegalar, alSeguir, alGustar, alUnirse, alCambiar }) {
  let reintento = null;
  const reintentar = () => { clearTimeout(reintento); reintento = setTimeout(conectar, 20_000); };
  const conectar = async () => {
    // processInitialData:false evita volver a cobrar mensajes viejos al reconectar
    let c;
    try { c = new TikTokLiveConnection(usuario, { ...(apiKey && { apiKey }), processInitialData: false }); } catch (e) { registrar(`[TikTok] Revisa TIKTOK_USER en .env: ${e.message}`); return; }
    const oir = (que, f) => c.on(que, seguro(f, registrar));
    oir(WebcastEvent.CHAT, (d) => alComentar(nombre(d.user), d.content ?? d.comment ?? ''));
    oir(WebcastEvent.GIFT, (d) => { const r = leerRegalo(d); if (r?.usuario) alRegalar(r.usuario, r.monedas); });
    oir(WebcastEvent.FOLLOW, (d) => alSeguir(nombre(d.user)));
    oir(WebcastEvent.LIKE, (d) => alGustar(d.count ?? d.likeCount ?? 0));
    oir(WebcastEvent.MEMBER, (d) => alUnirse(nombre(d.user)));
    c.on(ControlEvent.ERROR, (e) => registrar(`[TikTok] ${e?.info ?? ''} ${e?.exception?.message ?? e?.message ?? ''}`));
    c.on(ControlEvent.DISCONNECTED, () => { registrar('[TikTok] Desconectado; reintento.'); alCambiar('esperando'); reintentar(); });
    try {
      await c.connect();
      registrar(`[TikTok] Conectado al directo de @${usuario}`);
      alCambiar('conectado');
    } catch (e) {
      registrar(`[TikTok] Aún no puedo conectar (¿ya estás en directo?): ${e.message}. Reintento en 20 s.`);
      reintentar();
    }
  };
  conectar();
}
