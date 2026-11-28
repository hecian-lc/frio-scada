import { Link } from 'react-router-dom'
import { hhmm } from '../../lib/camaras'
import type { AlarmasActivas } from '../../lib/useAlarmasActivas'
import BotonVisto from '../BotonVisto'
import ContactoGuardia from '../ContactoGuardia'
import QueHacer from '../QueHacer'
import SimboloEstado from '../SimboloEstado'

const desdeTexto = (d: number | null | undefined) => (d === undefined ? '' : d === null ? 'desde antes de hoy' : `desde ${hhmm(d)}`)

// Celular: con una alarma activa sin ver, tarjeta arriba de todo (en el flujo, no tapa el contenido).
export default function AvisoAlarmaCelular({ alarmas: { sinVer, vistas, marcar } }: { alarmas: AlarmasActivas }) {
  const g = sinVer[0]
  if (!g) return null
  return (
    <div role="alert" className="mx-3 mt-3 grid shrink-0 gap-2.5 rounded-lg border border-alta-borde bg-panel p-3 shadow-tarjeta md:hidden">
      <div className="flex items-center gap-2.5">
        <SimboloEstado prioridad="alta" tamano={20} aria-hidden="true" className="shrink-0" />
        <div className="min-w-0 flex-1 text-sm">
          <span className="hlc-texto-alta hlc-alarma--sin-reconocer block">{g.titulo}</span>
          {g.desde !== undefined && <span className="text-texto-2">{desdeTexto(g.desde)}</span>}
        </div>
        {sinVer.length > 1 && <Link to="/alarmas" className="inline-flex min-h-[44px] shrink-0 items-center px-1 text-sm font-semibold text-accion">+{sinVer.length - 1} más</Link>}
      </div>
      <QueHacer clave={g.claves[0]} soloTexto className="rounded-[8px] bg-fila-total p-2.5 text-sm" />
      <div className="flex flex-wrap items-center gap-2">
        <BotonVisto claves={g.claves} vistas={vistas} marcar={marcar} texto={g.titulo} className="ml-0 min-h-[44px]" />
        <ContactoGuardia compacto />
      </div>
    </div>
  )
}
