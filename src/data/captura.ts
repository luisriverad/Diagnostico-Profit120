import type { CampoFinanciero, Ejercicio, NaturalezaDato, PreguntaTendencia } from '@/types'

/**
 * Tres meses seguidos, del más reciente (Mes 1) al más antiguo (Mes 3). Las
 * razones se calculan con el más reciente; los otros dos dan la tendencia.
 */
export const EJERCICIOS: Ejercicio[] = [
  // Cada columna es un solo mes. Sus flujos se llevan a 12 meses antes de
  // cualquier razón, para poder compararlos contra saldos y contra la industria.
  { etiqueta: 'Mes 1', nota: 'El más reciente', meses: 1 },
  { etiqueta: 'Mes 2', meses: 1 },
  { etiqueta: 'Mes 3', nota: 'El más antiguo', meses: 1 },
]

export const CAMPOS_FINANCIEROS: CampoFinanciero[] = [
  /* ---------- Resultados del ejercicio ---------- */
  {
    clave: 'ventas', concepto: 'Facturación', unidad: 'mxn', fuente: 'sesion', naturaleza: 'resultados',
    ayuda: 'Venta neta del periodo, sin IVA.',
    acumula: true,
    valores: [null, null, null],
    ejemplo: [1_500_000, 1_420_000, 1_350_000],
  },
  {
    clave: 'costoVentas', concepto: 'Costo de ventas', unidad: 'mxn', fuente: 'caratula', naturaleza: 'resultados',
    ayuda: 'Material, mano de obra directa y gastos indirectos de fabricación.',
    acumula: true,
    valores: [null, null, null],
    ejemplo: [975_000, 923_000, 877_500],
  },
  {
    clave: 'gastosOperacion', concepto: 'Gastos de operación', unidad: 'mxn', fuente: 'caratula', naturaleza: 'resultados',
    ayuda: 'Venta, administración y generales, con su depreciación. Sin intereses ni impuestos.',
    acumula: true,
    valores: [null, null, null],
    ejemplo: [375_000, 369_000, 364_500],
  },
  {
    // Va antes que el EBITDA: los derivados se resuelven en orden y aquel la usa.
    clave: 'utilidadOperativa', concepto: 'Utilidad de operación', unidad: 'mxn', fuente: 'caratula', naturaleza: 'resultados',
    ayuda: 'Se calcula así. Facturación − Costo de ventas − Gastos de operación.',
    acumula: true,
    valores: [],
    derivado: (v) => (
      v.ventas !== undefined && v.costoVentas !== undefined && v.gastosOperacion !== undefined
        ? v.ventas - v.costoVentas - v.gastosOperacion
        : null
    ),
  },
  {
    clave: 'depreciacion', concepto: 'Depreciación y amortización', unidad: 'mxn', fuente: 'caratula', naturaleza: 'resultados',
    ayuda: 'Si no la tienes, déjala vacía, el EBITDA toma tu utilidad de operación.',
    opcional: true,
    acumula: true,
    valores: [null, null, null],
    ejemplo: [30_000, 30_000, 30_000],
  },
  {
    // El dato que pide el banco. No se pregunta: sale de los renglones de arriba.
    // Pocas PYMES llevan depreciación: si falta, se usa la utilidad de operación.
    clave: 'ebitda', concepto: 'EBITDA', unidad: 'mxn', fuente: 'caratula', naturaleza: 'resultados',
    ayuda: 'Se calcula así. Utilidad de operación + Depreciación y amortización. Sin depreciación, es tu utilidad de operación.',
    acumula: true,
    valores: [],
    derivado: (v) => (
      v.utilidadOperativa !== undefined ? v.utilidadOperativa + (v.depreciacion ?? 0) : null
    ),
  },
  {
    clave: 'utilidadNeta', concepto: 'Utilidad neta declarada', unidad: 'mxn', fuente: 'sesion', naturaleza: 'resultados',
    ayuda: 'La que reportas en tu estado de resultados, después de intereses e impuestos.',
    acumula: true,
    valores: [null, null, null],
    ejemplo: [75_000, 60_000, 47_000],
  },

  /* ---------- Personal ---------- */
  {
    clave: 'nomina', concepto: 'Nómina total del periodo', unidad: 'mxn', fuente: 'sesion', naturaleza: 'personal',
    ayuda: 'Sueldos, cargas sociales y prestaciones. Costo total, no percepción.',
    acumula: true,
    valores: [null, null, null],
    ejemplo: [320_000, 310_000, 305_000],
  },
  {
    clave: 'empleados', concepto: 'Empleados totales', unidad: 'conteo', fuente: 'sesion', naturaleza: 'personal',
    ayuda: 'Plantilla al corte, nómina propia más outsourcing fijo.',
    valores: [null, null, null],
    ejemplo: [25, 24, 24],
  },

  /* ---------- Capital de trabajo ---------- */
  {
    clave: 'caja', concepto: 'Caja y bancos', unidad: 'mxn', fuente: 'sesion', naturaleza: 'capitalTrabajo',
    ayuda: 'Saldo disponible al corte, sin inversiones restringidas.',
    valores: [null, null, null],
    ejemplo: [400_000, 350_000, 310_000],
  },
  {
    clave: 'cxc', concepto: 'Cuentas por cobrar', unidad: 'mxn', fuente: 'caratula', naturaleza: 'capitalTrabajo',
    ayuda: 'Lo que te deben tus clientes al corte, sin descontar estimaciones de incobrables.',
    valores: [null, null, null],
    ejemplo: [2_900_000, 2_750_000, 2_600_000],
  },
  {
    clave: 'inventarioInicial', concepto: 'Inventario inicial', unidad: 'mxn', fuente: 'caratula', naturaleza: 'capitalTrabajo',
    ayuda: 'El que quedó al cierre del periodo anterior. Materia prima, en proceso y producto terminado, a costo.',
    valores: [null, null, null],
    ejemplo: [1_450_000, 1_400_000, 1_380_000],
  },
  {
    clave: 'inventarioFinal', concepto: 'Inventario final', unidad: 'mxn', fuente: 'sesion', naturaleza: 'capitalTrabajo',
    ayuda: 'El que hay al corte, con el mismo criterio de valuación.',
    valores: [null, null, null],
    ejemplo: [1_500_000, 1_450_000, 1_400_000],
  },
  {
    // Nadie recuerda cuánto compró en el año, pero sí lo que tenía en bodega al
    // abrir y al cerrar. La contabilidad da lo mismo por el camino largo.
    clave: 'compras', concepto: 'Compras del periodo', unidad: 'mxn', fuente: 'caratula', naturaleza: 'capitalTrabajo',
    ayuda: 'Se calcula así. Inventario final + Costo de ventas − Inventario inicial.',
    acumula: true,
    valores: [],
    derivado: (v) => (
      v.inventarioFinal !== undefined && v.costoVentas !== undefined && v.inventarioInicial !== undefined
        ? v.inventarioFinal + v.costoVentas - v.inventarioInicial
        : null
    ),
  },
  {
    clave: 'cxp', concepto: 'Cuentas por pagar', unidad: 'mxn', fuente: 'caratula', naturaleza: 'capitalTrabajo',
    ayuda: 'Proveedores de operación. No incluye deuda bancaria.',
    valores: [null, null, null],
    ejemplo: [1_200_000, 1_150_000, 1_100_000],
  },
  {
    clave: 'activoCirculante', concepto: 'Activo circulante total', unidad: 'mxn', fuente: 'caratula', naturaleza: 'capitalTrabajo',
    ayuda: 'Todo lo que se vuelve efectivo dentro de doce meses, como caja, cartera, inventario, anticipos e impuestos a favor.',
    valores: [null, null, null],
    ejemplo: [4_950_000, 4_700_000, 4_450_000],
  },
  {
    clave: 'pasivoCirculante', concepto: 'Pasivo circulante total', unidad: 'mxn', fuente: 'caratula', naturaleza: 'capitalTrabajo',
    ayuda: 'Todo lo que vence dentro de doce meses, como proveedores, impuestos, acreedores y la porción corriente de la deuda.',
    valores: [null, null, null],
    ejemplo: [2_700_000, 2_650_000, 2_600_000],
  },

  /* ---------- Estructura financiera ---------- */
  {
    clave: 'deuda', concepto: 'Deuda con costo', unidad: 'mxn', fuente: 'sesion', naturaleza: 'estructura',
    ayuda: 'Bancos y arrendamiento. No incluye proveedores.',
    valores: [null, null, null],
    ejemplo: [2_000_000, 2_050_000, 2_100_000],
  },
  {
    clave: 'capital', concepto: 'Capital contable', unidad: 'mxn', fuente: 'caratula', naturaleza: 'estructura',
    ayuda: 'Patrimonio de los socios al corte. Sin él no hay ROIC.',
    valores: [null, null, null],
    ejemplo: [5_500_000, 5_425_000, 5_365_000],
  },
]

