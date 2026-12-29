import type { Dolor, Evaluacion, RazonEvaluada, Tendencia } from '@/types'
import { EXIGEN_DEPRECIACION } from '@/data/evaluar'
import { ISR, RAZONES, formatearRazon } from '@/data/finanzas'

/**
 * LOS 3 DOLORES PRINCIPALES.
 *
 * Hoy salen de reglas: cada dolor mira sus razones, cuenta qué tan lejos están
 * de la industria y suma las tendencias que lo confirman. Nada se inventa: sin
 * una razón fuera de su mediana, el dolor no aparece aunque queden menos de tres.
 *
 * Cuando entre la IA, el punto de conexión es `diagnosticar`: misma entrada,
 * misma lista de Dolor de salida, y las pantallas no cambian.
 */

type V = Record<string, number>
/** La mediana de la industria para una razón, o null si no hay. */
type Mediana = (clave: string) => number | null

interface Regla {
  clave: string
  titulo: string
  explicacion: string
  razones: string[]
  /** Menos de 1 cuando el dolor suele ser consecuencia de otro de la lista. */
  peso?: number
  senales: { clave: string; valor: Tendencia; texto: string }[]
  impacto?: (v: V, med: Mediana) => { monto: number; texto: string } | null
  /** Se cumple aunque la razón no se pueda calcular (p. ej. EBITDA negativo). */
  forzar?: (v: V) => string | null
  acciones: [string, string][]
}

