import { useState } from 'react'
import type { Nivel, Razon, RazonEvaluada } from '@/types'
import { EJERCICIOS } from '@/data/captura'
import { METODO_BENCHMARK } from '@/data/benchmarks'
import { EXIGEN_DEPRECIACION } from '@/data/evaluar'
import { formatearRazon } from '@/data/finanzas'
import { significado } from '@/data/lecturas'
import { useDiagnostico } from '@/estado/Diagnostico'

export const GRUPOS: { clave: Razon['grupo']; titulo: string }[] = [
  { clave: 'rentabilidad', titulo: '¿Ganas dinero?' },
  { clave: 'real', titulo: '¿Dónde está tu dinero?' },
  { clave: 'dias', titulo: '¿Qué tan rápido regresa?' },
  { clave: 'caja', titulo: '¿Te alcanza la caja?' },
]
export const NIVELES: Record<Nivel, string> = { rojo: 'Fuera de rango', ambar: 'En atención', verde: 'Sanas' }

const pct = (n: number) => `${Math.max(0, Math.min(1, n)) * 100}%`

/** Lo que se enseña mientras no hay captura. */
const CERO: Record<Razon['formato'], string> = { pct: '0%', veces: '0x', dias: '0 días', mxn: '$0' }

const Industria = ({ valor }: { valor: string }) => <span className="rz-ind">Tu industria <b>{valor}</b></span>

function Renglon({ r }: { r: RazonEvaluada }) {
  const [abierta, setAbierta] = useState(false)
  const { evaluacion } = useDiagnostico()
  const { razon, posicion: p } = r
  const [nombre, largo] = razon.concepto.split(' · ')
  const referencia = formatearRazon(r.referencia, razon.formato)
  const sig = significado(razon.clave, r.valor, p && { nivel: p.nivel, referencia })
  return (
    <div className={`rz ${p?.nivel ?? 'neutro'} ${abierta ? 'on' : ''}`}>
      <button className="rz-h" aria-expanded={abierta} onClick={() => setAbierta((x) => !x)}>
        <span className="rz-n">{nombre}{largo && <small>{largo}</small>}</span>
        <span className="rz-v">{r.valor === null ? CERO[razon.formato] : formatearRazon(r.valor, razon.formato)}</span>
        <span className="rz-b">
          {p ? (
            <>
              <span className="rz-barra" aria-hidden="true">
                <i className="banda" style={{ left: pct(p.banda.ini), width: pct(p.banda.fin - p.banda.ini) }} />
                <i className="med" style={{ left: pct(p.mediana) }} />
                <i className="tu" style={{ left: pct(p.empresa) }} />
              </span>
              <Industria valor={referencia} />
            </>
          ) : r.valor !== null ? <small>Sin comparación</small>
            // Sin captura la industria también va en cero; los montos en pesos no se comparan.
            : razon.formato !== 'mxn' && <Industria valor={CERO[razon.formato]} />}
        </span>
        <span className="rz-e">{p ? { rojo: 'Fuera de rango', ambar: 'En atención', verde: 'Sana' }[p.nivel] : ''}</span>
        <span className="rz-x" aria-hidden="true">{abierta ? '−' : '+'}</span>
      </button>
      {abierta && (
        <div className="rz-d">
          {sig && <p className="rz-sig">{sig}</p>}
          <p>{razon.lectura}</p>
          {r.valor !== null && razon.usa.includes('ebitda') && evaluacion.sinDepreciacion && (
            <p>
              No hay depreciación capturada, así que aquí el EBITDA es tu utilidad de operación.
              {EXIGEN_DEPRECIACION.includes(razon.clave) && ' Contra tu industria se ve peor de lo que es; por eso no cuenta para elegir tus 3 dolores.'}
            </p>
          )}
          {!p && r.notaIndustria && <p>{r.notaIndustria}</p>}
          {r.valor === null && r.falta.length > 0 && <p><b>Para calcularla necesitas</b> {r.falta.join(', ')}.</p>}
          <dl>
            {r.valor !== null && EJERCICIOS.map((e, i) => <div key={e.etiqueta}><dt>{e.etiqueta}</dt><dd>{formatearRazon(r.meses[i], razon.formato)}</dd></div>)}
            <div className="formula"><dt>Cómo se calcula</dt><dd>{razon.formula}</dd></div>
          </dl>
        </div>
      )}
    </div>
  )
}

