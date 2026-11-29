import * as React from 'react'
import * as LabelPrimitive from '@radix-ui/react-label'
import { cn } from '@/lib/utils'

// Etiqueta de campo de la marca HECIAN LC (.hlc-etiqueta: 12 px, Inter 500)
export const Label = React.forwardRef<
  React.ElementRef<typeof LabelPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof LabelPrimitive.Root>
>(({ className, ...props }, ref) => (
  <LabelPrimitive.Root ref={ref} className={cn('hlc-etiqueta peer-disabled:cursor-not-allowed', className)} {...props} />
))
Label.displayName = LabelPrimitive.Root.displayName