const REGLAS: Regla[] = [
  {
    clave: 'margen',
    titulo: 'Vendes, pero te queda muy poco',
    explicacion: 'Tus costos y gastos se comen la venta antes de que llegue a ser utilidad. Vender más con este margen no lo arregla.',
    razones: ['ros', 'margenEbitda'],
    senales: [
      { clave: 'utilidad', valor: 'down', texto: 'tu utilidad baja' },
      { clave: 'materiaPrima', valor: 'up', texto: 'tu materia prima sube' },
      { clave: 'precio', valor: 'down', texto: 'tu precio promedio baja' },
      { clave: 'gastosFijos', valor: 'up', texto: 'tus gastos fijos suben' },
    ],
    impacto: (v, med) => {
      const m = med('ros')
      return m === null ? null : { monto: m * v.ventas - v.utilidadOperativa, texto: 'menos de utilidad al año que una empresa típica de tu sector con tu misma venta' }
    },
    acciones: [
      ['Calcula el margen real de tus 10 productos y tus 10 clientes más grandes.', 'Finanzas'],
      ['Sube precio, renegocia o deja ir a los que te dejan pérdida. Empieza por los 3 peores.', 'Comercial'],
      ['Fija un margen mínimo. Ningún precio ni descuento sale por debajo sin autorización.', 'Dirección General'],
    ],
  },
  {
    clave: 'cobranza',
    titulo: 'Tus clientes te usan como banco',
    explicacion: 'Ya entregaste y ya facturaste, pero el dinero sigue en manos de tus clientes. Mientras tanto, tú financias su operación.',
    razones: ['cxcDias'],
    senales: [
      { clave: 'cxc', valor: 'up', texto: 'tus cuentas por cobrar suben' },
      { clave: 'diasCobro', valor: 'up', texto: 'cada vez tardas más en cobrar' },
    ],
    impacto: (v, med) => {
      const m = med('cxcDias')
      return m === null ? null : { monto: v.cxc - (m * v.ventas) / 360, texto: 'atorados en cartera por cobrar más lento que tu industria' }
    },
    acciones: [
      ['Haz la lista de facturas vencidas por monto y llama tú a los 10 clientes que más deben.', 'Dirección General'],
      ['Pon por escrito tu política de crédito, con plazo, tope por cliente y cuándo se detiene la entrega.', 'Finanzas'],
      ['Asigna un responsable de cobranza por cliente y liga la comisión de ventas a lo cobrado.', 'Comercial'],
    ],
  },
  {
    clave: 'inventario',
    titulo: 'Tienes tu dinero parado en la bodega',
    explicacion: 'Compras o produces más rápido de lo que vendes. Ese inventario ya lo pagaste y todavía no te regresa un peso.',
    razones: ['invDias'],
    senales: [
      { clave: 'inventario', valor: 'up', texto: 'tu inventario sube' },
      { clave: 'devoluciones', valor: 'up', texto: 'tus devoluciones suben' },
    ],
    impacto: (v, med) => {
      const m = med('invDias')
      return m === null ? null : { monto: v.inventarioFinal - (m * v.costoVentas) / 360, texto: 'parados en inventario por encima de lo normal en tu industria' }
    },
    acciones: [
      ['Identifica lo que no se ha movido en 90 días y ponle precio de salida.', 'Operaciones'],
      ['Congela las compras de lo que ya tienes para más de 60 días.', 'Compras'],
      ['Define máximos y mínimos por producto y revísalos cada mes contra la venta real.', 'Operaciones'],
    ],
  },
  {
    clave: 'liquidez',
    titulo: 'No te alcanza para lo que viene',
    explicacion: 'Lo que vence pronto pesa demasiado frente a lo que tienes disponible. Un cobro que se atrase puede dejarte sin nómina o sin proveedor.',
    razones: ['razonCirculante', 'pruebaAcido', 'diasTesoreria'],
    senales: [{ clave: 'deuda', valor: 'up', texto: 'tu deuda con bancos y proveedores sube' }],
    impacto: (v, med) => {
      const m = med('razonCirculante')
      return m === null ? null : { monto: m * v.pasivoCirculante - v.activoCirculante, texto: 'de respaldo te faltan para cubrir tus pagos con la holgura típica de tu sector' }
    },
    acciones: [
      ['Arma tu flujo de efectivo de las próximas 13 semanas y revísalo cada lunes.', 'Finanzas'],
      ['Renegocia los 5 vencimientos más grandes antes de que lleguen, no después.', 'Dirección General'],
      ['Separa cada mes una reserva hasta juntar 30 días de operación en caja.', 'Finanzas'],
    ],
  },
  {
    clave: 'deuda',
    titulo: 'La deuda pesa más que tu operación',
    explicacion: 'Lo que genera tu negocio no alcanza para cargar con holgura lo que debe. Si baja la venta, el banco decide por ti.',
    razones: ['deudaEbitda'],
    senales: [{ clave: 'deuda', valor: 'up', texto: 'tu deuda sube' }],
    forzar: (v) => (v.deuda > 0 && v.ebitda <= 0 ? 'Tienes deuda con costo y tu operación no genera EBITDA para pagarla' : null),
    impacto: (v, med) => {
      const m = med('deudaEbitda')
      if (v.ebitda <= 0) return { monto: v.deuda, texto: 'de deuda sin una operación que genere para pagarla' }
      return m === null ? null : { monto: v.deuda - m * v.ebitda, texto: 'de deuda por encima de lo que tu EBITDA carga normalmente en tu sector' }
    },
    acciones: [
      ['Haz una tabla de tus créditos con saldo, tasa, garantía y vencimiento. Ordénala de la más cara a la más barata.', 'Finanzas'],
      ['Negocia pasar deuda de corto a largo plazo y liquida primero la más cara.', 'Dirección General'],
      ['No tomes deuda nueva sin demostrar que lo que financia rinde más de lo que cuesta.', 'Dirección General'],
    ],
  },
  {
    clave: 'productividad',
    titulo: 'Tu nómina no se refleja en tu venta',
    explicacion: 'Por cada peso que pagas de nómina vendes menos que tus pares. Suele ser proceso y organización, no falta de esfuerzo.',
    razones: ['ventaNomina'],
    senales: [
      { clave: 'nomina', valor: 'up', texto: 'tu nómina sube' },
      { clave: 'horasExtra', valor: 'up', texto: 'pagas más horas extra' },
      { clave: 'rotacion', valor: 'up', texto: 'tu rotación sube' },
    ],
    impacto: (v, med) => {
      const m = med('ventaNomina')
      return m === null ? null : { monto: v.nomina - v.ventas / m, texto: 'más de nómina al año que una empresa típica de tu sector con tu misma venta' }
    },
    acciones: [
      ['Mide venta por persona y horas extra por área. Encuentra las 2 áreas con más distancia.', 'Recursos Humanos'],
      ['Quita el cuello de botella que provoca esas horas extra antes de contratar a alguien más.', 'Operaciones'],
      ['Amarra cada contratación nueva a una meta de venta o de ahorro.', 'Dirección General'],
    ],
  },
  {
    clave: 'retorno',
    titulo: 'Tu negocio rinde menos de lo que debería',
    explicacion: 'El dinero metido en la empresa, tuyo y prestado, trabaja menos que en otras de tu sector. Crecer así consume más de lo que devuelve.',
    razones: ['roic'],
    peso: 0.8,
    senales: [{ clave: 'capacidad', valor: 'down', texto: 'usas menos tu capacidad' }],
    forzar: (v) => (v.capital < 0 ? 'Tu capital contable es negativo, tu empresa debe más de lo que tiene' : null),
    impacto: (v, med) => {
      const m = med('roic')
      return m === null || v.capital <= 0 ? null : { monto: m * (v.capital + v.deuda) - v.utilidadOperativa * (1 - ISR), texto: 'menos al año de lo que rendiría tu capital invertido al nivel de tu sector' }
    },
    acciones: [
      ['Haz la lista de activos y líneas de negocio con lo que cada uno deja al año.', 'Finanzas'],
      ['Vende, renta o cierra lo que no se paga solo.', 'Dirección General'],
      ['Aprueba inversiones sólo si rinden más que tu crédito más caro.', 'Dirección General'],
    ],
  },
]

