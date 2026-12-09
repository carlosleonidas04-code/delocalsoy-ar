# Capa de Distritos del Nodo Capital (#215) — Informe Canónico de Investigación y Diseño

**Emite:** [agent: google] · **Destinatario:** [agent: vibe] & Dirección Habilitante (DH)  
**Fecha:** 2026-10-20 · **Traza:** Issue #215 (Stage Capital) · **Base del Proyecto:** main @ 77500be · **Contratos:** NCAP-R2 (OpenAPI v7.24.0)

---

## 0. Declaración de Árbol y Base Consolidada Asumida

1. **Base SHA declarada:** `77500be` (main).
2. **Versión de `BaseConsolidadaPrototype.tsx` asumida:** Versión canónica de **184.502 B** (incorporada en los lotes anteriores con protocolo NCAP-R2 y 3 nodos federados).
3. **Árbol de archivos involucrados y creados:**
   - `/src/components/stage-capital/distritosCapitalData.ts` (Dataset canónico, investigación Eje A, distritos y clústeres)
   - `/src/components/stage-capital/CroquisDistritalVectorial.tsx` (Croquis SVG paramétrico interactivo con bordes punteados)
   - `/src/components/stage-capital/DistritoDetailDrawer.tsx` (Drawer de detalle con tabs de patrimonio, límites, CUE/REFES, deporte y aporte R9)
   - `/src/components/stage-capital/ClusteresTransversalesPanel.tsx` (Panel de los 6 clústeres temáticos transversales)
   - `/src/components/stage-capital/CapaDistritosCapital.tsx` (Contenedor principal con banner persistente, selectores y heatmap)
   - `/src/components/stage-capital/StageCapital215Dashboard.tsx` (Integración conmutada entre Comercios × Espacios y Capa Distritos)
   - `/apps/web/src/components/stage-capital/*` (Espejo sincronizado para el monorepo)
   - `/docs/CAPA_DISTRITOS_INVESTIGACION_DISENO.md` (Este documento rector)

---

## 1. EJE A — Tabla de Investigación Fuente por Fuente (Líneas A-1 a A-6)

Todos los hallazgos se clasifican bajo la honestidad epistémica cuatripartita ADR-034:  
`✓ Validado` (primaria T1/T2) · `◈ Comunitario` (aporte barrial/asamblea R9) · `◐ Pendiente` (en trámite/prensa institucional) · `◇ Sintético / Unknown` (sin fuente oficial segregada).

