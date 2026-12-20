# Bloque 1 · PR chico: Qué pasa (`ola3-quepasa`)

- **Base remota:** `main @ 123a637494bf3dfe6faa82a1c0d80c0a2b4a5af0`
- **Decisiones aplicadas:** `D-CS-2` (`En gestión` solo en lectura; sin cambios en `firestore.rules`), `D-CS-4` (sin renombrar categorías aún), `D-CS-7` (orden: Qué pasa tercero)
- **Estado epistémico:** `staging_proposed_pending_ci` (R15), sin labels
- **Fuera de alcance:** `packages/contracts/**`, `firestore.rules`, `apps/api/**`, `D-CS-3`, `D-CS-4`, `D-CS-5`, `D-CS-6`.

## Archivos agregados/modificados en el stage (AI Studio)

| Archivo | SHA-256 |
|---|---|
| `src/components/territorio/QuePasaPanel.tsx` (nuevo) | `3c8a7c327b9351735e65630914cc2f423198513559ea33b330d995bf17167fb6` |
| `src/components/territorio/ExpedienteTerritorioView.tsx` | `ba19d1355d077a35079dfec1acfbec21af1e10eb0823ba862973f6f8aee9d1df` |
| `src/App.tsx` (ruta `#nodo/<slug>/quepasa`) | `a6d48dd656b9131a41e3bea0e2cea758df0a2da00643e91464601c72d83e9e5d` |

## Qué se implementó (fiel a `ola3-quepasa` v2)

1. **Filtros:** **`✓ Abiertos`** | `Resueltos` | `Todos`.
2. **Resumen superior dinámico:** lista las categorías con reportes abiertos (manteniendo las categorías actuales del stage hasta que se resuelva `D-CS-4`).
3. **Orden estrictamente cronológico (Regla 1):** del cambio más reciente al más viejo, con nota explícita *«Del cambio más reciente al más viejo. Nunca por cantidad de corroboraciones.»*
4. **Chips de estado con glifo + palabra:** `●○○○ Recibido`, `●●○○ En evaluación`, `●●●○ En gestión` (solo lectura), `●●●● Resuelto`, `× No corresponde`.
5. **Regla 3 (<5):** cada fila muestra **`Pocas corroboraciones`** (el stage aún no persiste conteos independientes de corroboración, por lo que no se inventa ni se expone ninguna cifra).
6. **Paginación** de a 10 reportes (`Ver más`) y **estado vacío honesto** (*«Sin dato no significa que no haya problemas: solo muestra lo que se reportó hasta hoy.»*).

## Verificación

`compile_applet` y `lint_applet` (`tsc --noEmit`) en verde en el stage. Pendiente de veredicto de la DH antes de portar a `apps/web/src/components/`.
