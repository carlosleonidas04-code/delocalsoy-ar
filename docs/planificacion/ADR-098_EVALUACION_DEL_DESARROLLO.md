# ADR-098 · Evaluar el desarrollo del lugar: ocho dimensiones, escalas, indicadores y «Tu mirada»

| | |
|---|---|
| Estado | PROPUESTO. Se ratifica con la firma de la DH en su PR (R9) |
| Fecha | 26-dic-2026 |
| Autor | Claude (diseño y auditoría) |
| Pedido | La DH, 26-dic-2026 (ver §1) |
| Cambia | ADR-036, D-PL-17, D-PL-19, D-PI-12 y D-EV-5 en lo que dice §3, y nada más |
| Alcance | Diseño. 0 rutas, 0 contratos, 0 migraciones. Lo que pide al servidor está en §7 |
| Pantallas | `FICHAS_PANTALLAS_DIMENSIONES.md` (títulos 245 a 248 y «Tu mirada» en 17 pantallas), paquete 4.8 |

## 1. Lo que pidió la DH

| Hora (Argentina) | Pedido o decisión |
|---|---|
| 26-dic, 16:24 | Repasar la coherencia: si planificación evalúa con indicadores y escalas por dimensión del desarrollo y la sustentabilidad, o si es poco intuitivo |
| 26-dic, 16:26 (tarjeta) | «Rueda vecinal y efectos»: una lista única de dimensiones, una escala vecinal de 1 a 7 en forma de rueda, y que cada propuesta marque su efecto por dimensión |
| 26-dic, 16:28 | «Trabajar con escalas, dimensiones, indicadores en toda la plataforma» y hacer evaluaciones, para que sirva «como instrumento científico y técnico para evaluar el desarrollo y la sustentabilidad del territorio», a la sociedad, a las universidades, a los municipios y a otros actores, como herramienta de «desarrollo local - regional» |
| 26-dic, 16:31 (tarjeta) | Comparar lugares «Solo en la capa técnica» |
| 26-dic, 16:34 | Volver interactivas las pantallas para que los vecinos tengan opciones para elegir en planificación, economía y los demás módulos, con las reglas de seguridad y privacidad |

El marco de método completo, con fuentes, está en el documento «Marco de evaluación del desarrollo local y regional» (Claude Docs, 26-dic). Este ADR fija lo que se decide.

## 2. Lo que encontró el repaso

1. La plataforma no evaluaba con escalas a propósito (ADR-036, D-PL-17 y 19, D-PI-12, D-EV-5).
2. Había cinco listas de dimensiones que no se hablaban: las 8 de espacios verdes (ADR-092), las 5 de UCI (`UCI-DIMENSIONES-EJES.md`), las 14 lecturas de M-SOST, los 8 grupos de accesibilidad y las 4 del relevamiento de practicantes (LIC-R2).
3. Se entraba a planificación por tema técnico, no por cómo está el lugar.
4. La sustentabilidad no aparecía al decidir una propuesta.
5. El módulo Social tiene un índice con pesos, el Índice de Acogida (ADR-047 y 053), mientras planificación los prohíbe.
6. Unas 17 pantallas de diagnóstico, del lugar y del portal solo se leían: el vecino no podía elegir nada.

## 3. Qué se decide

### D-DE-1. Ocho dimensiones, iguales en toda la plataforma

| Dimensión | Qué entra | UCI | ODS | Lecturas M-SOST |
|---|---|---|---|---|
| Moverse y llegar | Veredas, rampas, paradas, bicisendas y cruces | Movilidad | 11.2 | 2, 11 |
| Calles y plazas para estar | Sombra, asientos, luz de noche, ruido y lugares para jugar | Espacio público | 11.7 | 1, 9, 12 |
| Verde, agua y clima | Árboles, riego, calor, agua acumulada y residuos | Ambiente | 6, 11.6, 13 | 5, 6, 8, 10 |
| Sentirse seguro y cuidado | Cómo te sentís al andar y si el lugar se mantiene | Seguridad | 11.7, 16.1 | — |
| Servicios cerca | Salud, escuelas, agua, luz, gas y conexión | Salud, Educación, Hábitat | 3, 4, 6, 7, 9.c | 7 |
| Trabajo y comercio | Comercios del lugar, oficios y trabajo cerca | Competitividad | 8 | — |
| Vida en comunidad | Encuentro, cuidados, organizaciones, memoria y arte | Protección social | 1.3, 5.4, 11.4 | 3, 4 |
| Que te escuchen | Participar, saber qué se decide y que te respondan | Gobernanza | 16.7, 16.10 | — |

