import { createPortal } from 'react-dom'
import { useState, type ReactNode } from 'react'
import { DejarDatos } from '@/ui/DejarDatos'
import { EJEMPLOS } from '@/data/dolores'
import { AvisoEjemplo, Etiqueta } from '@/ui/Ejemplo'
import { useDiagnostico } from '@/estado/Diagnostico'
import { Documento } from '@/ui/Documento'

export const PLAZOS = { 30: 'Primeros 30 días', 60: 'Días 31 a 60', 90: 'Días 61 a 90' } as const

/** El cierre de la pantalla: exportar a PDF. */
function Llevar({ titulo, children }: { titulo: string; children: ReactNode }) {
  const [abierto, setAbierto] = useState(false)
  /** Quien ya dejó sus datos exporta directo. */
  const [yaDejo, setYaDejo] = useState(false)
  return (
    <section className="llevar">
      <div>
        <h2>{titulo}</h2>
        <p>{children}</p>
      </div>
      <button className="btn btn-pri" onClick={() => (yaDejo ? window.print() : setAbierto(true))}>Exportar a PDF</button>
      {abierto && <DejarDatos onCerrar={() => setAbierto(false)} onDejo={() => setYaDejo(true)} />}
    </section>
  )
}

/** Sin datos se enseña cómo queda el plan, con tres dolores de ejemplo y sin nada que editar. */
function PlanDeEjemplo() {
  const { evaluacion } = useDiagnostico()
  return (
    <>
      <h1>Tu plan para 90 días</h1>
      <AvisoEjemplo>No es tu plan. Captura tus números y aquí verás el tuyo, para ajustarlo y exportarlo a PDF.</AvisoEjemplo>
      {EJEMPLOS.map((d) => (
        <section key={d.clave} className="plan ejemplo">
          <header>
            <h2>{d.titulo}</h2>
            <Etiqueta />
          </header>
          <ol>
            {d.acciones.map((a) => (
              <li key={a.id}>
                <span className="plan-p">{PLAZOS[a.plazo]}</span>
                <p>{a.accion}</p>
                <small>Responsable, {a.responsable}</small>
              </li>
            ))}
          </ol>
        </section>
      ))}
      <Llevar titulo="Llévate este ejemplo">El PDF sale marcado como ejemplo. Con tus números, sale con tus dolores, tu plan y tus razones.</Llevar>
      {createPortal(<Documento ejemplo sector="" evaluacion={evaluacion} dolores={EJEMPLOS} />, document.body)}
    </>
  )
}

export function Plan() {
  const { listo } = useDiagnostico()
  return listo ? <PlanReal /> : <PlanDeEjemplo />
}

function PlanReal() {
  const { dolores, setCambios, evaluacion, sector } = useDiagnostico()
  const cambiar = (id: string, c: { accion?: string; responsable?: string }) =>
    setCambios((x) => ({ ...x, [id]: { ...x[id], ...c } }))

  const primera = dolores[0]?.acciones[0]

  return (
    <>
      <h1>{dolores.length ? 'Tu plan para los próximos 90 días' : 'Tu diagnóstico está listo'}</h1>
      <p className="bajada">
        {dolores.length
          ? 'Una acción a la vez por cada dolor. Toca cualquier texto o responsable para ajustarlo a tu empresa.'
          : 'No hay dolores que atacar con los datos que capturaste. Puedes descargar tus razones.'}
      </p>

      {primera && (
        <section className="primero">
          <span>Si sólo haces una cosa esta semana</span>
          <p>{primera.accion}</p>
        </section>
      )}

      {dolores.map((d, i) => (
        <section key={d.clave} className="plan">
          <header>
            <span aria-hidden="true">{i + 1}</span>
            <h2>{d.titulo}</h2>
            {d.indicador && (
              <p>{d.indicador.nombre}, <b>{d.indicador.hoy}</b> hoy <span aria-hidden>→</span> <b className="meta">{d.indicador.meta}</b> en 90 días</p>
            )}
          </header>
          <ol>
            {d.acciones.map((a) => (
              <li key={a.id}>
                <span className="plan-p">{PLAZOS[a.plazo]}</span>
                <textarea rows={4} aria-label={`Acción, ${PLAZOS[a.plazo]}`} value={a.accion} onChange={(e) => cambiar(a.id, { accion: e.target.value })} />
                <label>Responsable<input value={a.responsable} placeholder="¿Quién?" onChange={(e) => cambiar(a.id, { responsable: e.target.value })} /></label>
              </li>
            ))}
          </ol>
        </section>
      ))}

      <Llevar titulo="Llévatelo antes de salir">
        No guardamos nada. Al cerrar esta página se borra todo.{dolores.some((d) => d.indicador) && ' Las metas a 90 días son la mitad del camino hacia la mediana de tu industria.'}
      </Llevar>

      {createPortal(<Documento sector={sector} evaluacion={evaluacion} dolores={dolores} />, document.body)}
    </>
  )
}
