# Especificación de pantallas: planificación territorial, verticales 3 a 7 — solo diseño

Estado: diseño, 18-dic-2026. PROPUESTO: nada de esto está en main. Canvas Design «DELocalSoy.AR — Planificación territorial: pantallas por vertical», secciones 3 a 5 (15 tableros). Base: ADR-089, D-PL-42 a 78 (ratificadas el 18-dic). No toca App.tsx, servidor, contratos, openapi ni migraciones. Implementación posterior a la ronda alfa y al go/no-go (31-ene-2027). Conformidad técnica R12 pendiente de agent-vibe.

**Actualización, 23-dic-2026:** la DH aprobó las pantallas, que ahora son 29. Los textos exactos y el comportamiento están en `FICHAS_PANTALLAS_SOMBRA_Y_LUZ.md` y `FICHAS_PANTALLAS_RUIDO_Y_CARTELES.md`; donde difieren, vale la ficha. Este documento conserva las decisiones de origen y las rutas a pedir.

Complementa `ESPECIFICACION_PANTALLAS_PLANIFICACION_PARADAS.md` y `..._VEREDAS.md`. Reglas transversales idénticas: sin puntaje ni ranking, mínimo de 5 para cifras, umbral de 3 para respaldo, «sin dato» ≠ cero, «propuesta, no compromiso», IA como borrador, sin vigilancia ni datos personales, lente de accesibilidad de ocho grupos.

## 1. Reutilización
Estados de la ficha, armar propuesta, comparar, seguimiento, verificar en el lugar, borrador de IA y revisión son los de paradas. Cada vertical aporta una **ficha de lugar con sus dimensiones**, una **pantalla de reporte con su lista cerrada** y una **ficha de intervención**. Recomendación de implementación: un componente de ficha de lugar y uno de reporte por categoría, parametrizados, no una pantalla por vertical.

## 2. Vertical 3: sombra y arbolado (S1 a S5)
| # | Tablero | Qué muestra | Decisión | Endpoint (a confirmar) |
|---|---|---|---|---|
| S1 | Sombra y arbolado del tramo | Cinco dimensiones; sombra observada por momento del día, nunca calculada; riego observado; «agua y riego» como hipótesis a validar con el nodo | D-PL-42 a 44, 49 | Lectura derivada por tramo y parada: a pedir |
| S2 | Ficha del árbol público | Estado visible (no técnico), riego, conflictos, historial, foto fechada, sin especie salvo fuente, sin totales inventados | D-PL-51, 52 | Entidad árbol público con observaciones y fotos con filtro: a pedir |
| S3 | Observar un árbol o avisar riesgo | Estado visible, problemas; el riesgo se deriva a emergencias y no entra al ciclo de propuestas; un árbol seco no habilita extracción | D-PL-45, 52, 53 | Observación; derivación sin ciclo |
| S4 | Propuesta de plantación | Fuente de agua obligatoria; con agua sin confirmar se publica, no se eleva; sin especie, sin poda, sin reabrir acequias; ejecuta la Municipalidad | D-PL-47 a 50 | Campo de fuente de agua con bloqueo de elevación: a pedir |
| S5 | Verificar un árbol en el tiempo | Plantado, prendió, sigue vivo; si falla pasa a observada sin culpar | D-PL-46 | Verificaciones repetidas: a pedir |

## 3. Vertical 4: iluminación, con energía (I1 a I4)
| # | Tablero | Qué muestra | Decisión | Endpoint (a confirmar) |
|---|---|---|---|---|
| I1 | Iluminación del tramo | Cuatro dimensiones; cada observación dice si fue de noche; sin niveles de luz; sin promesas de seguridad | D-PL-54, 55 | Lectura derivada: a pedir |
| I2 | Ficha de la luminaria | Identificador del poste, estado con marca nocturna, observaciones «encendida de día» y «luz mal dirigida», sin total inventado, nunca se pide salir de noche | D-PL-56, 64 | Activo luminaria: a pedir |
| I3 | Reportar luz: dos caminos | Mantenimiento (reporte) o mejora (propuesta); «luz tapada por un árbol» se anota como conflicto, no como poda | D-PL-57, 58 | Reutiliza la categoría de iluminación si sirve (por verificar) |
| I4 | Ficha con campos de energía | Efecto sobre consumo solo con fuente; calidad de la luz «a revisar»; dato del organismo con fuente; sin cifras de ahorro | D-PL-63, 65, 66, 67 | Campos de energía en ficha: a pedir |