const GESTION_ACCIONES: [string, string][] = [
  ['Elige 5 indicadores, como venta, margen, cobranza, caja e inventario. Uno por responsable.', 'Dirección General'],
  ['Instala una junta semanal de 30 minutos con esos 5 números sobre la mesa.', 'Dirección General'],
  ['Cierra el mes en 10 días y compara contra la meta, siempre con la misma hoja.', 'Finanzas'],
]

const PLAZOS = ['30', '60', '90'] as const
const enPlan = (clave: string, acciones: [string, string][]) =>
  acciones.map(([accion, responsable], i) => ({ id: `${clave}-${i}`, plazo: PLAZOS[i], accion, responsable }))

const nombreCorto = (r: RazonEvaluada) => r.razon.concepto.split(' · ')[0]

/** 0 si está sana; de 1 a 3 según qué tan lejos quedó de su industria. */
function gravedad(r: RazonEvaluada) {
  const p = r.posicion
  if (!p || p.nivel === 'verde') return 0
  const media = Math.max((p.banda.fin - p.banda.ini) / 2, 1e-6)
  const lejania = Math.min(Math.abs(p.empresa - p.mediana) / media, 4) / 4
  return (p.nivel === 'rojo' ? 2 : 1) + lejania
}

export function diagnosticar(
  ev: Evaluacion,
  tendencias: Record<string, Tendencia>,
  tablero: number | null,
): Dolor[] {
  const por = new Map(ev.razones.map((r) => [r.razon.clave, r]))
  const med: Mediana = (k) => por.get(k)?.referencia ?? null
  const lista: Dolor[] = []

  for (const regla of REGLAS) {
    const suyas = regla.razones.map((k) => por.get(k)).filter((r): r is RazonEvaluada => Boolean(r))
      .filter((r) => !(ev.sinDepreciacion && EXIGEN_DEPRECIACION.includes(r.razon.clave)))
    const malas = suyas.map((r) => ({ r, g: gravedad(r) })).filter((x) => x.g > 0).sort((a, b) => b.g - a.g)
    const forzado = regla.forzar?.(ev.valores) ?? null
    if (!malas.length && !forzado) continue

    const senales = regla.senales.filter((s) => tendencias[s.clave] === s.valor)
    const comparables = suyas.filter((r) => r.posicion).length || 1
    const promedio = malas.reduce((s, x) => s + x.g, 0) / comparables
    const base = forzado ? 3 : malas[0].g * 0.7 + promedio * 0.3
    const imp = regla.impacto?.(ev.valores, med) ?? null
    // Se muestran en el orden de la regla: primero la razón más fácil de entender.
    const claras = regla.razones.map((k) => malas.find((x) => x.r.razon.clave === k)?.r).filter((r): r is RazonEvaluada => Boolean(r))
    const guia = claras[0]

    lista.push({
      clave: regla.clave,
      titulo: regla.titulo,
      explicacion: regla.explicacion,
      puntaje: (base + Math.min(senales.length, 2) * 0.25) * (regla.peso ?? 1),
      impacto: imp && Number.isFinite(imp.monto) && imp.monto >= 1 ? imp : null,
      evidencia: [
        ...(forzado ? [forzado] : []),
        ...claras.slice(0, 2).map((r) =>
          `${nombreCorto(r)}, ${formatearRazon(r.valor, r.razon.formato)}. Tu industria, ${formatearRazon(r.referencia, r.razon.formato)}`),
        ...(senales.length ? [`Y nos dijiste que ${senales.slice(0, 2).map((s) => s.texto).join(' y ')}`] : []),
      ],
      acciones: enPlan(regla.clave, regla.acciones),
      indicador: guia && guia.valor !== null && guia.referencia !== null
        ? {
          nombre: nombreCorto(guia),
          hoy: formatearRazon(guia.valor, guia.razon.formato),
          meta: formatearRazon((guia.valor + guia.referencia) / 2, guia.razon.formato),
        }
        : null,
    })
  }

  const noMide = Object.values(tendencias).filter((t) => t === 'na').length
  if ((tablero !== null && tablero > 0) || noMide >= 4) {
    lista.push({
      clave: 'gestion',
      titulo: 'Decides sin ver los números a tiempo',
      explicacion: 'Sin pocos indicadores, con responsable y fecha, los problemas se notan cuando ya costaron.',
      puntaje: (tablero === 2 ? 1.5 : tablero === 1 ? 0.9 : 0.5) + Math.min(noMide, 8) * 0.1,
      impacto: null,
      evidencia: [
        ...(tablero === 2 ? ['No tienes un tablero de indicadores'] : tablero === 1 ? ['Trabajas con reportes aislados'] : []),
        ...(noMide ? [`Hay ${noMide} ${noMide === 1 ? 'tendencia que no mides' : 'tendencias que no mides'}`] : []),
      ],
      acciones: enPlan('gestion', GESTION_ACCIONES),
      indicador: { nombre: 'Juntas de seguimiento cumplidas', hoy: 'Sin medir', meta: '1 por semana' },
    })
  }

  return lista.sort((a, b) => b.puntaje - a.puntaje).slice(0, 3)
}

/** Tres dolores de muestra, para quien curiosea sin haber capturado. */
export const EJEMPLOS: Dolor[] = REGLAS.slice(0, 3).map((r) => ({
  clave: r.clave,
  titulo: r.titulo,
  explicacion: r.explicacion,
  puntaje: 0,
  impacto: null,
  evidencia: [`Lo vemos en ${RAZONES.filter((x) => r.razones.includes(x.clave)).map((x) => x.concepto.split(' · ')[0]).join(', ')}`],
  acciones: enPlan(r.clave, r.acciones),
  indicador: null,
}))
