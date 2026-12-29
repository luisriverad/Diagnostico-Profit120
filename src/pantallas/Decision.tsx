import { CONSULTORIA, QUIEN_DECIDE, TABLERO } from '@/data/captura'
import { sinCapturar } from '@/data/evaluar'
import { useDiagnostico } from '@/estado/Diagnostico'

function Opciones({ pregunta, opciones, valor, onElegir }: {
  pregunta: string; opciones: string[]; valor: number | null; onElegir: (i: number) => void
}) {
  return (
    <fieldset className="decide">
      <legend>{pregunta}</legend>
      <div role="radiogroup" aria-label={pregunta}>
        {opciones.map((o, i) => (
          <button key={o} role="radio" aria-checked={valor === i} onClick={() => onElegir(i)}>{o}</button>
        ))}
      </div>
    </fieldset>
  )
}

export function Decision() {
  const { decide, setDecide, tablero, setTablero, consultoria, setConsultoria, campos, evaluacion, listo } = useDiagnostico()
  const faltan = sinCapturar(campos, evaluacion.mes)
  return (
    <>
      <h1>¿Cómo se decide en tu empresa?</h1>
      <p className="bajada">Tus números dicen qué te duele. La forma en que decides explica por qué, y qué tan rápido lo puedes cambiar.</p>
      <Opciones {...QUIEN_DECIDE} valor={decide} onElegir={setDecide} />
      <Opciones {...TABLERO} valor={tablero} onElegir={setTablero} />
      <div className="decide">
        <label htmlFor="consultoria">{CONSULTORIA.pregunta} <small>Opcional</small></label>
        <textarea id="consultoria" rows={3} value={consultoria} placeholder={CONSULTORIA.ejemplo} onChange={(e) => setConsultoria(e.target.value)} />
      </div>
      {listo && faltan.length > 0 && (
        <p className="aviso ambar">
          <b>Puedes seguir, pero tu diagnóstico saldrá parcial.</b> En el Mes {evaluacion.mes + 1} faltan {faltan.map((c) => c.concepto).join(', ')}.
        </p>
      )}
    </>
  )
}
