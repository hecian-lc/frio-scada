import { readFileSync, existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

// Marca HECIAN LC v0.2.0: copia de los botones, firma en la app y licencia propietaria (plantillas/ESTANDAR.md)
const leer = (ruta: string) => readFileSync(new URL(ruta, import.meta.url), 'utf8')

describe('marca HECIAN LC v0.2.0', () => {
  it('los botones copiados son los de la v0.2.0 y el deshabilitado no lleva relleno', () => {
    const css = leer('./hecian-botones.css')
    expect(css).toContain('HECIAN LC · botones · v0.2.0')
    const regla = css.slice(css.indexOf('.hlc-btn:disabled'), css.indexOf('}', css.indexOf('.hlc-btn:disabled')))
    expect(regla).toContain('background: transparent')
    expect(regla).toContain('dashed var(--hlc-off-borde)')
  })
  it('están los SVG de la firma y del isotipo en claro y oscuro', () => {
    for (const f of ['firma-claro.svg', 'firma-oscuro.svg', 'isotipo-positivo.svg', 'isotipo-negativo.svg']) {
      expect(existsSync(new URL(`./${f}`, import.meta.url)), f).toBe(true)
    }
  })
  it('package.json declara la licencia propietaria', () => {
    const pkg = JSON.parse(leer('../../package.json'))
    expect(pkg).toMatchObject({ license: 'UNLICENSED', private: true, author: 'HECIAN LC' })
  })
  it('el favicon y los íconos de la PWA son los del isotipo', () => {
    const html = leer('../../index.html')
    expect(html).toContain('href="/favicon.svg"')
    expect(html).toContain('href="/favicon.ico"')
    for (const f of ['favicon.ico', 'favicon.svg', 'favicon-16.png', 'favicon-32.png', 'favicon-48.png', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-192.png', 'icon-maskable-512.png']) {
      expect(existsSync(new URL(`../../public/${f}`, import.meta.url)), f).toBe(true)
    }
  })
})

// Símbolos de estado unificados (repo de marca, estados/): copia sin cambios, importada una vez y sin los símbolos viejos
describe('símbolos de estado unificados HECIAN LC', () => {
  it('los archivos copiados son los generados por estados/fuente/generar.py', () => {
    expect(leer('./hecian-estados.css')).toContain('generado por estados/fuente/generar.py')
    expect(leer('./hecian-estados.js')).toContain('generado por estados/fuente/generar.py')
    expect(existsSync(new URL('./hecian-estados.d.ts', import.meta.url))).toBe(true)
  })
  it('el CSS de estados se importa en main.tsx, después de los botones y antes de los tokens', () => {
    const main = leer('../main.tsx')
    const i = main.indexOf("import './marca/hecian-estados.css'")
    expect(i).toBeGreaterThan(main.indexOf("import './marca/hecian-botones.css'"))
    expect(i).toBeLessThan(main.indexOf("import './hmi/tokens.css'"))
  })
  it('las marcas de alarma y de dato que falta usan los símbolos de la marca', () => {
    expect(leer('../components/MarcaAlarma.tsx')).toContain('prioridad="alta"')
    expect(leer('../components/MarcaSinDatos.tsx')).toContain('prioridad="invalido"')
  })
  it('no queda el cuadrado «!» propio ni el verde de «todo bien»', () => {
    for (const f of ['../components/TarjetaAlarma.tsx', '../components/marco/AvisoAlarmaCelular.tsx', '../components/PanelAlarmas.tsx', '../views/Historial.tsx',
      '../components/marco/BarraEstado.tsx', '../components/marco/BarraApp.tsx', '../components/Navegacion.tsx', '../components/ui/segmentado.tsx']) {
      const src = leer(f)
      expect(src, f).not.toMatch(/bg-estado-alta[^"]*">!</)
      expect(src, f).not.toContain('rounded-full bg-estado-alta')
      expect(src, f).not.toMatch(/text-ok-texto|bg-ok-texto|tono="ok"/)
    }
  })
})

// Componentes de interfaz (repo de marca, css/hecian-componentes.css v0.6.0): copia sin cambios, conectada a los
// tokens del portal y usada por los componentes base
describe('componentes de interfaz HECIAN LC v0.6.0', () => {
  it('el CSS copiado es el de la v0.6.0 y se importa después de los botones y antes de los tokens', () => {
    expect(leer('./hecian-componentes.css')).toContain('HECIAN LC · componentes de interfaz · v0.6.0')
    const main = leer('../main.tsx')
    const i = main.indexOf("import './marca/hecian-componentes.css'")
    expect(i).toBeGreaterThan(main.indexOf("import './marca/hecian-botones.css'"))
    expect(i).toBeLessThan(main.indexOf("import './hmi/tokens.css'"))
  })
  it('las superficies de los componentes salen de los tokens del portal', () => {
    const tokens = leer('../hmi/tokens.css')
    for (const v of ['--hlc-fondo: var(--suelo)', '--hlc-panel: var(--panel)', '--hlc-texto: var(--texto)', '--hlc-linea-campo: var(--borde-campo)', '--hlc-sel-fondo: var(--seleccion)']) {
      expect(tokens).toContain(v)
    }
  })
  it('los componentes base usan las clases de la marca', () => {
    const usa: Record<string, string> = {
      'ui/input.tsx': 'hlc-entrada', 'ui/select.tsx': 'hlc-desplegable', 'ui/switch.tsx': 'hlc-interruptor',
      'ui/tabs.tsx': 'hlc-sel--pestana', 'ui/table.tsx': 'hlc-tabla', 'ui/dialog.tsx': 'hlc-dialogo',
      'ui/badge.tsx': 'hlc-insignia', 'ui/segmentado.tsx': 'hlc-segmentado', 'Panel.tsx': 'hlc-panel__banda',
    }
    for (const [f, cls] of Object.entries(usa)) expect(leer(`../components/${f}`), f).toContain(cls)
  })
  it('los errores de la aplicación no van en rojo', () => {
    for (const f of ['../views/Login.tsx', '../views/Config.tsx', '../views/ConexionTab.tsx', '../views/Reportes.tsx', '../components/HojaEquipo.tsx', '../components/EditorProgramacion.tsx', '../App.tsx']) {
      const src = leer(f)
      expect(src, f).not.toMatch(/text-destructive|border-destructive|text-estado-alta/)
    }
    expect(leer('../main.tsx')).not.toContain('richColors')
  })
})
