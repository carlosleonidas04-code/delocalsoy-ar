# Adenda v2 — Cruce de las 8 pantallas recapturadas (81/81 legibles)

- **Fecha:** 20-dic-2026
- **Complementa:** PR #1079 (`docs/AI_STUDIO_CRUCE_DISENO_81_PANTALLAS_Y_CONTRATOS.md`)
- **Fuentes:** `Bloque1_pantallas_para_AIStudio_v2.pdf` y `Ola4_pantallas_para_AIStudio_v2.pdf`
- **Estado epistémico:** `staging_proposed_pending_ci` (R15), sin labels
- **Fuera de alcance:** `packages/contracts/**`, `apps/api/**`, `firestore.rules`, Mercado (#1003), Social, DPV/roles, Preguntar.

---

## 1. Hallazgo en `ola2-sellos` (Bloque 1 v2, pág. 6)

Aunque el lienzo fue actualizado a «Capital, Caucete e Iglesia», **el PDF v2 adjunto todavía muestra el texto anterior**:

> `El filtro por lugar todavía solo cubre Capital, Caucete y Valle de Iglesia.`

Conviene reexportar esa página (o verificar que la captura v2 haya tomado la versión nueva del artboard).

---

## 2. Resultado de auditoría de las 8 pantallas recapturadas (todas legibles)

### 2.1 Bloque 1 v2 (página 8 — 4 pantallas)

| Artboard | Ruta / componente stage | Estado | Diferencia concreta vs stage |
|---|---|---|---|
| `ola3-milugar` (17 · Mi lugar) | `#inicio` · `InicioView.tsx` | **parcial** | Diseño muestra header compacto (`Centro` + `Cambiar`, badge `● En activación`), 3 tarjetas apiladas (**Qué hay**, **Qué pasa** con recuadro punteado `Dato de Capital: 38 abiertos` cuando el subnodo tiene pocos datos, **Quién lo cuida**) y **Qué podés hacer hoy** con `Reportar algo de acá`, `Ver reportes de acá` y **`Preguntar`**. Stage muestra 3 KPIs + 3 tarjetas + Avisos/Servicio inline. |
| `ola3-sinlugar` (18 · Sin lugar elegido) | Sin equivalente | **falta** | Diseño muestra empty state `Elegí tu lugar` + `Buscar mi lugar` + `Ver dónde está la plataforma`. Stage siempre precarga Capital cuando no hay hash ni `localStorage`. |
| `ola3-expediente` (19 · Expediente sin activar) | `#nodo/<slug>` · `ExpedienteTerritorioView.tsx` | **parcial** | Diseño muestra badge `○ Mapeado`, 4 pestañas (**Resumen** \| Qué hay \| Qué pasa \| Quién lo cuida), 3 tarjetas honestas (`Sin dato todavía`, `Todavía no hay reportes`, `Todavía no hay referentes`) y lista `Lugares dentro de <dpto>` (`0 de 207 con datos`). Stage renderiza el árbol jerárquico completo en una sola vista larga sin esas 4 pestañas ni ese resumen. |
| `ola3-quepasa` (20 · Qué pasa) | `InicioAvisosYServicioPanel.tsx` | **parcial** | Diseño es pestaña dedicada dentro del expediente con filtros `Abiertos / Resueltos / Todos`, chips `En gestión` / `En evaluación` + `Observado` / `Recibido`, orden estrictamente cronológico (nunca por corroboraciones) y `Pocas corroboraciones` bajo `<5`. Stage solo muestra avisos oficiales inline en Inicio. |

### 2.2 Ola 4 v2 (páginas 17–18 — 4 pantallas)

| Artboard | Estado stage | Contenido clave verificado en v2 |
|---|---|---|
| `ola4-e5-solucion` (E5 · Soluciones posibles) | **falta** | Rótulo `Borrador, sin revisión técnica ni de personas usuarias. Propuesta, no compromiso`, tablas `Efecto sobre el acceso` (palabra + glifo) y `Efectos cruzados`, regla `Sin dato` impide marcar como verificada, sin botón `Elevar`. |
| `ola4-e7-luz` (E7 · Luz de noche del sector) | **falta** | `4 luminarias cargadas, no es el total`, observaciones fechadas día/noche, conflictos sin propuesta de poda, seguridad percibida solo `≥5` vecinos (sino `pocos vecinos`, sin índice ni color), aviso `no organiza ni sugiere recorridos nocturnos`. |
| `ola4-e8-ruido` (E8 · Ruido del sector) | **falta** | Matriz `Fuente × momento` (5 fuentes × 4 momentos, `Pocos` / `Sin dato`, sin decibeles ni comparación legal), `Experiencia declarada` separada, mediación vecinal voluntaria. |
| `ola4-e10-revision` (E10 · Revisión de espacios) | **falta** | Vista para revisora: `Cargar un espacio`, `Reportes sin vincular` (`Confirmar vínculo` sin radio), `Reclasificar`, `Rechazar` (personas/PII). Cierre con 3 vecinos fuera de esta vista. |

---

## 3. Conteo actualizado Bloque 1 (23 pantallas) y Ola 4 (58 pantallas)

- **Bloque 1 (23):** **1** `existe` (`ola2-selector`, ajustado en stage), **18** `parcial`, **4** `falta` (`ola2-esperando`, `ola3-sinlugar`, `ola3-detalle`, `ola3-cierre`). **0 ilegibles.**
- **Ola 4 (58):** **58** `falta` como flujos navegables independientes. **0 ilegibles.**

---

## 4. Decisiones abiertas para la DH

1. **Firestore (4 vs 5 estados):** `firestore.rules` del stage hoy permite `recibido | en_revision | resuelto | sugerencia_duplicada`; el contrato en `main` y el diseño usan 5 (con `En gestión` / `in_progress`). No se modificaron reglas ni se escriben estados incompatibles hasta decisión de la DH.
2. **`Preguntar`:** además de la barra inferior del stage, el artboard recién legible `ola3-milugar` **sí incluye un botón `Preguntar`**. Conviene confirmar si se diseña esa pantalla o se oculta el botón/pestaña.

---

**Declaración R15:** `staging_proposed_pending_ci`. Sin labels.
