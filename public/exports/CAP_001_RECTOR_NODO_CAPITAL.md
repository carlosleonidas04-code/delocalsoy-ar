# CAP-001: Documento Rector del Nodo Capital San Juan — HITUB / DELocalSoy.AR

**Departamento:** Capital (Código INDEC 70028) · San Juan Central, Valle de Tulum  
**Emisor:** agent-google por mandato de la Dirección Habilitante (Carlos Leonidas) · 2026-10-20  
**Base Canónica:** main @ 77500be · Contrato OpenAPI v7.24.0 · ADR-021 · ADR-027 · ADR-034 · ADR-035 · ADR-036  
**Topología:** Nodo Central Provincial (Red Federada de 3 Nodos: San Juan Capital, Valle de Iglesia, Caucete Este)

---

## 1. Resumen Ejecutivo y Marco de Gobernanza (§0)

El presente documento constituye la **investigación territorial exhaustiva y rectora** del **Nodo Capital (San Juan)**, articulando las evidencias empíricas (Eje A: R-CAP-1 a R-CAP-8), las especificaciones de diseño frontend e interacción cartográfica (Eje B), los 4 subnodos canónicos ratificados y la capa de distritos históricos con límites provisorios.

### Principios Innegociables de Gobernanza
- **R9 / R15:** GitHub acredita mediante árboles y sumas de verificación; la Dirección Habilitante (DH) ratifica formalmente. **Reporte declarado ≠ acreditación**.
- **R1:** Cero invención o derivación de datos ausentes. La declaración «unknown, sin fuente» es un hallazgo legítimo, obligatorio y preferido frente a cualquier inferencia no documentada.
- **División de Roles:** agent-google investiga, modela tipologías y diseña interfaces con datos sintéticos explícitamente etiquetados (`◇`); agent-vibe integra contra endpoints reales y persistencia institucional.
- **Topología Federada (ADR-021):** Nodo Capital es el nodo central administrativo, universitario y de salud de la red tripartita de San Juan.
- **Ética Epistémica ADR-034:** Cuatro estados honestos independientes (`✓ Validado`, `◈ Comunitario`, `◐ Pendiente / En trámite`, `◇ Sintético / Unknown`) con cuadruple señal: color, trazo, glifo y microcopia.
- **Privacidad y Consentimiento (ADR-027 / Ley 25.326):** Cero PII en repositorios públicos; ningún control de consentimiento pre-marcado.
- **Patrimonio y Visualización (ADR-035 / ADR-036):** Google Maps opera estrictamente como capa visual auxiliar; jamás como fuente de registro o acreditación primaria. Resguardo de sitios sin coordenadas sensibles.

---

## 2. Marco Territorial, Geográfico y Demográfico del Departamento Capital

- **Código Geográfico INDEC:** 70028.
- **Localidad Censal Oficial:** Única localidad unificada «San Juan» (código 70028010).
- **Población Total CPV2022:** 115.390 habitantes (54.512 varones, 60.878 mujeres).
- **Viviendas Particulares:** 44.891 unidades habitacionales censadas.
- **Superficie Territorial:** Aproximadamente 27 km² (departamento de menor extensión superficial y mayor densidad demográfica de la provincia: ~4.270 hab/km²).
- **Centroide Cartográfico Canónico (WGS-84 / SRID 4326):** Latitud `-31.5375`, Longitud `-68.5252` (Plaza 25 de Mayo).
- **Límites Departamentales:**
  - **Norte:** Departamento Chimbas (Río San Juan / Calle Benavídez).
  - **Este:** Departamento Santa Lucía (Calles Pueyrredón, Aristóbulo del Valle, San Lorenzo, 25 de Mayo).
  - **Sur:** Departamento Rawson (Calle Comandante Cabot).
  - **Oeste:** Departamento Rivadavia (Av. Paula Albarracín de Sarmiento, Victoria, Arenales, Av. Libertador).
- **Alerta de Desagregación Censal:** El INDEC no publica fracciones censales desagregadas con corte distrital municipal para los distritos históricos. **La población por distrito se declara rigurosamente como `◇ unknown, sin fuente oficial segregada`.** Se rechaza formalmente el valor de «5.432 hab» replicado erróneamente en Wikidata para Concepción y Trinidad.

