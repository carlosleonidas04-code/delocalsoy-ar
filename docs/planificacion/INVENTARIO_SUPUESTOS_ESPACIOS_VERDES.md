# Inventario de supuestos: espacios verdes y sustentabilidad territorial

| | |
|---|---|
| Fecha | 18-dic-2026 |
| Estado | PROPUESTO. Contraste hecho leyendo, sin ejecutar tests ni build |
| Contrastado con | `main @ bb885ef`. Al empezar la I-3, `git ls-remote` confirmó que `main` seguía ahí |
| Cubre | S-EV-1 a 20 (ADR-092, §7) y S-SU-1 a 15 (ADR-093, §5) |
| Marcas | ✅ confirmado · ⚠️ parcial · ❌ no está · ❓ no pude verificar |

**Resumen.** De los 35 supuestos, 2 se confirman, 6 se confirman en parte, 3 no están en el repo y 24 no se pueden verificar leyendo código: son pruebas con personas, lecturas completas de fuentes o decisiones humanas. Eso último es lo normal en este tema; no es un hueco del contraste.

## 1. ADR-092

| N.º | Supuesto (resumido) | Estado | Qué encontré |
|---|---|---|---|
| S-EV-1 | El servidor guarda espacio, sector, componente y estado de un reporte vecinal | ❌ | `reportes` tiene `categoria`, `descripcion`, `estado`, el punto, `subnodo_key`, `dominio`, `tipo`, `canal_ingreso`, `mediador_ref`, `reportado_por`, `consentimiento`, `precision`, `riesgo_inmediato`, `observado_en`, `cluster_key` y `relevamiento`. Ninguno es espacio, sector ni componente. `relevamiento` es del practicante acreditado |
| S-EV-2 | Dominio de los reportes de espacios verdes; dónde van sombra y calor | ⚠️ | `espacio_publico` tiene 7 categorías (alumbrado, vereda, mobiliario de plaza, residuos, árbol dañado, animales sueltos, ruido y polvo). `clima_ambiente` tiene otras 7 y ninguna es sombra ni calor. La API rechaza con 400 una categoría ajena al dominio. Falta decidir el dominio y sumar las categorías nuevas |
| S-EV-3 | `cat-espacio-civico` sirve de vocabulario de tipo de espacio | ✅ | Existe, con plaza departamental, parque urbano, paseo peatonal y corredor verde. Un comentario del mismo archivo dice que plazas y parques pertenecen al dominio `features` `public_space` y no al rubro comercial: sirve como vocabulario de tipo, no como el lugar donde viven los espacios |
| S-EV-4 | Se pueden agrupar reportes por espacio, sector y componente | ❌ | `cluster_key` se calcula en `routes/reportes.ts`: mismo dominio y categoría, radio de 500 m y ventana de 90 días por defecto, configurables. No mira espacio, sector ni componente |
| S-EV-5 | Ocho dimensiones y 17 opciones caben en un celular | ❓ | Es una prueba con personas. En el diseño, con dos niveles hay 7 elecciones en el primero y 5 opciones como máximo en el segundo (D-EV-15) |
| S-EV-6 | En plazas chicas los agregados dirán «pocos vecinos» | ⚠️ | El gate existe: `kanon.ts`, con `K_ANON_MINIMO = 5` e `insuficiente_datos` en lugar de un 0. Lo usan otras rutas; `reportes.ts` no. Falta conectarlo (V11) |
| S-EV-7 | Las cifras del PEC 2025 vienen de una lectura parcial | ❓ | Depende de una lectura completa por una persona |
| S-EV-8 | La división provincia/municipio sale del PEC 2025 sin norma | ❓ | No busqué normas |
| S-EV-9 | La tabla `pedidos` puede ser el vehículo de «elevar» | ⚠️ | La tabla existe (bloques A a E, destinatario, plazo, estado, `evidencia_cluster_keys`). Que sirva de vehículo lo decide la DH aparte (D-PL-23) |
| S-EV-10 | Algunos espacios cierran de noche | ❓ | No hay dato cargado |
| S-EV-11 | «Madrugada» como cuarto momento se entiende igual y cabe | ❓ | Prueba en la alfa |
| S-EV-12 | La asignación de las doce fichas a las cinco etapas | ❓ | Pide revisión técnica; no hay persona designada |
| S-EV-13 | La señalización puede reportarse por la opción 17 sin perderse | ❓ | No busqué un flujo de moderación para esto. Se prueba en la alfa |
| S-EV-14 | Qué espacios tienen baño, quién lo abre y a qué hora | ❓ | No hay dato cargado |
| S-EV-15 | Un vecino puede no distinguir un juego inclusivo | ❓ | Prueba en la alfa |
| S-EV-16 | El efecto sobre el acceso y los efectos cruzados son hipótesis | ❓ | Es una condición declarada: ninguna persona técnica ni de los grupos afectados los revisó |
| S-EV-17 | Las piezas existentes alcanzan para armar los diez tableros | ⚠️ | Existen `ReportarDestino`, `RelevamientoFormularioPanel` y `SostenibilidadPanel`. También hay una «ficha de lugar» de patrimonio en lenguaje de vecino (`PatrimonioPublicoPanel`, `lib/patrimonioTexto.ts`), candidata para E1. No leí sus cuerpos: no sé si admiten dimensiones |
| S-EV-18 | Elegir el reporte en dos niveles ayuda en el celular | ❓ | Prueba en la alfa |
| S-EV-19 | «X de Y con observaciones» no se lee como «verificado» | ❓ | Prueba en la alfa |
| S-EV-20 | La «Foto» opcional de D-EV-3 tiene dónde cargarse | ❌ | Busqué carga de archivos, fotos e imágenes en `apps/api/src` (sin tests) y en `reportes.ts`: sin resultados. No encontré ninguna carga de fotos en la API |

