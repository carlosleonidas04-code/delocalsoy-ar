# Catálogo de casos inspiradores del módulo M-UCI

- **Épica:** #829 (ÁREA DE CIUDAD INTELIGENTE, módulo M-UCI) · **Slice:** UCI-R4 (#833) · **Versión:** v0.1 (2026-12-06)
- **Fuente de diseño:** obra de diálogos institucionales de 2016, adoptada con **solo inspiración de diseño** (patrón IICA): cada caso se presenta con formulación propia de una línea; jamás se reproduce su texto ni se ingiere su contenido a RAG ni al catálogo C6.
- **Cautela temporal:** todos los casos son una foto de 2016 o anterior. Ninguno se presenta como situación actual ni como recomendación vigente: son referencias para reflexionar, jamás recetas.
- **Correlato de lib:** `lib/ciudadInteligente.ts` (`CASOS_INSPIRADORES_UCI`, 8 familias tipológicas sin nombres propios). Este doc extiende el panel con el inventario nominal; si difieren, manda la lib.
- **Inventario:** la lectura exhaustiva del capítulo de casos identifica 29 menciones nominales; el catálogo las consolida en **27 casos** (Portal + datos abiertos se cuentan como un caso; alumbrado CABA y la referencia de postes-sensores de EE. UU. comparten sección y mecanismo; las dos plataformas de acceso a salud comparten eje). El estimado de 26 del diseño v0.1 queda corregido por esta lectura de detalle.

## Reglas del catálogo

1. **Qué transfiere / qué no transfiere**: cada caso declara explícitamente ambos bordes. Lo que no se transfiere no se sugiere, ni siquiera como ejemplo.
2. **Marca NO-TRANSFERIBLE**: los casos cuyo mecanismo central es vigilancia, seguimiento o identificación de personas quedan marcados como no transferibles (anti-vigilancia, Ley 25.326 / ADR-027); se listan solo para documentar la frontera.
3. **Anti-ranking**: el catálogo no puntúa ni ordena casos por éxito; el orden es el de las dimensiones del modelo y el de aparición en la obra fuente.
4. **Límite de rol**: el catálogo documenta referencias, no convoca, avala ni replica iniciativas («distinguido ≠ habilitado»).

## 1. Gobernanza (3 casos)

| Caso | Formulación propia (1 línea) | Qué transfiere | Qué no transfiere |
| --- | --- | --- | --- |
| Linked London | Programa metropolitano que articuló a decenas de actores para integrar sistemas urbanos preexistentes y ofrecer soluciones combinadas. | La integración de sistemas como valor mayor que la suma de partes, con gobernanza explícita del proceso. | El programa en sí y su esquema de financiamiento. |
| SmartSantander | Red urbana de sensores masiva con plataforma abierta de consulta. | La idea de plataforma horizontal y abierta sobre datos urbanos. | Los sensores, el hardware y la operativa (REGLA_TECNOLOGIA_MEDIO). |
| Portal de la Ciudad de Buenos Aires + Buenos Aires Data | Portal institucional con trámites en línea más catálogo de datos abiertos en formatos estándar reutilizables por terceros, con presencia del municipio en desarrollo colaborativo. | Datos abiertos con catálogo de aplicaciones de la comunidad; transparencia orientada a reutilización, no a vitrina. | El portal como trámite y el conjunto puntual de datos publicados. |

## 2. Ambiente (8 casos)