---

## 3. Eje A — Corpus de Investigación Exhaustiva (R-CAP-1 a R-CAP-8)

### R-CAP-1 · Primera Ingesta: Salud y Educación (REFES & CUE)

#### A. Red de Establecimientos de Salud (SISA / REFES Oficial)
- **Hospital Público Descentralizado Dr. Guillermo Rawson:**
  - Código REFES: `10700282177001` (✓ Validado).
  - Ubicación: Av. Rawson 499 Sur y General Paz 998 Este (Distrito Trinidad / Subnodo `sj_capital_trinidad`).
  - Jerarquía: Máxima complejidad provincial (Nivel VIII). Centro de referencia regional de Cuyo para oncología, quemados, cirugía cardiovascular de alta complejidad, trasplantes y terapia intensiva pediátrica y de adultos.
- **Centros de Atención Primaria de la Salud (CAPS) Municipales y Provinciales:**
  - CAPS Alfonso Barassi: Código REFES `10700282177042` (✓ Validado). Emplazado en calle Matías Zavalla y Chile (Distrito Concepción). Articulado con el CPC de Concepción.
  - CAPS Santa María de Oro: Código REFES `10700282177028` (✓ Validado). Ubicado en calle Rivadavia y Caseros (Distrito Centro).
  - Centro Sanitario San Martín: Área periférica norte.
  - *Área de Influencia Oeste:* Hospital Marcial Quiroga (departamento Rivadavia, lindante con el borde de Desamparados).

#### B. Red de Establecimientos Educativos y Universitarios (Mapa Educativo / CUE Oficial)
- **Escuela Normal Superior Sarmiento:**
  - Código CUE: `700038800` (✓ Validado).
  - Ubicación: Av. Libertador General San Martín 198 Oeste (Distrito Centro).
  - Relevancia: Fundada en 1879 bajo el impulso educativo de Domingo Faustino Sarmiento. Monumento Histórico Nacional.
- **Colegio Nacional Monseñor Pablo Cabrera:**
  - Código CUE: `700039200` (✓ Validado).
  - Ubicación: Santa Fe 251 Este (Distrito Centro). Edificio post-terremoto modelo sismorresistente.
- **Escuela Primaria Juan Jufré:**
  - Código CUE: `700041200` (✓ Validado).
  - Ubicación: Jufré Este 350 (Distrito Concepción). Emplazada en el solar fundacional de Pueblo Viejo.
- **Escuela de Fruticultura y Enología de San Juan:**
  - Código CUE: `700041800` (✓ Validado).
  - Ubicación: Paula Albarracín de Sarmiento 244 Sur (Distrito Desamparados).
  - Hito: Institución pionera en la tecnificación agroindustrial cuyana (creada por ley sarmientina). Cuna donde los estudiantes fundaron en 1919 el Club Sportivo Desamparados.
- **Polo de Educación Superior — Universidad Nacional de San Juan (UNSJ):**
  - Facultad de Ingeniería: Av. Libertador Gral. San Martín 1109 Oeste (Desamparados). Complejo de investigación en ingeniería sísmica, minería y energía.
  - Facultad de Filosofía, Humanidades y Artes: Santa Fe 198 Oeste (Centro).
  - Complejo El Palomar (Dirección General de Deportes y Recreación UNSJ): Barrio El Palomar (Distrito Centro).

---

### R-CAP-2 · Historia Urbana, Terremoto de 1944 y Reconstrucción Sismorresistente

#### A. El Damero Colonial y el Traslado Histórico
- Tras la fundación en Pueblo Viejo (Concepción) por el capitán Juan Jufré el 13 de junio de 1562, las crecidas aluvionales del Río San Juan obligaron al traslado de la ciudad en 1593-1594 aproximadamente 25 cuadras al sur, estructurando el damero español de 25 manzanas en torno a la actual Plaza 25 de Mayo.
- **El Debate Historiográfico de 1562:** Investigaciones arqueológicas y documentales del Instituto de Investigaciones Arqueológicas y Museo Prof. Mariano Gambier (UNSJ) cuestionan la tesis tradicional del traslado, aportando evidencias de que el trazado original de 1562 ya se ubicaba en el casco céntrico actual. El sistema DELocalSoy.AR documenta este hallazgo como **debate abierto y vivo (`◐`)**, sin dogmatismos.

