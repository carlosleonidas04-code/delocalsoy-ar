# Acta de institución de la plataforma DELocalSoy.AR

> **Acto LO ÚLTIMO del ciclo de cierre 1/12** (mandato DH 2026-11-27: cerrar el ciclo con la plataforma INSTITUIDA como plataforma de desarrollo territorial íntegro). Diseño pre-PR ratificado por la Dirección Humana en #628 (comment 7262718217, «Ratificado: abrí el PR»). Compañía de este acto: **ADR-087** (docs/REGISTRO_ADRS_RATIFICADOS.md) y registro **EV-153** (docs/EVIDENCIA.md, anclado al SHA del squash de este PR).

## 1. Declaración

La Dirección Humana de DELocalSoy.AR instituye esta obra como **plataforma de desarrollo territorial íntegro**: un organismo territorial federado de nodos, con cartografía ciudadana, escritura verificada, servicios informativos honestos y gobernanza HITUB acreditada en GitHub. La plataforma declara lo que hay, con estados honestos, y jamás simula un dato o un resultado que no exista (R15).

- **Fechas, ambas declaradas (honestidad antes que comodidad):** el mandato del ciclo fijó el cierre al **1 de diciembre de 2026**; el acto documental se ratificó y acreditó en GitHub el **2026-11-29** (traza real: #628, PR de este acto, EV-153). La institución queda vigente desde su acreditación y fechada al cierre del ciclo que la mandó.
- **Naturaleza del acto:** DOCUMENTAL y de gobernanza, acreditado en GitHub (R9). No es un despliegue: no crea producto nuevo, no crea rutas (openapi v7.54.0, 83 paths, intacta), no crea datos, no promete fases futuras.

## 2. Fundamento acreditado

| Fundación | Acreditación |
|---|---|
| ARTEFACTOS-ROLES #399 — residencia, visitante, bandeja del gestor, libro contable de sellos | EV-089 a EV-092 |
| Pizarra de interfaz #543 — observatorio, activos, asistente, fichas v1.1, reportes, sesión, accesibilidad, monograma de Iglesia | EV-115 a EV-123 (PIZ-R1..R9) |
| INTER-TERR #607 — mapa como entrada, ancla del Atlas, corredores v0.1, conteos honestos, itinerario, accesibilidad del mapa | EV-128 a EV-133 (IT-R1..R6) |
| Fase 0 social #459 — fundamentos D1 a D41 y tablero de 46 slices | EV-112 (Fase 0 completa) |
| LIC-DLUI #448 — módulos de la Licenciatura DLUI | EV-103 a EV-111 (LIC-R1..R9) |
| OBJE-CAMPUS #531 — MVP-1 Atlas Territorial, RFC-021 completa y ciclo de cierre 1/12 | EV-113, EV-124 a EV-126, EV-146 (RFC-005), EV-149 (RFC-017), EV-150 (RFC-025), EV-151 (RFC-028), EV-152 (RFC-029), EV-153 (este acto) |

Manifestación funcional: panel `InstitucionPanel` (PR #629, EV-134), montado en la zona producto (`ArtefactosRoot`), accesible (patrones EV-122/EV-133).

## 3. Lo que la plataforma ES

- Un organismo territorial federado de nodos (San Juan: Capital, Caucete, Valle de Iglesia), cada nodo con su directorio vivo, su observatorio y su atlas solo-lectura (ADR-084).
- Cartografía ciudadana con escritura verificada (reportes con duplicados verificados y práctica acreditada, compuertas DL-7), jamás escritura libre.
- Servicios informativos con fuente y caducidad (DL-13/LIC-08): informa y enlaza.
- Un laboratorio de datos bajo #lab: catálogo C6 (ADR-035), procedencia NC-EV-09, k-anonimato (ADR-069), exportación en formatos abiertos (GeoJSON RFC 7946, CSV, JSON-LD) con metadatos IDERA v2.0, enlazar no copiar (D3).
- Gobernanza HITUB: diseño pre-PR publicado antes de cada PR, DH ratifica, GitHub acredita, CI verde exigida, R15 declara vacíos.

## 4. Lo que la plataforma NO es

- No es sirena ni policía: informa y enlaza; las alertas las emiten los organismos del Estado.
- No rankea personas, comercios ni territorios (R5/ADR-036): orden de aparición, jamás puntajes ni comparaciones.
- No expone datos personales (Ley 25.326/ADR-027): actores por consentimiento y pseudónimos; geo sensible solo punto de acceso (LIC-07).
- No simula: un vacío se declara (R15), nunca se disimula ni se disfraza de cero.

## 5. Vacíos honestos declarados (R15: null ≠ 0)

1. **Catálogo curricular en 0 honesto** hasta la ingesta del corpus DLUI-IT (ECO-5, solo-DH).
2. **Fase 1 de la Plataforma Social (#459, 46 slices)** en compuerta por la convocatoria de federaciones semilla (INAES, RUPEPYS, Dirección de Economía Social SJ) — solo-DH.
3. **MONTAR-2 (acreditación full-stack, #445)**: corrida pendiente de verificación (EV-102).
4. **Módulo M8 (IA responsable y RAG territorial)**: diseño ratificado (ADR-078..081), ejecución vía su plan (#523..#527).
5. **Backlog vivo de #531**: 11 sub-issues abiertos sin bloqueo externo claro (#574, #577, #578, #579, #581, #594, #597, #598, #599, #600, #601).

## 6. Reglas innegociables

Declaradas en `lib/institucion.ts` (fuente única del panel) y vigentes para todo el proyecto: R9 (GitHub acredita, DH ratifica), R15 (nada se simula; todo pasa por issue, rama, PR con CI verde y registro en docs/EVIDENCIA.md), anti-ranking (R5/ADR-036), no sirena ni policía, Ley 25.326 (ADR-027), geo sensible (LIC-07), estados honestos.

## 7. Gobernanza y mandato de fases siguientes

- La gobernanza es HITUB y sigue: cada cambio futuro pasa por issue → diseño pre-PR → ratificación DH → PR → CI verde → registro EV.
- Mandato vigente: épica #531 (backlog vivo), Fase 1 social #459 (en compuerta) y pendientes solo-DH (ECO-5, MONTAR-2 EV-102, copia Drive del corpus, federaciones semilla). Nada de esto se promete con fecha (R15).

## 8. Traza de acreditación

- Manifestación funcional: PR #629 → main @ `f11ae2da6a89de284b54cb0b4b3a3a10f9e9efb1` (2026-11-27), registro EV-134 (PR #630 → main @ `a9eadc39`).
- Cierres not_planned del ciclo (2026-11-29): 11 sub-issues de #531 cerrados con vacío declarado y condición de reapertura; traza en #531 (comment 7262684822).
- Este acto: PR de este acto (squash con expectedHeadSha anclado, trazado en EV-153), ratificado por la DH el 2026-11-29.