Las 8 dimensiones de un espacio verde (ADR-092) siguen como lectura fina de un espacio y se agrupan bajo estas. Los 8 grupos de accesibilidad siguen como lente que cruza todas. La correspondencia con UCI, ODS y M-SOST es una lectura de diseño: **la confirma una persona técnica** antes de usarla en un informe.

### D-DE-2. Cuatro tipos de medida, siempre separados y rotulados

| Tipo | Qué es | Se muestra |
|---|---|---|
| A. Indicador con fuente | Número con definición, fórmula, fuente, fecha y versión. Nace vacío y entra por DL-7 (regla de UCI) | Aparte de la rueda, con su fuente |
| B. Escala vecinal | De 1 a 7 por dimensión, con cuenta, una respuesta por persona y por lugar, cambiable | Respuesta del medio (mediana), desde 5 vecinos por dimensión |
| C. Observación estructurada | Instrumento fijo en una visita (ADR-093, D-SU-4; LIC-R2) | Como hoy |
| D. Evaluación de una propuesta | Antes: qué dimensión mejora, no cambia o puede empeorar. Después: el cambio verificado (D-PI-25) | En la propuesta, la comparación y la revisión |

Nunca se mezclan en un mismo número. La escala no es un indicador: se rotula «respuestas voluntarias» porque no es una muestra.

### D-DE-3. La rueda del lugar

1. Cada lugar muestra una rueda con la mediana de cada dimensión. Una dimensión con menos de 5 respuestas aparece vacía y dice «Pocos» (ADR-069).
2. **Las dimensiones no se suman** ni dan un número del lugar. La rueda dibuja rayos, no un área.
3. Debajo dice: «Dice cómo lo ven quienes contestaron, no cómo es el lugar».
4. **Cambia el ADR-036 y la D-PI-12 en esto:** hasta hoy no había escalas. Desde este ADR hay una escala de percepción declarada por dimensión y por lugar, con las reglas de este punto.

### D-DE-4. El efecto por dimensión en las propuestas

1. Al armar una propuesta (paso 4), quien la arma marca para cada dimensión: «Mejora», «Sin efecto», «Puede empeorar» o «No sé». Para publicarla hace falta al menos una que mejora.
2. Si marca «Puede empeorar», cuenta qué en una línea (hasta 300 letras).
3. Se ve en la propuesta, en la comparación (dos filas más, D-PL-18) y en la revisión (P13). La persona revisora no lo cambia: si no le cuadra, lo dice en el motivo.
4. No ordena las propuestas. El orden sigue siendo por fecha (D-PL-17).

### D-DE-5. Comparar lugares, solo en la capa técnica (decisión de la DH, 26-dic, 16:31)

1. Se pueden comparar lugares **solo** en «Indicadores por dimensión», dentro de Datos abiertos, y en el tablero técnico de gestión.
2. Siempre en orden alfabético, con la cantidad de respuestas, la ficha de método y la descarga con su versión.
3. **Ninguna pantalla para vecinos** muestra lugares ordenados ni uno al lado del otro. Esto cambia el ADR-036 y la D-PL-19 solo para la capa técnica.

### D-DE-6. «Tu mirada»: el vecino elige donde antes solo leía

Un mismo bloque en 17 pantallas (lista en la ficha). Según la pantalla trae una o dos de estas cuatro:

| Pregunta | Dónde | Qué pasa con la respuesta |
|---|---|---|
| ¿Cómo ves «la dimensión de esta pantalla» acá? 1 a 7 o «No sé» | Temas de planificación, «Qué circula», portal, murales, Social | Es la misma respuesta de la escala vecinal (D-DE-3): cambiarla acá la cambia en la rueda |
| ¿Te pasa? (Sí, A veces, No, o su variante) | Parada, sombra, luz, ruido, calor, agua, residuos, «Qué circula» | Se muestra agregada, desde 5 vecinos, en esa pantalla |
| ¿Qué querés que se trabaje primero acá? Hasta 3 dimensiones | Mi lugar, localidad, barrio o paraje, cuadra | Agregada desde 5 vecinos. **No es un voto** ni ordena lugares: ayuda a quien arma y revisa |
| ¿Estos datos están bien? (Sí, No, No sé) | Portal: obras, salud, transparencia | «No» le llega a quien carga los datos, que contesta qué encontró |

