import type { CampoFinanciero, Ejercicio } from '@/types'
import { parsearCampo } from '@/data/finanzas'

/**
 * Plantilla de Excel de la radiografía financiera.
 *
 * Las celdas amarillas se capturan; las verdes (utilidad de operación, EBITDA y
 * compras) son fórmulas bloqueadas con contraseña y aquí no se leen: la
 * plataforma las calcula sola. Cada renglón trae su clave en la columna A, que va
 * oculta, así que la lectura no depende del texto de la columna B.
 *
 * SheetJS pesa lo suyo: se carga sólo cuando alguien arrastra un archivo.
 */

const capturables = (campos: CampoFinanciero[]) => campos.filter((c) => !c.derivado)
/**
 * La plantilla oficial de Profit120: un archivo fijo en public/. Para cambiarla basta
 * con reemplazar ese archivo, siempre que conserve la columna A con las claves.
 */
const RUTA_PLANTILLA = '/plantilla-radiografia-profit120.xlsx'
const NOMBRE_PLANTILLA = 'Plantilla radiografía financiera - Profit120.xlsx'

export function descargarPlantilla() {
  const a = document.createElement('a')
  a.href = RUTA_PLANTILLA
  a.download = NOMBRE_PLANTILLA
  document.body.appendChild(a)
  a.click()
  a.remove()
}

export interface ResultadoCarga {
  /** Valores por clave de campo, uno por ejercicio (null = celda vacía). */
  valores: Record<string, (number | null)[]>
  cargados: number
  vacios: number
}

const normal = (s: unknown) => String(s ?? '').trim().toLowerCase()
  .normalize('NFD').replace(/[̀-ͯ]/g, '')

/** Una celda numérica tal cual; una de texto, limpia de $, comas y espacios. */
function numero(celda: unknown): number | null {
  if (typeof celda === 'number' && Number.isFinite(celda)) return celda
  if (celda === null || celda === undefined || String(celda).trim() === '') return null
  return parsearCampo(String(celda))
}

export async function leerPlantilla(
  archivo: File,
  campos: CampoFinanciero[],
  ejercicios: Ejercicio[],
): Promise<ResultadoCarga> {
  if (!/\.(xlsx|xlsm|xls|csv)$/i.test(archivo.name)) {
    throw new Error('El archivo tiene que ser la plantilla de Excel (.xlsx) o un .csv.')
  }
  const XLSX = await import('xlsx')
  let filas: unknown[][]
  try {
    const libro = XLSX.read(await archivo.arrayBuffer())
    const hoja = libro.Sheets[libro.SheetNames[0]]
    filas = XLSX.utils.sheet_to_json<unknown[]>(hoja, { header: 1, raw: true, defval: null })
  } catch {
    throw new Error('No se pudo leer el archivo. Ábrelo en Excel, guárdalo como .xlsx y vuelve a intentarlo.')
  }

  // El encabezado es el renglón cuya columna A dice "Clave".
  const iEnc = filas.findIndex((f) => normal(f?.[0]) === 'clave')
  if (iEnc < 0) throw new Error('Este archivo no es la plantilla, falta el renglón de encabezado con "Clave" en la columna A.')
  const enc = filas[iEnc].map(normal)

  // Cada mes se busca por su nombre. Si no está, el archivo es de otra versión y
  // sus cifras pueden ser anuales: mejor rechazarlo que leerlas como de un mes.
  const columnas = ejercicios.map((e) => enc.findIndex((h) => h === normal(e.etiqueta)))
  if (columnas.includes(-1)) {
    throw new Error('Esta plantilla no trae las columnas Mes 1, Mes 2 y Mes 3. Descarga la plantilla actual y pasa ahí los datos.')
  }

  const capt = capturables(campos)
  const porClave = new Map(capt.map((c) => [normal(c.clave), c]))
  const porConcepto = new Map(capt.map((c) => [normal(c.concepto), c]))

  const valores: Record<string, (number | null)[]> = {}
  let cargados = 0
  let vacios = 0

  for (const fila of filas.slice(iEnc + 1)) {
    if (!fila) continue
    const clave = normal(fila[0])
    const campo = porClave.get(clave) ?? porConcepto.get(normal(fila[1]))
    if (!campo) continue
    valores[campo.clave] = columnas.map((k) => {
      const n = numero(fila[k])
      if (n === null) vacios++
      else cargados++
      return n
    })
  }

  if (!cargados) throw new Error('La plantilla no trae ningún número. Llena las celdas en amarillo y vuelve a arrastrarla.')
  return { valores, cargados, vacios }
}
