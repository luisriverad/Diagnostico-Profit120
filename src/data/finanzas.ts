import type { CampoFinanciero, FormatoRazon, Razon } from '@/types'

/** Tasa de ISR usada para llevar la utilidad de operación a NOPAT. */
export const ISR = 0.30

/** Año comercial. Todas las razones en días se calculan sobre 360, no 365. */
const DIAS = 360

/**
 * RAZONES. Ninguna de estas se le pregunta al cliente: todas salen de los
 * doce campos capturados. El grupo 'rentabilidad' responde "¿cuánto deja el
 * negocio?"; el grupo 'real' responde "¿dónde está el dinero?" — son las que
 * no se ven en el estado de resultados y donde suele estar el problema.
 */
export const RAZONES: Razon[] = [
  /* ---------- Rentabilidad ---------- */
  {
    clave: 'ros',
    concepto: 'ROS · Rentabilidad sobre venta',
    formula: 'Utilidad de operación / Facturación',
    grupo: 'rentabilidad',
    formato: 'pct',
    mejorSi: 'alto',
    usa: ['utilidadOperativa', 'ventas'],
    calcular: (v) => v.ventas ? v.utilidadOperativa / v.ventas : null,
    lectura: 'Cuánto te deja cada peso que vendes antes de intereses e impuestos. Si cae mientras tu venta sube, tu crecimiento está comprando pérdida.',
  },
  {
    clave: 'margenEbitda',
    concepto: 'Margen EBITDA',
    formula: 'EBITDA / Facturación',
    grupo: 'rentabilidad',
    formato: 'pct',
    mejorSi: 'alto',
    usa: ['ebitda', 'ventas'],
    calcular: (v) => v.ventas ? v.ebitda / v.ventas : null,
    lectura: 'Lo que deja tu operación antes de depreciar, financiar y pagar impuestos. Es la vara con la que el banco y cualquier comprador miden tu negocio, porque no depende de cómo esté contabilizado el activo.',
  },
  {
    clave: 'roic',
    concepto: 'ROIC · Retorno sobre capital invertido',
    formula: 'Utilidad de operación × (1 − 30% de ISR) / (Capital contable + Deuda con costo)',
    grupo: 'rentabilidad',
    formato: 'pct',
    mejorSi: 'alto',
    usa: ['utilidadOperativa', 'capital', 'deuda'],
    calcular: (v) => {
      const invertido = v.capital + v.deuda
      return v.capital > 0 && invertido > 0 ? (v.utilidadOperativa * (1 - ISR)) / invertido : null
    },
    lectura: 'El juicio de fondo, el retorno de todo el dinero metido a tu negocio, propio y prestado. Si queda por debajo del costo de tu deuda, crecer destruye valor.',
  },

  /* ---------- Razones reales ---------- */
  {
    clave: 'cto',
    concepto: 'Capital de trabajo operativo',
    formula: 'Caja + Cuentas por cobrar + Inventario − Cuentas por pagar',
    grupo: 'real',
    formato: 'mxn',
    mejorSi: 'bajo',
    usa: ['caja', 'cxc', 'inventarioFinal', 'cxp'],
    calcular: (v) => v.caja + v.cxc + v.inventarioFinal - v.cxp,
    lectura: 'El dinero que tu operación tiene secuestrado para poder funcionar. No aparece como gasto en ningún lado y por eso nadie lo defiende.',
  },
  {
    clave: 'ventaNomina',
    concepto: 'Venta por peso de nómina',
    formula: 'Facturación / Nómina anual total',
    grupo: 'real',
    formato: 'veces',
    mejorSi: 'alto',
    usa: ['ventas', 'nomina'],
    calcular: (v) => v.nomina ? v.ventas / v.nomina : null,
    lectura: 'La productividad real de tu gente. Contratar sin mover este número es crecer tu costo fijo, no tu capacidad.',
  },

  {
    clave: 'deudaEbitda',
    concepto: 'Deuda con costo sobre EBITDA',
    formula: 'Deuda con costo / EBITDA',
    grupo: 'real',
    formato: 'veces',
    mejorSi: 'bajo',
    usa: ['deuda', 'ebitda'],
    calcular: (v) => v.ebitda > 0 ? v.deuda / v.ebitda : null,
    lectura: 'El covenant que trae escrito casi todo crédito bancario en México. Arriba de 3.5 veces la mayoría de los contratos ya está en incumplimiento técnico, aunque nadie te haya llamado todavía.',
  },

  /* ---------- Capital de trabajo en días ---------- */
  {
    clave: 'cxcDias',
    concepto: 'Cartera · Cuentas por cobrar en días',
    formula: 'Cuentas por cobrar / (Facturación / 360)',
    grupo: 'dias',
    formato: 'dias',
    mejorSi: 'bajo',
    usa: ['cxc', 'ventas'],
    calcular: (v) => v.ventas ? v.cxc / (v.ventas / DIAS) : null,
    lectura: 'Cuántos días tardan tus clientes en pagar lo que ya les entregaste. Cada día de más es dinero que les prestas sin cobrarles interés.',
  },
  {
    clave: 'invDias',
    concepto: 'Inventarios en días',
    formula: 'Inventario / (Costo de ventas / 360)',
    grupo: 'dias',
    formato: 'dias',
    mejorSi: 'bajo',
    usa: ['inventarioFinal', 'costoVentas'],
    calcular: (v) => v.costoVentas ? v.inventarioFinal / (v.costoVentas / DIAS) : null,
    lectura: 'Cuántos días de venta están parados en tu bodega. Es capital detenido que además se obsoleta, se merma y ocupa espacio.',
  },
  {
    clave: 'cxpDias',
    concepto: 'Cuentas por pagar en días',
    formula: 'Cuentas por pagar / (Compras del ejercicio / 360)',
    grupo: 'dias',
    formato: 'dias',
    mejorSi: 'alto',
    usa: ['cxp', 'compras'],
    calcular: (v) => v.compras ? v.cxp / (v.compras / DIAS) : null,
    lectura: 'Cuántos días tardas en pagarles a tus proveedores. Es la única fuente de financiamiento gratis del ciclo, y casi nadie la negocia a propósito.',
  },
  {
    clave: 'cicloEfectivo',
    concepto: 'Ciclo de conversión de efectivo',
    formula: 'Días de cobro + Días de inventario − Días de pago',
    grupo: 'dias',
    formato: 'dias',
    mejorSi: 'bajo',
    usa: ['cxc', 'ventas', 'inventarioFinal', 'costoVentas', 'cxp', 'compras'],
    calcular: (v) => {
      if (!v.ventas || !v.costoVentas || !v.compras) return null
      return v.cxc / (v.ventas / DIAS) + v.inventarioFinal / (v.costoVentas / DIAS) - v.cxp / (v.compras / DIAS)
    },
    lectura: 'El cierre de los tres anteriores, cuántos días pasan entre que pagas y que cobras. Es el hueco que alguien tiene que financiar, y ese alguien es el banco o eres tú.',
  },

  /* ---------- Liquidez y flujo ---------- */
  // Las tres primeras son la misma pregunta con el filtro cada vez más estricto:
  // primero todo el activo circulante, luego sin el inventario, al final solo el
  // efectivo. Dónde se rompe la escalera dice de qué está hecha la liquidez.
  {
    clave: 'razonCirculante',
    concepto: 'Razón circulante',
    formula: 'Activo circulante / Pasivo circulante',
    grupo: 'caja',
    formato: 'veces',
    mejorSi: 'alto',
    usa: ['activoCirculante', 'pasivoCirculante'],
    calcular: (v) => v.pasivoCirculante ? v.activoCirculante / v.pasivoCirculante : null,
    lectura: 'Cuántos pesos de activo de corto plazo respaldan cada peso que vence este año. Por debajo de 1 vez ya estás financiando el largo plazo con dinero de corto.',
  },
  {
    clave: 'pruebaAcido',
    concepto: 'Prueba del ácido',
    formula: '(Activo circulante − Inventario) / Pasivo circulante',
    grupo: 'caja',
    formato: 'veces',
    mejorSi: 'alto',
    usa: ['activoCirculante', 'inventarioFinal', 'pasivoCirculante'],
    calcular: (v) => v.pasivoCirculante ? (v.activoCirculante - v.inventarioFinal) / v.pasivoCirculante : null,
    lectura: 'La misma cuenta sin contar tu bodega, porque vender el inventario contra reloj significa rematarlo. Si la razón circulante se ve bien y esta no, tu liquidez está hecha de mercancía.',
  },
  {
    clave: 'diasTesoreria',
    concepto: 'Días de tesorería',
    formula: 'Caja y bancos / ((Facturación − EBITDA) / 360)',
    grupo: 'caja',
    formato: 'dias',
    mejorSi: 'alto',
    usa: ['caja', 'ventas', 'ebitda'],
    calcular: (v) => {
      // Cuántos días de salidas de efectivo cubre la caja. Lo que sale es todo
      // lo que cuesta operar —costo de ventas más gastos— sin la depreciación,
      // que no es dinero: la venta menos el EBITDA. Contar sólo los gastos de
      // operación dejaba fuera la materia prima y la maquila, y la caja parecía
      // alcanzar cinco veces más de lo que alcanza.
      const salidas = v.ventas - v.ebitda
      return salidas > 0 ? v.caja / (salidas / DIAS) : null
    },
    lectura: 'Cuántos días aguanta tu empresa operando con la caja de hoy si mañana deja de entrar un peso. Es la pregunta que nadie hace hasta que ya es tarde.',
  },
]

