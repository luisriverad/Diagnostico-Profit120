import { useEffect, useRef, useState, type FormEvent } from 'react'

interface Contacto { nombre: string; telefono: string; correo: string }

/**
 * El cuadro que sale antes de exportar. Dejar los datos es voluntario: el PDF sale de las dos formas.
 *
 * El contacto llega a info@profit120.com por `api/contacto.ts`. Sólo va el contacto, nunca los números.
 */
export function DejarDatos({ onCerrar, onDejo }: { onCerrar: () => void; onDejo: () => void }) {
  const caja = useRef<HTMLDialogElement>(null)
  const [c, setC] = useState<Contacto>({ nombre: '', telefono: '', correo: '' })
  const [error, setError] = useState('')
  const [sitio, setSitio] = useState('')
  const [estado, setEstado] = useState<'forma' | 'enviando' | 'listo'>('forma')

  useEffect(() => { caja.current?.showModal() }, [])

  const exportar = () => {
    caja.current?.close()
    window.print()
  }
  const enviar = async (e: FormEvent) => {
    e.preventDefault()
    if (estado === 'enviando') return
    const d = { nombre: c.nombre.trim(), telefono: c.telefono.trim(), correo: c.correo.trim() }
    if (!d.nombre) return setError('Dinos cómo te llamas.')
    if (!d.telefono && !d.correo) return setError('Déjanos tu WhatsApp o tu correo para poder buscarte.')
    if (d.telefono && d.telefono.replace(/\D/g, '').length < 10) return setError('Revisa tu WhatsApp, deben ser al menos 10 dígitos.')
    if (d.correo && !/^\S+@\S+\.\S+$/.test(d.correo)) return setError('Revisa tu correo, parece incompleto.')
    setError('')
    setEstado('enviando')
    try {
      const r = await fetch('/api/contacto', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...d, sitio }),
        signal: AbortSignal.timeout(15000),
      })
      // Se revisa la respuesta: un servidor sin la función contesta con la página y no con esto.
      if (!r.ok || (await r.json()).ok !== true) throw new Error()
      setEstado('listo')
      onDejo()
    } catch {
      setEstado('forma')
      setError('No pudimos enviar tus datos. Intenta de nuevo o escríbenos a info@profit120.com. Tu PDF lo puedes exportar de todos modos.')
    }
  }
  const campo = (k: keyof Contacto) => ({ value: c[k], onChange: (e: { target: { value: string } }) => setC({ ...c, [k]: e.target.value }) })

  return (
    <dialog ref={caja} className="datos" aria-labelledby="datos-t" onClose={onCerrar}>
      {estado === 'listo' ? (
        <div role="status">
          <h2 id="datos-t">Gracias por la confianza</h2>
          <p>Ya tenemos tus datos. Te buscamos pronto para platicar. Mientras tanto, llévate tu PDF.</p>
          <button type="button" className="btn btn-pri" onClick={exportar}>Exportar mi PDF</button>
        </div>
      ) : (
        <form onSubmit={enviar} noValidate>
          <h2 id="datos-t">Detrás de estos números estás tú</h2>
          <p>Las noches sin dormir. La nómina que no puede fallar. La gente que depende de ti. Sabemos cuánto pesa, y no tienes que cargarlo sin ayuda.</p>
          <p><b>Déjanos tus datos y platiquemos</b>, de persona a persona, de cómo empezar a quitarte ese peso de encima.</p>
          <label>Tu nombre<input autoFocus autoComplete="name" {...campo('nombre')} /></label>
          <div className="datos-2">
            <label>Tu WhatsApp<input type="tel" inputMode="tel" autoComplete="tel" {...campo('telefono')} /></label>
            <label>Tu correo<input type="email" inputMode="email" autoComplete="email" {...campo('correo')} /></label>
          </div>
          <input className="datos-s" name="sitio" tabIndex={-1} autoComplete="off" aria-hidden="true" value={sitio} onChange={(e) => setSitio(e.target.value)} />
          <small>Con uno de los dos nos basta. Sólo recibimos estos datos de contacto; los números de tu empresa no se envían.</small>
          {error && <p className="datos-e" role="alert">{error}</p>}
          <button className="btn btn-pri" disabled={estado === 'enviando'}>{estado === 'enviando' ? 'Enviando…' : 'Sí, quiero que me busquen'}</button>
          <button type="button" className="liga" onClick={exportar}>Por ahora sólo quiero mi PDF</button>
        </form>
      )}
      {/* Al final para que el cursor empiece en el nombre y no aquí. */}
      <button type="button" className="datos-x" aria-label="Cerrar" onClick={() => caja.current?.close()}>×</button>
    </dialog>
  )
}