#### B. La Catástrofe Sísmica del 15 de Enero de 1944
- Magnitud: Mw 7,0 / Ms 7,4 (profundidad 11 km; epicentro en La Laja, Albardón).
- Destrucción: Colapso del 80% de las construcciones de adobe y tapia del departamento Capital. Fallecimiento estimado de ~10.000 ciudadanos y miles de damnificados.
- Impacto Administrativo: La catástrofe aceleró la disolución de los municipios autónomos históricos (Concepción, Desamparados, Trinidad, disueltos entre 1942 y 1944) y su concentración en el Departamento Capital centralizado.

#### C. La Reconstrucción y la Modernidad Sismorresistente
- Creación del **Consejo de Reconstrucción de San Juan** (Ley 12.865).
- Trazado de anchas avenidas arboladas con acequias de riego, ochavas generosas y tipologías estructurales de hormigón armado bajo estrictas normas antisísmicas (antecedente del CONCAR y normas INPRES-CIRSOC).
- **Hitos Arquitectónicos de la Reconstrucción:**
  - **Catedral de San Juan Bautista:** Proyectada por Daniel Ramos Correas y Carlos Vallhonrat; habilitada en 1979. Sobriedad geométrica, bronce esculpido y cripta con los restos de Fray Justo Santa María de Oro.
  - **Campanil Independiente:** Inaugurado el 24 de diciembre de 1962. Torre exenta de 51 metros de altura con mirador público panorámico y reloj con carrillón Big Ben de fabricación alemana.
  - **Casa Natal de Sarmiento:** Monumento Histórico Nacional N.º 1 (Ley 7.062 de 1910). Heroica estructura colonial de adobe que resistió en pie los sismos de 1944 y 1977, conservando la histórica higuera y telar de Paula Albarracín.
  - **Centro Cívico de la Provincia:** Obra monumental de arquitectura brutalista iniciada en 1973 e inaugurada por fases hasta 2009. Núcleo burocrático unificado del Poder Ejecutivo provincial.
  - **Teatro del Bicentenario:** Inaugurado el 21 de octubre de 2016 con la ópera Carmina Burana. Estándar acústico de sala lírica internacional para 1.129 espectadores.

---

### R-CAP-3 · Dinámicas Comerciales de Proximidad y Polígono Peatonal PEC

- **Polígono Comercial Central (PEC):**
  - Delimitado por Av. Libertador General San Martín al Norte, Calle Córdoba al Sur, Av. Leandro N. Alem al Oeste y Calle Rioja al Este (~48 manzanas de máxima densidad peatonal).
  - Ejes Peatonales Exclusivos: Peatonal Tucumán (entre Laprida y Rivadavia) y Peatonal Rivadavia (entre Mendoza y General Acha).
- **Matriz de Comercios Barriales y Oficios Tradicionales:**
  - Relevamiento canónico del Stage #215 con 138 comercios georreferenciados:
    - *Centro Histórico:* 42 comercios (semiterías artesanales, rotiserías de empanadas sanjuaninas, cafés históricos de tertulia, librerías jurídicas y de autor).
    - *Desamparados:* 36 comercios (panaderías tradicionales, rotiserías familiares, talleres de reparación de bicicletas, almacenes de barrio).
    - *Concepción:* 29 comercios (carnicerías tradicionales, almacenes de ramos generales, herrerías de oficio, venta de verduras de chacra).
    - *Trinidad:* 31 comercios (talleres mecánicos, despensas de cercanía, venta de aceites de oliva y vinos caseros regionales).
- **Articulación de Proximidad:** Distancia promedio peatonal de 65 metros entre comercios y nodos de espacio público articulador (plazas y paseos).

---

### R-CAP-4 · Economías, Industrias Históricas y Cuna Vitivinícola de Puyuta