### D-DE-7. Reglas de privacidad y seguridad de todo lo que elige un vecino

1. Con cuenta. Una respuesta por persona, por pregunta y por lugar. Cuenta la última.
2. **Nadie ve lo que eligió una persona.** Se muestra solo agregado, desde 5 personas (ADR-069). Tampoco lo ven quienes moderan.
3. No se pide sexo, edad ni ubicación precisa (ADR-027, ADR-036). El lugar es el que la persona eligió en el selector.
4. Se puede borrar desde Mi cuenta. Al borrar la cuenta se borra todo.
5. Antiabuso del servidor: límite diario por cuenta y revisión de picos (como D-PL-16).
6. La IA no usa estas respuestas para decidir ni para ordenar nada (D-PL-27).
7. No reemplaza a un reporte: si algo está roto o es un peligro, la pantalla lleva a reportarlo.

### D-DE-8. Ficha de método por cada medida

Cada indicador, escala o índice publicado lleva: qué mide, cómo se calcula, unidad, territorio, fuente, fecha, versión, cantidad de casos y límites. Si el método cambia, se publica la versión nueva y la vieja queda. Es lo que permite que una universidad o un municipio repitan la cuenta.

## 4. Lo que no cambia

- Sin índice único del lugar ni ranking de barrios ante vecinos (ADR-036).
- «Sin dato» no es cero (R15).
- El respaldo vecinal sigue en 3 y el mínimo de privacidad en 5 (D-PL-14, ADR-069).
- Una propuesta sigue siendo «propuesta, no compromiso».

## 5. Para la DH

| ID | Decisión | Recomendación |
|---|---|---|
| D-DE-1 | Ocho dimensiones | Ratificar y probarlas en la alfa |
| D-DE-2 | Cuatro tipos de medida, separados | Ratificar |
| D-DE-3 | Rueda con mediana, desde 5, sin suma | Ratificar (ya elegida el 26-dic, 16:26) |
| D-DE-4 | Efecto por dimensión en las propuestas | Ratificar (ya elegida el 26-dic, 16:26) |
| D-DE-5 | Comparar solo en la capa técnica | Ratificar (ya elegida el 26-dic, 16:31) |
| D-DE-6 | «Tu mirada» en 17 pantallas | Ratificar |
| D-DE-7 | Reglas de privacidad de lo que elige un vecino | Ratificar |
| D-DE-8 | Ficha de método por medida | Ratificar |

**Abiertas, sin decidir:**

1. El Índice de Acogida (ADR-047 y 053) suma con pesos. Propuesta: dejarlo como única excepción escrita, con su fórmula pública, hasta revisarlo con una persona técnica.
2. Una universidad que firma un relevamiento con muestra. Propuesta: permitirlo como usuaria con protocolo propio. Cambiaría la regla «UNSJ fuera» (OBJE-000, ECO-5) solo para eso.
3. La licencia de los datos abiertos que salen de vecinos.

## 6. Supuestos

- S-DE-1: que 8 dimensiones y una escala de 1 a 7 se entienden en el celular. Se prueba en la alfa.
- S-DE-2: que la mediana desde 5 respuestas no permite adivinar la respuesta de una persona. En un lugar muy chico puede no alcanzar: lo mira la persona técnica antes de abrir.

## 7. Lo que pide al servidor

- Guardar la respuesta de escala por cuenta, lugar y dimensión, con su fecha; devolver solo medianas y cantidades desde 5.
- Guardar «¿te pasa?», prioridades y «¿están bien estos datos?» con las mismas reglas.
- El efecto por dimensión como campo de la propuesta.
- La descarga de «Indicadores por dimensión» con la versión del método.

Nada de esto existe hoy. Va en el paquete 4.8, que se programa en la etapa 3 (22-mar a 16-may), salvo que la DH lo adelante.
