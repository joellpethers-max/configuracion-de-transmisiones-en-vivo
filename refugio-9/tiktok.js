// Lee chat, regalos y seguidores del directo. Solo necesita el usuario, nunca la contrasena.
import { TikTokLiveConnection, WebcastEvent, ControlEvent, RoomIdRouteConfig } from 'tiktok-live-connector';
RoomIdRouteConfig.skipFetchRoomIdFromEulerRoute = true; // esa vía es de pago

// En pantalla sale el nombre que se ve en el chat. Si dos personas lo comparten, la segunda sale con su usuario
const duenos = new Map();
export function nombre(u) {
  const id = String(u?.displayId || u?.uniqueId || ''), n = String(u?.nickname ?? '').replace(/\s+/g, ' ').trim().slice(0, 24);
  if (!id || (n.match(/[\p{L}\p{N}]/gu)?.length ?? 0) < 2) return id || n;
  const clave = n.toLowerCase();
  if (!duenos.has(clave)) { duenos.set(clave, id); if (duenos.size > 5000) duenos.delete(duenos.keys().next().value); }
  return duenos.get(clave) === id ? n : id;
}

// Los regalos en racha (tipo 1) llegan muchas veces: solo cuenta el ultimo aviso.
export function leerRegalo(d) {
  const g = d.gift ?? d.giftDetails ?? {};
  if ((g.type ?? g.giftType) === 1 && !d.repeatEnd) return null;
  return { usuario: nombre(d.user), monedas: (g.diamondCount ?? 0) * Math.max(1, d.repeatCount ?? 1) };
}

// Un aviso raro de TikTok no debe parar el juego
const seguro = (f, registrar) => (d) => { try { f(d); } catch (e) { registrar(`[TikTok] aviso ignorado: ${e.message}`); } };

export function conectarTikTok(usuario, { apiKey, registrar, alComentar, alRegalar, alSeguir, alGustar, alUnirse, alCompartir, alCambiar }) {
  let reintento = null, previo = '';
  const anotar = (t) => { const corto = t.split('\n')[0].slice(0, 160); if (corto !== previo) registrar(`[TikTok] ${corto}`); previo = corto; }; // sin repetir
  const reintentar = () => { clearTimeout(reintento); reintento = setTimeout(conectar, 15_000); };
  const conectar = async () => {
    // processInitialData:false evita volver a cobrar mensajes viejos al reconectar
    let c;
    try { c = new TikTokLiveConnection(usuario, { ...(apiKey && { apiKey }), processInitialData: false }); } catch (e) { registrar(`[TikTok] Revisa TIKTOK_USER en .env: ${e.message}`); return; }
    const oir = (que, f) => c.on(que, seguro(f, registrar));
    oir(WebcastEvent.CHAT, (d) => alComentar(nombre(d.user), d.content ?? d.comment ?? ''));
    oir(WebcastEvent.GIFT, (d) => { const r = leerRegalo(d); if (r?.usuario) alRegalar(r.usuario, r.monedas); });
    oir(WebcastEvent.FOLLOW, (d) => alSeguir(nombre(d.user)));
    oir(WebcastEvent.SHARE, (d) => alCompartir(nombre(d.user)));
    oir(WebcastEvent.LIKE, (d) => alGustar(d.count ?? d.likeCount ?? 0));
    oir(WebcastEvent.MEMBER, (d) => alUnirse(nombre(d.user)));
    c.on(ControlEvent.ERROR, (e) => anotar(`${e?.info ?? ''} ${e?.exception?.message ?? e?.message ?? ''}`));
    c.on(ControlEvent.DISCONNECTED, () => { registrar('[TikTok] Desconectado; reintento.'); alCambiar('esperando'); reintentar(); });
    try {
      await c.connect();
      registrar(`[TikTok] Conectado al directo de @${usuario}`);
      alCambiar('conectado');
    } catch (e) {
      anotar(`Aún no hay directo o TikTok no contesta; pruebo cada 15 s. ${e.message}`);
      reintentar();
    }
  };
  conectar();
}
