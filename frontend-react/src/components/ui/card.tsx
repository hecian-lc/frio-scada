import * as React from 'react'
import { cn } from '@/lib/utils'

// Panel de la marca HECIAN LC (.hlc-panel): banda de título de 28 px en versalitas, cuerpo y pie.
export const Card = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => <div ref={ref} className={cn('hlc-panel', className)} {...props} />
)
Card.displayName = 'Card'

export const CardHeader = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => <div ref={ref} className={cn('hlc-panel__banda', className)} {...props} />
)
CardHeader.displayName = 'CardHeader'

// Primer hijo de la banda: toma las versalitas de .hlc-panel__banda
export const CardTitle = React.forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLHeadingElement>>(
  (props, ref) => <h3 ref={ref} {...props} />
)
CardTitle.displayName = 'CardTitle'

export const CardDescription = React.forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLParagraphElement>>(
  ({ className, ...props }, ref) => <p ref={ref} className={cn('hlc-panel__nota', className)} {...props} />
)
CardDescription.displayName = 'CardDescription'

export const CardContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => <div ref={ref} className={cn('hlc-panel__cuerpo', className)} {...props} />
)
CardContent.displayName = 'CardContent'

export const CardFooter = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => <div ref={ref} className={cn('hlc-panel__pie', className)} {...props} />
)
CardFooter.displayName = 'CardFooter'