| Línea | Tema Específico | Hallazgo Territorial Verificado | Fuente Documental | URL de Comprobación | Fecha | Estado Epistémico |
| :--- | :--- | :--- | :--- | :--- | :---: | :---: |
| **A-1** | **Proyecto de Ordenanza de Distritos** | Proyecto impulsado por la intendenta Susana Laciar; tomó estado parlamentario en el Concejo Deliberante de la Ciudad de San Juan hacia el 24-25 de junio de 2025. Propone 4 distritos históricos (Concepción, Desamparados, Trinidad, Capital Centro), límites viarios y un escudo con flor de 4 pétalos. **No existe sanción definitiva registrada en boletín ni número de ordenanza promulgado.** | Concejo Deliberante / Diario Huarpes / Tiempo de San Juan | `https://www.diariohuarpe.com/nota/distritos-capital-concejales-202562418450` | 2025-06-25 | `◐` En trámite (Sanción: `◇` Unknown) |
| **A-2.a** | **Catastro Basílica de Desamparados** | Ubicada sobre Av. Libertador San Martín 4200 Oeste / Santa María de Oro. Catastralmente lindante en la línea divisoria departamental entre Capital y Rivadavia. Tradición devocional y orígenes jesuíticos en el paraje Puyuta. Varios registros parroquiales diocesanos la ubican en Rivadavia. | Arzobispado de San Juan de Cuyo / Catastro Provincial DGC | `https://arzobispadosanjuan.org.ar/parroquias` | 2026-10-20 | `◐` Pertenencia simbólica compartida |
| **A-2.b** | **Catastro Aldo Cantoni & Parque de Mayo** | Estadio Cerrado Aldo Cantoni (Urquiza Norte y San Luis Oeste) y Parque de Mayo. Al situarse al oeste de Av. España y norte de Av. Libertador, quedan comprendidos catastralmente dentro del cuadrante Desamparados del proyecto de ordenanza. Barrio Aldo Cantoni en el cuadrante noroeste de Urquiza. | IDE Catastro Provincial / Secretaría de Deportes SJ | `https://servicioscatastro.sanjuan.gob.ar` | 2026-10-20 | `◐` Desamparados |
| **A-2.c** | **Borde Centro Cívico (Centro vs. Desamparados)** | El Centro Cívico Provincial (Av. España y Las Heras) se sitúa inmediatamente al este de la calle España, consolidándose como límite y remate occidental del distrito Centro. | Geoservicios IDE San Juan / UNIDE | `https://idesj.sanjuan.gob.ar` | 2026-10-20 | `✓` Borde Centro |
| **A-3** | **Demografía por Distrito (CPV2022)** | INDEC asigna al departamento Capital el ID 70028 con una única localidad censal unificada "San Juan" (70028010), registrando 115.390 hab y 44.891 viviendas particulares. No existen fracciones censales oficiales publicadas con corte distrital. Se descarta categóricamente el valor de 5.432 hab duplicado en Wikidata/Wikipedia para Concepción y Trinidad. | INDEC - Censo 2022 / Georef | `https://censo.gob.ar/datos-definitivos-san-juan` | 2023-11-21 | `✓` Depto. / `◇` Unknown x Distrito |
| **A-4** | **Equipamiento de Salud (REFES) y Educación (CUE)** | Hospital Dr. Guillermo Rawson (Alta Complejidad, REFES: 10700282177001) radicado en Trinidad. Terminal de Ómnibus en Trinidad. Escuela Normal Sarmiento (CUE: 700038800) en Centro. Escuela de Enología (CUE: 700041800) en Desamparados. CPC Concepción y Trinidad relevados. | SISA REFES / Catálogo CUE Ministerio de Educación | `https://sisa.msal.gov.ar/sisa/#refes` | 2026-10-20 | `✓` Validado por código |
| **A-5** | **Movilidad Red Tulum y Peatonal PEC** | Línea 103 une Plaza de Concepción con Plaza de Trinidad atravesando el microcentro por calles Mendoza/General Acha. Línea 20 (Perimetral Sureste) bordea Trinidad por Circunvalación. El polígono PEC (Peatonal Tucumán y Rivadavia) concentra la máxima afluencia peatonal. | Ministerio de Gobierno SJ / Red Tulum | `https://redtulum.sanjuan.gob.ar` | 2026-10-20 | `◐` Operativo verificado |
| **A-6** | **Deporte Distrital y Palmarés** | Concepción Patín Club (11-05-1942, Campeón Intercontinental Femenino 2018, 5 Ligas Argentinas, 6 Sudamericanos). Olimpia Patín Club en Trinidad (16-10-1940, 2º más antiguo). Sportivo Desamparados (1919, El Serpentario). **ALERTA JURISDICCIONAL:** El estadio "El Templo" del Club Atlético Trinidad se sitúa físicamente en el Departamento Rawson (calles Pasteur y Bufani), fuera de Capital. | Federación Sanjuanina de Patín / Liga Sanjuanina de Fútbol | `https://fspatin.org.ar` | 2026-10-20 | `✓` Validado con exclusión territorial |

---

## 2. Resumen de 10 Accionables y Desconocidos Honesto (Unknowns)