| Caso | Formulación propia (1 línea) | Qué transfiere | Qué no transfiere |
| --- | --- | --- | --- |
| Malmö, distrito BO01 | Reconversión de un distrito portuario degradado en barrio sustentable con gestión integrada de energía, agua y residuos. | La mirada integral de recursos por barrio y la reconversión con criterio de ciclo. | La tipología urbana y el paquete tecnológico. |
| City-zen, Ámsterdam | Programa de barrio que renovó viviendas y redes eléctricas con medición y participación residente. | Renovación energética con el residente informado de su propio consumo. | Medidores inteligentes, placas y red eléctrica (operativa fuera de alcance). |
| Yokohama Smart City | Gestión de demanda eléctrica con facturación que anticipa picos y premia la reducción. | Anticipar la demanda con datos y diseñar incentivos de cuidado. | La facturación dinámica como política tarifaria. |
| Alumbrado público como plataforma de datos: reconversión LED en CABA y postes-sensores en calles de Estados Unidos | Reemplazo masivo de luminarias con control por punto de luz y ahorro declarado; la referencia estadounidense usa los mismos postes como soporte de sensores que incluyen seguimiento de personas y escucha ambiental. | La medición del propio consumo como insumo de gestión. | La red de control de luminarias (hardware). La variante de postes con seguimiento y escucha es **NO-TRANSFERIBLE**: la infraestructura puede convertirse en vigilancia (ANTI_VIGILANCIA, Ley 25.326 / ADR-027). |
| Waste4Think | Programa europeo de economía circular con datos de residuos, sensibilización y plantas piloto. | Cerrar el circuito de residuos con datos y campañas de concientización. | Las plantas de tratamiento y la monitorización en tiempo real. |
| Red de alerta de inundaciones, Santa Fe | Red hidrológica de medición continua con umbrales que disparan alerta temprana declarada. | El patrón medición continua → umbrales → alerta declarada, con protocolo vigente y publicado. | Los sensores y la operativa de emergencia (correlato: módulos de riesgo de la plataforma). |
| Smart Citizen Kit, Barcelona | Placa abierta de sensores que los vecinos instalan y cuyos indicadores se socializan en una plataforma pública. | Indicadores ambientales generados por la comunidad con consentimiento y datos abiertos. | Las placas y el hardware (correlato: reportes DL-7 declarados por el vecino). |
| Underworlds, laboratorio universitario | Epidemiología urbana que estudia la salud de una población a partir del análisis de aguas servidas. | El concepto de salud ambiental poblacional sin identificar individuos. | La operativa de laboratorio; toda lectura debe mantenerse agregada y sin personas identificables. |

## 3. Planeamiento Urbano (5 casos)

| Caso | Formulación propia (1 línea) | Qué transfiere | Qué no transfiere |
| --- | --- | --- | --- |
| Súper manzanas, Barcelona | Reordenamiento de manzanas para priorizar tránsito lento y peatonal con visión integral de espacio público. | El reordenamiento vial como decisión de planificación, no de tecnología. | El plano barcelonés y su normativa. |
| Viviendas incrementables, Santiago de Chile | Vivienda social entregada a mitad de solución, con estructura y servicios preparados para que la familia complete el crecimiento. | El empoderamiento: entregar la mitad y la herramienta para crecer (correlato: M-HQSL). | La tipología constructiva y la operación inmobiliaria. |
| Hammarby Sjöstad, Estocolmo | Regeneración de una zona industrial en barrio mixto de bajo impacto ambiental con transporte y energía integrados. | La regeneración integral con metas ambientales declaradas por distrito. | El distrito en sí; el contexto nórdico no es transferible. |
| Autolib', París | Servicio público-privado de autos eléctricos compartidos con estaciones interconectadas. | El uso compartido como política de desplazamiento (correlato: Tablero IM). | El servicio y su esquema concesional; el caso quedó después en disputa y liquidación, lo que refuerza la cautela. |
| Plan Integral de Movilidad, Rosario | Documento base presentado como disparador de una discusión multiactor amplia y estructurada. | Documento base + participación estructurada como método (correlato: corredores, hipótesis v0.1). | El plan mismo y su institucionalidad. |

## 4. Desarrollo Humano (7 casos)

