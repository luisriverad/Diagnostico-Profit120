import { useState } from 'react'
import { BLOQUES, EJERCICIOS } from '@/data/captura'
import { formatearCampo, valoresDelEjercicio } from '@/data/finanzas'
import { useDiagnostico } from '@/estado/Diagnostico'
import { CampoNumero } from '@/ui/CampoNumero'

/** La captura en pantalla: todo corrido, en el orden del contador. */
export function Captura() {
  const { campos, setCampos } = useDiagnostico()
  /** En celular se captura un mes a la vez. */
  const [mes, setMes] = useState(0)
  // Aquí se ve lo que pasó en el mes: los calculados van sin multiplicar por 12.
  const porMes = EJERCICIOS.map((_, i) => valoresDelEjercicio(campos, i))

  // Un mes sin nada escrito enseña también los calculados del ejemplo, en gris.
  const deEjemplo = campos.map((c) => ({ ...c, valores: c.ejemplo ?? [] }))
  const ejemploMes = EJERCICIOS.map((_, i) => (campos.some((c) => !c.derivado && c.valores[i] !== null) ? null : valoresDelEjercicio(deEjemplo, i)))

  const fijar = (clave: string, mes: number, n: number | null) =>
    setCampos((cs) => cs.map((c) => (c.clave === clave ? { ...c, valores: c.valores.map((v, j) => (j === mes ? n : v)) } : c)))

  return (
    <div className={`captura ve-${mes}`}>
      <p className="cap-ej">Lo que ves en gris es un ejemplo. <b>Escribe encima tus números.</b></p>
      {/* Los meses se quedan a la vista mientras se baja por la captura. */}
      <div className="cap-meses">
        <div className="fila fila-h" aria-hidden="true">
          <span />
          {EJERCICIOS.map((e, j) => (
            <span key={e.etiqueta} className={j === 0 ? 'reciente' : ''}>{e.etiqueta}<small>{e.nota ?? '\u00a0'}</small></span>
          ))}
        </div>
        <div className="meses" role="group" aria-label="Mes que estás llenando">
          {EJERCICIOS.map((e, j) => <button key={e.etiqueta} aria-pressed={mes === j} onClick={() => setMes(j)}>{e.etiqueta}<small>{e.nota ?? '\u00a0'}</small></button>)}
        </div>
      </div>
      {BLOQUES.map((b, i) => {
        const suyos = campos.filter((c) => c.naturaleza === b.clave)
        const pide = suyos.filter((c) => !c.derivado && !c.opcional)
        const llenos = pide.filter((c) => c.valores[0] !== null).length
        return (
          <section key={b.clave} className="bloque">
            {i > 0 && <p className="recuerda">RECUERDA, SI NO TIENES TODA LA INFORMACIÓN, NO PASA NADA.</p>}
            <header className="bloque-h">
              <h3 className="bloque-t">{b.titulo}<small>{b.donde}</small></h3>
              <span className={`bloque-c ${llenos === pide.length ? 'ok' : ''}`}>
                {llenos === pide.length ? '✓ Mes 1 completo' : `${llenos} de ${pide.length} en Mes 1`}
              </span>
            </header>
            {suyos.map((c) => (
              <div key={c.clave} className="fila">
                <div className="fila-t">{c.concepto}{c.derivado && <em>Se calcula sola</em>}{c.opcional && <em>Opcional</em>}<small>{c.ayuda}</small></div>
                {EJERCICIOS.map((e, j) => (c.derivado
                  ? <output key={e.etiqueta} className="num" aria-label={`${c.concepto}, ${e.etiqueta}`}>
                      {porMes[j][c.clave] !== undefined ? formatearCampo(porMes[j][c.clave], c.unidad)
                        : ejemploMes[j] ? <i>{formatearCampo(ejemploMes[j][c.clave], c.unidad)}</i> : <span>Falta un dato</span>}
                    </output>
                  : <CampoNumero key={e.etiqueta} etiqueta={`${c.concepto}, ${e.etiqueta}`} valor={c.valores[j]} ejemplo={c.ejemplo?.[j]} unidad={c.unidad} onChange={(n) => fijar(c.clave, j, n)} />))}
              </div>
            ))}
          </section>
        )
      })}
    </div>
  )
}
