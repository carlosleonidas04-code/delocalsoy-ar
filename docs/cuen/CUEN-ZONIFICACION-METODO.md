# CUEN-R2 — Método de zonificación de cuencas para el ordenamiento territorial

> Doc rector del módulo M-CUEN (épica #854). Formulación propia de DELocalSoy.AR, inspirada en métodos públicos de planificación hidrológica y de zonificación por cuencas (patrón de uso: inspiración de diseño, no cita). Sin valores contextuales de otras jurisdicciones: toda franja, clase o umbral queda como parámetro declarado a regionalizar. Las anclas territoriales argentinas viven solo en CUEN-ANCLAS-AR.md, con estado unverified.

## 1. Objeto y límite de rol

Este método describe cómo la plataforma **narrará y documentará** el agua del territorio mediante la cuenca como unidad de análisis. La plataforma no administra derechos de agua, no otorga, no fiscaliza y no es autoridad hídrica: describe, documenta y comunica; los operadores y autoridades mandan.

- La cuenca es la unidad que conecta el territorio de principio a fin: lo que ocurre aguas arriba repercute aguas abajo.
- La plataforma no dibuja geometrías: los límites de cuenca, subcuenca y red hídrica se federan de capas oficiales acreditadas; sin ingesta no se dibuja nada.
- Toda estructura nace con estado declarado: referencia_teorica (diseño ratificado), sin_ingesta o unverified.

## 2. Jerarquía de unidades hidrográficas

| Nivel | Definición operativa |
| --- | --- |
| Cuenca | Superficie donde todas las aguas drenan hacia un mismo colector. |
| Subcuenca | Área aportante que drena por un tributario del curso principal. |
| Microcuenca (sub-subcuenca) | Unidad más pequeña dentro de una subcuenca; escala natural del análisis puntual de alta importancia. |
| Quebrada | Superficie mínima de drenaje que entrega directamente al cauce de una microcuenca; escala de los eventos locales. |

Regla: la jerarquía se usa para ordenar el análisis y las fichas, nunca para rankear cuencas entre sí.

## 3. Los tres criterios de zonificación por aptitud

1. **Aptitud de uso de suelo:** potencial productivo según capacidad de uso. Donde falte cartografía de capacidad, la aproximación por pendiente y geoformas queda marcada como aproximación, jamás como medición.
2. **Aptitud hídrica:** función hídrica de cada sector: producción de agua, aprovechamiento, impacto y regulación.
3. **Áreas ambientalmente valiosas:** sectores con valor ambiental intrínseco (protección formal y alta naturalidad ligada al agua). Identificarlas no impide su uso; lo condiciona a ser consecuente con ese valor.

### 3.1 Zonas de aptitud hídrica

| Zona | Lectura |
| --- | --- |
| Producción de agua | Cabeceras donde se capta y produce el agua dulce que sostiene todo lo demás. |
| Aprovechamiento o uso preferente | Sectores de uso intensivo; sus prácticas afectan cantidad y calidad aguas abajo. |
| Impacto hídrico | Riberas y sectores bajos donde se sufren crecidas, sequías y desbordes; el ancho de franja es parámetro a regionalizar. |
| Regulación | Cuerpos que regulan crecidas y sostienen caudal; los acuíferos se superponen sin fundirse, preservando sus límites propios. |

### 3.2 Tipos de aptitud de uso de suelo

- **Potencial agrícola:** planos u ondulados con menores limitaciones.
- **Potencial ganadero-forestal:** pendiente moderada a fuerte; exige manejo y tecnologías adecuadas.
- **Potencial para la vida silvestre:** pendiente fuerte o frágil; el uso recomendable es mantener el valor natural.

## 4. Matriz de decisión de aptitud (9 cruces, 3 categorías, sin puntaje)

Cada cruce de tipo de suelo × zona hídrica cae en una de tres categorías con frontera de palabra:

- **Protección:** la función hídrica o el valor natural manda; usos compatibles y seguros.
- **Desarrollo productivo con manejo:** el uso es viable si exige manejo y tecnologías adecuadas.
- **Desarrollo productivo:** el sector menos frágil admite práctica normal con precauciones estándar.

| Zona / Suelo | Agrícola | Ganadero-forestal | Vida silvestre |
| --- | --- | --- | --- |
| Producción de agua | Protección | Protección | Protección |
| Aprovechamiento | Desarrollo productivo | Desarrollo con manejo | Desarrollo con manejo |
| Impacto hídrico | Protección | Protección | Protección |

Reglas de la matriz: sin puntaje compuesto, sin ranking de zonas ni de cuencas; la zonificación describe aptitud intrínseca y jamás asigna usos concretos ni habilita actividades.

## 5. Balance hídrico honesto

- El balance compara entradas y salidas del sistema por periodo: es la base técnica para conocer la disponibilidad real.
- **Disponibilidad legal ≠ disponibilidad física:** los derechos otorgados pueden superar el agua que realmente escurre o recarga; el sobreotorgamiento es un estado que se declara con fuente, jamás un cálculo propio.
- Agua superficial y subterránea se declaran por separado: recarga, restricciones y prohibiciones por sector hídrico.
- Crecidas y sequías son estados del sistema que el balance registra; su lectura alimenta la zona de impacto hídrico y el riesgo, sin alarmismo.
- R15: sin ingesta acreditada, disponibilidad física, legal y su diferencia valen null (el vacío no es un cero) y la diferencia se declara con fuente, no se calcula al vuelo.

## 6. Actores y conflictos

- **Actores** se documentan por rol (usuario / gestor) y sector (público, académico, privado, sociedad civil), agregados y por defecto, sin datos personales (Ley 25.326 / ADR-027); jamás rankeados, jamás culpabilización de personas.
- **Conflictos** se tipan en dos familias: entre usos (competencia o externalidades entre usos antrópicos) y uso vs ecosistema (requerimientos ecológicos frente a usos; conflicto de uso y conflicto ambiental son la misma cosa vista de dos lados). Cada conflicto lleva estado de evidencia declarado: documentado con fuente, declarado por actor o sin fuente ingerida.

## 7. Funciones territoriales y servicios ecosistémicos

- **Funciones territoriales** (no se reducen a servicios medibles): ambiental; socio-productiva; cultural, recreativa y de identidad.
- **Servicios ecosistémicos** (4 grupos): provisión; regulación; soporte; culturales.
- La cuenca es un territorio multifuncional: la narrativa incluye su seguridad hídrica y su deuda aguas abajo (ecosistémica y cultural) juntas.

## 8. Secuencia del método en 3 fases

1. **Preparación:** inducción y sensibilización; recopilación de información georreferenciada (los objetivos zonificados son el borde del rompecabezas); identificación de actores; taller de percepción inicial con línea de tiempo de hitos.
2. **Diagnóstico:** caracterización general; línea base por temas; balance hídrico; usos y funciones; modelo actual de ocupación con conflictos; ficha de caracterización de la cuenca (CUEN-R3).
3. **Zonificación:** criterios de aptitud; matriz de decisión; superposición de áreas valiosas; formulación de objetivos zonificados de ordenamiento territorial (CUEN-R4).

## 9. Ficha de caracterización

La ficha nace vacía de forma declarada (ver CUEN-R3): denominación, jurisdicciones compartidas, subcuencas, cursos y cuerpos, estaciones de medición, usos por categoría, potencialidades, conflictos y actores. Sin ingesta acreditada, cada campo vale null con estado sin_ingesta.

## 10. Objetivos zonificados de ordenamiento territorial

Los objetivos **orientan y no habilitan** (ver CUEN-R4): producción natural de agua; naturalidad o singularidad hídrica; hábitat o refugio de ecosistemas dependientes del agua; retención natural de crecidas e inundaciones.

## 11. Trazabilidad

- Lib: apps/web/src/lib/cuen.ts (fuente única de verdad, 12 estructuras + 9 reglas).
- Panel: components/cuen/CuenPanel.tsx bajo #lab.
- Docs hermanos: CUEN-DIAGNOSTICO-FICHAS.md (R3), CUEN-OBJETIVOS-CONEXIONES.md (R4), CUEN-ANCLAS-AR.md (R5).