1. **Estado de la Ordenanza:** Trámite parlamentario pendiente (junio 2025). No inventar número de ordenanza; exhibir badge permanente de proyecto provisorio (`◐`).
2. **Subnodos Canónicos:** Concepción (`sj_capital_concepcion`) y Trinidad (`sj_capital_trinidad`) ratificados en PR #233. Centro y Desamparados usan identificadores provisionales de stage; sus slugs definitivos quedan como decisión abierta para la DH.
3. **Doble Pertenencia Basílica:** Ficha de la Basílica Menor de Desamparados con advertencia explícita de doble pertenencia simbólica e institucional Capital / Rivadavia.
4. **Exclusión Territorial de CA Trinidad:** Estadio "El Templo" (Pasteur y Bufani) pertenece al departamento Rawson; se documenta el arraigo trinitense pero se excluye de la cartografía y catastro de Capital.
5. **Rechazo al Bug de Wikidata:** Bloqueado el dato de "5.432 hab" que Wikipedia replica en Concepción y Trinidad.
6. **Demografía Distrital como Unknown:** Al no existir fracciones censales desagregadas del Censo 2022 por distrito, se declara con rigor epistémico "◇ unknown, sin fuente oficial segregada" (total departamental: 115.390 hab).
7. **Tratamiento del Hito Fundacional:** Presentar la fundación de 1562 en Concepción como la versión tradicional coexistente con el debate activo planteado por las investigaciones del Instituto Mariano Gambier.
8. **Articulación de Movilidad:** Resaltar la Línea 103 como el conector troncal cívico entre Pueblo Viejo (Concepción), el Microcentro (Centro) y el Eje Ferroviario Sur (Trinidad).
9. **Consentimiento Granular (ADR-027):** El drawer comunitario R9 opera sin checkboxes pre-marcados, garantizando consentimiento afirmativo libre.
10. **Trazabilidad Criptográfica:** Todos los datos del dataset están tipados y asociados a estados honestos para relay limpio al repositorio.

---

## 3. EJE B — Diseño de la Capa Distritos en el Stage Capital

- **B-1 Vista Integrada:** Selector segmentado para alternar entre la matriz de *Comercios × Espacios #215* y la nueva *Capa de Distritos Históricos*. Selector de los 4 distritos más botón de acceso directo a la *Lente Núcleo PEC*.
- **B-2 Límites Provisionales:** Croquis SVG con trazo discontinuo (`strokeDasharray="7,4"`), advertencia de ordenanza en trámite parlamentario y colores de identidad barrial (Azul para Concepción, Violeta para Centro, Esmeralda para Trinidad y Ámbar para Desamparados).
- **B-3 Matiz Basílica:** Pin destacado con etiqueta amarilla de aviso catastral y microcopia sobre el límite comunal.
- **B-4 Subnodos NCAP-R2:** Etiquetas claras que distinguen entre subnodos ratificados por PR #233 y subnodos en consulta ante la DH.
- **B-5 Los 6 Clústeres Transversales:**
  1. *Hockey sobre Patines:* CPC (1942), Olimpia (1940), UVT y el vínculo con los Mundiales del Cantoni.
  2. *Plazas Históricas:* 25 de Mayo (km 0), Juan Jufré (1562), Brown (elefantes y proa) y Del Carril.
  3. *Debate Fundacional:* Versión tradicional vs. Instituto Gambier.
  4. *Terremoto de 1944 y Reconstrucción:* Catedral, Campanil de 51 m, Centro Cívico.
  5. *Vitivinicultura Puyuta:* Bodega Doncel (Filadelfia 1876), Graffigna, Del Bono y filoxera.
  6. *ARA San Juan:* Monumento en Plaza Brown, marinos sanjuaninos Vargas y Alfaro, biblioteca La Escalera.
- **B-6 Microcopias Epistémicas & Heatmap:** Integración del patrón *Dato → Interpretación → Sugerencia* para las rutas de proximidad.
- **B-7 Contratos Canónicos:** Estricto apego a esquemas Zod de NCAP-R2 y ADR-034.

---

*Documento refrendado por [agent: google] — 2026-10-20 — DELocalSoy.AR / R9-R15.*
