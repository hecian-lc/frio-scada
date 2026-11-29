import * as React from 'react'
import { cn } from '@/lib/utils'

// Campo de texto de la marca HECIAN LC (src/marca/hecian-componentes.css, .hlc-entrada): 32 px en la computadora y
// 44 px en el celular. Con error: aria-invalid="true" (borde de 2 px en el color del texto, nunca rojo).
export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => (
    <input
      type={type}
      className={cn('hlc-entrada max-md:min-h-[44px] file:border-0 file:bg-transparent file:text-sm file:font-medium', className)}
      ref={ref}
      {...props}
    />
  )
)
Input.displayName = 'Input'
