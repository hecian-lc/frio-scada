import { Link } from 'react-router-dom'
import SimboloEstado from './SimboloEstado'
import { Panel } from './Panel'
import BotonVisto from './BotonVisto'
import QueHacer from './QueHacer'
import ContactoGuardia from './ContactoGuardia'
import { useAlarmasActivas } from '../lib/useAlarmasActivas'
import { hhmm } from '../lib/camaras'

export default function TarjetaAlarma() {
  const { grupos, sinVer, sinDatos, vistas, marcar } = useAlarmasActivas()
  const g = sinVer[0] ?? grupos[0]
  if (!g && sinDatos) return <Panel titulo="Alarmas"><div className="text-texto-2">Sin datos del PLC</div></Panel>
  if (!g) return (
    <Panel titulo="Alarmas"><div className="text-texto-2">Sin alarmas activas</div></Panel>
  )
  const otras = (sinVer.length || grupos.length) - 1
  const visto = !sinVer.length // sin alarmas sin ver se muestra la primera, ya reconocida
  return (
    <section role="alert" className="rounded-lg border border-alta-borde bg-alta-suave p-[18px] shadow-tarjeta">
      <div className="flex items-center gap-2.5">
        <SimboloEstado prioridad="alta" variante={visto ? 'reconocida' : 'sin-reconocer'} tamano={20} aria-hidden="true" className="shrink-0" />
        <div className="min-w-0 flex-1 text-sm">
          <span className={`hlc-texto-alta block ${visto ? '' : 'hlc-alarma--sin-reconocer'}`}>{g.titulo}</span>
          {g.desde !== undefined && <span className="text-texto-2">{g.desde === null ? 'desde antes de hoy' : `desde ${hhmm(g.desde)}`}</span>}
        </div>
        {otras > 0 && <Link to="/alarmas" className="toque inline-flex shrink-0 items-center text-sm font-semibold text-accion">+{otras} más</Link>}
      </div>
      <QueHacer clave={g.claves[0]} soloTexto className="mt-3 rounded-[8px] bg-panel p-2.5 text-sm" />
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <BotonVisto claves={g.claves} vistas={vistas} marcar={marcar} texto={g.titulo} className="ml-0 min-h-[44px]" />
        <ContactoGuardia compacto />
      </div>
    </section>
  )
}