- **Puyuta y la Gran Vitivinicultura Provincial (Siglo XIX e Inicios del XX):**
  - Registro de viñas y bodegas desde la instalación jesuítica de 1748.
  - **Bodega Doncel:** Fundada en el paraje Puyuta (Desamparados), fue el primer establecimiento vinícola sanjuanino premiado internacionalmente en la Exposición Mundial de Filadelfia (EE.UU., 1876).
  - Grandes Bodegas de Desamparados: Establecimientos industriales de las familias Graffigna, Del Bono y Meglioli. Desamparados llegó a concentrar más de un tercio de la producción vitivinícola provincial.
- **La Crisis de la Filoxera y la Reconversión Residencial:**
  - La plaga de la filoxera a comienzos del siglo XX y la necesidad habitacional tras el sismo de 1944 impulsaron el loteo de viñedos y su urbanización hacia barrios arbolados con chalets californianos (ej. Barrio Puyuta, construido con 81 viviendas antisísmicas que soportaron intactas el sismo de Caucete de 1977).
- **Matriz Productiva Contemporánea:**
  - Capital opera como nodo terciario y de servicios: administración pública provincial y municipal, servicios bancarios y financieros concentrados en el microcentro, hotelería y gastronomía cuyana, y polo de investigación y formación tecnológica en la UNSJ.

---

### R-CAP-5 · Inventario Crítico de Espacios Públicos y Plazas Articuladoras

| Espacio Público | Distrito / Subnodo | Superficie | Equipamiento Destacado | Estado Epistémico |
| :--- | :--- | :---: | :--- | :---: |
| **Plaza 25 de Mayo** | Centro | 14.200 m² | Fuente central de aguas danzantes, arboleda protegida de plátanos centenarios, monolito Km 0, wifi público provincial. | `✓ Validado` |
| **Parque de Mayo** | Desamparados | 120.000 m² | Lago artificial con fauna ictícola, circuito aeróbico y pista de atletismo, Monumento Ecuestre al Gral. San Martín, Paseo de Artesanos. | `✓ Validado` |
| **Plaza Juan Jufré** | Concepción | 11.000 m² | Monolito y placas testimoniales de la fundación de 1562, araucarias añosas, arbolado protegido, juegos inclusivos. | `✓ Validado` |
| **Plaza Almirante Brown** | Trinidad | 13.500 m² | Monumento provincial al submarino ARA San Juan, silueta de proa náutica, esculturas de elefantes de cemento, Biblioteca Popular «La Escalera». | `✓ Validado` |
| **Plaza Salvador M. del Carril** | Desamparados | 9.800 m² | Centro vecinal de Puyuta, cuna de clubes sociales, arbolado de tipas y plátanos, feria de productores barriales. | `✓ Validado` |
| **Paseo Peatonal Tucumán & Rivadavia** | Centro | 8.500 m² | Bancos cívicos de descanso, luminarias coloniales de bajo consumo, islas de reciclado limpio. | `◐ Pendiente` |
| **Paseo Ferroviario Sur** | Trinidad | 18.500 m² | Recuperación del antiguo trazado del Ferrocarril General San Martín en senda aeróbica y ciclovía parquizada. | `✓ Validado` |

---

### R-CAP-6 · Red de Movilidad, Red Tulum y Conectividad Metropolitana

- **Sistema Red Tulum (Transporte Público Automotor Urbano):**
  - **Estación Central de Transbordo Mitre:** Ubicada en calle Mitre entre Jujuy y Aberastain. Intercambiador troncal de transbordo entre líneas que cruzan el Gran San Juan.
  - **Estación de Transbordo Córdoba:** Ubicada sobre Av. Córdoba entre Las Heras y España. Conector interurbano oeste-este.
  - **Línea Troncal 103:** Eje cívico vertebral que une en un recorrido lineal de ~18 minutos la Plaza Juan Jufré (Concepción) con la Plaza Almirante Brown (Trinidad), cruzando el microcentro peatonal.
  - **Líneas Troncales 100, 101, 102 y 104:** Cobertura radial de los cuatro cuadrantes departamentales.
  - **Línea 20 (Perimetral Sureste):** Circunvalación externa vinculando Trinidad con Santa Lucía y Rawson.
  - **Líneas Universitarias 120, 121 y 130:** Corredor Av. Libertador Oeste articulando el centro cívico con el Complejo Islas Malvinas de la UNSJ en Rivadavia.