/* ---------- Formato y captura ---------- */

const MXN = new Intl.NumberFormat('es-MX', { maximumFractionDigits: 0 })
const pesos = (n: number) => `${n < 0 ? '−' : ''}$${MXN.format(Math.abs(n))}`

export function formatearCampo(valor: number | null, unidad: CampoFinanciero['unidad']) {
  if (valor === null || Number.isNaN(valor)) return ''
  return unidad === 'mxn' ? pesos(valor) : MXN.format(valor)
}

/** Lee lo que el consultor teclea y se queda solo con el número. */
export function parsearCampo(texto: string): number | null {
  const limpio = texto.replace(/[^\d.-]/g, '')
  if (!limpio) return null
  const n = Number(limpio)
  return Number.isFinite(n) ? n : null
}

export function formatearRazon(valor: number | null, formato: FormatoRazon) {
  if (valor === null) return '—'
  if (formato === 'pct') return `${(valor * 100).toFixed(1)}%`
  if (formato === 'veces') return `${valor.toFixed(2)}x`
  if (formato === 'dias') return `${Math.round(valor)} días`
  return pesos(Math.round(valor))
}

/**
 * Valores de un ejercicio indexados por clave, listos para calcular.
 *
 * El orden importa. Primero los capturados tal como se teclearon, luego los
 * derivados sobre ellos, y hasta el final la anualización de los flujos. Al
 * revés saldría mal: las compras se derivan de un costo del periodo y de un
 * movimiento de inventario del mismo periodo, así que anualizar antes mezclaría
 * un costo de doce meses con el inventario de uno.
 *
 * `meses` es la duración del periodo. Con 12 no se anualiza nada; con menos, los
 * campos marcados `acumula` se llevan a base anual para poder compararse contra
 * un cierre completo y contra el promedio de la industria. Los saldos de balance
 * nunca se tocan: ya vienen a una fecha.
 */
