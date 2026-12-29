/** Aviso y etiqueta para lo que se enseña antes de capturar: que nadie lo tome por su resultado. */
export const AvisoEjemplo = ({ children }: { children: string }) => (
  <p className="aviso-ej" role="note"><b>ESTO ES UN EJEMPLO</b> {children}</p>
)
export const Etiqueta = () => <span className="etq-ej">Ejemplo</span>
