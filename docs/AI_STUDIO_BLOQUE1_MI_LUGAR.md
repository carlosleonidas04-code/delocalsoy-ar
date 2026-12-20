# Bloque 1 · PR chico: Mi lugar (`ola3-milugar`)

- **Base remota:** `main @ 123a637494bf3dfe6faa82a1c0d80c0a2b4a5af0`
- **Decisiones aplicadas:** `D-CS-1` (**Preguntar** visible), `D-CS-2` (solo lectura de `En gestión`), `D-CS-7` (orden: Mi lugar primero)
- **Estado epistémico:** `staging_proposed_pending_ci` (R15), sin labels
- **Fuera de alcance:** `packages/contracts/**`, `firestore.rules`, `apps/api/**`, `D-CS-3`, `D-CS-4`, `D-CS-5`, `D-CS-6`.

## Archivos modificados en el stage (AI Studio)

| Archivo | SHA-256 |
|---|---|
| `src/components/inicio/InicioView.tsx` | `86507a316c5fff50e7750c3d7102dbf677b261e16a73c3fe421e7117abcb2bbd` |
| `src/App.tsx` (ruta `#nodo/<slug>/quepasa`) | `a6d48dd656b9131a41e3bea0e2cea758df0a2da00643e91464601c72d83e9e5d` |
| `src/index.css` (alias `.dl-chip-en-revision`) | `56beac49ab44ae319dd071e9ec2dda5bfed704b518ed2fb9e43f7980f63a7d55` |

## Qué se implementó (fiel a `ola3-milugar` v2)

1. **Header compacto:** nombre del lugar seleccionado (ej. `Centro` o `Capital`), breadcrumb `San Juan › Nodo › Subnodo`, botón `Cambiar` (+ `Todo <depto>` cuando hay subnodo) y chip de estado (`● Activo` / `● En activación` / `○ Mapeado`).
2. **3 tarjetas apiladas:**
   - **Qué hay ›** — muestra conteos reales de lugares y comercios o **`Sin dato todavía.`** (Regla 2: nunca `0`).
   - **Qué pasa ›** — aplica **Regla 3 (<5):** si el subnodo tiene `<5` reportes abiertos, muestra *«Pocos reportes todavía.»* (o *«Sin dato todavía.»* si es 0) y un recuadro punteado **`Dato de <Departamento>: N abiertos`** solo cuando el departamento padre sí alcanza `≥5`. Navega a `#nodo/<slug>/quepasa`.
   - **Quién lo cuida ›** — mensaje honesto sin nombres inventados.
3. **Qué podés hacer hoy:**
   - CTA primario dorado **`Reportar algo de acá`** (`#reportar`)
   - Secundarios **`Ver reportes de acá`** (`#nodo/<slug>/quepasa`) y **`Preguntar`** (`#preguntar`, **D-CS-1**)
4. Se mantienen debajo `InicioAvisosPanel` y `ServicioInformativoPanel` sin pérdida de funcionalidad.

## Por qué este PR entra en `docs/`

`main` mantiene su propia interfaz en `apps/web/src/components/InicioNodoPanel.tsx` con pruebas unitarias propias (`InicioNodoPanel.test.ts`). Este PR entrega la especificación exacta y el hash del stage verificado (`compile_applet` + `tsc --noEmit` en verde) sin romper el CI de `main`, a la espera de veredicto de la DH.
