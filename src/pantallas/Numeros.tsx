import { useRef, useState } from 'react'
import { SECTORES } from '@/data/catalogo'
import { EJERCICIOS } from '@/data/captura'
import { descargarPlantilla, leerPlantilla } from '@/lib/plantilla'
import { useDiagnostico } from '@/estado/Diagnostico'
import { Captura } from '@/ui/Captura'

export function Numeros() {
  const { sector, setSector, campos, setCampos } = useDiagnostico()
  const [sobre, setSobre] = useState(false)
  const [leyendo, setLeyendo] = useState(false)
  const [aviso, setAviso] = useState<{ ok: boolean; texto: string } | null>(null)
  const archivo = useRef<HTMLInputElement>(null)
  const tabla = useRef<HTMLDivElement>(null)

  const bajar = () => tabla.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })

  const cargar = async (f?: File) => {
    if (!f) return
    setLeyendo(true)
    setAviso(null)
    try {
      const r = await leerPlantilla(f, campos, EJERCICIOS)
      setCampos((cs) => cs.map((c) => (r.valores[c.clave] ? { ...c, valores: r.valores[c.clave] } : c)))
      setAviso({ ok: true, texto: `Listo, cargamos ${r.cargados} datos${r.vacios ? ` y quedaron ${r.vacios} celdas vacías` : ''}. Revísalos aquí abajo.` })
    } catch (e) {
      setAviso({ ok: false, texto: e instanceof Error ? e.message : 'No se pudo leer el archivo.' })
    } finally {
      setLeyendo(false)
      if (archivo.current) archivo.current.value = ''
    }
  }

  return (
    <>
      <h1>Descubre qué le duele a tu empresa</h1>
      <p className="bajada">Captura tus números y te damos un diagnóstico de tu empresa, cuáles son tus “dolores” principales y por dónde empezar a corregir.</p>

      <aside className="privacidad" aria-label="Aviso de confidencialidad">
        <strong>CONTESTA CON CONFIANZA. NO GUARDAMOS NINGÚN TIPO DE INFORMACIÓN.</strong>
        <p>
          <b>No pedimos nombres</b>, ni el de tu empresa ni el de tus accionistas. <b>Tus números no se envían a nadie,</b> se quedan en
          tu navegador. <b>Se elimina al salir.</b> Descarga tu resultado antes de cerrar. Al final, sólo si
          tú quieres, nos dejas tu contacto para buscarte.
        </p>
        <p><b>Llena lo que puedas.</b> Si te falta algún dato, no hay problema. Entre más información captures, mejor será tu diagnóstico.</p>
      </aside>

      <section className="pregunta">
        <label htmlFor="sector">¿En qué sector está tu empresa?</label>
        <select id="sector" value={sector} onChange={(e) => setSector(e.target.value)}>
          <option value="" disabled>Elige tu sector</option>
          {SECTORES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <small>Lo usamos para compararte contra empresas como la tuya.</small>
      </section>

      <h2>¿Cómo prefieres capturar tus números?</h2>
      <div className="vias">
        <section className="via">
          <h3>Con Excel</h3>
          <p>Ideal si te los va a llenar tu contador.</p>
          <button className="btn btn-sec" onClick={descargarPlantilla}><span aria-hidden>↓</span> Descargar plantilla</button>
          <button
            className={`soltar ${sobre ? 'sobre' : ''}`}
            disabled={leyendo}
            onClick={() => archivo.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setSobre(true) }}
            onDragLeave={() => setSobre(false)}
            onDrop={(e) => { e.preventDefault(); setSobre(false); cargar(e.dataTransfer.files[0]) }}
          >
            <b>{leyendo ? 'Leyendo tu archivo…' : sobre ? 'Suéltala aquí' : 'Arrastra aquí tu plantilla llena'}</b>
            <span>o haz clic para elegirla</span>
          </button>
          <input ref={archivo} type="file" accept=".xlsx,.xlsm,.xls,.csv" hidden onChange={(e) => cargar(e.target.files?.[0])} />
        </section>
        <section className="via">
          <h3>En pantalla</h3>
          <p>Con el <b>Mes 1</b> ya podemos diagnosticarte; los otros dos muestran hacia dónde vas.</p>
          <button className="btn btn-sec" onClick={bajar}>Empezar a llenar <span aria-hidden>↓</span></button>
        </section>
      </div>
      <div role="status">{aviso && <p className={`aviso ${aviso.ok ? 'ok' : 'mal'}`}>{aviso.texto}</p>}</div>

      <div ref={tabla}><Captura /></div>
    </>
  )
}
