import type { CampoFinanciero, Ejercicio, Evaluacion } from '@/types'
import { RAZONES, faltantes, mesReciente, valoresDelEjercicio } from '@/data/finanzas'
import { benchmarkDelSector, semaforoIndustria } from '@/data/benchmarks'

/** Calcula todas las razones y las compara contra el sector. */
export function evaluar(campos: CampoFinanciero[], ejercicios: Ejercicio[], sector: string): Evaluacion {
  const porMes = ejercicios.map((e, i) => valoresDelEjercicio(campos, i, e.meses))
  const mes = mesReciente(campos, ejercicios.length)
  const industria = benchmarkDelSector(sector).razones

  const razones = RAZONES.map((razon) => {
    const meses = porMes.map((v) => {
      if (faltantes(razon, v, campos).length) return null
      const n = razon.calcular(v)
      return n !== null && Number.isFinite(n) ? n : null
    })
    const bm = industria[razon.clave]
    return {
      razon,
      valor: meses[mes],
      meses,
      referencia: bm?.valor ?? null,
      posicion: semaforoIndustria(meses[mes], bm, razon.mejorSi),
      falta: faltantes(razon, porMes[mes], campos),
      notaIndustria: bm?.nota,
    }
  })
  // Pocas PYMES la llevan (vacía o en cero es lo mismo); sin ella el EBITDA se toma de la utilidad de operación.
  const sinDepreciacion = !porMes[mes].depreciacion
  return { mes, valores: porMes[mes], razones, sinDepreciacion }
}

/** Los datos del mes diagnosticado que siguen vacíos. */
export function sinCapturar(campos: CampoFinanciero[], mes: number) {
  return campos.filter((c) => !c.derivado && c.valores[mes] == null)
}

/** Estas dos se comparan contra medianas que sí traen depreciación: sin ella salen peor de lo que son. */
export const EXIGEN_DEPRECIACION = ['margenEbitda', 'deudaEbitda']
