import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'
import SimboloEstado from '../SimboloEstado'

export interface ItemSegmentado { id: string; label: string; to?: string; marca?: boolean }

export const chipCls = (on: boolean) =>
  cn('toque inline-flex h-[30px] items-center whitespace-nowrap rounded-full border px-3 text-sm', on ? 'border-accion bg-accion text-accion-texto' : 'border-linea-boton bg-panel')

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
    <Raiz role={Raiz === 'div' ? 'tablist' : undefined} aria-label={etiqueta} className="inline-flex items-center gap-1 rounded-[12px] bg-fila-total p-1">
      {items.map(it => {
        const on = it.id === activo
        const cls = cn(
          'toque md:min-h-0 inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-3',
          grande ? 'md:h-[40px] text-lg' : 'md:h-[30px] text-sm',
          on ? 'bg-panel font-semibold shadow-tarjeta' : 'text-texto-2'
        )
        const contenido = <>{it.label}{it.marca && <SimboloEstado prioridad="alta" tamano={12} titulo="con alarma" />}</>
        return it.to
          ? <Link key={it.id} to={it.to} className={cls} aria-current={on ? 'page' : undefined}>{contenido}</Link>
          : <button key={it.id} type="button" role="tab" aria-selected={on} className={cls} onClick={() => onCambio?.(it.id)}>{contenido}</button>
      })}
    </Raiz>
  )
}
