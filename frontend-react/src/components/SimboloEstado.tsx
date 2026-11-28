import React from 'react'
import { crearSimboloReact } from '../marca/hecian-estados.js'
export type { Prioridad, Variante } from '../marca/hecian-estados.js'

// Símbolos de estado unificados de la marca HECIAN LC (src/marca/hecian-estados.*): alta = cuadrado «1» rojo,
// invalido = círculo «?» violeta (sin comunicación, dato viejo, N/D). Siguen el tema con las variables --hlc-estado-*.
// Tamaños: 12 px en tablas densas, 16 px en listas y banda, 20 px en fichas. Lo normal no lleva símbolo.
export const SimboloEstado = crearSimboloReact(React)
export default SimboloEstado
