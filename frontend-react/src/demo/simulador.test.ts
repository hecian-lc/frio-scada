import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { compresores, descongelados, estadoEn, eventos, inicioDia, tramos, ETAPA_MIN } from './simulador'
import { ventanaPlanta } from '../lib/camaras'

// Demo público: el simulador tiene que ser coherente consigo mismo (lo que se ve en vivo, en los descongelados y en
// los eventos) y no mostrar clientes.
const DIA = Date.parse('2026-11-29T00:00:00-03:00')
const en = (hhmm: string) => DIA + (Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3))) * 60e3

describe('simulador del demo', () => {
  it('el día empieza a las 00:00 de planta', () => {
    expect(inicioDia(en('13:45'))).toBe(DIA)
    expect(new Date(DIA).toISOString()).toBe(ventanaPlanta('2026-11-29', '2026-11-29').desde)
  })

  it('a las 06:35 la C4 descongela la etapa 1 (impares) y los pares enfrían', () => {
    const e = estadoEn(en('06:35'))
    expect(e['C4.G1.estado']).toBe('DESCONGELANDO')
    expect(e['C4.G1.res']).toBe(1)
    expect(e['C4.G1.comp']).toBe(0)
    expect(e['C4.G2.estado']).toBe('FRIO')
    expect(e['C4.H2.estado']).toBe('EN VENTANA')
    expect(e['C4.H1.estado']).toBe('PROGRAMADO')
    expect(e.hora_plc).toBe('2026-11-29 06:35:00')
  })

  it('C5 G6 tiene la alarma de resistencia y C5 G8 está deshabilitado', () => {
    const e = estadoEn(en('12:00'))
    expect(e['C5.G6.estado']).toBe('ALARMA RES')
    expect(e['C5.G6.alarma_res']).toBe(1)
    expect(e['C5.G8.estado']).toBe('DESHABILITADO')
    expect(e['C5.G8.habilitado']).toBe(0)
  })

  it('las etapas terminadas son descongelados con sus grupos, sin los que no participan', () => {
    const filas = descongelados(DIA, DIA + 864e5, en('10:30'))
    expect(filas.map(f => `${f.camara} ${f.horario}.${f.etapa}`)).toEqual(['C4 H1.1', 'C4 H1.2', 'C5 H1.1', 'C5 H1.2', 'C4 H2.1', 'C4 H2.2', 'C5 H2.1', 'C5 H2.2'])
    expect(filas[0].grupos).toBe('G1,G3,G5,G7')
    expect(filas.find(f => f.camara === 'C5' && f.etapa === 2)!.grupos).toBe('G2,G4')
    expect(filas[0].duracionS).toBe(ETAPA_MIN * 60)
  })

  it('cada etapa tiene su evento de inicio y de fin, y la alarma aparece una vez', () => {
    const ev = eventos(DIA, DIA + 864e5, en('08:30'))
    const etapa = ev.filter(e => e.texto === 'C4 DESCONGELADO ETAPA 0')
    expect(etapa.map(e => e.estado)).toEqual([1, 0, 1, 0])
    expect(ev.filter(e => e.texto === 'C5 G6 RESISTENCIA T.MAX')).toHaveLength(1)
    expect(eventos(DIA, DIA + 864e5, en('08:30'), 'C4').every(e => e.texto.startsWith('C4 '))).toBe(true)
  })

  it('los tramos cubren el día hasta ahora sin huecos', () => {
    const ahora = en('09:00')
    const g1 = tramos(DIA, DIA + 864e5, ahora, 'C4').filter(t => t.grupo === 'G1')
    expect(g1[0].inicio).toBe(new Date(DIA).toISOString())
    expect(g1[g1.length - 1].fin).toBe(new Date(ahora).toISOString())
    for (let i = 1; i < g1.length; i++) expect(g1[i].inicio).toBe(g1[i - 1].fin)
    expect(g1.map(t => t.estado)).toEqual(['frio', 'descongelando', 'frio', 'descongelando', 'frio'])
  })

  it('los compresores suman horas y arranques razonables', () => {
    const c = compresores(DIA, DIA + 864e5, DIA + 864e5)
    const g2 = c.find(f => f.camara === 'C4' && f.grupo === 'G2')!
    expect(g2.dia).toBe('2026-11-29')
    expect(g2.horas).toBeGreaterThan(10)
    expect(g2.horas).toBeLessThan(16)
    expect(g2.maxArranquesHora).toBeLessThanOrEqual(4)
    expect(c.find(f => f.camara === 'C5' && f.grupo === 'G8')!.horas).toBe(0)
  })
})

describe('demo público', () => {
  const leer = (ruta: string) => readFileSync(new URL(ruta, import.meta.url), 'utf8')

  it('el modo demo compila con datos de prueba', () => {
    const env = leer('../../.env.demo')
    expect(env).toMatch(/^VITE_DATA_MODE=mock$/m)
    expect(env).toMatch(/^VITE_DEMO=1$/m)
  })

  it('el demo no muestra clientes ni distribuidores', () => {
    for (const f of ['./simulador.ts', './instalar.ts']) expect(leer(f), f).not.toMatch(/agriplus|tecno ?electric|unifrisa/i)
    const b = leer('../store/branding.ts')
    const demo = b.slice(b.indexOf('const BASE: Branding'), b.indexOf('// La última marca vista'))
    expect(demo).toContain("name: 'Cámaras demo'")
    expect(demo).toContain("footer: ''")
  })

  it('el simulador entra solo con VITE_DEMO', () => {
    expect(leer('../main.tsx')).toMatch(/if \(DEMO\) import\('\.\/demo\/instalar'\)/)
  })
})
