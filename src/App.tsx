import { useEffect, useRef, useState } from 'react'
import { DiagnosticoProvider, useDiagnostico } from '@/estado/Diagnostico'
import { Encabezado } from '@/ui/Encabezado'
import { Pie } from '@/ui/Pie'
import { Numeros } from '@/pantallas/Numeros'
import { Tendencias } from '@/pantallas/Tendencias'
import { Decision } from '@/pantallas/Decision'
import { Razones } from '@/pantallas/Razones'
import { Dolores } from '@/pantallas/Dolores'
import { Plan } from '@/pantallas/Plan'

/** El recorrido completo. `paso` es la etapa que se enciende arriba. */
const RUTA = [
  { Pantalla: Numeros, paso: 0, boton: 'Continuar' },
  { Pantalla: Tendencias, paso: 0, boton: 'Continuar' },
  { Pantalla: Decision, paso: 0, boton: 'Ver mis razones financieras' },
  { Pantalla: Razones, paso: 1, boton: 'Ver mis 3 dolores principales' },
  { Pantalla: Dolores, paso: 2, boton: 'Ver mi plan de trabajo' },
  { Pantalla: Plan, paso: 3, boton: '' },
]
const PRIMERA = [0, 3, 4, 5]

function Recorrido() {
  const { listo, sector } = useDiagnostico()
  const [i, setI] = useState(0)
  const titulo = useRef<HTMLElement>(null)

  useEffect(() => {
    window.scrollTo({ top: 0 })
    titulo.current?.focus({ preventScroll: true })
  }, [i])

  const { Pantalla, paso, boton } = RUTA[i]
  /** Todo se puede curiosear sin datos: el aviso informa, no bloquea. */
  const avisar = !listo && i >= 2
  const motivo = !sector ? 'Falta elegir tu sector.' : 'Faltan números para calcular al menos una razón.'

  return (
    <div className="app">
      <Encabezado
        paso={paso}
        listo={listo}
        onPaso={(p) => setI(PRIMERA[p])}
      />
      <main className="main" key={i} ref={titulo} tabIndex={-1}>
        {paso === 0 && (
          <div className="partes" aria-label={`Parte ${i + 1} de 3`}>
            {['Tus números', 'Tendencias', 'Cómo decides'].map((t, n) => (
              <button key={t} className={n === i ? 'on' : ''} onClick={() => setI(n)}>{t}</button>
            ))}
          </div>
        )}
        <Pantalla />
      </main>
      <div className="barra no-print">
        <div className="barra-in">
          {i > 0 ? <button className="btn btn-texto" onClick={() => setI(i - 1)}>← Atrás</button> : <span />}
          {avisar && (
            <span className="barra-nota">{motivo} {boton && <button className="liga" onClick={() => setI(0)}>Completar</button>}</span>
          )}
          {boton
            ? <button className="btn btn-pri" onClick={() => setI(i + 1)}>{boton} <span aria-hidden>→</span></button>
            : !listo && <button className="btn btn-pri" onClick={() => setI(0)}>{sector ? 'Capturar mis números' : 'Elegir mi sector y capturar'}</button>}
        </div>
      </div>
      <Pie />
    </div>
  )
}

export default function App() {
  return <DiagnosticoProvider><Recorrido /></DiagnosticoProvider>
}
