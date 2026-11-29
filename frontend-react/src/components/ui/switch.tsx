import * as React from 'react'
import { cn } from '@/lib/utils'

// Interruptor de la marca HECIAN LC (.hlc-interruptor): casilla nativa con role="switch", así funciona dentro de un
// <label> y con el teclado sin JavaScript extra. Misma API que antes (checked + onCheckedChange).
export interface SwitchProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'onChange'> {
  onCheckedChange?: (checked: boolean) => void
}

export const Switch = React.forwardRef<HTMLInputElement, SwitchProps>(
  ({ className, onCheckedChange, ...props }, ref) => (
    <input
      ref={ref}
      type="checkbox"
      role="switch"
      className={cn('hlc-interruptor peer', className)}
      onChange={e => onCheckedChange?.(e.target.checked)}
      {...props}
    />
  )
)
Switch.displayName = 'Switch'
