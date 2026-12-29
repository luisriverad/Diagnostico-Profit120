import { createContext, useContext, useEffect, useMemo, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react'
import type { CampoFinanciero, Dolor, Evaluacion, Tendencia } from '@/types'
import { CAMPOS_FINANCIEROS, EJERCICIOS } from '@/data/captura'
import { evaluar } from '@/data/evaluar'
import { diagnosticar } from '@/data/dolores'

type Fijar<T> = Dispatch<SetStateAction<T>>

interface Estado {
  sector: string
  setSector: Fijar<string>
  campos: CampoFinanciero[]
  setCampos: Fijar<CampoFinanciero[]>
  tendencias: Record<string, Tendencia>
  setTendencias: Fijar<Record<string, Tendencia>>
  decide: number | null
  setDecide: Fijar<number | null>
  tablero: number | null
  setTablero: Fijar<number | null>
  consultoria: string
  setConsultoria: Fijar<string>
  /** Lo que el usuario cambió del plan sugerido, por id de acción. */
  cambios: Record<string, { accion?: string; responsable?: string }>
  setCambios: Fijar<Record<string, { accion?: string; responsable?: string }>>
  evaluacion: Evaluacion
  /** Los dolores, con el plan ya corregido por el usuario. */
  dolores: Dolor[]
  /** Hay al menos una razón calculada: ya se puede diagnosticar. */
  listo: boolean
}

const Ctx = createContext<Estado | null>(null)

/** Todo vive en la memoria de esta pestaña: no se guarda y se pierde al salir. Es intencional. */
export function DiagnosticoProvider({ children }: { children: ReactNode }) {
  const [sector, setSector] = useState('')
  const [campos, setCampos] = useState(CAMPOS_FINANCIEROS)
  const [tendencias, setTendencias] = useState<Record<string, Tendencia>>({})
  const [decide, setDecide] = useState<number | null>(null)
  const [tablero, setTablero] = useState<number | null>(null)
  const [consultoria, setConsultoria] = useState('')
  const [cambios, setCambios] = useState<Estado['cambios']>({})

  const evaluacion = useMemo(() => evaluar(campos, EJERCICIOS, sector), [campos, sector])
  const dolores = useMemo(
    () => diagnosticar(evaluacion, tendencias, tablero).map((d) => ({
      ...d,
      acciones: d.acciones.map((a) => ({ ...a, ...cambios[a.id] })),
    })),
    [evaluacion, tendencias, tablero, cambios],
  )
  const listo = Boolean(sector) && evaluacion.razones.some((r) => r.valor !== null)

  // Como nada se guarda, el navegador pregunta antes de cerrar si ya hay algo escrito.
  const hayDatos = campos.some((c) => c.valores.some((n) => n !== null)) || Object.keys(tendencias).length > 0
  useEffect(() => {
    if (!hayDatos) return
    const avisar = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = '' }
    window.addEventListener('beforeunload', avisar)
    return () => window.removeEventListener('beforeunload', avisar)
  }, [hayDatos])

  return (
    <Ctx.Provider value={{
      sector, setSector, campos, setCampos, tendencias, setTendencias, decide, setDecide,
      tablero, setTablero, consultoria, setConsultoria, cambios, setCambios, evaluacion, dolores, listo,
    }}>
      {children}
    </Ctx.Provider>
  )
}

export function useDiagnostico() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useDiagnostico requiere DiagnosticoProvider')
  return ctx
}
