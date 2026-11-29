import * as React from 'react'
import { cn } from '@/lib/utils'

// Insignia de la marca HECIAN LC (.hlc-insignia): contador o etiqueta neutra («Operador», «Grupo»).
// Nunca para estados de alarma ni de equipo: para eso, los símbolos de estado (SimboloEstado).
const VARIANTES = {
  default: 'hlc-insignia--accion',
  secondary: '',
  outline: '',
}

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: keyof typeof VARIANTES
}

export function Badge({ className, variant = 'default', ...props }: BadgeProps) {
  return <span className={cn('hlc-insignia', VARIANTES[variant], className)} {...props} />
}
