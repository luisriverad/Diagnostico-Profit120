import type { Dolor, Evaluacion } from '@/types'
import { formatearCampo, formatearRazon } from '@/data/finanzas'
import { GRUPOS } from '@/pantallas/Razones'
import { PLAZOS } from '@/pantallas/Plan'

export interface Resultado { sector: string; evaluacion: Evaluacion; dolores: Dolor[]; ejemplo?: boolean }

const ESTADO = { rojo: 'Fuera de rango', ambar: 'En atención', verde: 'Sana' }

/** La versión para imprimir. Oculta en pantalla; al imprimir es lo único que sale. */
export function Documento({ sector, evaluacion, dolores, ejemplo }: Resultado) {
  return (
    // Una tabla porque su encabezado y su pie se repiten solos en cada hoja impresa.
    <table className="doc" aria-hidden="true">
      <thead><tr><td><div className="doc-cab"><img src="/logo-profit120.png" alt="" /><span>Diagnóstico Empresarial{ejemplo && ' · EJEMPLO'}</span></div></td></tr></thead>
      <tfoot><tr><td><div className="doc-pie"><span>www.profit120.com</span><span>info@profit120.com</span></div></td></tr></tfoot>
      <tbody><tr><td>
      <h1>Diagnóstico Empresarial</h1>
      {sector && <p className="doc-s">{sector}</p>}
      {ejemplo && <p className="doc-ej"><b>ESTO ES UN EJEMPLO.</b> No es el diagnóstico de tu empresa. Captura tus números en la plataforma para obtener el tuyo.</p>}

      {dolores.length > 0 && <h2>{ejemplo ? 'Ejemplo de dolores principales' : 'Tus dolores principales'}</h2>}
      {dolores.map((d, i) => (
        <section key={d.clave}>
          <h3>{i + 1}. {d.titulo}</h3>
          {d.impacto && <p><b>{formatearCampo(d.impacto.monto, 'mxn')}</b> {d.impacto.texto}.</p>}
          <p>{d.explicacion}</p>
          <p className="doc-e">{d.evidencia.join('. ')}.</p>
        </section>
      ))}

      {dolores.length > 0 && <h2>{ejemplo ? 'Ejemplo de plan a 90 días' : 'Tu plan a 90 días'}</h2>}
      {dolores.map((d, i) => (
        <section key={d.clave}>
          <h3>{i + 1}. {d.titulo}</h3>
          {d.indicador && <p>{d.indicador.nombre}, {d.indicador.hoy} hoy, meta {d.indicador.meta} en 90 días.</p>}
          <table><tbody>
            {d.acciones.map((a) => <tr key={a.id}><th>{PLAZOS[a.plazo]}</th><td>{a.accion}</td><td className="doc-r">{a.responsable}</td></tr>)}
          </tbody></table>
        </section>
      ))}

      {!ejemplo && <>
      <h2 className="doc-salto">Tus razones financieras</h2>
      {GRUPOS.map((g) => {
        const suyas = evaluacion.razones.filter((r) => r.razon.grupo === g.clave && r.valor !== null)
        return suyas.length > 0 && (
          <section key={g.clave}>
            <h3>{g.titulo}</h3>
            <table className="doc-rz">
              <thead><tr><th>Razón</th><th>Tú</th><th>Tu industria</th><th>Estado</th></tr></thead>
              <tbody>
                {suyas.map((r) => (
                  <tr key={r.razon.clave}>
                    <td>{r.razon.concepto}</td><td><b>{formatearRazon(r.valor, r.razon.formato)}</b></td>
                    <td>{formatearRazon(r.referencia, r.razon.formato)}</td><td>{r.posicion ? ESTADO[r.posicion.nivel] : 'Sin comparación'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )
      })}
      <p className="doc-f">Montos estimados contra la mediana de tu sector; no se suman entre sí. Calculado con tu Mes {evaluacion.mes + 1} llevado a 12 meses.</p>
      </>}
      </td></tr></tbody>
    </table>
  )
}
