# Bloque 1 · PR chico: Expediente (`ola3-expediente`)

- **Base remota:** `main @ 123a637494bf3dfe6faa82a1c0d80c0a2b4a5af0`
- **Decisiones aplicadas:** `D-CS-2` (solo lectura de `En gestión`), `D-CS-7` (orden: Expediente segundo)
- **Estado epistémico:** `staging_proposed_pending_ci` (R15), sin labels
- **Fuera de alcance:** `packages/contracts/**`, `firestore.rules`, `apps/api/**`, `D-CS-3`, `D-CS-4`, `D-CS-5`, `D-CS-6`.

## Archivos modificados en el stage (AI Studio)

| Archivo | SHA-256 |
|---|---|
| `src/components/territorio/ExpedienteTerritorioView.tsx` | `ba19d1355d077a35079dfec1acfbec21af1e10eb0823ba862973f6f8aee9d1df` |
| `src/App.tsx` (prop `initialTab`) | `a6d48dd656b9131a41e3bea0e2cea758df0a2da00643e91464601c72d83e9e5d` |
| `src/index.css` (alias `.dl-chip-en-revision`) | `56beac49ab44ae319dd071e9ec2dda5bfed704b518ed2fb9e43f7980f63a7d55` |

## Qué se implementó (fiel a `ola3-expediente` v2)

1. **Cabecera limpia:** `Volver al inicio`, nombre del lugar, breadcrumb `San Juan`, chip honesto (`● Activo` / `● En activación` / `○ Mapeado`) y subtítulo *«Está en el mapa, todavía sin datos publicados.»* para departamentos sin activar.
2. **4 pestañas horizontales exactas:** **`Resumen`** | `Qué hay` | `Qué pasa` | `Quién lo cuida`.
   - **Resumen:** 3 tarjetas honestas (**Qué hay** con `Sin dato todavía.`, **Qué pasa** con `Todavía no hay reportes` o `Pocos reportes` bajo `<5` + botón `Reportar algo de acá`, **Quién lo cuida**) y bloque **`Lugares dentro de <depto>`** (`X de N con datos`, `Mapeado N`, filas paginadas de a 10 con `Ver más`).
   - **Qué hay:** preserva selector plano/cascada, cobertura provincial, tablero DPV, resguardos y árbol jerárquico completo; corrige las tarjetas numéricas a **`Sin dato`** (Regla 2) y **`Pocos reportes`** bajo `<5` (Regla 3).
   - **Qué pasa:** monta `<QuePasaPanel />` (`ola3-quepasa`).
   - **Quién lo cuida:** estado honesto de referentes/mediadores y moderación sin exponer datos personales.

## Verificación

`compile_applet` y `lint_applet` (`tsc --noEmit`) en verde en el stage. Pendiente de veredicto de la DH antes de portar a `apps/web/src/components/`.
