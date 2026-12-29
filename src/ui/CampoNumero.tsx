import { useState } from 'react'
import type { CampoFinanciero } from '@/types'
import { formatearCampo, parsearCampo } from '@/data/finanzas'

/**
 * Mientras se escribe se respeta el texto tal cual (así se puede teclear un
 * signo menos); al salir se muestra con formato de pesos.
 */
export function CampoNumero({ etiqueta, valor, ejemplo, unidad, onChange }: {
  etiqueta: string
  valor: number | null
  ejemplo?: number
  unidad: CampoFinanciero['unidad']
  onChange: (n: number | null) => void
}) {
  const [borrador, setBorrador] = useState<string | null>(null)
  return (
    <input
      className="num"
      aria-label={etiqueta}
      inputMode="decimal"
      placeholder={formatearCampo(ejemplo ?? 0, unidad)}
      value={borrador ?? formatearCampo(valor, unidad)}
      onFocus={(e) => { setBorrador(valor === null ? '' : String(valor)); const el = e.target; requestAnimationFrame(() => el.select()) }}
      onChange={(e) => { setBorrador(e.target.value); onChange(parsearCampo(e.target.value)) }}
      onBlur={() => setBorrador(null)}
    />
  )
}