| Caso | Formulación propia (1 línea) | Qué transfiere | Qué no transfiere |
| --- | --- | --- | --- |
| Botón de pánico, Tigre | Dispositivos y app de alerta de emergencia con alerta georreferenciada al centro de operaciones municipal. | **Nada del mecanismo central.** | **NO-TRANSFERIBLE**: alerta georreferenciada de personas y centro de operaciones de seguridad (ANTI_VIGILANCIA, Ley 25.326 / ADR-027). |
| Safetipin, Bogotá | App donde vecinas registran percepción de seguridad por espacio público, para orientar políticas con enfoque de género. | Solo la percepción declarada y agregada por perfil de usuaria, jamás la ubicación de personas (anti-PII). | La app y el mapa de percepciones identificable por punto. |
| SAME, CABA | Sistema público de emergencias médicas con coordinación centralizada de intervenciones. | La coordinación de prestaciones y la gestión de derivaciones como servicio público. | El componente de monitoreo por cámaras de la ciudad: no se transfiere (ANTI_VIGILANCIA). |
| Plataformas de acceso a salud: Umana (Jujuy y Salta) y Babylon (Reino Unido) | Servicios digitales de acceso a salud: uno orienta al paciente por canales públicos y el otro aplica triage automatizado antes de derivar a un profesional. | El acceso guiado a prestaciones con perspectiva de cobertura (correlato: LIC-06 / M-SAL) y el triage como filtro ordenador de demanda. | Las plataformas comerciales y su operativa; la automatización clínica jamás reemplaza al profesional. |
| Glow, Escocia | Servicio web educativo nacional que unifica identidades y contenidos para la comunidad escolar. | La unificación de accesos educativos bajo una identidad institucional. | La plataforma y su infraestructura nacional. |
| Escuelas Conectadas, España | Programa de conectividad escolar de bajo costo que prioriza escuelas sobre el mercado de telefonía. | Conectividad escolar como política de equidad (REGLA_EQUIDAD_ACCESO). | El acuerdo comercial con operadoras. |
| Tacoma Public Schools, Estados Unidos | Almacén de datos escolares institucional que integra registros para decisiones pedagógicas. | El almacén institucional de datos escolares con fines declarados. | Cualquier perfilado individual de estudiantes (anti-PII). |

## 5. Competitividad (4 casos)

| Caso | Formulación propia (1 línea) | Qué transfiere | Qué no transfiere |
| --- | --- | --- | --- |
| Comisiones Regionales de Competitividad, Bucaramanga | Espacios permanentes de articulación público-privado-academia que identificaron fuentes de apoyo para el desarrollo productivo regional. | La mesa tripartita permanente como formato de articulación (correlato: formato usina). | Las comisiones y su institucionalidad nacional. |
| Nodos de Innovación Social, Nación | Convocatoria pública que financió nodos territoriales de innovación social. | El nodo territorial como unidad de innovación con convocatoria abierta. | El programa y sus fondos (la plataforma no administra fondos). |
| Importa, Chile | Programa de innovación empresarial colaborativa que diseñó negocios incluyendo a quienes estaban fuera de la cadena. | Diseñar la cadena de valor con inclusión explícita (innovación con inclusión). | La operación comercial y su incumbencia (límite M-PLAT). |
| SantaLab, Santa Fe | Laboratorio ciudadano de innovación que articula prácticas auto-organizadas con el Estado. | El laboratorio como espacio articulador, no como institución nueva (correlato: formato usina documentado). | La creación de una institución real: la plataforma documenta, jamás instituye. |

## Lectura transversal

- Los casos que la obra muestra como vitrina tecnológica (sensores, medidores, postes inteligentes) son justamente los que **menos transfieren** a una plataforma informativa: el patrón del capítulo confirma la regla adoptada de tecnología como medio.
- Dos marcas **NO-TRANSFERIBLE** documentan la frontera: el componente de seguimiento y escucha sobre postes (dentro del caso de alumbrado) y el botón de pánico georreferenciado con centro de operaciones de seguridad.
- La mayoría de los casos transferibles lo son por su **método de articulación** (documento base, mesa multiactor, laboratorio articulador), no por su tecnología: coherente con las reglas del módulo.

## Aceptación

- 27 casos en 5 dimensiones (3 + 8 + 5 + 7 + 4), consolidados de 29 menciones nominales del capítulo de casos, todos con formulación propia, qué transfiere / qué no transfiere y cautela temporal 2016 declarada.
- Marca NO-TRANSFERIBLE aplicada a vigilancia/seguimiento; ningún caso propone hardware, sensores ni operativa.
- docs-only: sin rutas, openapi intacta, sin migraciones; sin reproducir texto de la obra fuente.
