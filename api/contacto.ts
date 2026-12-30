/**
 * Manda a Profit120 el contacto que alguien deja antes de exportar su PDF.
 * Función de Vercel. No guarda nada: arma un correo y lo entrega a Resend.
 *
 * Necesita la variable RESEND_API_KEY. CONTACTO_DE es opcional: el remitente,
 * cuando ya haya un dominio verificado en Resend.
 */
const PARA = 'info@profit120.com'

const limpio = (x: unknown, max: number) => (typeof x === 'string' ? x.replace(/\s+/g, ' ').trim().slice(0, max) : '')
const responde = (status: number) => new Response(JSON.stringify({ ok: status === 200 }), { status, headers: { 'Content-Type': 'application/json' } })

export async function POST(request: Request) {
  let b: Record<string, unknown>
  try { b = Object(await request.json()) } catch { return responde(400) }

  // Campo trampa: una persona no lo ve; si viene lleno, es un robot.
  if (limpio(b.sitio, 10)) return responde(200)

  const nombre = limpio(b.nombre, 100)
  const telefono = limpio(b.telefono, 30)
  const correo = limpio(b.correo, 150)
  const correoOk = /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(correo)
  const telefonoOk = telefono.replace(/\D/g, '').length >= 10
  if (!nombre || (!correo && !telefono) || (correo && !correoOk) || (telefono && !telefonoOk)) return responde(400)

  const llave = process.env.RESEND_API_KEY
  if (!llave) {
    console.error('Falta RESEND_API_KEY: el contacto no se pudo enviar.')
    return responde(503)
  }
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${llave}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.CONTACTO_DE || 'Diagnóstico Empresarial <onboarding@resend.dev>',
        to: [PARA],
        ...(correo && { reply_to: correo }),
        subject: `Nuevo contacto del Diagnóstico Empresarial, ${nombre}`,
        text: `${nombre} usó el Diagnóstico Empresarial y quiere que le contacten.\n\nWhatsApp ${telefono || 'no lo dejó'}\nCorreo ${correo || 'no lo dejó'}`,
      }),
    })
    if (r.ok) return responde(200)
    console.error('Resend rechazó el envío', r.status)
  } catch {
    console.error('No hubo conexión con Resend')
  }
  return responde(502)
}
