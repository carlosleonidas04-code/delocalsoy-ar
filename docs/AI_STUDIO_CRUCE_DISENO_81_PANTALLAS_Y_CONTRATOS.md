# Cruce Diseño UX (81 pantallas) ↔ Stage AI Studio y Contratos

- **Fecha:** 20-dic-2026
- **Origen:** Pedido a AI Studio (Carlos / DH, con Claude como veedor de diseño)
- **Base exacta:** `main @ a3f144cc` (misma base citada por #1077 y #1078)
- **Estado epistémico:** `staging_proposed_pending_ci` (R15), sin labels
- **Fuera de alcance explícito:** `packages/contracts/**`, `apps/api/**`, `firestore.rules`, `.github/**`, `scripts/**`, Mercado de Proximidad (#1003), Social (cuidados / banco de horas / participación), Territorio/roles (DPV / moderación / auditoría), y pestaña **Preguntar**.

> Todo lo descripto sobre las 81 pantallas proviene de los PDFs adjuntos (`Bloque1_pantallas_para_AIStudio.pdf` y `Ola4_pantallas_para_AIStudio.pdf`). Es prototipo con datos de ejemplo, **propuesto, no compromiso**.

---

## 0. Incidencias de exportación detectadas en los PDFs

8 de las 81 pantallas no se renderizaron con texto legible en el export PDF (aparecen como esqueletos en miniatura):

- **Bloque 1 — página 8:** `ola3-milugar`, `ola3-sinlugar`, `ola3-expediente`, `ola3-quepasa`
- **Ola 4 — páginas 17–18:** `ola4-e5-solucion`, `ola4-e7-luz`, `ola4-e8-ruido`, `ola4-e10-revision`

Para completar el cruce pixel/copy exacto de esas 8 vistas hace falta reexportar esas páginas del lienzo.

---

## 1. Cambios de Prioridad 1 aplicados en el stage de AI Studio (pendientes de PRs chicos por vertical)

Sin tocar `packages/contracts/**`, `firestore.rules` ni los módulos no diseñados (§6), se actualizaron en el stage local:

1. **Selector de lugar en cascada (§2 — `TerritorialNavStrip.tsx`, `nodosSubnodosCatalog.ts`, `App.tsx`):**
   - Orden alfabético con **«25 de Mayo»** y **«9 de Julio»** primero (`sortNodosDesignOrder`), sin ranking ni «cerca de vos».
   - Ramas Nivel 2/3 **expandibles/colapsables** con chevron individual (linaje activo abierto por defecto).
   - **Persistencia en `localStorage`** (`delocalsoy_lugar_v1`) entre pantallas y visitas para personas invitadas (el hash de URL mantiene prioridad en enlaces profundos).
   - **Destino al confirmar:** Capital, Caucete e Iglesia → Mi lugar (`#inicio/...`); los otros 16 departamentos → Expediente (`#nodo/...`).
   - Etiqueta visible **«Iglesia»** (id canónico oculto); subparajes con sangría `↳`; cubeta explícita «Sin distrito específico asignado»; búsqueda sin tildes ni mayúsculas.
2. **Regla 7 — Control Anti-PII (`detectPIIViolation` en `territorialCatalog.ts`):**
   - Ampliado para bloquear **patentes argentinas** (Mercosur `AA 123 BB` y anterior `AAA 123`) y **domicilios particulares** (calle/av./pje. + altura, casa/mza/lote/dpto + número), devolviendo mensajes genéricos que **nunca repiten** el texto escrito.
3. **Regla 2 — «Sin dato ≠ cero» (`InicioView.tsx`):**
   - Los contadores de activos y comercios muestran **«Sin dato»** cuando no hay registros cargados en el nodo/subnodo, en lugar de `0`.
4. **Vocabulario de 5 estados de reporte (`estadosReporteVecino.ts`, `MiCuentaVecinalView.tsx`):**
   - Agregado estado visual distinto **«En gestión»** (`in_progress` / `en_gestion`, glifo `●●●○`) y línea de tiempo de 4 pasos (Recibido → En evaluación → En gestión → Resuelto / No corresponde), manteniendo compatibilidad de escritura con las `firestore.rules` actuales del stage (que hoy aceptan 4 valores).

> **Divergencia de catálogo `main` vs stage:** `main @ a3f144cc` usa `apps/web/src/lib/nodosSubnodosCatalog.ts` (`19 + 1377 = 1396` con conciliación #1044 y test que verifica conteos exactos y `conPunto === 1370`). El stage usa `src/data/nodosSubnodosCatalog.ts` (`1479` tras plegar 22 duplicados). El plegado de duplicados en `main` requiere PR separado con recuento ratificado por la DH (como ya dejó planteado #1077).

---

## 2. Tabla completa: Pantalla del diseño ↔ Ruta/componente del stage

### 2.1 Bloque 1 — Núcleo (23 pantallas)

| # | Artboard diseño | Ruta / componente stage | Estado | Diferencia concreta (para `parcial`) / Nota |
|---|---|---|---|---|
| 1 | `Main` (Reportar 1/3 · Qué pasó) | `#reportar` · `ReportarWizardView.tsx` | **parcial** | Formulario único en vez de wizard 3 pasos; faltan chips de categoría del diseño (Luminaria, Vereda, Arbolado, Basura, Calle, Otro). |
| 2 | `alfa-2-donde` (Reportar 2/3 · Dónde) | `#reportar` · `ReportarWizardView.tsx` | **parcial** | Usa cascada de selects en vez de paso dedicado con mapa Argenmap, botón «Usar mi ubicación» y pin público. |
| 3 | `alfa-3-revisar` (Reportar 3/3 · Revisar) | `#reportar` · `ReportarWizardView.tsx` | **parcial** | Falta pantalla de revisión previa con chequeo de «Hay un reporte parecido cerca» («Sí, me sumo / No, es otro») y flujo «Crear cuenta y enviar». |
| 4 | `alfa-4-cuenta` (Crear cuenta · ¿Dónde vivís?) | `MiCuentaVecinalView.tsx` (Google OAuth) | **parcial** | El stage usa login Google OAuth; no existe alta email/contraseña con selector inicial «¿Dónde vivís?» y «Declarar después». |
| 5 | `alfa-5-estado` (Mi reporte · Estado) | `MiCuentaVecinalView.tsx` + `estadosReporteVecino.ts` | **parcial** | No es pantalla dedicada post-envío. Ya se agregó glifo/etiqueta «En gestión» (`●●●○`) y timeline de 4 pasos en lectura; falta escritura de `in_progress` en `firestore.rules` del stage. |
| 6 | `ola2-esperando` (Esperando >20 s) | Inline spinners / `TerritorialErrorBoundary` | **falta** | No existe pantalla unificada de espera prolongada (>20 s) con «Reintentar» e «Ir al inicio» manteniendo carcasa. |
| 7 | `ola2-falla` (Falla en palabras) | Inline alerts / `TerritorialErrorBoundary` | **parcial** | Existen mensajes de error por módulo; falta pantalla unificada «No pudimos traer la información · No se guardó nada» con detalle plegable para auditoría. |
| 8 | `ola2-mapa` (Mapa) | `#mapa` · `AtlasVivoView.tsx` | **parcial** | Incluye mapa y capas, pero falta casilla «Corredores (trazado provisional)» con «Sin dato», botón «Los lugares, en lista» y acceso a Ola 4. |
| 9 | `ola2-selector` (Selector de lugar) | `TerritorialNavStrip.tsx` | **existe** (ajustado §2) | Actualizado en stage: orden `25 de Mayo`, `9 de Julio`, alfabético; ramas expandibles/colapsables; `localStorage`; ruteo activo→Mi lugar / resto→Expediente; `«Iglesia»`. |
| 10 | `ola2-comparar` (Dos lugares, la misma lectura) | `#comparar` · `CompararTerritoriosView.tsx` | **parcial** | Falta alinear exactamente las 7 pastillas temáticas del diseño y la paginación «Mostrando 1 a 10 de N» + leyenda «todavía no tiene X cargado». |
| 11 | `ola2-micuenta` (Mi cuenta) | `#mas/mi-cuenta` · `MiCuentaVecinalView.tsx` | **parcial** | Incluye perfil, zona, exportación y Mis reportes (ya con filtro 5 estados); faltan «Cerrar sesión en todos los dispositivos», código de cuenta copiable (acreditación de práctica) y paginación 1–10. |
| 12 | `ola2-mas` (Más, ordenado por planos) | `#mas` · `MasWorkspaceView.tsx` | **parcial** | Ordenado en secciones; faltan entradas independientes «Datos abiertos» y «Libro de sellos» y alinear nombres de planos (Territorio / Señal / Decisión / Economía / Mi cuenta). |
| 13 | `ola2-datos` (Datos abiertos) | `ObservatorioView.tsx` / `RolesYModeracionView.tsx` | **parcial** | Datos de `/api/fuentes` visibles dentro de Observatorio/Roles, no como pantalla ciudadana directa desde Más con bloque «Controles técnicos» (verificados / pendientes / no pasaron). |
| 14 | `ola2-sellos` (Libro de sellos) | `RolesYModeracionView.tsx` (`/api/sellos`) | **parcial** | Sin pantalla dedicada accesible desde Más con filtros Lugar/Tipo, cobertura «30 de 132 tipos» y aviso «Iglesia» (en el PDF aún decía «Valle de Iglesia»). |
| 15 | `ola2-gestion-lista` (Gestión · Pendientes) | `#mas/roles` · `RolesYModeracionView.tsx` | **parcial** | Incluye bandeja de moderación; faltan filtros «Recursos propuestos / Oportunidades / Fichas», bloque «Un comercio por código» y atajos a revisión de espacios verdes / propuestas. |
| 16 | `ola2-gestion-decision` (Decidir con motivo público) | `RolesYModeracionView.tsx` | **parcial** | Tiene motivo público y cierre `No corresponde / duplicado`; falta opción explícita «En gestión» y contador «mínimo 10 caracteres» en pantalla dedicada con «‹ Volver a la lista». |
| 17 | `ola3-milugar` (Mi lugar) | `#inicio` · `InicioView.tsx` | **parcial** (PDF ilegible) | Esqueleto en PDF pág. 8. En stage ya se aplicó «Sin dato» (Regla 2). Revalidar copy/orden cuando se reexporte la página. |
| 18 | `ola3-sinlugar` (Mi lugar · sin lugar elegido) | Sin equivalente | **falta** (PDF ilegible) | Esqueleto en PDF pág. 8. `App.tsx` siempre precarga Capital si no hay elección previa. |
| 19 | `ola3-expediente` (Expediente depto sin activar) | `#nodo/<slug>` · `ExpedienteTerritorioView.tsx` | **parcial** (PDF ilegible) | Esqueleto en PDF pág. 8. Existe vista de expediente; revalidar contra diseño reexportado. |
| 20 | `ola3-quepasa` (Qué pasa) | `InicioAvisosYServicioPanel.tsx` | **parcial** (PDF ilegible) | Esqueleto en PDF pág. 8. Existen avisos y servicio informativo en Inicio; falta pantalla dedicada. |
| 21 | `ola3-detalle` (Detalle del reporte · ¿Pasaste por ahí?) | Sin pantalla dedicada (solo acordeón en `MiCuentaVecinalView.tsx`) | **falta** | Falta ruta propia con mapa puntual, historial de cambios, corroboración y bloque «¿Pasaste por ahí?» (Sigue igual / Cambió, pero no del todo / Usar ubicación solo sí-no). |
| 22 | `ola3-cierre` (Gestión · Cierre con confirmaciones) | Sin equivalente | **falta** | Falta vista que muestre conteo de «Se arregló» (≥3 confirmaciones distintas), «Sigue igual» (bloquea botón), «Estaba cerca: sí X de Y» y justificación obligatoria. |
| 23 | `ola3-donde` (Dónde está la plataforma) | `#portal` · `PortalInstitucionalView.tsx` | **parcial** | Portal institucional existente; falta tabla directa de 19 departamentos en orden `25 de Mayo`, `9 de Julio`, alfabético con estados `Mapeado / Con fuente / En activación / Activo` y leyenda «1 de 19 activos». |

### 2.2 Bloque 2 — Planificación del lugar / Ola 4 (58 pantallas)

**Estado global:** **58 / 58 `falta` como flujos navegables independientes en el stage.** Existen solo antecedentes conceptuales parciales (`SaludView` menciona paradas RedTulum, `LabRelevamiento4DPanel` posee checklist 4D de vereda/sombra/luz, `cauceteData.ts` tiene observaciones de ejemplo).

| Bloque Ola 4 | Cantidad | Artboards | Estado stage |
|---|---|---|---|
| Hub | 1 | `ola4-hub` | **falta** |
| Paradas (P1–P12) | 12 | `o4-p1-main`, `o4-p2-estados`, `o4-p3-reportar`, `o4-p4-confirmar`, `o4-p5-intervencion`, `o4-p6-armarpropuesta`, `o4-p7-propuesta`, `o4-p8-comparar`, `o4-p9-seguimiento`, `o4-p10-verificar`, `o4-p11-borradoria`, `o4-p12-revision` | **falta** (PR vertical sugerido #1) |
| Veredas (V1–V8) | 8 | `o4-v1-tramo`, `o4-v2-recorrido`, `o4-v3-reportartramo`, `o4-v4-elegirtramo`, `o4-v5-rampa`, `o4-v6-propuestatramos`, `o4-v7-propuestavereda`, `o4-v8-rechazo` | **falta** (PR vertical sugerido #2) |
| Sombra (S1–S5) | 5 | `o4-s1-sombra`, `o4-s2-arbol`, `o4-s3-arbolobservar`, `o4-s4-plantacion`, `o4-s5-verificararbol` | **falta** |
| Luz (I1–I4) | 4 | `o4-i1-luz`, `o4-i2-luminaria`, `o4-i3-reportarluz`, `o4-i4-fichaenergia` | **falta** |
| Ruido (R1–R3) | 3 | `o4-r1-ruido`, `o4-r2-reportarruido`, `o4-r3-ficharuido` | **falta** |
| Carteles (C1–C3) | 3 | `o4-c1-carteles`, `o4-c2-reportarcarteles`, `o4-c3-comerciostramo` | **falta** |
| Lugar (Q1–Q11) | 11 | `o4-q1-localidad`, `o4-q2-cuadraconvergencia`, `o4-q3-corredor`, `o4-q4-espacioverde`, `o4-q5-paquete`, `o4-q6-seguimientopaquete`, `o4-q7-aguaacumulada`, `o4-q8-calor`, `o4-q9-puntoencuentro`, `o4-q10-residuos`, `o4-q11-redciclable` | **falta** |
| Espacios verdes | 11 | `ola4-espacio`, `ola4-riesgo`, `ola4-e2-donde`, `ola4-e2-que`, `ola4-e2-cuando`, `ola4-e3-visita`, `ola4-e4-problema`, `ola4-e5-solucion`*, `ola4-e7-luz`*, `ola4-e8-ruido`*, `ola4-e10-revision`* | **falta** (*PDF ilegible págs. 17–18) |

> **Observación de coherencia §1 en el propio PDF:** en `ola2-sellos` (Bloque 1, pág. 6) el copy de ejemplo todavía muestra «Valle de Iglesia» (corregir a «Iglesia» según #1078).

---

## 3. Navegación (§3) y brechas

- **Coincide:** barra inferior de 5 lugares (`Inicio`, `Mapa`, `Preguntar`, `Más`, `Portal`), logo → `#inicio`, botón `Reportar` → `#reportar`, `Mi cuenta` accesible desde cabecera/Más.
- **Brecha:** `Preguntar` está implementado y activo en el stage (`PreguntarView.tsx`), mientras que §3/§6 aclara que **no está diseñado** en el lienzo. Queda sin tocar hasta decisión de la DH.
- **Brecha:** `Portal` hoy muestra contenido institucional y falta listarlo como «Dónde está la plataforma» (`ola3-donde`).

---

## 4. Auditoría de contratos §5 (sin tocar `packages/contracts/**`)

Verificado contra `main @ a3f144cc` (`packages/contracts/src/`, `apps/api/src/`):

| # | Capacidad asumida por el diseño | Estado en contrato (`main @ a3f144cc`) | Próximo paso / decisión DH |
|---|---|---|---|
| 1 | Persistir lugar elegido (usuario e invitado) | **Falta en contrato** (sin esquema `preferredNode` / `subnodoResidencia` en `packages/contracts/src/`). Stage ya lo guarda en Firestore `users/{uid}` y ahora también en `localStorage` para invitados. | **Decisión DH:** definir contrato de perfil/preferencia territorial y sincronización invitado→cuenta. |
| 2 | Reportes por categoría (parada, vereda, luz, ruido, cartel, árbol, espacio verde) y 5 estados | **5 estados existen en contrato** (`ReporteEstadoSchema`: `received \| evaluating \| in_progress \| resolved \| descartado`, `REPORTE_TRANSICIONES`, motivo obligatorio ADR-038). **Categorías Ola 4:** parcial/falta (`insufficient_lighting` existe en tests; falta taxonomía unificada Ola 4). En stage, `firestore.rules` hoy permite solo 4 estados. | **Decisión DH:** ratificar slugs de categorías Ola 4 y alinear `firestore.rules` del stage con los 5 estados del contrato. |
| 3 | Seguimiento del reporte propio | **Existe parcialmente** (`ReporteHistorialSchema` + `reportes-historial-rutas.test.ts` en `main`). Stage tiene timeline en `MiCuentaVecinalView`. | **Decisión DH:** confirmar si el flag booleano de proximidad `estabaCerca` («¿Pasaste por ahí?», `ola3-detalle`) entra al contrato. |
| 4 | Propuestas comparables con «respaldo» a 3 y agregado a ≥5 | **k≥5 existe como regla transversal** (`sensibilidad.ts` / ADR-069 `k_anonimato_lectura`). **Dominio de propuestas + umbral `respaldo` a 3:** falta en contrato. | **Decisión DH:** diseñar contrato de propuestas comunitarias, adhesiones idempotentes (1 por vecino, revocable) y umbral de 3 vs 5. |
| 5 | Borradoría asistida por IA con revisión humana | **Falta en contrato.** | **Decisión DH:** definir campos obligatorios (`asistidoPorIa`, `revisadoPor`, no persistir descartados, trazabilidad de fuentes usadas). |
| 6 | Verificación de intervención hecha (árbol plantado, rampa construida) | **Falta en contrato.** | **Decisión DH:** definir quórum (3 confirmaciones distintas + 1 revisora), estado `observada` ante contradicción y cadencia de reverificación para árboles vivos. |
| 7 | Control Anti-PII en texto libre (regla 7) | **Existe en backend/contratos** (ADR-027 / Ley 25.326, `apps/api/src/events-anti-pii.test.ts`). En **stage cliente** se amplió hoy `detectPIIViolation()` con patentes y domicilios particulares sin repetir lo escrito. | **Decisión DH:** compartir casos de prueba canónicos de nombres/patentes/domicilios entre backend y cliente para evitar falsos negativos/positivos. |

---

## 5. Capturas del stage (§7.4)

El entorno de ejecución en contenedor **no dispone de binario de navegador headless** (Chromium/Playwright no está instalado en `~/.cache/ms-playwright/b/`). Para no fabricar capturas ni inventar resultados, se deja constancia explícita de que las capturas PNG de **Vecino (Inicio, avisos, mis reportes)**, **Mercado** y **Social** no pudieron generarse desde el contenedor y deben tomarse desde la vista previa del applet.

---

## 6. Orden sugerido para próximos PRs

1. Reexportar las 8 páginas ilegibles de los PDFs y confirmar decisiones §5 arriba.
2. PR chico `ai-studio/selector-cascada-prioridad-1` sobre `apps/web/src/` (con el test de conteos de `main` en verde; el plegado de duplicados va aparte tras ratificación DH de #1077).
3. PRs chicos por vertical Ola 4: **Paradas (P1–P12)** → **Veredas (V1–V8)** → Sombra → Luz → Ruido → Carteles → Lugar → Espacios verdes.

---

**Declaración R15:** `staging_proposed_pending_ci`. Sin labels. Pendiente de auditoría 5/5 y veredicto de la DH.
