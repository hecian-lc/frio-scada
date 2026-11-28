import SimboloEstado, { type Variante } from './SimboloEstado'

// Marca de alarma: el símbolo «alta» de la marca HECIAN LC (cuadrado rojo «1»). El PLC no da prioridades, así que
// toda alarma es alta. variante: relleno sin reconocer (sin «Visto»), contorno reconocida (con «Visto»).
export default function MarcaAlarma({ size = 16, variante = 'sin-reconocer' }: { size?: number; variante?: Variante }) {
  return <SimboloEstado prioridad="alta" variante={variante} tamano={size} aria-hidden="true" className="shrink-0" />
}