export function Razones() {
  const { evaluacion, sector, listo } = useDiagnostico()
  const [filtro, setFiltro] = useState<Nivel | null>(null)
  const con = evaluacion.razones.filter((r) => r.valor !== null)
  const sin = evaluacion.razones.filter((r) => r.valor === null)
  const cuenta = (n: Nivel) => con.filter((r) => r.posicion?.nivel === n).length
  // Sin datos suficientes se enseñan todas, para quien sólo quiere curiosear.
  const visibles = !listo ? evaluacion.razones : con.filter((r) => !filtro || r.posicion?.nivel === filtro)

  return (
    <>
      <h1>{listo ? 'Así están tus razones financieras' : `${evaluacion.razones.length} razones financieras que mueven tu empresa`}</h1>
      {!listo && (
        <p className="bajada">
          Toca cualquiera para ver qué significa y cómo se calcula.
          {!sector && ' Elige tu sector y captura tus números para ver las tuyas y compararte contra tu industria.'}
        </p>
      )}
      {listo && <p className="bajada">{con.length} razones calculadas con tu Mes {evaluacion.mes + 1}, comparadas contra tu sector, {sector.toLowerCase()}. Toca cualquiera para saber qué significa.</p>}

      {listo && <div className="cuentas" role="group" aria-label="Filtrar razones">
        {(['rojo', 'ambar', 'verde'] as Nivel[]).map((n) => (
          <button key={n} className={`cuenta ${n}`} aria-pressed={filtro === n} disabled={!cuenta(n)} onClick={() => setFiltro(filtro === n ? null : n)}>
            <b>{cuenta(n)}</b><span>{NIVELES[n]}</span>
          </button>
        ))}
      </div>}
      {listo && filtro && <p className="filtro">Viendo sólo {NIVELES[filtro].toLowerCase()}. <button className="liga" onClick={() => setFiltro(null)}>Ver todas</button></p>}

      {GRUPOS.map((g) => {
        const suyas = visibles.filter((r) => r.razon.grupo === g.clave)
        return suyas.length > 0 && (
          <section key={g.clave} className="grupo">
            <h2>{g.titulo}</h2>
            {suyas.map((r) => <Renglon key={r.razon.clave} r={r} />)}
          </section>
        )
      })}

      {listo && sin.length > 0 && !filtro && (
        <details className="mas">
          <summary>{sin.length} {sin.length === 1 ? 'razón no se pudo calcular' : 'razones no se pudieron calcular'}</summary>
          <ul>{sin.map((r) => (
            <li key={r.razon.clave}><b>{r.razon.concepto.split(' · ')[0]}.</b> {r.falta.length ? `Falta ${r.falta.join(', ')}` : 'No aplica, tu utilidad o tu capital no son positivos.'}</li>
          ))}</ul>
        </details>
      )}
      <details className="mas">
        <summary>¿Cómo leer esto y contra quién te comparamos?</summary>
        <ul>
          <li><b>Sana,</b> igual o mejor que la mediana de tu sector. <b>En atención,</b> peor que la mediana, dentro del rango normal. <b>Fuera de rango,</b> peor que ese rango.</li>
          <li><b>Tu mes va multiplicado por 12.</b> Ventas, costos y nómina se llevan a un año para poder compararlos; los saldos, como caja o deuda, no se tocan. Si el mes fue atípico, la razón lo exagera.</li>
          {METODO_BENCHMARK.lectura.map((l) => <li key={l}>{l}</li>)}
          <li><b>Fuentes.</b> {METODO_BENCHMARK.fuente}. {METODO_BENCHMARK.vigencia}.</li>
        </ul>
      </details>
    </>
  )
}
