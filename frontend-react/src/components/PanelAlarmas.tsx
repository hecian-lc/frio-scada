import { hhmm } from '../lib/camaras'
import type { AlarmaActivaVista } from '../lib/alarmas'
import { useVistas, vistoDe } from '../lib/vistas'
import BotonVisto from './BotonVisto'
import QueHacer from './QueHacer'
import { Panel } from './Panel'
import MarcaAlarma from './MarcaAlarma'

type Vista = Omit<AlarmaActivaVista, 'desde'> & { desde?: number | null; claves?: string[] }

// alarmas = null: sin datos frescos del PLC
export default function PanelAlarmas({ alarmas }: { alarmas: Vista[] | null }) {
  const { vistas, marcar } = useVistas(!!alarmas?.length)
  if (!alarmas) return <Panel titulo="Alarmas de la cámara"><div className="text-sm text-texto-2">Sin datos del PLC</div></Panel>
  if (!alarmas.length) return <Panel titulo="Alarmas de la cámara"><div className="text-sm text-texto-2">Sin alarmas activas</div></Panel>
  return (
    <Panel titulo="Alarmas de la cámara">
      <div role="alert" className="space-y-1.5 text-sm">
        {alarmas.map(a => {
          const visto = !!vistoDe(vistas, a.claves ?? [a.clave])
          return (
          <div key={a.clave} className={`flex flex-wrap items-center gap-x-2 gap-y-1 ${visto ? '' : 'hlc-alarma--sin-reconocer'}`}><MarcaAlarma variante={visto ? 'reconocida' : 'sin-reconocer'} /><span className="hlc-texto-alta">{a.titulo}</span>
            {a.desde !== undefined && <span className="font-mono text-xs font-normal text-texto-2">{a.desde === null ? 'desde antes de hoy' : `desde ${hhmm(a.desde)}`}</span>}
            <BotonVisto claves={a.claves ?? [a.clave]} vistas={vistas} marcar={marcar} texto={a.titulo} />
            <div className="basis-full font-normal"><QueHacer clave={a.claves?.[0] ?? a.clave} /></div></div>
          )
        })}
      </div>
    </Panel>
  )
}