## 2. ADR-093

| N.º | Supuesto (resumido) | Estado | Qué encontré |
|---|---|---|---|
| S-SU-1 | Bajar la lente de M-SOST a escala de lugar es coherente con su límite de rol | ❓ | Es una confirmación humana, con quien redactó M-SOST |
| S-SU-2 | La correspondencia de las ocho dimensiones con las 14 lecturas es la correcta | ❓ | Igual: sigue siendo «mi lectura» hasta esa confirmación |
| S-SU-3 | La recomendación de 300 m de la OMS, y la superficie mínima de 0,5 ha, existen tal como circulan | ❓ | Sin lectura nueva: la copia de F-SU-3 sigue cortada antes del indicador |
| S-SU-4 | Las cifras del PEC 2025 vienen de una lectura automática | ❓ | Necesita lectura completa |
| S-SU-5 | Alcance de la lectura del PEC 2026 | ❓ | Necesita lectura completa |
| S-SU-6 | El registro de fuentes puede vivir junto a `docs/sost/` | ⚠️ | `docs/sost/` existe, con cinco archivos (ambientes y riesgos, anclas de San Juan, directrices de lectura, inclusión e interfaz, metabolismo del nodo). `docs/EVIDENCIA.md` está aparte: no hay choque de nombre. Falta que agent-vibe elija el lugar |
| S-SU-7 | La FAUD-UNSJ puede ser consultada | ❓ | No hay gestión hecha |
| S-SU-8 | La plataforma no recoge sexo ni edad de quienes reportan | ⚠️ | Confirmado en el esquema: `reportes` y `usuarios` no tienen campos de sexo, edad, género ni nacimiento. No miré los formularios ni los textos libres |
| S-SU-9 | Las lecturas de F-SU-7, 13, 14 y 15 son resúmenes de una herramienta | ❓ | Siguen siéndolo |
| S-SU-10 | No sé a qué estudio se refiere D-PI-18 | ❓ | Sin cambios |
| S-SU-11 | Una persona sin formación completa las 21 filas en una visita razonable | ❓ | Es el piloto (D-SU-5) |
| S-SU-12 | Ninguna norma adoptó los parámetros de F-SU-15 | ❓ | No lo busqué |
| S-SU-13 | Nombres, estados y páginas del PEC 2026 pueden estar mal | ❓ | Sin cambios |
| S-SU-14 | «Bloque», en los indicadores de UCI, es una unidad ya definida | ❓ | `UCI-DIMENSIONES-EJES.md` usa «por bloque» en cuatro indicadores y no lo define en lo que leí |
| S-SU-15 | Los indicadores del Anexo D siguen sin ingesta | ✅ | El documento de UCI y los tipos de `ciudadInteligente.ts` los declaran `sin_ingesta`, con valor nulo, y el ingreso pasa por la compuerta DL-7. Leí; no ejecuté |

## 3. Hallazgos nuevos que cambian el diseño

1. **Ya hay un gate de «mínimo 5»** (`kanon.ts`). «Pocos vecinos» no hay que inventarlo: falta conectarlo a los agregados de reportes (V11).
2. **No hay carga de fotos en la API.** La «Foto» opcional de D-EV-3 depende de algo que no existe (V6). Si no se construye, el reporte sale sin foto.
3. **Sombra y calor no tienen casa en `clima_ambiente`.** Sus siete categorías son sequía, nieve, polvo, helada y granizo, crecida, niebla y plagas. «Falta sombra» va en `espacio_publico`, donde la semilla ya usa `missing_shade_trees`.
4. **La API valida dominio y categoría.** Las categorías nuevas (riego, bebedero, baño, seguridad percibida) se suman a la tabla de contratos del dominio elegido y a las semillas de cada nodo (`categorias` tiene una fila por nodo y código).
5. **El directorio dice que plazas y parques son `features` `public_space`.** `cat-espacio-civico` sirve de vocabulario de tipo, no de lugar de los espacios.
6. **Existe una «ficha de lugar»** de patrimonio con textos en lenguaje de vecino: es el candidato natural para E1, a leer antes de decidir.
7. **La casilla «hay riesgo ahora» ya tiene campo** (`riesgo_inmediato`, booleano). Falta la marca «derivado» y el canal (V13).
8. **La corroboración ya excluye al autor** y no suma repeticiones: D-EV-4 tiene respaldo en el servidor. El umbral de respaldo de 3 vecinos distintos, en cambio, no lo encontré implementado (V11).
9. **Una referencia teórica de UCI** («percepción de seguridad registrada por perfil de usuaria») está en tensión con S-SU-8 y D-PL-59. Se registra en ADR-093, D-SU-8; no se resuelve.

## 4. Lo que sigue sin verificarse

- Todo lo que dice ❓: pruebas con personas, lecturas completas y decisiones humanas.
- El estado actual de los PR #1030 y #1031: la API de GitHub no está habilitada en esta sesión.
- Qué hay hoy en el catálogo de intervenciones y en el activo luminaria.
- Si los formularios y los textos libres piden sexo o edad (S-SU-8).
- Los cuerpos de los componentes citados: solo leí encabezados e importaciones.
