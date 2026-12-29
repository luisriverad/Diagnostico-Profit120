import type { Tendencia } from '@/types'
import { TENDENCIAS } from '@/data/captura'
import { useDiagnostico } from '@/estado/Diagnostico'

const OPCIONES: { valor: Tendencia; texto: string; signo: string }[] = [
  { valor: 'up', texto: 'Sube', signo: '↑' },
  { valor: 'flat', texto: 'Igual', signo: '=' },
  { valor: 'down', texto: 'Baja', signo: '↓' },
  { valor: 'na', texto: 'No lo mido', signo: '' },
]

export function Tendencias() {
  const { tendencias, setTendencias } = useDiagnostico()
  const hechas = Object.keys(tendencias).length
  return (
    <>
      <h1>¿Hacia dónde va tu empresa?</h1>
      <p className="bajada">En el último año, ¿sube, sigue igual o baja?</p>
      <div className="avance" aria-hidden="true"><i style={{ width: `${(hechas / TENDENCIAS.length) * 100}%` }} /></div>
      <p className="avance-t">{hechas} de {TENDENCIAS.length} contestadas<b>HAZ CLICK <span aria-hidden>↓</span></b></p>
      <div className="tends">
        {TENDENCIAS.map((t) => (
          <div key={t.clave} className="tend" role="radiogroup" aria-label={t.concepto}>
            <span>{t.concepto}</span>
            <div className="seg">
              {OPCIONES.map((o) => (
                <button
                  key={o.valor}
                  role="radio"
                  aria-checked={tendencias[t.clave] === o.valor}
                  className={o.valor === 'na' ? 'na' : ''}
                  onClick={() => setTendencias((x) => ({ ...x, [t.clave]: o.valor }))}
                >
                  {o.signo && <i aria-hidden>{o.signo}</i>}{o.texto}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </>
  )
}
