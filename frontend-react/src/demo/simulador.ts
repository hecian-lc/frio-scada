// Simulador del demo público (GitHub Pages): una planta con dos cámaras (C4 y C5) que se calcula solo a partir de
// la hora. Así el estado en vivo, los tramos, los descongelados, los eventos y las horas de compresor coinciden
// entre sí sin guardar nada. Mismas claves y valores que el poller (nodered/weg-modbus-poller/src/mapa.js).
import type { Estado } from '../store/camaras'
import type { FilaDescongelado } from '../lib/camaras'
import type { FilaCompresor } from '../lib/historial'
import type { TramoApi } from '../lib/paginaCamara'

const MIN = 60e3
const OFFSET_MS = -3 * 36e5                       // hora de planta (UTC-3 fijo), igual que lib/camaras.ts
export const CAMARAS_DEMO = ['C4', 'C5'] as const
type Cam = typeof CAMARAS_DEMO[number]

// Horarios de descongelado (hora de planta) y reparto: impares en la etapa 1, pares en la 2
export const HORARIOS_DEMO: Record<Cam, string[]> = { C4: ['00:30', '06:30', '12:30', '18:30'], C5: ['01:00', '07:00', '13:00', '19:00'] }
export const ETAPA_MIN = 20                      // descongelando
export const ESCURRE_MIN = 5                     // escurriendo después de cada etapa
const VENTANA_MIN = 2 * (ETAPA_MIN + ESCURRE_MIN)
const ETAPAS = '12121212'
// C5 G6 con la alarma de resistencia (no descongela) y C5 G8 deshabilitado: para que el demo muestre esos casos
const ALARMA = { c: 'C5', g: 6 }
const DESHABILITADO = { c: 'C5', g: 8 }
// La alarma aparece cada día a las 00:05 de planta y se resuelve a las 23:10: casi a cualquier hora hay una activa
const ALARMA_DESDE_MIN = 5

const pad = (n: number) => String(n).padStart(2, '0')
const aMin = (hhmm: string) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m }
/** 00:00 de planta del día que contiene t (ms) */
export const inicioDia = (t: number) => { const d = new Date(t + OFFSET_MS); d.setUTCHours(0, 0, 0, 0); return d.getTime() - OFFSET_MS }
const horaPlc = (t: number) => new Date(t + OFFSET_MS).toISOString().slice(0, 19).replace('T', ' ')
const etapaDe = (g: number) => (Number(ETAPAS[g - 1]) as 1 | 2)
const participa = (c: Cam, g: number) => !(c === ALARMA.c && g === ALARMA.g) && !(c === DESHABILITADO.c && g === DESHABILITADO.g)
const ALARMA_HASTA_MIN = 23 * 60 + 10
const enAlarma = (t: number) => { const m = (t - inicioDia(t)) / MIN; return m >= ALARMA_DESDE_MIN && m < ALARMA_HASTA_MIN }

/** Inicio (ms) de la ventana de descongelado que contiene t, o null */
function ventana(c: Cam, t: number): { h: number; inicio: number } | null {
  for (const base of [inicioDia(t), inicioDia(t) - 864e5]) {
    for (const [i, hora] of HORARIOS_DEMO[c].entries()) {
      const inicio = base + aMin(hora) * MIN
      if (t >= inicio && t < inicio + VENTANA_MIN * MIN) return { h: i + 1, inicio }
    }
  }
  return null
}

type EstadoGrupo = 'FRIO' | 'DESCONGELANDO' | 'ESCURRIENDO' | 'ALARMA RES' | 'DESHABILITADO'
/** Estado de un grupo en t y minutos que lleva en el descongelado (si está en uno) */
function grupo(c: Cam, g: number, t: number): { estado: EstadoGrupo; desdeMin: number } {
  if (c === DESHABILITADO.c && g === DESHABILITADO.g) return { estado: 'DESHABILITADO', desdeMin: 0 }
  if (c === ALARMA.c && g === ALARMA.g && enAlarma(t)) return { estado: 'ALARMA RES', desdeMin: 0 }
  const v = ventana(c, t)
  if (v && participa(c, g)) {
    const m = (t - v.inicio) / MIN - (etapaDe(g) === 1 ? 0 : ETAPA_MIN + ESCURRE_MIN)
    if (m >= 0 && m < ETAPA_MIN) return { estado: 'DESCONGELANDO', desdeMin: Math.floor(m) }
    if (m >= ETAPA_MIN && m < ETAPA_MIN + ESCURRE_MIN) return { estado: 'ESCURRIENDO', desdeMin: Math.floor(m) }
  }
  return { estado: 'FRIO', desdeMin: 0 }
}

