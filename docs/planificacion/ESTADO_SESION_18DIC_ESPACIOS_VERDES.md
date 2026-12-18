# Estado de la sesión del 18-dic-2026: espacios verdes, plazas y parques

| | |
|---|---|
| Fecha | 18-dic-2026 |
| Qué es | Nota de traspaso: qué hay, en qué estado y qué falta. Para retomar el tema sin releer todo |
| Base | `main @ bb885ef`, sin cambios durante la sesión (`git ls-remote` al empezar la I-3). El repo cambia: volver a mirarlo antes de actuar |

## 1. Qué hay

| Documento | Qué es | Estado |
|---|---|---|
| `ADR-092_FICHAS_ESPACIOS_VERDES.md` | Fichas de reporte, problema y solución; D-EV-1 a 16 | I-1 e I-2 ratificadas; I-3 sin ratificar |
| `ADR-093_SUSTENTABILIDAD_TERRITORIAL.md` | Marco de investigación; D-SU-1 a 9; Anexos A a D | I-1 e I-2 ratificadas; I-3 sin ratificar |
| `ESPECIFICACION_PANTALLAS_ESPACIOS_VERDES.md` | Diez tableros (E1 a E10) y frases fijas | Propuesto |
| `INVENTARIO_SUPUESTOS_ESPACIOS_VERDES.md` | S-EV-1 a 20 y S-SU-1 a 15 contrastados con el repo | Propuesto |
| `PEDIDO_COLA_SERVIDOR_ESPACIOS_VERDES.md` | V1 a V14 para agent-vibe | Propuesto |
| `PEDIDO_DECISIONES_DH_ESPACIOS_VERDES.md` | Lo que sigue abierto, por bloques | Propuesto |

Todo es diseño. Cero rutas, cero contratos, cero migraciones. Nada se implementó ni se probó con personas.

## 2. Estado de las decisiones

| Decisiones | Estado |
|---|---|
| D-EV-1 a 6 | Ratificadas el 18-dic (lectura de «Ratifico vamos por I-2»), con la fuente del listado abierta |
| D-EV-7 a 11 | Ratificadas el 18-dic (lectura de «Ratifico vamos a i - 3»). D-EV-10, sin ajustes |
| D-EV-12 a 16 | Propuestas en la I-3, sin ratificar |
| D-SU-1 a 3 | Ratificadas el 18-dic |
| D-SU-4 a 6 | Ratificadas el 18-dic. D-SU-5 solo como diseño: nodo y espacios sin elegir |
| D-SU-7 a 9 | Propuestas en la I-3, sin ratificar |

Enmiendas y precisiones: D-EV-7 enmienda D-PL-54; D-EV-8 enmienda D-PL-68 y precisa D-EV-3; D-EV-10 precisa el campo 14 de D-EV-6; D-EV-11 precisa D-EV-6; D-EV-13 precisa las palabras de D-EV-5 (regla 1).

**Cómo leí «Ratifico».** Siempre en sentido estricto: ratifica lo que recomendé y nada más. Lo que la recomendación dejaba abierto sigue abierto, aunque la persona haya dicho «ratifico». Ese criterio está escrito en cada ADR, con la frase «si no es lo que quisiste decir, se corrige antes de seguir».

## 3. Fechas

- agent-vibe reactiva el domingo 20-dic a las 20:00, según `ESTADO_SESION_18DIC_PLANIFICACION.md`.
- Go/no-go: 31-ene-2027. La implementación es posterior, y también a la ronda alfa.

## 4. Qué falta

1. Que la DH ratifique D-EV-12 a 16 y D-SU-7 a 9.
2. Lo abierto de `PEDIDO_DECISIONES_DH_ESPACIOS_VERDES.md`, empezando por el canal de derivación (A1).
3. La conformidad R12 de agent-vibe, el número de los ADR y las pruebas de los supuestos.
4. Una persona revisora técnica: sin ella las fichas siguen en borrador.
5. Probar con personas: la lista de 17 opciones, los dos niveles, las ocho tarjetas, las 21 filas y la versión corta para WhatsApp y papel.
6. Las lecturas completas de las fuentes, si la DH las decide.

## 5. Lo que no se tocó

ADR-036 (sin ranking ni puntaje), ADR-069 (mínimo 5 para mostrar un número), R15 («sin dato» no es cero; la comunidad corrobora y no verifica), D-PL-3 (seguridad percibida: solo agregado), D-PL-14 (respaldo con 3 vecinos distintos), D-PL-27 (la IA redacta borradores rotulados), D-PN-11 (sin personas ni grupos como problema), `LIMITE_DE_ROL` de M-SOST. La I-3 no cambia ninguna.

## 6. Consultas

Ninguna gestión hecha con organismos, universidad ni personas. Las fuentes y sus enlaces están en ADR-093, Anexo A (F-SU-1 a 16). Todas son lecturas parciales o por resumen automático; ninguna cifra externa entra a una ficha.

## 7. Cómo retomar

1. Leer esta nota y la tabla «Para la DH» de la I-3 de cada ADR.
2. Mirar `main`: `git ls-remote` para ver si cambió desde `bb885ef`.
3. Si hay ratificación, registrarla en el encabezado de cada ADR con la misma fórmula de lectura y pasar el paquete a agent-vibe.
