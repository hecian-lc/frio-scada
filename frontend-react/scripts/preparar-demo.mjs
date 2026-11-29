// Deja listo dist-demo/ para el demo público en GitHub Pages (https://hecian-lc.github.io/frio-scada/demo/):
// - sin el logo del distribuidor ni el service worker (el demo no los usa);
// - el manifest con rutas relativas, porque el demo vive en una subcarpeta.
import { readFileSync, rmSync, writeFileSync } from 'node:fs'

const dir = new URL('../dist-demo/', import.meta.url)
for (const f of ['logo-te.png', 'sw.js']) rmSync(new URL(f, dir), { force: true })

const ruta = new URL('manifest.webmanifest', dir)
const m = JSON.parse(readFileSync(ruta, 'utf8'))
const rel = (u) => (u.startsWith('/') ? `.${u}` : u)
writeFileSync(ruta, JSON.stringify({
  ...m,
  name: 'Demo — Cámaras frías',
  short_name: 'Demo cámaras',
  start_url: './',
  scope: './',
  icons: (m.icons ?? []).map((i) => ({ ...i, src: rel(i.src) })),
}, null, 2))
console.log('dist-demo listo')
