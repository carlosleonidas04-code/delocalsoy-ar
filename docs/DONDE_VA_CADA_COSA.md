# Dónde va cada cosa

Cada dato se escribe una sola vez. Un paquete nuevo suma sus archivos y casi no toca los de otros: así dos PR abiertos a la vez no chocan.

| Si sumás | Escribís en | Qué falla si falta |
|---|---|---|
| Una operación de la API | `docs/api/openapi/<dominio>.json` (el dominio es lo que sigue a `/api/`) | `rutas-colision.test.ts` |
| Quién puede usarla | `apps/api/src/autorizacion/<archivo de routes>.json` | `obje-rfc006-autorizacion.test.ts` |
| Un sello | `packages/contracts/sellos/<familia>.json`, con su frase | `matriz-sellos.test.ts` y `libroSellos.test.ts` |
| Una dirección de la web | Una fila en `apps/web/src/rutas.ts`, con su `ejemplo` | `rutas.test.ts` |
| La evidencia del PR | `docs/evidencia/EV-###.md` | La guardia `guardia-docs` |

Un archivo de `routes/` que no usa `nucleo/` se nombra en `nucleo/cobertura.test.ts`.

No se guardan en el repositorio, porque se calculan: `docs/api/openapi.json` (`node scripts/armar-openapi.mjs`; las pruebas de la API lo arman solas) y los totales y tablas (`node scripts/listas.mjs`, y el resumen del workflow `dominios-regeneracion` de cada PR).
