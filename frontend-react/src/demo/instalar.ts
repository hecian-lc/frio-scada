// Demo público (GitHub Pages): no hay servidor ni PLC. main.tsx carga este módulo solo si VITE_DEMO=1 (en el build de
// planta no entra al bundle). Responde las llamadas a /api con el simulador y alimenta el estado en vivo que en
// planta llega por MQTT. Lo que cambiaría algo en la planta (órdenes, configuración) contesta que el demo no lo hace.
import { useCamarasStore } from '../store/camaras'
import { useLiveStore } from '../store/live'
import { comunicacion, compresores, descongelados, estadoEn, eventos, tramos } from './simulador'

const API_BASE = (import.meta.env.VITE_API_BASE as string) || '/api'
const SOLO_LECTURA = 'En el demo no se envían órdenes ni se guardan cambios'
const USUARIO = 'demo'

const json = (cuerpo: unknown, status = 200) =>
  new Response(JSON.stringify(cuerpo), { status, headers: { 'Content-Type': 'application/json' } })

function rango(q: URLSearchParams) {
  const desde = Date.parse(q.get('desde') ?? ''), hasta = Date.parse(q.get('hasta') ?? '')
  const ahora = Date.now()
  return { desde: Number.isFinite(desde) ? desde : ahora - 864e5, hasta: Number.isFinite(hasta) ? hasta : ahora, ahora, camara: q.get('camara') ?? '' }
}

/** Respuesta del demo para una ruta de la API (sin el prefijo), o null si no la conoce */
export function responder(metodo: string, ruta: string, q: URLSearchParams): Response | null {
  const ahora = Date.now()
  if (ruta === '/login') return json({ token: 'demo', user: USUARIO, role: 'superadmin' })
  if (ruta === '/logout') return json({ ok: true })
  if (ruta === '/me') return json({ user: USUARIO, role: 'superadmin' })
  if (metodo !== 'GET') {
    if (ruta === '/avisos/visto') return json({ ok: true })
    return json({ error: SOLO_LECTURA }, 403)
  }
  const r = rango(q)
  switch (ruta) {
    case '/camaras/estado': return json({ ...estadoEn(ahora), _ts: ahora, _conectado: true, _mapa: 'ok' })
    case '/camaras/tramos': return json(tramos(r.desde, r.hasta, r.ahora, r.camara))
    case '/camaras/descongelados': return json(descongelados(r.desde, r.hasta, r.ahora, r.camara))
    case '/camaras/eventos': return json(eventos(r.desde, r.hasta, r.ahora, r.camara))
    case '/camaras/compresores': return json(compresores(r.desde, r.hasta, r.ahora, r.camara))
    case '/camaras/comunicacion': return json(comunicacion(r.desde, r.hasta, r.ahora))
    case '/sistema/resumen': return json({
      plc: { conectado: true, mapaVersion: 3, programa: 12, desvioRelojS: 4 },
      historial: { ultimaEscritura: new Date(ahora - 20e3).toISOString() },
      telegram: { configurado: true }, mail: { configurado: true }, replica: false,
      copia: { ultima: new Date(ahora - 18 * 36e5).toISOString() },
      cortes7d: { cantidad: 1, minutos: 4 },
    })
    case '/avisos/activas': return json({ activas: [] })
    case '/avisos/novedades': return json([])
    case '/avisos/guardia': return json({ turnos: [], instrucciones: {}, actual: null })
    case '/settings/repeticion': return json({ minutos: 30, veces: 3 })
    case '/settings/daily-report': return json({ time: '06:00', canales: { correo: true, telegram: true }, semanal: true, mensual: true, telegramConfigurado: true, enabled: true })
    case '/settings/copias': return json({ drive: { activo: false }, estado: { local: { ok: true, ts: ahora - 18 * 36e5 } } })
    case '/replicas': return json({ replicas: [] })
    default: return null
  }
}

// Las llamadas a /api las contesta el demo; el resto (fuentes, imágenes) va a la red
const fetchOriginal = window.fetch.bind(window)
window.fetch = async (entrada: RequestInfo | URL, init?: RequestInit) => {
  const url = new URL(typeof entrada === 'string' ? entrada : entrada instanceof URL ? entrada.href : entrada.url, location.href)
  if (url.origin === location.origin && url.pathname.startsWith(`${API_BASE}/`)) {
    const metodo = (init?.method ?? (entrada instanceof Request ? entrada.method : 'GET')).toUpperCase()
    return responder(metodo, url.pathname.slice(API_BASE.length), url.searchParams) ?? json({ error: 'No disponible en el demo' }, 404)
  }
  return fetchOriginal(entrada, init)
}

// Estado en vivo (en planta, frio/estado y frio/latido por MQTT): se recalcula cada 2 s
function latido() {
  const ahora = Date.now()
  useCamarasStore.getState().setEstado({ ...estadoEn(ahora), _ts: ahora, _conectado: true, _mapa: 'ok' })
}
useCamarasStore.getState().setStatus({ poller: 'online', mapa: 'ok' })
for (const e of eventos(Date.now() - 864e5, Date.now() + 1, Date.now()).slice(-20)) useCamarasStore.getState().addEvento({ _ts: e.ts, texto: e.texto, estado: e.estado })
latido()
setInterval(latido, 2000)
// Sin broker: la conexión queda «en línea» y connect() no intenta abrir el websocket
useLiveStore.setState({ connected: true, connect: () => {}, disconnect: () => {} })