// Compresor en frío: ciclos de 18 min con 11 encendido, desfasados por grupo
const CICLO_MIN = 18, ENCENDIDO_MIN = 11
const fase = (c: Cam, g: number) => (g * 5 + (c === 'C5' ? 3 : 0)) % CICLO_MIN
const compresor = (c: Cam, g: number, t: number) => grupo(c, g, t).estado === 'FRIO' && ((t / MIN + fase(c, g)) % CICLO_MIN) < ENCENDIDO_MIN

/** Estado plano como lo publica el poller en frio/estado (sin _ts ni _conectado) */
export function estadoEn(t: number): Estado {
  const d: Estado = {
    version_mapa: 3, version_programa: 12, hora_plc: horaPlc(t), reloj_ok: 1, alarma_reloj: 0, alarma_indice: 0,
    alarma_activa: enAlarma(t) ? 1 : 0, arranque_con_manual_pendiente: 0, huso_min: -180, alarmas_cantidad: enAlarma(t) ? 1 : 0, eventos_total: 18240,
    'param.horas_max_sin_desc': 12, 'param.horas_max_manual': 4, 'param.res_man_max_min': 30,
    mando_remoto_hab: 1, sin_mando_remoto: 0, canal_version: 1,
  }
  for (const c of CAMARAS_DEMO) {
    const v = ventana(c, t)
    const enEtapa = (e: 1 | 2) => !!v && (() => { const m = (t - v.inicio) / MIN - (e === 1 ? 0 : ETAPA_MIN + ESCURRE_MIN); return m >= 0 && m < ETAPA_MIN })()
    d[`${c}.modo`] = 'AUTOMATICO'
    d[`${c}.orden_etapa0`] = enEtapa(1) ? 1 : 0
    d[`${c}.orden_etapa1`] = enEtapa(2) ? 1 : 0
    d[`${c}.alarma_espera`] = 0; d[`${c}.alarma_recuperacion`] = 0; d[`${c}.alarma_manual`] = 0
    d[`${c}.alarma_activa`] = c === ALARMA.c && enAlarma(t) ? 1 : 0
    d[`${c}.recuperacion_min`] = 10
    for (let g = 1; g <= 8; g++) {
      const p = `${c}.G${g}.`
      const { estado, desdeMin } = grupo(c, g, t)
      const desc = estado === 'DESCONGELANDO'
      const comp = compresor(c, g, t)
      const hab = !(c === DESHABILITADO.c && g === DESHABILITADO.g)
      const alarma = estado === 'ALARMA RES'
      const diasBase = 400 + g * 13 + (c === 'C5' ? 90 : 0)
      Object.assign(d, {
        [p + 'estado']: estado, [p + 'modo']: hab ? 'AUTO' : 'FUERA DE SERVICIO', [p + 'res_manual_resta_min']: 0,
        [p + 'comp']: comp ? 1 : 0, [p + 'eva']: estado === 'FRIO' ? 1 : 0, [p + 'res']: desc ? 1 : 0,
        [p + 'descongelando']: desc ? 1 : 0, [p + 'listo']: estado === 'ESCURRIENDO' ? 1 : 0,
        [p + 'alarma_res']: alarma ? 1 : 0, [p + 'alarma_sin_desc']: 0,
        [p + 'min_descongelado']: desc ? desdeMin : 0, [p + 'min_recuperacion']: 0,
        [p + 'arranques']: Math.round(diasBase * 52 + (t / MIN) / CICLO_MIN % 1000),
        [p + 'horas_marcha']: Number((diasBase * 14.2 + ((t - inicioDia(t)) / 36e5) * 0.6).toFixed(2)),
        [p + 'horas_sin_desc']: Number(((t - (ventana(c, t)?.inicio ?? ultimoDescongelado(c, t))) / 36e5).toFixed(2)),
        [p + 'habilitado']: hab ? 1 : 0, [p + 'res_bloqueada']: 0,
        [p + 'comp_pedido']: comp ? 1 : 0, [p + 'eva_pedido']: estado === 'FRIO' ? 1 : 0, [p + 'res_pedido']: desc ? 1 : 0,
      })
      if (c === 'C4') d[p + 'habilitado_hmi'] = 1
    }
    for (let h = 1; h <= 4; h++) {
      const p = `${c}.H${h}.`
      const activo = v?.h === h
      Object.assign(d, {
        [p + 'estado']: activo ? 'EN VENTANA' : 'PROGRAMADO', [p + 'en_ventana']: activo ? 1 : 0,
        [p + 'hora_invalida']: 0, [p + 'solapado']: 0, [p + 'tiempo_invalido']: 0, [p + 'duracion_min']: VENTANA_MIN,
        [p + 'hora']: HORARIOS_DEMO[c][h - 1], [p + 'etapas']: ETAPAS, [p + 'habilitado_hmi']: 1,
        [p + 'etapa0_orden']: activo && enEtapa(1) ? 1 : 0, [p + 'etapa1_orden']: activo && enEtapa(2) ? 1 : 0,
        [p + 'etapa0_min']: ETAPA_MIN, [p + 'etapa1_min']: ETAPA_MIN, [p + 'etapa0_habilitada']: 1, [p + 'etapa1_habilitada']: 1,
      })
    }
  }
  return d
}

