# Paquetes de servicios en 3 niveles — adaptación a los nodos San Juan (v0.1)

**Área:** Alta Calidad de Vida Social (épica #809, HQSL-R2, sub-issue #811) · **Estado:** documento rector interno, ratificado por la DH (06/12/2026) · **Decisión DH:** solo inspiración de diseño (patrón IICA): formulación propia, sin citas literales, sin RAG, sin alta en C6.

## 1. El caso de referencia y su lección

La tradición del método documenta un caso de baja densidad (una comunidad de aglomeración francesa) donde el diagnóstico por paquetes de servicios se hizo en 3 niveles con umbrales por perfil de uso: servicios locales a pie en 15 minutos, servicios intermedios en 15 minutos motorizados y servicios de centralidad en 30 minutos motorizados. La lección que la plataforma adopta: **en baja densidad el umbral único «15 minutos a pie» de las aglomeraciones densas no sirve**; hay que leer por paquete y por perfil de uso. San Juan es el caso de adaptación: oasis irrigados, distancias entre nodos, Zonda, corredores viales propios.

## 2. Los 3 niveles adaptados a los nodos

| Nivel | Umbral por perfil de uso | Qué incluye (formulación propia) | Estado de cobertura por nodo |
| --- | --- | --- | --- |
| Local | a pie, hasta 15 min desde el hogar | almacén y verdulería, escuela primaria, sala de salud o vacunatorio, plaza, parada, trámites básicos | sin_ingesta (nace vacío) |
| Intermedio | motorizado corto, hasta 15 min | secundaria y formación, farmacia de guardia, banco y cajero, feria, deportivo, comercio especializado | sin_ingesta (nace vacío) |
| Centralidad | motorizado extendido, hasta 30 min | hospital, administración provincial, educación superior, cultura y eventos de escala mayor | sin_ingesta (nace vacío) |

La cobertura real (qué instalaciones hay por nivel y a cuánto tiempo de recorrido) **nace vacía y entra por compuerta** con ingesta acreditada: catálogos locales de instalaciones, datos del municipio o de la comunidad, y tiempos de recorrido medidos. Un vacío declarado no es un cero (null ≠ 0, R15).

## 3. Las 3 palancas con correlato en la plataforma

El diagnóstico de cobertura no termina en la constatación del faltante: se lee con 3 palancas para ampliar acceso sin construir todo.

1. **Mutualización de servicios:** injertar funciones nuevas en comercios e instalaciones existentes, con usos diferenciados en el tiempo. Correlato: comercios de nodo (relay de comercios, EV-189..) y mediadores comunitarios (VIG-011): la plataforma ya describe la red de instalaciones activas donde se puede mutualizar.
2. **Hibridación digital:** resolver a distancia lo posible (tele-salud, trámites en línea, comercio con entrega, formación remota). Correlato: avisos del nodo (OP-R4, EV-152) y cobertura de comunicación (LIC-R8): la hibridación exige conectividad declarada, no supuesta.
3. **Movilidad activa y compartida:** caminata segura, bici, transporte compartido para acercar el acceso. Correlato: corredores (hipótesis v0.1, IT-R3) y accesibilidad del tablero IM (NCAP-R5) cuando tenga ingesta acreditada.

## 4. Qué no es

- No es un inventario oficial de instalaciones ni reemplaza el catastro municipal.
- No estima demanda ni rentabilidad de servicios.
- No publica puntajes por nodo: describe paquetes de cobertura con estado declarado (anti-ranking).
- No nombla personas ni comerciantes individuales sin aval comunitario (anti-PII, aval de asamblea o comisión vecinal).

## 5. Próximos pasos (slices futuros, requieren ratificación DH)

1. Compuerta de ingesta de instalaciones por nivel y nodo (fuente acreditada por C6).
2. Tiempos de recorrido por modo con datos acreditados (isocronas reales, nunca distancia teórica).
3. Diagnóstico por nodo con las 3 palancas y estados honestos.
