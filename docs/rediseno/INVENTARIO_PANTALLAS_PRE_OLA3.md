# Inventario de pantallas antes de la Ola 3 — DELocalSoy.AR

| | |
|---|---|
| Estado | Revisión del veedor para la DH. No cambia nada en el repo |
| Fecha | 19-dic-2026 |
| Base | `main @ 2d720ca` (sin cambios desde la séptima ronda de auditoría) |
| Método | Recorrido de los siete destinos del producto en un navegador de 390 × 844 px con los datos de prueba (`VITE_MOCK_API=1`), lectura del código y cruce con `MAPA_RUTAS_PANTALLAS_OBJETIVO.md`, `ESPECIFICACION_PANTALLAS_TERRITORIO.md`, `ESPECIFICACION_PANTALLAS_FALTANTES.md` y el plan por olas |
| Pedido de la DH | «A partir de ahora las pantallas van diseñadas junto a la entrega de olas.» Revisión recursiva (por escalón del territorio y por paso del ciclo) y heurística (pantalla por pantalla) de lo que falta antes de la Ola 3 |

## 1. La regla nueva y qué pide

**Regla (DH, 19-dic-2026): cada ola se entrega con el diseño de sus pantallas.**

1. Todo paquete que cambia algo que ve una persona trae una **ficha de pantalla** dentro de la especificación de su ola (plantilla en §8). Un paquete sin cambio visible lo declara y dice por qué.
2. El PR adjunta **capturas a 390 px de cada estado** de la ficha: cargando, vacío, pocos datos, error, sin conexión, sin permiso y lleno.
3. El veedor audita la pantalla contra su ficha antes del merge, igual que audita el código (R12).
4. **Diseñar no abre la ventana.** Hasta el go/no-go del 31-ene-2027 se diseña, pero no se monta ninguna pantalla nueva (plan #964, D-AR-6), salvo lo que la DH adelantó. Además, la precisión de la DH a la D-AR-7 deja la barra y las pantallas de la alfa como están hasta el go. Corregir un defecto de una pantalla que ya existe puede entrar antes, como entró el WP-0.1, si la DH lo decide (P-0). Destrabe DH 19-dic-2026: la ventana se levanta por mandato para las pantallas pospuestas, contra sus fichas; lo que abre la ventana es el mandato, no el diseño (nota del ADR-094 en `docs/DECISIONES.md`, `FICHA_RATIFICACION_DESTRABE_PANTALLAS.md`).

Se registra en `docs/DECISIONES.md` y en el §0 del plan por olas. Los textos están en §10.

## 2. Resumen

- **Los siete destinos cargan sin errores de página, pero cuatro defectos cortan el recorrido.** Se corrigen sin pantallas nuevas; si entran antes del go lo decide la DH (P-0):
  - la pantalla se pone en blanco la primera vez que se abre Más;
  - el tercer escalón (distrito o barrio) no abre desde un enlace;
  - el botón «Comparar» no lleva a ningún lado;
  - el vecino lee siglas y mensajes de ingeniería.
- **La escalera todavía no es recursiva.** Cada escalón tiene una pantalla distinta, o ninguna. Un departamento sin activar aparece como si no existiera, y el paraje no existe.
- **El ciclo se corta en «verificar» y en «devolver».** No hay «¿Pasaste por ahí?», ni confirmaciones, ni cierre con confirmaciones, y quien confirma no recibe nada de vuelta.
- **De los 11 componentes de honestidad del mapa de rutas, 1 está hecho, 5 están a medias y 5 sin hacer.** Faltan además 2 que ya pide la Ola 2: cómo se ve una espera y cómo se ve una falla.
- **Seis rutas que el mapa de rutas pone en la Ola 2 no tienen paquete en el plan.** «Más por planos» tampoco: la DH lo dejó para después del go (precisión a la D-AR-7), pero ningún paquete lo hace.
- **Corregí mi especificación de la Ola 2:** decía que la alternativa textual del mapa «sigue paginada», pero hoy no está paginada; paginarla es un cambio visible y lleva ficha. En la misma corrección quedaron ajustadas las aceptaciones del WP-2.1 (subnodo) y del WP-2.2 (dónde va la espera). La copia del Project ya está corregida; la del repo, no.

## 3. Qué hay hoy

Medido a 390 × 844 px con los datos de prueba. «Pantallas de alto» = alto de la página dividido 844.

| Destino | Qué monta | Alto (px) | Pantallas de alto | Objetivos < 44 px | Textos < 14 px |
|---|---|---|---|---|---|
| Inicio | `InicioQueEs`, `InicioNodoPanel` con los avisos y los datos del nodo | 1.573 | 1,9 | 1 | 3 |
| Mapa | `MapaLecturaPanel`, `TerritoriosMap` con la alternativa textual, `FederatedCompareView`, `AtlasTerritorialPanel` | 8.511 | 10,1 | 13 | 5 |
| Mapa con `#nodo/capital` | lo mismo, más `ItinerarioNodoPanel` | 9.399 | 11,1 | 13 | 6 |
| Reportar | `ReportarDestino` (pasos, duplicados cercanos, mis reportes) | 1.156 | 1,4 | 2 | 3 |
| Preguntar | `PreguntarDestino` y `ConsultaAsistente` (cita, abstención, consulta a una persona) | 1.594 | 1,9 | 3 | 3 |
| Más | `MasIndice`, `ShowcaseRecorridoPanel`, `ServicioInformativoPanel`, `ComerciosPanel` con `OfertasPanel`, `CuidadosPanel`, `ProductosOfrecidosPanel` (diferido), `ArtefactosRoot` (A1 a A4), `RelevamientoLecturaPanel`, `AparienciaPanel` | 25.643 | 30,4 | 47 | 107 |
| Portal | `PortalPanel` con `PedidosDPVPanel`, `PatrimonioPublicoPanel`, `MediadoresPanel` | 12.333 | 14,6 | 3 | 68 |

`App.tsx` tiene 56 paneles con carga diferida. 55 se montan solo en el laboratorio; el único del producto es `ProductosOfrecidosPanel`, en Más (H-1).

## 4. Diseñado contra construido

### 4.1 Pantallas ya especificadas

| Especificación | Construido | Sin construir |
|---|---|---|
| `ESPECIFICACION_PANTALLAS_FALTANTES` (F1 a F8) | F1 ingresar desde cualquier pantalla, F2 bandeja de Mi comercio, F4 gestión de pedidos, F5 enlaces `#comercio/:id` y `#lugar/:id`, F6 índice de Más, F7 ofertas | F3 responder consultas (espera A1 y D2), F8 sociales |
| `ESPECIFICACION_PANTALLAS_MODERACION` | — | Cola de moderación M-B |
| `ESPECIFICACION_PANTALLAS_TERRITORIO` (8-dic) | Las 9 pantallas existen de alguna forma | Sus criterios de aceptación no se cumplen: «un extraño no ve siglas», texto ≥ 14 px y objetivos ≥ 44 px (H-5 y H-9) |

Las especificaciones de planificación (paradas, veredas, verticales 3 a 7) y de espacios verdes (ADR-092) son de la Ola 4. No se revisaron acá.

### 4.2 Componentes de honestidad (`MAPA_RUTAS` §6)

| Componente | Estado | Qué hay hoy |
|---|---|---|
| `FuenteYFecha` | Hecho | `DatoConFuente` y `PieDeFuente` (`components/base/`), usados en 26 y 29 archivos, entre ellos Inicio y Mapa |
| `SelectorLugar` y `MigasTerritoriales` | A medias | La franja territorial (`TerritorialNavStrip`): se corta a 390 px y el tercer escalón no abre (H-2, H-7) |
| `Cobertura` | A medias | `DatoConFuente` recibe «con / total» por cifra; no existe la cobertura del escalón («datos de 3 de 19 departamentos») |
| `VacioHonesto` | A medias | `lib/estadosHonestos.ts` (completo, parcial, cero confirmado, sin dato) lo usan 3 componentes; las listas vacías se resuelven pantalla por pantalla |
| `EstadoEnPalabras` | A medias | Solo para reportes (`lib/estadosReporteVecino.ts`: cinco estados con texto y glifo) |
| `Abstencion` | A medias | Solo en `ConsultaAsistente` (Preguntar) |
| `DatoDelNivelSuperior` | Sin hacer | — |
| `PocasConfirmaciones` | Sin hacer | Solo en un panel del laboratorio |
| `PuntoProtegido` | Sin hacer | — |
| `PropuestaNoCompromiso` | Sin hacer | Es de la Ola 4 |
| `OfertaDeclarada` | Sin hacer | Es de la Ola 5 |
| **`Esperando`** (nuevo) | Sin hacer | Lo pide el WP-2.2: «mientras carga, un texto llano, nunca una pantalla vacía» |
| **`FallaEnPalabras`** (nuevo) | Sin hacer | Hoy el vecino lee el mensaje técnico (H-6) |

### 4.3 Laboratorio que quedó en el producto

`MAPA_RUTAS` §7 manda al laboratorio (`lab.html`) la `FederatedCompareView` y el `ShowcaseRecorridoPanel`. El WP-2.4 mudó `#lab`, pero estos dos siguen montados en Mapa y en Más para todos. La comparación federada abre con «02. Comparabilidad sin Homogeneización · Demo Base + PostGIS + R5-UI».

## 5. Hallazgos del recorrido

Gravedad: **alta**, corta una tarea, deja a la persona sin salida o hace fallar un control de la alfa; **media**, confunde o cuesta; **baja**, se nota pero no traba.

| # | Qué pasa | Dónde | Gravedad | Cuándo se arregla |
|---|---|---|---|---|
| H-1 | **La pantalla se pone en blanco** la primera vez que se abre Más, cabecera y barra incluidas. El único límite de espera está en la raíz y no muestra nada (`<Suspense fallback={null}>`, `App.tsx:1017`), y `ProductosOfrecidosPanel` (14 KB comprimido) se carga diferido. Con 2,5 s de retraso: 0 caracteres visibles. Con buena señal dura poco; en un paraje, segundos. Con el WP-2.2 pasaría en cada destino | `App.tsx` | Alta | WP-0.6 |
| H-2 | **El distrito o barrio no abre desde un enlace.** `RE_NODO` (`lib/navegacionIA.ts:43`) no acepta `#nodo/:clave/:sub`; `PATRON_RUTA_TERRITORIAL` de `App.tsx:141` sí. Un enlace compartido abre Inicio sin aviso; desde Inicio, el selector de subnodo cambia la dirección pero no la pantalla. Desde el Mapa anda | `navegacionIA.ts`, `App.tsx` | Alta | WP-0.6. La aceptación del WP-2.1 («cada hash de hoy abre la misma pantalla») lo habría conservado; ya quedó corregida |
| H-3 | **«Comparar» no lleva a ningún lado.** Navega a `#comparar`, que ningún parseo reconoce, y la sección se llama `comparacion-federada`. Desde Inicio no pasa nada; desde el Mapa deja el desplazamiento donde estaba y desmonta el itinerario. Además, `MAPA_RUTAS` §5.1 dice que Mi lugar no compara, y §7 manda esa vista al laboratorio | `TerritorialNavStrip.tsx:251` | Media | Decisión P-1 |
| H-4 | **Un departamento sin activar aparece como clave inexistente.** `#nodo/rawson` dice: «No hay nodo «rawson» en el directorio vivo: la clave pedida en el vínculo se declara, jamás se inventa». Pasa con cualquier departamento sin nodo en la tabla `territorios`, contra la que valida la web (probados: Rawson y Zonda). Es un departamento real de San Juan, todavía sin activar | `ItinerarioNodoPanel.tsx:131` | Media | Ola 3 (WP-3.2, con D-LR-3) |
| H-5 | **Siglas de ingeniería a la vista.** Mapa: «(R15)», «(R5/ADR-036)», «contrato DataSource, ADR-040», ADR-084. Itinerario: «LIC-01/LIC-02: null ≠ 0, jamás puntaje», «vive en A1 — ADR-084». Más: «Demo final (VIG-007)», «ADR-087 + registro EV-153», A1 a A4, hash. Portal: R15, ADR-027, R5, ADR-036. Inicio: «API», «synthetic». Hace fallar el control del protocolo de la alfa («un extraño no ve ninguna sigla»). La compuerta OP-R1 del CI no lo ve: frena solo 7 términos en 3 archivos, y en el chunk solo informa | Mapa, Más, Portal, Inicio; `ci.yml:100` | Alta para la alfa | WP-0.6 |
| H-6 | **Fallas en texto técnico.** Reportar y Preguntar muestran el mensaje del error tal cual, por ejemplo «respuesta malformada de la plataforma» (`lib/artefactoA1.ts:966`). Sin clave, el mapa dice «falta configurar `VITE_GOOGLE_MAPS_API_KEY`» (`TerritoriosMap.tsx:458`), y el paso «ubicación» de Reportar también depende de esa clave (`ReportarDestino.tsx:62`) | Reportar, Preguntar, Mapa | Media | Los textos, en el WP-0.6; el mapa, en el WP-2.5 |
| H-7 | **La franja territorial se corta a 390 px:** «San Juan ▼ › Capital · Expediente · Compar…». Además, «Expediente» hoy abre el itinerario del Mapa, no el expediente | `TerritorialNavStrip` | Media | Ficha de `SelectorLugar` y `MigasTerritoriales` (Ola 2) |
| H-8 | **Pantallas muy largas:** Más ocupa 30 pantallas de teléfono, el Portal 15, el Mapa 10. La alternativa textual lista todos los territorios y capas sin paginar (`TerritoriosMap.tsx:467`). Las fichas de comercio y de patrimonio viven dentro de Más y del Portal | Más, Portal, Mapa | Media | Más por planos (P-3); WP-2.5; Expediente (Ola 3) |
| H-9 | **Objetivos táctiles y textos chicos:** Más tiene 47 objetivos de menos de 44 px y 107 textos de menos de 14 px; el Portal, 68 textos chicos | Más, Portal | Media | Criterio de aceptación de cada ficha |
| H-10 | **Botones con la tipografía del sistema:** falta `button { font: inherit; }`, y el selector «San Juan ▼» sale en Arial | Estilos base | Baja | WP-0.6 |
| H-11 | **Inicio arranca por «¿Qué es DELocalSoy.AR?»** (repetido en el Portal) antes que por el lugar | Inicio | Baja | Mi lugar (WP-3.2) |
| H-12 | **El aviso del modo de prueba usa texto de ingeniería:** «real.DataSource=SyntheticDataSource (VITE_MOCK_API=1)». Solo sale en modo de prueba, que es el que se muestra en las demos | Cabecera | Baja | WP-0.6 |
| H-13 | **Laboratorio en el producto** (§4.3) | Mapa, Más | Media | Decisión P-1 |

## 6. Revisión recursiva

### 6.1 Por escalón

La escalera de lugares del ADR-090 empieza en el departamento. Para quien todavía no eligió lugar, `MAPA_RUTAS` §2 lo manda al Portal («qué cubre y qué no»).

| Escalón | Cómo se llega hoy | Qué ve la persona | Qué falta |
|---|---|---|---|
| San Juan entero (sin lugar elegido) | El Portal, o el selector «San Juan ▼» | El Portal explica qué es la plataforma, pero no dónde está activa. El selector elige un departamento | Que el Portal muestre los 19 departamentos con su estado de activación (P-2) |
| Departamento activo | `#nodo/:clave` | El Mapa, que baja solo hasta el itinerario del nodo (a 3.100 px en Caucete) | Anda, pero no es el expediente de las cinco preguntas, y tiene siglas a la vista (H-5) |
| Departamento sin activar | `#nodo/rawson` | «No hay nodo…» (H-4) | Decir que es un departamento de San Juan todavía sin activar, con su estado (mapeado, con fuente, en activación) y el dato del nivel superior. Depende de D-LR-3 |
| Distrito, localidad o barrio | El selector de la franja, o `#nodo/:clave/:sub` | Desde el Mapa anda; desde otra pantalla o un enlace, abre Inicio (H-2) | Un solo parseo; después, el mismo expediente, con «dato del departamento» cuando no llega al mínimo de 5 |
| Paraje, cuadra o tramo | — | No existe | Depende de D-LR-1 y D-LR-2 (ADR-088) |
| Punto (comercio, lugar patrimonial) | `#comercio/:id`, `#lugar/:id` | La ficha vive dentro de Más o del Portal. El código busca el registro, baja hasta él, le pone el foco y avisa si no existe (con los datos de prueba no hubo registro para verlo) | Ficha propia (`#/comercio/:id`, `#/patrimonio/:id`) con migas hasta su lugar |

**Lectura recursiva.** Hoy cada escalón tiene una pantalla distinta, o ninguna. La hiperlocalidad recursiva (ADR-088) pide lo contrario: **una sola pantalla, el expediente, que se repite igual en cada escalón**, con su cobertura y el dato del nivel superior rotulado cuando hace falta. Ese es el hueco de fondo, y es el corazón de la Ola 3 (WP-3.1 y WP-3.2). La ficha del expediente se diseña una vez y se prueba en cuatro escalones: departamento activo, departamento sin activar, distrito y paraje.

### 6.2 Por paso del ciclo

| Paso | Pantalla de hoy | Estado | Qué falta y dónde |
|---|---|---|---|
| Ver | Inicio, Mapa, Más | Anda, sin las cinco preguntas | Mi lugar y Expediente con «N de M» (WP-3.2) |
| Reportar | Reportar en pasos, con «Sí, me sumo» si hay uno parecido cerca | Anda | Ubicación sin Google (WP-2.5); fallas en palabras (H-6) |
| Verificar | — | Falta | Detalle de señal `#/senal/:id` (WP-3.5) y «¿Pasaste por ahí?» con tres respuestas (WP-3.4) |
| Interpretar | Preguntar: cita o abstención, y consulta a una persona responsable | Anda en un solo lugar | Convergencia en palabras dentro del expediente (WP-3.3) |
| Decidir | Pedidos a organismos (gestión y tablero en el Portal) | Solo pedidos formales | Propuestas y respaldo (Ola 4) |
| Cerrar | El gestor cambia el estado con justificación pública (artefacto A3) | Anda, sin confirmaciones | Cierre con las confirmaciones reunidas junto al botón (WP-3.4, `#/gestion/cierre`) y la bandeja de moderación (M-B) |
| Devolver | Mis reportes: estado en palabras y última justificación. Seguimiento de pedidos | Anda para quien reportó | **Quien confirmó o corroboró no se entera del cierre, y ningún paquete lo cubre** (P-5) |

## 7. Qué falta antes de seguir con la Ola 3

### A. Correcciones de pantallas que ya existen (WP-0.6, propuesto; cuándo entra lo decide la DH en P-0)

1. H-1: un límite de espera por destino, dentro del área de contenido, con un texto llano. La cabecera y la barra quedan.
2. H-2: un solo parseo para `#nodo/:clave` y `#nodo/:clave/:sub`.
3. H-5 y H-12: una prueba de texto visible por destino y la corrección de los textos que encuentre.
4. H-6: fallas en palabras: qué pasó, qué quedó guardado y qué puede hacer la persona.
5. H-10: `button { font: inherit; }`.
6. H-3 y H-13: según lo que decida la DH en P-1.

### B. Fichas de la Ola 2 que faltan (las escribe el veedor, antes de montar)

| Paquete | Ficha |
|---|---|
| WP-2.1 | Tabla «qué abre cada dirección», con el subnodo como cambio deliberado |
| WP-2.2 | `Esperando`: dónde va el límite, el texto y cuánto espera antes de mostrarse |
| WP-2.3a | Espera del selector de residencia en «crear cuenta» con 4G lenta |
| WP-2.5 | Mapa con capas, falla en palabras y alternativa textual paginada por lugar; paso «ubicación» de Reportar sin Google |
| Transversal | `SelectorLugar` y `MigasTerritoriales` a 390 px; `FallaEnPalabras` |
| Sin paquete | Más por planos, y las rutas sin paquete (P-3) |

### C. Fichas de los componentes de honestidad (antes de las pantallas de la Ola 3)

`Cobertura` del escalón, `VacioHonesto` (unifica `estadosHonestos`), `DatoDelNivelSuperior`, `EstadoEnPalabras` (generaliza el de reportes), `PocasConfirmaciones` y `PuntoProtegido`. Los tres que quedan (`Abstencion` como componente, `PropuestaNoCompromiso` y `OfertaDeclarada`) van con las olas 4 a 6.

### D. Fichas de la Ola 3 (después de que la DH ratifique D-LR-1 y D-LR-3)

1. Mi lugar (`#/`), con lugar elegido y sin él.
2. Expediente (`#/territorio/:clave`) con las cinco preguntas (P-4), probado en los cuatro escalones de §6.1.
3. Hijos con su estado de activación, incluidos los departamentos sin activar.
4. Qué pasa: lista con estado en palabras y convergencia.
5. Detalle de señal (`#/senal/:id`) con «¿Pasaste por ahí?».
6. Bandeja de gestión y cierre con confirmaciones.
7. Devolución en Mi cuenta para quien confirmó (P-5).

## 8. Plantilla de ficha de pantalla

```md
### Pantalla: <nombre> (<ruta>)
- Para quién y para qué:
- Cómo se llega (desde dónde, con qué enlace):
- Datos (endpoint y campo; fuente y fecha que se muestran):
- Estados: cargando · vacío honesto · pocos datos (menos de 5) · error · sin conexión · sin permiso · lleno
- Componentes de honestidad que usa:
- Textos visibles, exactos y sin siglas:
- Escalones: qué muestra en departamento activo, departamento sin activar, distrito y paraje (si aplica)
- Paso del ciclo que cubre (ver, reportar, verificar, interpretar, decidir, cerrar, devolver):
- Aceptación: 390 px sin cortes · objetivos ≥ 44 px · texto ≥ 14 px · 0 siglas · alto máximo de N pantallas · teclado y lector de pantalla · peso dentro del presupuesto
- Maqueta (boceto de baja fidelidad):
```

## 9. Preguntas para la DH

| # | Pregunta | Recomendación |
|---|---|---|
| P-0 | La precisión de la DH a la D-AR-7 deja la barra y las pantallas de la alfa como están hasta el go. ¿El WP-0.6 entra igual antes del go, como entró el WP-0.1? | Sí: corrige defectos y no cambia la barra, el orden ni las tareas. La pantalla en blanco, los errores técnicos en Reportar y las siglas son justamente lo que el protocolo de la alfa manda mirar |
| P-1 | ¿El botón «Comparar», la comparación federada y el recorrido de la vitrina se van al laboratorio? | Sí: lo dicen `MAPA_RUTAS` §5.1 y §7, y completa el WP-2.4 |
| P-2 | ¿San Juan entero es un escalón con expediente propio? | No: la escalera del ADR-090 empieza en el departamento. El Portal cumple ese papel con los 19 departamentos y su estado |
| P-3 | Seis rutas que `MAPA_RUTAS` pone en la Ola 2 no tienen paquete: `#/mi`, `#/datos`, `#/datos/auditoria`, `#/gestion`, `#/gestion/fuentes` y `#/gestion/capacidades`. Tampoco «Más por planos», que la DH ya dejó para después del go | Mi cuenta y Más por planos en la Ola 2, después del go, porque ordenan lo que ya existe. La bandeja de gestión, con el cierre en la Ola 3. Datos y libro de sellos, cuando se mude el artefacto A4. Ingestas y capacidades, después del WP-1.8. Todas son pantallas nuevas: van después del 31-ene |
| P-4 | En la Ola 3, ¿el expediente muestra las cinco preguntas aunque «qué se hace» y «qué circula» sean de las olas 4 y 5? | Sí: la misma forma en todo escalón y en toda ola, con «todavía no» honesto donde no hay lectura por lugar |
| P-5 | ¿Se suma al WP-3.4 que quien confirmó reciba el cierre en Mi cuenta? | Sí: sin eso el ciclo no se cierra para el vecino |

## 10. Textos para el repo

**En `docs/DECISIONES.md`**, al final de la celda «Estado» de la fila del ADR-094, con el mismo patrón que el adelanto de la Ola 1 (ruta de CODEOWNERS; lleva `r9-ratificado`):

> Regla DH 19-dic-2026: cada ola se entrega con el diseño de sus pantallas. Todo paquete con cambio visible trae su ficha de pantalla en la especificación de la ola, y el PR adjunta capturas a 390 px de cada estado; el veedor audita la pantalla contra su ficha antes del merge. Diseñar no abre la ventana del plan #964 (`docs/rediseno/INVENTARIO_PANTALLAS_PRE_OLA3.md`).

**En `docs/rediseno/`:**

- `INVENTARIO_PANTALLAS_PRE_OLA3.md`: este documento.
- `PLAN_OLAS_REDISENO_VIBE.md`: la regla en el §0 (punto 5 y renglón 8 del texto de arranque), el WP-0.6 propuesto en el §2 y el renglón «Pantalla» en la plantilla del §5.
- `ESPECIFICACION_OLA2_CARCASA_MAPA.md`: el renglón «Pantallas» de la cabecera y las aceptaciones corregidas del WP-2.1, el WP-2.2 y el WP-2.5.
