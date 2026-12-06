# Anclas argentinas del módulo M-UCI

- **Épica:** #829 (ÁREA DE CIUDAD INTELIGENTE, módulo M-UCI) · **Slice:** UCI-R5 (#834) · **Versión:** v0.1 (2026-12-06)
- **Fuente de diseño:** obra de diálogos institucionales de 2016, adoptada con **solo inspiración de diseño** (patrón IICA). Las anclas argentinas viven EXCLUSIVAMENTE en este doc rector: **este documento jamás entra a la lib, ni a RAG, ni al catálogo C6** (decisión DH ratificada, mismo tratamiento que M-PLAT).
- **Cautela temporal:** todo lo que sigue es una **foto histórica de 2016 o anterior**. No describe la situación actual de ningún territorio y jamás se usa como dato ni como justificación de ingesta.

## Declaración de frontera

1. Este doc **no alimenta** ninguna estructura de `lib/ciudadInteligente.ts`: la lib no contiene nombres de instrumentos normativos, años ni siglas argentinas (el gate de fuente de la lib lo verifica).
2. Las referencias se presentan **reformuladas**: se menciona instrumento, año y sentido general, sin reproducir su texto normativo.
3. El contexto metropolitano de 2016 se usa solo como **foto histórica del campo de diseño** del que emerge el método usina; no como diagnóstico vigente ni como comparación con ningún nodo.
4. Anti-PII (Ley 25.326 / ADR-027) y anti-vigilancia se aplican igual que en el resto del módulo: ninguna ancla habilita seguimiento de personas.

## 1. Línea de tiempo normativa y de política (1998 → 2016, reformulada)

| Año | Instrumento (mención reformulada) | Sentido general para el módulo |
| --- | --- | --- |
| 1998 | Decreto 1018: programa nacional de desarrollo de comunicaciones telemáticas. | Primer antecedente de política federal de acceso: la conectividad como acceso universal, no como lujo. |
| 2000 | Decreto 252: programa nacional para la sociedad de la información. | La información como política de Estado con articulación intersectorial. |
| 2009 | Libro blanco de prospectiva TIC (proyecto 2020), elaborado por consulta virtual nacional. | La prospectiva participativa como método: consultar antes de definir. |
| 2009 | Decreto 512: agenda digital nacional. | La agenda digital como maximización de acceso, uso y apropiación de TIC con fines de inclusión. |
| 2010 | Decreto 1252: plan nacional de telecomunicaciones 2011-2015. | Siete ejes estratégicos, encabezados por inclusión digital: la agenda conectiva con sello social. |
| 2010 | Decreto 459: programa federal de conectividad educativa (netbooks a escuelas secundarias). | La inclusión digital aterriza en la escuela; correlato directo del caso de conectividad escolar del catálogo. |
| 2011 | Agencia federal para la sociedad de la información. | Institucionalidad dedicada a ejecutar el plan nacional. |
| 2016 | Decreto 13/2016 y estrategia nacional de desarrollo y ordenamiento territorial: nace el plan de país digital. | Marco del que emerge el modelo de 5 dimensiones que el módulo adopta como estructura; el plan es un ancla histórica, no un aval. |

Lectura para el módulo: la línea 1998→2016 muestra que cada oleada tecnológica argentina se pensó primero como **inclusión y acceso**, y solo después como infraestructura: coherente con `REGLA_EQUIDAD_ACCESO` y con `REGLA_TECNOLOGIA_MEDIO`.

## 2. Precedente institucional metropolitano (2016, no verificado)

- En octubre de 2016 se conformó, por decreto, una **comisión consultiva interjurisdiccional metropolitana** que integraba a los tres niveles de gobierno que coexisten sobre el territorio, organizaciones de la sociedad civil y universidades, con vistas a crear una institución de nivel metropolitano.
- **Estado: `unverified`.** La plataforma lo documenta como precedente del formato usina; no lo verifica, no lo avala, no lo convoca ni lo replica («distinguido ≠ habilitado»).
- Transferencia al módulo: el precedente muestra que la gobernanza metropolitana puede organizarse como **mesa consultiva permanente multiactor**; el formato usina del módulo adopta ese espíritu sin crear institución alguna.

## 3. Contexto metropolitano 2016 (solo foto histórica)

Lo que la obra documenta sobre el área metropolitana de 2016 se admite aquí **solo como fotografía histórica** del campo en el que nació el método:

- Heterogeneidad persistente entre jurisdicciones en todas las dimensiones (acceso TIC, cobertura de salud, nivel educativo): la brecha no se naturaliza, se nombra como alerta (REGLA_EQUIDAD_ACCESO).
- Riesgo declarado: la tecnología amplifica la brecha si el acceso es desigual; ningún servicio «inteligente» sustituye lo básico.
- Espacios verdes y movilidad con déficits estructurales documentados en la obra: referencias de época, jamás comparables con ningún nodo actual.
- Este contexto NO se ingiere como dato, NO alimenta indicadores (todos nacen `null` por compuerta DL-7) y NO entra a la lib.

## 4. Uso permitido de este doc

- Lectura humana de la DH y del equipo: entender de dónde viene el modelo de 5 dimensiones y el formato usina.
- Referencia cruzada al discutir slices del módulo M-UCI.
- Prohibido: citarlo como fuente de datos, copiarlo a la lib, indexarlo en RAG o catálogo C6, o usarlo para comparar nodos.

## Aceptación

- Anclas argentinas EXCLUSIVAMENTE aquí: la lib queda sin nombres, siglas ni años normativos (gate de fuente de UCI-R1 sigue pasando).
- Línea 1998-2016 reformulada sin texto normativo literal; precedente metropolitano con estado `unverified`; contexto 2016 solo como foto histórica.
- docs-only: sin rutas, openapi intacta, sin migraciones.
