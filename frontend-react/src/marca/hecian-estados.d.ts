// Tipos de hecian-estados.js (copia sin cambios del repo de marca, estados/). El .js no se edita a mano.
import type { ComponentType, SVGProps } from 'react'

export type Prioridad = 'alta' | 'media' | 'baja' | 'invalido' | 'suprimida' | 'fuera-de-servicio'
export type Variante = 'sin-reconocer' | 'reconocida' | 'normalizada'

export interface Simbolo { etiqueta: string; cuerpo: string }
export const SIMBOLOS: Record<string, Simbolo>

export function idEstado(prioridad: Prioridad, variante?: Variante): string
export function simboloEstado(prioridad: Prioridad, variante?: Variante, opciones?: { tamano?: number; titulo?: string }): string

export type PropsSimboloEstado = Omit<SVGProps<SVGSVGElement>, 'children' | 'dangerouslySetInnerHTML'> & {
  prioridad: Prioridad
  variante?: Variante
  tamano?: number
  titulo?: string
}
export function crearSimboloReact(react: unknown): ComponentType<PropsSimboloEstado>