/** Los bloques de la captura, en el orden de los documentos que da el contador. */
export const BLOQUES: { clave: NaturalezaDato; titulo: string; donde: string }[] = [
  { clave: 'resultados', titulo: 'Ventas y utilidad', donde: 'Está en tu estado de resultados' },
  { clave: 'personal', titulo: 'Tu gente', donde: 'Está en tu nómina' },
  { clave: 'capitalTrabajo', titulo: 'Caja, cartera e inventario', donde: 'Está en tu balance general' },
  { clave: 'estructura', titulo: 'Deuda y capital', donde: 'Está en tu balance general' },
]

export const TENDENCIAS: PreguntaTendencia[] = [
  { clave: 'ventas', concepto: 'Tus ventas' },
  { clave: 'utilidad', concepto: 'Tu utilidad' },
  { clave: 'precio', concepto: 'Tu precio promedio de venta' },
  { clave: 'materiaPrima', concepto: 'El costo de tu materia prima' },
  { clave: 'gastosFijos', concepto: 'Tus gastos fijos de administración' },
  { clave: 'nomina', concepto: 'El costo de tu nómina' },
  { clave: 'personas', concepto: 'El número de personas en tu plantilla' },
  { clave: 'horasExtra', concepto: 'Las horas extra que pagas' },
  { clave: 'rotacion', concepto: 'La rotación de tu personal' },
  { clave: 'cxc', concepto: 'Tus cuentas por cobrar' },
  { clave: 'diasCobro', concepto: 'Los días que tardas en cobrar' },
  { clave: 'inventario', concepto: 'Tu inventario' },
  { clave: 'deuda', concepto: 'Tu deuda con bancos y proveedores' },
  { clave: 'devoluciones', concepto: 'Las devoluciones y reclamaciones de tus clientes' },
  { clave: 'capacidad', concepto: 'La capacidad de planta que utilizas' },
]

export const QUIEN_DECIDE = {
  pregunta: '¿Quién tiene la última palabra sobre precio y crédito?',
  opciones: ['Fundador', '2ª generación', 'Consejo', 'Director general externo'],
}

export const TABLERO = {
  pregunta: '¿Operas hoy con un tablero de indicadores formal y juntas de seguimiento con evidencia?',
  opciones: ['Sí, formal y con ritmo', 'Reportes aislados', 'Nada estructurado'],
}

export const CONSULTORIA = {
  pregunta: '¿Has trabajado antes con consultoría externa? ¿Qué pasó con esa implementación?',
  ejemplo: 'Ej. Proyecto de ISO en 2022. Se documentó, pero no se sostuvo en la operación.',
}