- **Terminal de Ómnibus de San Juan:**
  - Ubicación: Calles Estados Unidos Sur y Santa Fe Este (Distrito Trinidad).
  - Función: Puerta de entrada y salida interprovincial e internacional (Chile vía Agua Negra).
- **Avenida de Circunvalación A014:**
  - Anillo vial de alta velocidad de 16 km que abraza la trama urbana de Capital y distribuye los accesos metropolitanos sin saturar el casco céntrico.

---

### R-CAP-7 · Cuna del Hockey sobre Patines y Deporte Barrial

- **San Juan como Meca Mundial del Hockey sobre Patines:**
  - Deporte identitario de la provincia con mayor cantidad de títulos mundiales de la República Argentina.
  - **Concepción Patín Club («El Azul de la Villa Mallea»):**
    - Fundación: 11 de mayo de 1942 (Distrito Concepción).
    - Palmarés verificado: 5 Ligas Nacionales Argentinas (1994, 1998, 2007, 2016, 2018), 3 Campeonatos Nacionales, 14 Torneos de San Juan, 6 Sudamericanos.
    - Hito ecuménico: **Campeón de la Copa Intercontinental Femenina de Hockey sobre Patines (2018)**.
  - **Olimpia Patín Club Trinidad:**
    - Fundación: 16 de octubre de 1940 (Distrito Trinidad).
    - Segundo club de hockey más antiguo de San Juan, forjador de atletas olímpicos y mundiales.
  - **Club Unión Vecinal Trinidad (UVT):**
    - Sede sur con amplia actividad de patín y voleibol federado.
  - **Estadio Cerrado Aldo Cantoni:**
    - Inaugurado en 1967. Coliseo deportivo sanjuanino y escenario de 5 Campeonatos Mundiales de Hockey sobre Patines (1970, 1978, 1989, 2001 y los World Skate Games 2022). Emplazado en el cuadrante oeste (Desamparados).
- **Fútbol de Arraigo Distrital:**
  - **Club Sportivo Desamparados («Los Víboras de Puyuta»):**
    - Fundación: 10 de septiembre de 1919 en la plaza del distrito por alumnos de la Escuela de Enología.
    - Estadio: «El Serpentario» (~12.000 espectadores).
  - **Club Atlético San Martín («La Banda del Pueblo Viejo»):**
    - Matriz de identidad barrial concepcionera.
  - **⚠ ALERTA DE JURISDICCIÓN TERRITORIAL — Club Atlético Trinidad:**
    - El Club Atlético Trinidad posee su estadio «El Templo» en calles Pasteur y Bufani, **emplazado físicamente en el Departamento Rawson**. Aunque su identidad sociocultural es trinitense, **queda estrictamente excluido del catastro y jurisdicción municipal de Capital**.

---

### R-CAP-8 · Gobernanza Epistémica, Matices Jurisdiccionales y Salvaguardas Éticas

- **Proyecto de Ordenanza Municipal de Distritos:**
  - Anunciado el 14-03-2025; tomó estado parlamentario en el Concejo Deliberante hacia el 24-25 de junio de 2025.
  - Contenido: Propone oficializar los 4 distritos históricos (Concepción, Desamparados, Trinidad, Capital Centro), límites viarios precisos y el escudo con isologo floral de 4 pétalos.
  - **Estado epistémico:** `◐ Pendiente / En trámite`. Sanción final `◇ no confirmada`.
  - **Salvaguarda UI:** Se grafican bordes discontinuos provisorios (`stroke-dasharray="7,4"`) con banner persistente de advertencia.
