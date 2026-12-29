/** Contratos de datos del diagnóstico. */

/**
 * Factibilidad de captura. El expediente se llena en la primera entrevista,
 * así que cada dato se marca por lo que cuesta obtenerlo:
 *  - 'sesion':   el cliente lo contesta de memoria, sin abrir nada.
 *  - 'caratula': exige el estado de resultados o el balance a la mano.
 */
export type FuenteDato = 'sesion' | 'caratula'

/**
 * Naturaleza contable del dato. Ordena la captura por el documento del que sale,
 * y dibuja las divisiones de la radiografía.
 */
export type NaturalezaDato =
  | 'resultados'
  | 'personal'
  | 'capitalTrabajo'
  | 'estructura'

/**
 * Dato financiero de la radiografía, con un valor por ejercicio.
 *
 * Casi todos se capturan. Los que traen `derivado` no: se resuelven con los
 * demás campos del mismo ejercicio y se pintan en solo lectura. Es para los
 * datos que existen en la contabilidad pero que nadie trae de memoria, como las
 * compras del año.
 */
export interface CampoFinanciero {
  clave: string
  concepto: string
  unidad: 'mxn' | 'conteo'
  fuente: FuenteDato
  naturaleza: NaturalezaDato
  ayuda?: string
  valores: (number | null)[]
  /** Lo que se ve en gris mientras está vacío, uno por mes. Nunca entra en un cálculo. */
  ejemplo?: number[]
  /** Devuelve null mientras falte alguno de los campos que necesita. */
  derivado?: (v: Record<string, number>) => number | null
  /** Se puede dejar vacío sin perder ninguna razón. */
  opcional?: boolean
  /**
   * true para los flujos que se acumulan a lo largo del periodo (facturación,
   * costo, nómina, flujo de caja). Son los únicos que hay que anualizar para
   * que un mes se pueda comparar contra la industria; los saldos
   * de balance ya vienen a una fecha y se leen tal cual.
   */
  acumula?: boolean
}

/** Columna de la radiografía: un periodo y cuántos meses cubre. */
export interface Ejercicio {
  etiqueta: string
  /** Va en chico debajo de la etiqueta. */
  nota?: string
  meses: number
}

export type FormatoRazon = 'pct' | 'veces' | 'mxn' | 'dias'

/** Razón derivada. No se pregunta: se calcula con los campos capturados. */
export interface Razon {
  clave: string
  concepto: string
  formula: string
  grupo: 'rentabilidad' | 'real' | 'dias' | 'caja'
  formato: FormatoRazon
  /** Sentido de mejora, para leer la variación entre ejercicios. */
  mejorSi: 'alto' | 'bajo'
  /** Claves de CampoFinanciero que necesita para poder calcularse. */
  usa: string[]
  calcular: (v: Record<string, number>) => number | null
  lectura: string
}

/**
 * Promedio de industria para una razón. `valor` viene en la misma unidad que
 * devuelve Razon.calcular — fracción para 'pct', veces para 'veces'. Es null
 * cuando la razón no tiene lectura comparable en ese sector, y entonces `nota`
 * explica por qué.
 */
export interface BenchmarkRazon {
  valor: number | null
  /** Rango intercuartil del sector: entre p25 y p75 está la mitad de las empresas. */
  min: number | null
  max: number | null
  nota?: string
}

export interface BenchmarkSector {
  sector: string
  vigencia: string
  fuente: string
  razones: Record<string, BenchmarkRazon>
}

export type Tendencia = 'up' | 'flat' | 'down' | 'na'

export interface PreguntaTendencia {
  clave: string
  concepto: string
}

export type Nivel = 'verde' | 'ambar' | 'rojo'

/** Una razón ya calculada y comparada contra la industria. */
export interface RazonEvaluada {
  razon: Razon
  /** Del mes que se diagnostica. null si falta un dato o no aplica. */
  valor: number | null
  /** El mismo cálculo en cada mes, del más reciente al más antiguo. */
  meses: (number | null)[]
  referencia: number | null
  /** 0–1, para dibujar la barra. null si no hay contra qué comparar. */
  posicion: { nivel: Nivel; empresa: number; mediana: number; banda: { ini: number; fin: number } } | null
  /** Datos que hacen falta para calcularla. */
  falta: string[]
  notaIndustria?: string
}

export interface Evaluacion {
  /** Sin depreciación en el mes: el EBITDA es la utilidad de operación. */
  sinDepreciacion: boolean
  /** Índice del mes que se diagnostica. */
  mes: number
  /** Valores de ese mes, con los flujos llevados a 12 meses. */
  valores: Record<string, number>
  razones: RazonEvaluada[]
}

export type Plazo = '30' | '60' | '90'

export interface AccionPlan {
  id: string
  plazo: Plazo
  accion: string
  responsable: string
}

/** Uno de los dolores principales, con lo que lo sostiene y cómo se ataca. */
export interface Dolor {
  clave: string
  titulo: string
  explicacion: string
  puntaje: number
  /** Lo que cuesta en pesos, cuando se puede calcular con los datos. */
  impacto: { monto: number; texto: string } | null
  evidencia: string[]
  acciones: AccionPlan[]
  /** Cómo saber si el plan funciona. */
  indicador: { nombre: string; hoy: string; meta: string } | null
}
