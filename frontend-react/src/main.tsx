import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, HashRouter } from 'react-router-dom'
import { ThemeProvider } from './lib/theme'
import { Toaster } from 'sonner'
import App from './App'
import '@fontsource/barlow-condensed/500.css'   // títulos, barra y bandas de panel (marca HECIAN LC v0.1.0)
import '@fontsource/barlow-condensed/600.css'
import '@fontsource/inter/400.css'
import '@fontsource/inter/500.css'
import '@fontsource/inter/600.css'
import '@fontsource/inter/700.css'
import '@fontsource/jetbrains-mono/400.css'
import '@fontsource/jetbrains-mono/500.css'
import './marca/colores.css'          // HECIAN LC marca v0.1.0: antes que los tokens, que la conectan con el portal
import './marca/hecian-botones.css'
import './marca/hecian-componentes.css' // componentes de interfaz (marca v0.6.0): campos, selectores, tablas, paneles, diálogos y avisos
import './marca/hecian-estados.css'    // símbolos de estado unificados (alarmas y calidad del dato)
import './hmi/tokens.css'
import './index.css'

// Demo público en GitHub Pages: rutas con # (Pages no reescribe al index.html), sin service worker y con el simulador
// de src/demo/ en lugar del servidor. En el build de planta VITE_DEMO no está y el simulador no entra al bundle.
const DEMO = import.meta.env.VITE_DEMO === '1'
const Router = DEMO ? HashRouter : BrowserRouter

const montar = () => ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Router>
      <ThemeProvider>
        <App />
        {/* Avisos flotantes de la marca (.hlc-aviso): mensajes de la app, sin rojo ni verde; el error lleva borde de 2 px */}
        <Toaster position="top-right" toastOptions={{ unstyled: true, classNames: {
          toast: "hlc-aviso w-full items-center [box-shadow:var(--hlc-sombra)]", error: "hlc-aviso--error",
          title: "font-semibold", description: "text-texto-2",
        } }} />
      </ThemeProvider>
    </Router>
  </React.StrictMode>
)
if (DEMO) import('./demo/instalar').then(montar)
else montar()

// PWA: registrar el service worker (instalable + shell offline)
if (!DEMO && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => { /* PWA opcional */ })
  })
}