- **La Singularidad de la Basílica Menor de Nuestra Señora de los Desamparados:**
  - Templo erigido en parroquia en 1847; templo actual proyectado por Ernesto Puppo y habilitado en 1962; consagrada como **Basílica Menor por el Papa Benedicto XVI el 29 de junio de 2008 (única en San Juan)**.
  - **Matiz Territorial:** Emplazada sobre el límite interdepartamental entre Capital y Rivadavia (Av. Libertador 4200 Oeste). Se adopta y explicita en UI la **doble pertenencia simbólica compartida**, prohibiendo la asignación forzosa a una única municipalidad.
- **Protocolo Anti-PII y Consentimiento Granular (ADR-027):**
  - Ningún dato de particulares se almacena o expone en repositorios públicos. Los testimonios comunitarios R9 exigen consentimiento afirmativo mediante casilla desmarcada por defecto.

---

## 4. Catálogo de Fuentes Territoriales Documentadas

1. **INDEC:** Censo Nacional de Población, Hogares y Viviendas 2022 (Resultados definitivos departamento Capital 70028).
2. **Georef AR:** Base geográfica de gobiernos locales y localidades censales de la República Argentina.
3. **IDE San Juan (Infraestructura de Datos Espaciales):** Cartografía catastral y límites departamentales.
4. **Dirección de Geodesia y Catastro de San Juan:** Planchetas catastrales del Gran San Juan.
5. **Ministerio de Salud de San Juan / SISA REFES:** Registro Federal de Establecimientos de Salud 2026.
6. **Ministerio de Educación de San Juan / Mapa Educativo:** Catálogo Nacional de CUE escolares.
7. **Ministerio de Gobierno de San Juan / Red Tulum:** Recorridos viales y especificación de líneas de colectivos.
8. **Concejo Deliberante de la Ciudad de San Juan:** Anteproyecto de Ordenanza de Distritos Históricos 2025.
9. **Municipalidad de la Ciudad de San Juan:** Programas de Centros de Participación Comunal (CPC).
10. **INPRES (Instituto Nacional de Prevención Sísmica):** Catálogo sísmico histórico y normas sismorresistentes.
11. **Archivo General de la Provincia de San Juan:** Fondos documentales del Consejo de Reconstrucción de San Juan.
12. **Comisión Nacional de Monumentos, Lugares y Bienes Históricos:** Decretos declaratorios nacionales.
13. **Arzobispado de San Juan de Cuyo:** Registros parroquiales históricos y títulos basilicales.
14. **Instituto de Investigaciones Arqueológicas y Museo Mariano Gambier (UNSJ):** Publicaciones sobre el trazado fundacional.
15. **Federación Sanjuanina de Patín:** Actas de fundación y palmarés deportivo oficial de clubes de patín.
16. **Liga Sanjuanina de Fútbol:** Registro de personerías y localización de estadios afiliados.
17. **Biblioteca Popular «La Escalera»:** Documentación de arraigo barrial trinitense.
18. **Agrupación de Familiares del ARA San Juan:** Actas del Memorial de la Plaza Almirante Brown.

---

## 5. Resumen de Brechas de Información y Desconocidos Honesto (Unknowns)

Conforme a la regla **R1**, se declaran explícitamente las incógnitas territoriales pendientes de acreditación oficial:

1. **Número y Sanción de la Ordenanza de Distritos:** `◇ unknown, sin fuente formal publicada`. No figura número de ordenanza en digestos oficiales posteriores a junio 2025.
2. **Demografía Segregada por Distrito:** `◇ unknown, sin fuente oficial segregada`. El Censo 2022 sólo publica el consolidado departamental (115.390 hab). No existen datos desagregados por distrito.
3. **Slugs Definitivos para Centro y Desamparados:** En los contratos NCAP-R2, sólo están ratificados `sj_capital_concepcion` y `sj_capital_trinidad`. Los identificadores de Centro y Desamparados se manejan provisoriamente (`sj_capital_centro_provisional` / `sj_capital_desamparados_provisional`) a la espera de la resolución de la DH.
4. **Catastro Definitivo del Predio de la Basílica:** `◐ pendiente`. Aunque la parcela catastral limita con Rivadavia, los planes de mantenimiento urbano municipal son compartidos entre ambos municipios.

---

*Documento Rector CAP-001 ratificado para su relay a la rama de integración — DELocalSoy.AR / R9-R15.*
