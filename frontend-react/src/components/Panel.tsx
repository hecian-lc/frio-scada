import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

// Panel de la marca HECIAN LC (src/marca/hecian-componentes.css, .hlc-panel): banda de título de 28 px en
// versalitas con la acción a la derecha, y cuerpo de 12 px. Para quitar el relleno del cuerpo (listas y tablas
// de borde a borde): className="[&>div]:p-0".
interface PanelProps {
  titulo: string
  accion?: ReactNode
  /** Sin efecto desde la marca v0.6.0 (todas las bandas miden lo mismo); se deja para no romper llamadas. */
  grande?: boolean
  className?: string
  children?: ReactNode
  'data-tour'?: string
}

export function Panel({ titulo, accion, className, children, ...rest }: PanelProps) {
  return (
    <section className={cn('hlc-panel', className)} data-tour={rest['data-tour']}>
      <header className="hlc-panel__banda flex-wrap">
        <h2 className="max-w-full truncate">{titulo}</h2>
        {accion && <div className="flex items-center gap-1 py-0.5">{accion}</div>}
      </header>
      <div className="hlc-panel__cuerpo">{children}</div>
    </section>
  )
}
