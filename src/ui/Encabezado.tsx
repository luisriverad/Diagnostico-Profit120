const PASOS = ['Tus datos', 'Tus razones', 'Tus 3 dolores', 'Tu plan']

export function Encabezado({ paso, listo, onPaso }: {
  paso: number
  /** Ya hay datos suficientes: sin ellos no se palomea nada. */
  listo: boolean
  onPaso: (p: number) => void
}) {
  return (
    <header className="enc no-print">
      <div className="enc-marca">
        <img src="/logo-profit120.png" alt="Profit120" />
        <span>Diagnóstico Empresarial</span>
      </div>
      <nav aria-label="Pasos del diagnóstico">
        <ol className="pasos">
          {PASOS.map((t, p) => (
            <li key={t} className={p < paso && listo ? 'hecho' : p === paso ? 'on' : ''}>
              <button aria-current={p === paso ? 'step' : undefined} onClick={() => onPaso(p)}>
                <i>{p < paso && listo ? '✓' : p + 1}</i><span>{t}</span>
              </button>
            </li>
          ))}
        </ol>
      </nav>
    </header>
  )
}
