import { formatearCampo } from '@/data/finanzas'
import { EJEMPLOS } from '@/data/dolores'
import { AvisoEjemplo, Etiqueta } from '@/ui/Ejemplo'
import { useDiagnostico } from '@/estado/Diagnostico'

const CUANTOS = ['', 'Este es tu dolor principal', 'Estos son tus 2 dolores principales', 'Estos son tus 3 dolores principales']

export function Dolores() {
  const { dolores, evaluacion, listo } = useDiagnostico()
  const calculadas = evaluacion.razones.filter((r) => r.valor !== null).length

  // Sin datos no se diagnostica nada: se enseñan tres de ejemplo, en cero.
  if (!listo) {
    return (
      <>
        <h1>Estos son tus 3 dolores principales</h1>
        <AvisoEjemplo>Captura tus números y aquí verás tus 3 dolores reales y cuánto te cuestan.</AvisoEjemplo>
        <ul className="dolores posibles">
          {EJEMPLOS.map((d) => (
            <li key={d.clave} className="dolor">
              <div className="dolor-t">
                <Etiqueta />
                <h2>{d.titulo}</h2>
                <p>{d.explicacion}</p>
                <small>{d.evidencia[0]}</small>
              </div>
              <div className="dolor-m"><b>$0</b><span>Falta calcularlo con tus números</span></div>
            </li>
          ))}
        </ul>
      </>
    )
  }
  if (!dolores.length) {
    return (
      <>
        <h1>No encontramos dolores con lo que capturaste</h1>
        <p className="bajada">Las {calculadas} razones que pudimos calcular están igual o mejor que la mediana de tu industria. Si te faltaron datos, complétalos para tener un diagnóstico entero.</p>
      </>
    )
  }
  return (
    <>
      <h1>{CUANTOS[dolores.length]}</h1>
      <p className="bajada">Ordenados por qué tan lejos estás de tu industria y por lo que nos contaste.</p>
      <ol className="dolores">
        {dolores.map((d, i) => (
          <li key={d.clave} className="dolor" style={{ animationDelay: `${i * 140}ms` }}>
            <span className="dolor-n" aria-hidden="true">{i + 1}</span>
            <div className="dolor-t">
              <h2>{d.titulo}</h2>
              <p>{d.explicacion}</p>
              <ul>{d.evidencia.map((e) => <li key={e}>{e}</li>)}</ul>
            </div>
            {d.impacto && <div className="dolor-m"><b>{formatearCampo(d.impacto.monto, 'mxn')}</b><span>{d.impacto.texto}</span></div>}
          </li>
        ))}
      </ol>
      <p className="nota">
        Diagnóstico basado en {calculadas} de {evaluacion.razones.length} razones. Los montos son estimaciones contra la mediana de tu sector
        y no se suman, porque un mismo peso puede aparecer en más de un dolor.
      </p>
    </>
  )
}
