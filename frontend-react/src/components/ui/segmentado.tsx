import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'
import SimboloEstado from '../SimboloEstado'

// Selectores de la marca HECIAN LC (src/marca/hecian-componentes.css, sección 5): eligen algo, no ejecutan acciones.
// Chip (.hlc-sel--chip) para filtros; segmentado (.hlc-segmentado) para cambiar de vista. En el celular, 44 px.
export interface ItemSegmentado { id: string; label: string; to?: string; marca?: boolean }

export const chipCls = (on: boolean) => cn('hlc-sel hlc-sel--chip max-md:min-h-[44px]', on && 'is-sel')

interface Props {
  items: ItemSegmentado[]
  activo: string
  onCambio?: (id: string) => void
  grande?: boolean
  'aria-label': string
}

export function Segmentado({ items, activo, onCambio, grande, 'aria-label': etiqueta }: Props) {
  const Raiz = items.some(it => it.to) ? 'nav' : 'div'
  return (
    <Raiz role={Raiz === 'div' ? 'tablist' : undefined} aria-label={etiqueta} className="hlc-segmentado max-w-full">
      {items.map(it => {
        const on = it.id === activo
        const cls = cn('hlc-sel max-md:min-h-[44px]', grande ? 'px-4 text-base md:min-h-[36px]' : 'md:min-h-[30px]', on && 'is-sel')
        const contenido = <>{it.label}{it.marca && <SimboloEstado prioridad="alta" tamano={12} titulo="con alarma" />}</>
        return it.to
          ? <Link key={it.id} to={it.to} className={cls} aria-current={on ? 'page' : undefined}>{contenido}</Link>
          : <button key={it.id} type="button" role="tab" aria-selected={on} className={cls} onClick={() => onCambio?.(it.id)}>{contenido}</button>
      })}
    </Raiz>
  )
}
