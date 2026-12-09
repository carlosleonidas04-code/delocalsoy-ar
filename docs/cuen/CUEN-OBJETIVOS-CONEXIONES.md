# CUEN-R4 — Objetivos zonificados de ordenamiento territorial y conexiones del módulo M-CUEN

> Doc rector del módulo M-CUEN (épica #854). Formulación propia de DELocalSoy.AR (solo inspiración de diseño, patrón IICA). Los objetivos orientan y jamás habilitan: la plataforma no asigna usos concretos ni reemplaza instrumentos legales o autoridades competentes. Las anclas territoriales argentinas viven solo en CUEN-ANCLAS-AR.md, con estado unverified.

## 1. Los cuatro objetivos zonificados

Los objetivos se formulan sobre la matriz de aptitud (CUEN-R2, sección 4) una vez completada la ficha de diagnóstico (CUEN-R3). Cada uno marca áreas relevantes para orientar el ordenamiento territorial:

| Objetivo | Lectura | Condición de uso |
| --- | --- | --- |
| Producción natural de agua | Proteger la función de aprovisionamiento para consumo humano y producción; incluye la protección de acuíferos como reserva hidrogeológica. | Orienta; no habilita (habilita: false). |
| Naturalidad o singularidad hídrica | Conservar cursos y cuerpos cercanos a su estado natural, con reservas de caudal documentadas cuando existan y se declaren con fuente. | Orienta; no habilita (habilita: false). |
| Hábitat o refugio de ecosistemas dependientes del agua | Preservar humedales, vegas y formaciones ligadas al nivel freático como soporte de biodiversidad. | Orienta; no habilita (habilita: false). |
| Retención natural de crecidas e inundaciones | Mantener la vegetación de ribera y las zonas que amortiguan caudales extremos; la mitigación natural es parte del ordenamiento. | Orienta; no habilita (habilita: false). |

Regla transversal (REGLA_ZONIFICACION_NO_ORDENA): la zonificación describe aptitud intrínseca; jamás asigna usos, habilita actividades ni sustituye instrumentos de planificación legal.

## 2. Objetivos como borde del rompecabezas

En la fase de preparación, los objetivos zonificados se definen primero como el borde del rompecabezas: delimitan qué preguntas debe responder el diagnóstico y qué información georreferenciada se recopila. El diagnóstico llena las piezas y la zonificación arma la imagen.

## 3. Conexiones dentro de DELocalSoy.AR

- **M-CUENCA (#688):** complemento metodológico, no duplicado. M-CUENCA cuenta tramos, monitorio y erogación (EROGACION_COEM); M-CUEN aporta el método de zonificación, balance, actores, conflictos y fichas. Ambos viven bajo #lab y comparten el patrón de estados honestos.
- **Módulos territoriales (M0-M9):** la cuenca es una unidad transversal que puede cruzar barrios, distritos y corredores; ninguna estructura de M-CUEN rankea territorios ni compite con los rankings prohibidos de otras áreas.
- **Gobernanza:** los actores de cuenca (usuario / gestor × sectores) se documentan con el mismo trato anti-PII (Ley 25.326 / ADR-027) y sin culpabilización de personas.
- **«La plataforma no es sirena»:** los eventos extremos (crecidas, sequías) se registran como estados del sistema con fuente; la plataforma comunica, no alarma y no emite alertas oficiales.

## 4. Conexiones conceptuales del método

- **Seguridad hídrica y deuda aguas abajo viajan juntas:** toda lectura de la cuenca incluye su función de regulación en las partes altas y su impacto en las partes bajas (REGLA_DOS_CARAS).
- **Funciones territoriales ≠ servicios ecosistémicos:** las funciones (ambiental, socio-productiva, cultural) no se reducen a los cuatro grupos de servicios (provisión, regulación, soporte, culturales); la cuenca es multifuncional.
- **Disponibilidad legal ≠ física:** todo objetivo que dependa de agua debe leerse contra el balance honesto; el sobreotorgamiento es un estado declarado, no un cálculo propio.
- **Parámetros a regionalizar:** franjas de impacto, clases de pendiente y umbrales son parámetros declarados; ninguna cifra contextual de otra jurisdicción se aplica sin regionalización y fuente local.

## 5. Trazabilidad

- Lib: apps/web/src/lib/cuen.ts (OBJETIVOS_OT_CUENCA con habilita: false en los 4).
- Docs hermanos: CUEN-ZONIFICACION-METODO.md (R2), CUEN-DIAGNOSTICO-FICHAS.md (R3), CUEN-ANCLAS-AR.md (R5).
