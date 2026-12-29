/**
 * QUÉ SIGNIFICA EL NÚMERO.
 *
 * La lectura de cada razón (RAZONES.lectura) explica qué mide. Esto explica el
 * número que está en pantalla, en pesos y en palabras de dueño: "un ROIC de
 * 3.5% significa que por cada $1.00 invertido genera $0.035". Se arma con
 * reglas para que cambie al instante cada vez que cambia el dato.
 */

/** TIIE 28 días (Banxico, agosto 2026): el costo de referencia del dinero. */
const TIIE = 0.0674
const TIIE_TXT = '6.74%'

const MXN = new Intl.NumberFormat('es-MX', { maximumFractionDigits: 0 })

const pct = (n: number) => `${(n * 100).toFixed(1)}%`
const veces = (n: number) => `${n.toFixed(2)} veces`
const dias = (n: number) => `${Math.round(n)} día${Math.round(n) === 1 ? '' : 's'}`
const pesos = (n: number) => `$${MXN.format(Math.round(n))}`

/** Una fracción de peso, leída como se dice: "35 centavos" o "$1.20". */
function dePeso(n: number) {
  const a = Math.abs(n)
  if (a >= 1) return `$${a.toFixed(2)}`
  const c = a * 100
  const txt = c < 10 ? c.toFixed(1) : String(Math.round(c))
  return `${txt} centavo${txt === '1' ? '' : 's'}`
}

type Lector = (n: number) => string

const LECTORES: Record<string, Lector> = {
  ros: (n) => n >= 0
    ? `Un ROS de ${pct(n)} significa que de cada $1.00 que vendes te quedan ${dePeso(n)} de utilidad de operación, antes de intereses e impuestos.`
    : `Un ROS de ${pct(n)} significa que por cada $1.00 que vendes, tu operación pierde ${dePeso(n)}. Vender más hoy aumenta tu pérdida.`,

  margenEbitda: (n) => n >= 0
    ? `Un margen EBITDA de ${pct(n)} significa que de cada $1.00 que vendes, tu operación genera ${dePeso(n)} antes de depreciar, pagar intereses e impuestos. Con eso tienes que pagar tu deuda y reinvertir.`
    : `Un margen EBITDA de ${pct(n)} significa que tu operación consume ${dePeso(n)} por cada $1.00 vendido, aun antes de depreciar y pagar intereses.`,

  roic: (n) => n >= 0
    ? `Un ROIC de ${pct(n)} significa que por cada $1.00 de capital invertido en la operación (dinero de los socios más deuda con costo), tu empresa genera ${dePeso(n)} de ganancia operativa después de impuestos al año.${n < TIIE ? ` Está por debajo de la TIIE (${TIIE_TXT}). Ese dinero rinde menos en tu operación que prestado, y crecer así destruye valor.` : ''}`
    : `Un ROIC de ${pct(n)} significa que el capital invertido en tu operación está perdiendo ${dePeso(n)} por cada $1.00 al año.`,

  cto: (n) => n >= 0
    ? `Tienes ${pesos(n)} atrapados en tu operación —caja, cartera e inventario, menos lo que te financian tus proveedores— sólo para poder seguir funcionando.`
    : `Tus proveedores te financian ${pesos(-n)} más de lo que tu operación necesita en caja, cartera e inventario.`,


  ventaNomina: (n) => `Por cada $1.00 que pagas de nómina, facturas ${dePeso(n)}.`,


  deudaEbitda: (n) => `Tu deuda con costo equivale a ${veces(n)} tu EBITDA de un año.${n > 3 ? ' Ya pasaste las 3 veces que la mayoría de los bancos en México pone como límite.' : n > 2.5 ? ' Te acercas a las 3 veces que los bancos suelen poner como límite.' : ' Estás debajo de las 3 veces que los bancos suelen poner como límite.'}`,

  cxcDias: (n) => `En promedio, tardas ${dias(n)} en cobrar lo que vendes. El dinero de una venta de hoy llega a tu caja en unos ${dias(n)}.`,

  invDias: (n) => `El inventario que tienes alcanza para ${dias(n)} de venta a costo. Es el tiempo que la mercancía se queda en tu bodega antes de venderse.`,

  cxpDias: (n) => `En promedio, tardas ${dias(n)} en pagarles a tus proveedores.`,

  cicloEfectivo: (n) => n >= 0
    ? `Desde que le pagas un peso a tu proveedor hasta que se lo cobras a tu cliente pasan ${dias(n)}. Ese hueco lo tienes que financiar con tu caja o con deuda.`
    : `Cobras ${dias(-n)} antes de pagarle a tu proveedor. Tus proveedores te están financiando la operación.`,

  razonCirculante: (n) => `Por cada $1.00 que debes pagar en los próximos 12 meses, tienes ${dePeso(n)} en activos que se vuelven efectivo en ese plazo.${n < 1 ? ' No te alcanza para cubrir todo lo que vence.' : ''}`,

  pruebaAcido: (n) => `Sin contar tu inventario, por cada $1.00 que debes a corto plazo tienes ${dePeso(n)} disponibles en caja y cartera.${n < 1 ? ' Para pagar todo lo que vence necesitarías vender inventario.' : ''}`,


  diasTesoreria: (n) => `Con tu caja de hoy puedes cubrir ${dias(n)} de pagos de operación si dejaras de cobrar.`,


}

/** Dónde queda frente a su industria, en una frase. */
const CONTRA_INDUSTRIA: Record<'verde' | 'ambar' | 'rojo', (ref: string) => string> = {
  // "Mejor" y "peor", no "arriba" y "abajo": en días de cobro, más alto es peor.
  verde: (ref) => `Estás mejor que la mediana de tu industria (${ref}).`,
  ambar: (ref) => `Estás peor que la mediana de tu industria (${ref}), aunque todavía dentro del rango donde vive la mitad del sector.`,
  rojo: (ref) => `Estás fuera del rango normal de tu industria (mediana ${ref}).`,
}

/**
 * Qué significa el número de una razón. null si no hay número o no hay lectura
 * para esa razón. `industria` agrega dónde queda contra el sector.
 */
export function significado(
  clave: string,
  n: number | null,
  industria?: { nivel: 'verde' | 'ambar' | 'rojo'; referencia: string } | null,
) {
  const lector = LECTORES[clave]
  if (n === null || !Number.isFinite(n) || !lector) return null
  const base = lector(n)
  return industria ? `${base} ${CONTRA_INDUSTRIA[industria.nivel](industria.referencia)}` : base
}