/** Inicio del último descongelado de la cámara antes de t */
function ultimoDescongelado(c: Cam, t: number): number {
  let ultimo = inicioDia(t) - 864e5
  for (const base of [inicioDia(t) - 864e5, inicioDia(t)]) {
    for (const hora of HORARIOS_DEMO[c]) { const i = base + aMin(hora) * MIN; if (i <= t) ultimo = Math.max(ultimo, i) }
  }
  return ultimo
}

/** Ventanas de descongelado que empezaron en [desde, hasta) */
function ventanas(c: Cam, desde: number, hasta: number): { h: number; inicio: number }[] {
  const r: { h: number; inicio: number }[] = []
  for (let base = inicioDia(desde); base < hasta; base += 864e5) {
    HORARIOS_DEMO[c].forEach((hora, i) => { const inicio = base + aMin(hora) * MIN; if (inicio >= desde && inicio < hasta) r.push({ h: i + 1, inicio }) })
  }
  return r
}

const gruposEtapa = (c: Cam, e: 1 | 2) => [1, 2, 3, 4, 5, 6, 7, 8].filter(g => etapaDe(g) === e && participa(c, g)).map(g => `G${g}`).join(',')

/** Filas de /api/camaras/descongelados: una por etapa terminada antes de ahora */
export function descongelados(desde: number, hasta: number, ahora: number, camara = ''): FilaDescongelado[] {
  const filas: FilaDescongelado[] = []
  for (const c of CAMARAS_DEMO) {
    if (camara && camara !== c) continue
    for (const v of ventanas(c, desde - VENTANA_MIN * MIN, Math.min(hasta, ahora))) {
      for (const e of [1, 2] as const) {
        const inicio = v.inicio + (e === 1 ? 0 : (ETAPA_MIN + ESCURRE_MIN) * MIN)
        const fin = inicio + ETAPA_MIN * MIN
        if (fin > ahora || inicio < desde || inicio >= hasta) continue
        filas.push({ camara: c, horario: `H${v.h}`, etapa: e, grupos: gruposEtapa(c, e), inicio, fin, duracionS: ETAPA_MIN * 60, cortados: '', saltado: false, noEjecutada: false })
      }
    }
  }
  return filas.sort((a, b) => a.inicio - b.inicio)
}

