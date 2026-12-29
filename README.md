# Diagnóstico Empresarial — Profit120

Plataforma de diagnóstico financiero para empresas medianas mexicanas. El
usuario captura; la plataforma calcula las razones financieras, las compara
contra el promedio de la industria y exporta el plan.

- **Sin IA.** Las razones son fórmulas y los dolores salen de reglas.
- **No se guarda nada.** No hay base de datos ni cuentas. Lo capturado vive en la
  memoria de la pestaña y se borra al recargar o cerrar: hay que exportar antes.
  Lo único que puede salir es el contacto que la persona deja por gusto al exportar.

## Arranque

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # verifica tipos y compila a /dist
```

No necesita variables de entorno. Pendiente: conectar a dónde llegan los contactos
que se dejan antes de exportar (`src/ui/DejarDatos.tsx`); hoy no se envían. En Vercel: framework Vite, salida `dist`.

## El recorrido

| | Pantalla | Archivo |
|---|---|---|
| 1 | Tus datos: números (Excel o pantalla), tendencias y cómo se decide | `src/pantallas/Numeros.tsx`, `Tendencias.tsx`, `Decision.tsx` |
| 2 | Tus razones: 13 razones contra la industria | `src/pantallas/Razones.tsx` |
| 3 | Tus 3 dolores principales, con su costo estimado | `src/pantallas/Dolores.tsx` |
| 4 | Tu plan a 90 días. Se exporta a PDF | `src/pantallas/Plan.tsx` |

## Dónde tocar qué

| Necesidad | Archivo |
|---|---|
| Campos, bloques y preguntas | `src/data/captura.ts` |
| Fórmulas de las razones | `src/data/finanzas.ts` |
| Qué significa cada número | `src/data/lecturas.ts` |
| Promedios de industria | `src/data/benchmarks.ts` |
| Reglas de los dolores y acciones del plan | `src/data/dolores.ts` |
| Exportación | `src/ui/Documento.tsx` (PDF) |
| Diseño | `src/index.css` |

Cuando entre la IA, el punto de conexión es `diagnosticar` en `src/data/dolores.ts`:
misma entrada y misma lista de `Dolor` de salida; las pantallas no cambian.
