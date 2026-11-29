import { MessageCircle, Phone } from 'lucide-react'
import { cn } from '../lib/utils'
import { telHref, useGuardia, waHref } from '../lib/guardia'

// A quién llamar ahora: la persona de guardia del turno en curso (nada si no hay nadie)
export default function ContactoGuardia({ compacto }: { compacto?: boolean }) {
  const { actual } = useGuardia()
  if (!actual) return null
  const cls = cn('hlc-btn hlc-btn--secundario shrink-0',
    compacto ? '[--alto:44px]' : 'max-md:[--alto:44px]')
  return (
    <span className="inline-flex shrink-0 flex-wrap items-center gap-2">
      <a href={telHref(actual.telefono)} className={cls}><Phone aria-hidden="true" className="h-[14px] w-[14px]" />Llamar a {actual.nombre}</a>
      {actual.whatsapp && !compacto && <a href={waHref(actual.telefono)} target="_blank" rel="noreferrer" className={cls}><MessageCircle aria-hidden="true" className="h-[14px] w-[14px]" />WhatsApp</a>}
    </span>
  )
}