export interface EventoDemo { ts: number; hora_plc: string; texto: string; estado: number }
/** Filas de /api/camaras/eventos: etapas de descongelado, la alarma de C5 G6 y un par de maniobras */
export function eventos(desde: number, hasta: number, ahora: number, camara = ''): EventoDemo[] {
  const r: EventoDemo[] = []
  const add = (ts: number, texto: string, estado: number) => { if (ts >= desde && ts < hasta && ts <= ahora) r.push({ ts, hora_plc: horaPlc(ts), texto, estado }) }
  for (const c of CAMARAS_DEMO) {
    for (const v of ventanas(c, desde - VENTANA_MIN * MIN, hasta)) {
      for (const e of [1, 2] as const) {
        const inicio = v.inicio + (e === 1 ? 0 : (ETAPA_MIN + ESCURRE_MIN) * MIN)
        add(inicio, `${c} DESCONGELADO ETAPA ${e - 1}`, 1)   // el PLC numera las etapas desde 0
        add(inicio + ETAPA_MIN * MIN, `${c} DESCONGELADO ETAPA ${e - 1}`, 0)
      }
    }
  }
  for (let base = inicioDia(desde); base < hasta; base += 864e5) {
    add(base + ALARMA_DESDE_MIN * MIN, `${ALARMA.c} G${ALARMA.g} RESISTENCIA T.MAX`, 1)
    add(base + (5 * 60 + 15) * MIN, 'C4 G2 MODO MANUAL', 1)
    add(base + (5 * 60 + 32) * MIN, 'C4 G2 MODO AUTO', 1)
    add(base + ALARMA_HASTA_MIN * MIN, `${ALARMA.c} G${ALARMA.g} RESISTENCIA T.MAX`, 0)
  }
  return r.filter(e => !camara || e.texto.startsWith(camara + ' ')).sort((a, b) => a.ts - b.ts)
}

const ESTADO_TRAMO: Record<EstadoGrupo, TramoApi['estado']> = { FRIO: 'frio', DESCONGELANDO: 'descongelando', ESCURRIENDO: 'descongelando', 'ALARMA RES': 'apagado', DESHABILITADO: 'apagado' }
/** Filas de /api/camaras/tramos: estado de cada grupo por tramos de 1 min, unidos */
export function tramos(desde: number, hasta: number, ahora: number, camara = ''): TramoApi[] {
  const t1 = Math.min(hasta, ahora)
  const r: TramoApi[] = []
  for (const c of CAMARAS_DEMO) {
    if (camara && camara !== c) continue
    for (let g = 1; g <= 8; g++) {
      let u: TramoApi | null = null
      for (let t = desde; t < t1; t += MIN) {
        const estado = ESTADO_TRAMO[grupo(c, g, t).estado]
        const fin = new Date(Math.min(t + MIN, t1)).toISOString()
        if (u && u.estado === estado) u.fin = fin
        else { u = { camara: c, grupo: `G${g}`, inicio: new Date(t).toISOString(), fin, estado }; r.push(u) }
      }
    }
  }
  return r
}

/** Filas de /api/camaras/compresores: horas y arranques por grupo y día de planta */
export function compresores(desde: number, hasta: number, ahora: number, camara = ''): FilaCompresor[] {
  const r: FilaCompresor[] = []
  for (let base = inicioDia(desde); base < Math.min(hasta, ahora); base += 864e5) {
    const fin = Math.min(base + 864e5, ahora)
    const dia = new Date(base + OFFSET_MS).toISOString().slice(0, 10)
    for (const c of CAMARAS_DEMO) {
      if (camara && camara !== c) continue
      for (let g = 1; g <= 8; g++) {
        let minutos = 0, arranques = 0, prev = false
        const porHora = new Map<number, number>()
        for (let t = base; t < fin; t += MIN) {
          const on = compresor(c, g, t)
          if (on) minutos++
          if (on && !prev) { arranques++; const h = Math.floor((t - base) / 36e5); porHora.set(h, (porHora.get(h) ?? 0) + 1) }
          prev = on
        }
        r.push({ camara: c, dia, grupo: `G${g}`, horas: Number((minutos / 60).toFixed(2)), arranques, maxArranquesHora: Math.max(0, ...porHora.values()) })
      }
    }
  }
  return r
}

/** Filas de /api/camaras/comunicacion: un corte corto ayer a la tarde */
export function comunicacion(desde: number, hasta: number, ahora: number): Record<string, number | boolean>[] {
  const ayer = inicioDia(ahora) - 864e5
  const fila = (ts: number, conectado: boolean) => ({ ts, conectado, descartadas: 0, eventos_perdidos: 0, lineas_descartadas: 0, mapa_incompatible: 0 })
  return [fila(ayer + (16 * 60 + 42) * MIN, false), fila(ayer + (16 * 60 + 46) * MIN, true)].filter(f => f.ts >= desde && f.ts < hasta)
}

export const horaPlanta = (t: number) => `${pad(new Date(t + OFFSET_MS).getUTCHours())}:${pad(new Date(t + OFFSET_MS).getUTCMinutes())}`