export function valoresDelEjercicio(campos: CampoFinanciero[], i: number, meses = 12) {
  const crudo: Record<string, number> = {}
  for (const c of campos) {
    if (c.derivado) continue
    const n = c.valores[i]
    if (n !== null && n !== undefined) crudo[c.clave] = n
  }
  for (const c of campos) {
    if (!c.derivado) continue
    const n = c.derivado(crudo)
    if (n !== null) crudo[c.clave] = n
  }

  if (meses >= 12) return crudo

  const factor = 12 / meses
  const v: Record<string, number> = {}
  for (const c of campos) {
    const n = crudo[c.clave]
    if (n !== undefined) v[c.clave] = c.acumula ? n * factor : n
  }
  return v
}

/**
 * La columna que se diagnostica: el mes más reciente que ya trae algún dato. Así la
 * lectura funciona aunque todavía no se capturen los tres.
 */
export function mesReciente(campos: CampoFinanciero[], total: number) {
  for (let i = 0; i < total; i++) {
    if (campos.some((c) => !c.derivado && c.valores[i] != null)) return i
  }
  return 0
}

/** Claves que la razón necesita y todavía no se han capturado. */
export function faltantes(razon: Razon, valores: Record<string, number>, campos: CampoFinanciero[]) {
  return razon.usa
    .filter((k) => valores[k] === undefined)
    .map((k) => campos.find((c) => c.clave === k)?.concepto ?? k)
}
