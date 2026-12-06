# Método HQSL — rector de la lectura de proximidad de la plataforma (v0.1)

**Área:** Alta Calidad de Vida Social (épica #809, HQSL-R2, sub-issue #811) · **Estado:** documento rector interno, ratificado por la DH (06/12/2026) · **Decisión DH:** solo inspiración de diseño (patrón IICA): formulación propia, sin citas literales, sin RAG, sin alta en C6. Fuente conceptual: Libro Blanco N°3 de la Cátedra ETI (ciudad de 15 minutos / territorio de 30 minutos, junio 2024).

## 1. Para qué existe

La plataforma describe el territorio con estados honestos, pero hasta ahora no tenía formalizado **qué debe estar cerca de la vida diaria y cómo leerlo**. Este documento nombra el método de lectura de la Alta Calidad de Vida Social (HQSL) que la plataforma adopta como marco conceptual: las 6 funciones sociales, la matriz de 3 objetivos, los paquetes de servicios en 3 niveles y las 3 palancas de ampliación de acceso. Nombrar el método evita que cada módulo improvise su propia noción de proximidad.

## 2. De las funciones sociales a los indicadores

Las 6 funciones sociales (habitar, trabajar, abastecerse, cuidarse, aprender, disfrutar) se despliegan en subcategorías (lib/hqsl.ts) y cada subcategoría se ancla en **instalaciones y servicios concretos** del territorio: la escuela, la sala de salud, la parada, el almacén, la plaza. La traducción de necesidad a indicador sigue tres pasos:

1. **Perfil de uso:** qué necesidad cotidiana se quiere cubrir y con qué frecuencia (diaria, semanal, esporádica).
2. **Instalación ancla:** qué instalación o servicio cubre esa necesidad en el territorio.
3. **Variable medible:** qué dato acredita la presencia, cobertura o tiempo de acceso de esa instalación.

La variable medible solo se publica cuando su dato está acreditado por ingesta (compuerta DL-7, patrón drenajes #697). Mientras no haya ingesta acreditada, el vacío se declara y jamás se calcula (null ≠ 0, R15).

## 3. Subíndices: dos metodologías declaradas

- **Variables adicionales:** a cada instalación analizada se le agregan variables que precisan su aporte (criterio de proximidad de vecindad, continuidad del servicio, horario). El cruce produce niveles de cobertura por paquete de servicios.
- **Subíndice por función social:** cada función social agrupa sus subíndices propios (cobertura de salud, cobertura educativa, cobertura comercial...), siempre como descripción de estructura y jamás como escalafón.

Ambas metodologías comparten dos límites que la plataforma adopta como reglas:

- **Regla de isocronas:** la accesibilidad se declara como hipótesis de tiempo de recorrido por modo, jamás como distancia teórica. Las grietas y rupturas del territorio (ríos, rutas rápidas, cerros) pueden volver inaccesible lo que en línea recta parece cercano.
- **Regla de perfiles:** los umbrales son por perfil de uso (a pie, motorizado corto, motorizado extendido), no por persona. Un perfil es una hipótesis de uso; jamás un dato de una persona real (anti-PII, Ley 25.326).

## 4. Índice compuesto e hipótesis de ponderación

La tradición del método formula un índice compuesto como combinación ponderada de subíndices (por variables o por funciones sociales), con hipótesis de ponderación explícitas (por ejemplo, dar el mismo peso a habitar, trabajar y abastecerse, y menos a otros). La plataforma **declara el método pero no calcula el índice**: sin ingesta acreditada y sin hipótesis de ponderación ratificadas por la DH, no hay puntaje publicado. Cuando exista, será una lectura por nodo con estado y fuente visible, jamás un ranking entre nodos (anti-ranking).

## 5. Conexiones con la plataforma

- **lib/hqsl.ts + HqslPanel** (épica #809, HQSL-R1): las estructuras declaradas con estado.
- **Tablero IM #790:** accesibilidad del nodo cuando tenga ingesta acreditada.
- **Corredores (IT-R3):** hipótesis de conectividad territorial, insumo de la palanca de movilidad alternativa.
- **M-ESTE (desiertos de servicios):** la lectura por paquetes es el marco de los vacíos de servicios.
- **LIC-06 salud:** cobertura «X de N» como ejemplo de cobertura declarada jamás ranking.
- **Comercios de nodo y mediadores (VIG-011):** correlato de la palanca de mutualización.

## 6. Qué no es

- No es una métrica oficial ni reemplaza instrumentos de planificación (límite de rol de la lib).
- No publica puntajes, rankings ni comparaciones entre nodos.
- No ingiere datos personales: los perfiles son hipótesis de uso.
