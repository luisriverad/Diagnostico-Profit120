import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'

/* Enter cierra la captura en cualquier campo de la plataforma: el campo pierde
   el foco y queda capturado, sin tener que hacer clic afuera. En los cuadros de
   texto largos, Shift + Enter sigue haciendo el salto de línea. */
const CAMPOS_SIN_ENTER = new Set(['button', 'submit', 'checkbox', 'radio', 'file'])
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' || e.shiftKey || e.isComposing || e.defaultPrevented) return
  const el = e.target
  const esCampo =
    el instanceof HTMLTextAreaElement ||
    (el instanceof HTMLInputElement && !CAMPOS_SIN_ENTER.has(el.type))
  if (!esCampo) return
  e.preventDefault()
  el.blur()
})

/* Al salir se borra todo. Algunos navegadores congelan la página y la reviven con
   el botón Atrás, con los datos puestos: en ese caso se recarga en blanco. */
window.addEventListener('pageshow', (e) => {
  if (e.persisted) window.location.reload()
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