## 4. Verticales 6 y 7: ruido y carteles, cables y señales (R1 a R3, C1 a C3)
| # | Tablero | Qué muestra | Decisión | Endpoint (a confirmar) |
|---|---|---|---|---|
| R1 | Ruido: fuente por momento | Matriz fuente × momento con «pocos vecinos»; experiencia declarada aparte; sin decibeles ni comparación legal | D-PL-69, 71 | Agregado por celda con mínimo de 5 en servidor: a pedir |
| R2 | Reportar ruido | Listas cerradas, sin nombres, sin audio ni video, aviso de que no es una denuncia formal | D-PL-70 | Categoría «Ruido» con filtro de nombres de comercios y rechazo de adjuntos |
| R3 | Ficha: mediación y zona de silencio | Mediación voluntaria, sin obligar ni sancionar; grupo «hipersensibilidad sensorial» | D-PL-72, 73 | Catálogo |
| C1 | Carteles, cables y señales | Cuatro dimensiones, riesgos derivados, murales y arte callejero fuera | D-PL-74 a 76 | Categoría nueva con las cuatro dimensiones |
| C2 | Reportar con derivación de riesgo | Peligro inmediato primero, no tocar nada, murales redirigidos a su capa, error sin eco | D-PL-75, 76, 77 | Rechazo de reportes sobre murales; derivación |
| C3 | Vista para comercios del tramo | Diagnóstico agregado, sin infractores, invitación a un acuerdo voluntario | D-PL-77, 78 | Rol de comercio verificado sobre el diagnóstico agregado |

## 5. Supuestos y huecos (los contrasta agent-vibe)
1. Categorías de reporte nuevas: «Parada», «Vereda», «Árbol», «Ruido», «Carteles, cables y señales». Hoy solo consta la categoría de iluminación (por verificar su estructura).
2. Canal de emergencias o de servicios municipales para árboles, cables y estructuras: «a confirmar» en todas las pantallas. Ninguna lo nombra. Averiguación de la DH.
3. Área municipal del arbolado, mantenimiento de acequias, mantenimiento del alumbrado y su fuente de datos, normativa de ruido y de cartelería: «a confirmar». Ninguna pantalla cita una norma ni asigna responsable.
4. «Agua y riego» y «acequia y desagüe» siguen como hipótesis local sin validar con el nodo; las pantallas lo dicen.
5. La capa de murales es una referencia: no se verificó su estado actual. C2 la ofrece «si está disponible».
6. El filtro de datos personales debe extenderse a nombres de comercios para ruido y carteles, y rechazar audio y video con personas.
7. La verificación de árboles repetida exige intervalos que fija un revisor técnico aún sin designar.

## 6. Riesgos de uso a probar con personas
- Que «Sin riego visible» o «Acequia tapada» se lea como culpa de alguien: la pantalla de plantación aclara que es una condición del lugar.
- Que la matriz de ruido (R1) no se entienda en celular: el cuadro desliza lateralmente; probar si alcanza o conviene otra forma.
- Que la derivación de riesgo en C2 y S3 quede por debajo del pliegue: probar que se vea primero.
- Que «No sé» y «Sin dato» se confundan con «no hay». Revisar el tono.
- Chips largos en 390 px: medir en celular real.

## 7. Fuera de este lote
Corredor interurbano, plazas y parques, drenaje, calor, riesgo sísmico, residuos y bicicleta (ADR-090 y 091): reutilizan los mismos componentes con sus propias fichas. Pantalla de elevación completa, mientras no se defina el mandato.

## 8. Protocolo
Claude diseña y audita. Implementa agent-vibe en rama agent-vibe/*; label r9-ratificado, merge y registro EV por mandato de la DH. Una pantalla por PR, con su issue y su EV. Claude no empuja al repo hasta probar la escritura nativa.
