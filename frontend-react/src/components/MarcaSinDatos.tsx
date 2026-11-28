import SimboloEstado from './SimboloEstado'

// Marca de dato que falta (sin comunicación, dato viejo, N/D): el símbolo «invalido» de la marca HECIAN LC (círculo violeta «?»)
export default function MarcaSinDatos({ size = 16 }: { size?: number }) {
  return <SimboloEstado prioridad="invalido" tamano={size} aria-hidden="true" className="shrink-0" />
}
