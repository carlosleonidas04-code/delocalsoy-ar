# CUEN-R5 — Anclas argentinas del módulo M-CUEN

> Doc rector del módulo M-CUEN (épica #854). Único lugar del repo donde viven las anclas territoriales argentinas del módulo. **Estado de TODAS las anclas: unverified** (sin fuente ingerida; pendiente de federación de capas oficiales acreditadas). La lib y el panel no contienen ninguna de estas anclas (decisión DH, iteraciones 1-2): el gate del test las prohíbe fuera de este documento.

## 1. Regla de las anclas

- Una ancla es un nombre propio territorial que ordena la lectura local del método: cuencas, subcuencas, embalses, acuíferos, zonas.
- Ninguna ancla se dibuja, se mide ni se cuantifica desde la plataforma: los límites se federan de capas oficiales; las cifras nacen null hasta ingesta acreditada (R15: null ≠ 0).
- Toda ancla nace unverified; pasa a estado documentado con fuente solo tras ingesta acreditada con fecha de corte y cobertura.
- La lista es inicial y abierta: el piloto Nodo Capital San Juan manda el orden de federación.

## 2. Anclas hidrográficas de la provincia de San Juan

| Ancla | Tipo | Estado | Nota de federación pendiente |
| --- | --- | --- | --- |
| Cuenca del río San Juan | Cuenca | unverified | Delimitación oficial por federar; sin geometría propia. |
| Cuenca del río Jáchal | Cuenca | unverified | Delimitación oficial por federar; sin geometría propia. |
| Río San Juan | Curso principal | unverified | Red hídrica por federar. |
| Río Jáchal | Curso principal | unverified | Red hídrica por federar. |
| Embalse Ullum | Cuerpo de regulación | unverified | Sin dato de volumen, cota ni operación: null. |
| Dique Punta Negra | Cuerpo de regulación | unverified | Sin dato de volumen, cota ni operación: null. |
| Dique Cauquenes | Cuerpo de regulación | unverified | Sin dato de volumen, cota ni operación: null. |
| Acuíferos del Valle del Tulum | Acuífero | unverified | Límites propios del acuífero, superpuestos a la zonificación sin fundirse. |
| Acuíferos del Valle de Uco-Zonda (Uspallata y Calingasta) | Acuífero | unverified | Denominación a confirmar con fuente hidrogeológica oficial. |
| Lagunas de Guanacache, Desaguadero y del Bebedero | Humedal / zona de impacto hídrico | unverified | Zona de lectura aguas abajo; alta sensibilidad ecosistémica y cultural. |

## 3. Anclas administrativas de arranque (piloto Nodo Capital)

| Ancla | Tipo | Estado | Nota |
| --- | --- | --- | --- |
| Departamento Capital (San Juan) | Jurisdicción piloto | unverified | Área del taller de percepción inicial del piloto. |
| Departamento Rivadavia (San Juan) | Jurisdicción | unverified | Parte del valle de Tulum; por confirmar cobertura. |
| Departamento Chimbas (San Juan) | Jurisdicción | unverified | Parte del valle de Tulum; por confirmar cobertura. |
| Departamento Pocito (San Juan) | Jurisdicción | unverified | Parte del valle de Tulum; por confirmar cobertura. |
| Departamento Rawson (San Juan) | Jurisdicción | unverified | Parte del valle de Tulum; por confirmar cobertura. |
| Departamento Santa Lucía (San Juan) | Jurisdicción | unverified | Parte del valle de Tulum; por confirmar cobertura. |
| Departamento Sarmiento (San Juan) | Jurisdicción | unverified | Por confirmar cobertura. |
| Departamento Zonda (San Juan) | Jurisdicción | unverified | Por confirmar cobertura. |
| Departamento Albardón (San Juan) | Jurisdicción | unverified | Por confirmar cobertura. |
| Departamento Angaco (San Juan) | Jurisdicción | unverified | Por confirmar cobertura. |
| Departamento San Martín (San Juan) | Jurisdicción | unverified | Por confirmar cobertura. |
| Departamento Caucete (San Juan) | Jurisdicción | unverified | Hacia el este provincial; por confirmar cobertura. |
| Departamento Calingasta (San Juan) | Jurisdicción | unverified | Alta montaña; cabeceras de producción de agua. |
| Departamento Iglesia (San Juan) | Jurisdicción | unverified | Alta montaña; cabeceras de producción de agua. |

## 4. Lectura metodológica provisional (orientativa, unverified)

- **Producción de agua (orientativa):** altas cuencas de los departamentos de Iglesia y Calingasta; nada de esto está medido: es una hipótesis de trabajo para ordenar la federación de capas.
- **Aprovechamiento (orientativa):** oasis de los valles de Tulum, Ullum y Zonda; agricultura bajo riego y usos urbanos.
- **Impacto hídrico (orientativa):** riberas y tramos bajos hacia las lagunas de Guanacache y el Desaguadero; crecidas y degradación de humedales como lectura de deuda aguas abajo.
- **Regulación (orientativa):** embalses Ullum, Punta Negra y Cauquenes, más la recarga de los acuíferos del valle.
- Todo lo anterior es lectura de aptitud orientada por el método (CUEN-R2): orienta y no habilita; ninguna cifra ni límite tiene fuente ingerida todavía.

## 5. Próximos pasos de verificación

1. Federar delimitaciones oficiales de cuencas y subcuencas (fuente acreditada, fecha de corte y cobertura declaradas).
2. Ingesta de estaciones de medición de caudal y calidad (CUEN-R3, campo estaciones).
3. Ingesta de balance hídrico con disponibilidad legal y física separadas (CUEN-R2, sección 5).
4. Recién entonces cada ancla pasa de unverified a documentada con fuente; jamás antes.

## 6. Trazabilidad

- Lib: apps/web/src/lib/cuen.ts (sin anclas, por diseño; gate del test).
- Docs hermanos: CUEN-ZONIFICACION-METODO.md (R2), CUEN-DIAGNOSTICO-FICHAS.md (R3), CUEN-OBJETIVOS-CONEXIONES.md (R4).
