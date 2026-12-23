# Arreglos para la alfa: textos, categorías y centros para ratificar

| | |
|---|---|
| Estado | PARA RATIFICAR por la DH. Fusionar el PR que trae este documento lo ratifica |
| Fecha | 23-dic-2026 |
| Origen | Las tres tareas de `docs/operativa/OP-R3-protocolo-alfa.md`, recorridas como vecino de Iglesia, de Caucete y de Capital a 390 px y con la API real (22-dic-2026). Etapa 1 del plan de lanzamiento, #1107 |
| Qué cubre | WP-0.7 a WP-0.14 y el entorno de la alfa (OP-ENV, #944) |
| Qué toca de la alfa | Las tareas 1 y 2. Reportar sigue con tres pasos, en el mismo orden y con los mismos botones; el paso 1 suma una pregunta, el departamento |

Los textos entre « » son literales.

## 1. Qué trababa y qué cambia

| Paquete | Qué pasaba | Qué pasa ahora |
|---|---|---|
| WP-0.7 | La categoría elegida se leía `broken_lamp` | Se lee «Luminaria averiada» |
| WP-0.8 | El sitio arranca en Capital: un reporte hecho en Caucete quedaba en Capital, sin aviso | Reportar pregunta primero el departamento |
| WP-0.9 | 16 departamentos no tenían ninguna categoría, y «Otra» se rechazaba siempre | Hay un piso común de 15 categorías (§3) |
| WP-0.10 | Un texto o una contraseña cortos fallaban al final, con «datos inválidos» | Se avisa en el momento. Cada falla dice qué pasó, qué se guardó y qué hacer |
| WP-0.11 | Un reporte con «264 512 3456» se publicaba con el teléfono a la vista | El servidor no lo guarda y la pantalla explica por qué |
| WP-0.12 | El centro de 16 departamentos era «aproximado»: el de Calingasta estaba a 79 km de Tamberías | El centro es la localidad cabecera (§4) |
| WP-0.13 | Sin clave de Google no había mapa para marcar el punto | Mapa oficial del IGN, sin clave (ficha §8.3 de `FICHAS_PANTALLAS_OLA2_DESTRABADAS.md`) |
| WP-0.14 | En el tema oscuro, el botón principal no se leía (1,38:1) | 12,60:1. Los campos llevan letra de 16 px y 44 px de alto |
| OP-ENV | No había dónde hacer la ronda con la API real | Un Codespace que se arma solo y da un enlace (`.devcontainer/alfa/LEEME.md`) |

## 2. Textos nuevos

Lo que ya está ratificado en las fichas §2.2 (fallas) y §8.3 (paso «Dónde») se usa tal cual y no se repite acá.

**Paso 1, «Qué pasó»**

| Antes | Ahora |
|---|---|
| — | «¿En qué departamento está el problema?» y «Elegí un departamento» |
| — | «Cuando elijas el departamento, acá aparecen sus categorías.» |
| «cargando las categorías del nodo…» | «Cargando las categorías…» |
| «no se pudieron cargar las categorías del nodo — podés escribir la categoría a mano», con un campo de texto que la API rechazaba | «No pudimos cargar las categorías.» y «Reintentar» |
| — | «Este departamento todavía no tiene categorías para reportar.» |
| — | «Cambiar», al lado de la categoría elegida |
| «elegí la categoría y contanos qué pasó para continuar» | Lo primero que falte: «Elegí el departamento para poder seguir.», «Elegí la categoría para poder seguir.», «Contanos qué pasó para poder seguir.» o «Contanos un poco más: hacen falta al menos 10 letras.» |

**Paso 2, «Dónde»: lo que la ficha §8.3 no trae**

- «No pudimos mostrar el mapa ni leer tu ubicación. Podés escribir el punto a mano.»
- «Ese punto queda fuera de San Juan. Elegí uno dentro de la provincia.»
- «Cargando el mapa…»
- «Usá dos dedos para mover el mapa.»
- «Las flechas mueven el punto. Con + y − se acerca o se aleja el mapa.» (solo al usar el teclado)
- «Mapa de fondo: Argenmap, del Instituto Geográfico Nacional, con datos de OpenStreetMap.»
- Para el lector de pantalla: «Mapa para elegir el punto», «Acercar» y «Alejar».

**Paso 3 y envío**

- «lugar: {departamento} · punto público elegido», en vez de la clave del nodo y las coordenadas.
- Con un dato personal en el texto: «Tu reporte no se envió.», «Lo que escribiste parece tener un dato personal: un correo, un teléfono, un DNI o un CUIT. Sacalo y envialo de nuevo.» y «Volver a escribir».

**Cuenta**

- «Al menos 8 letras, números o signos.»
- «Elegí una contraseña más larga: al menos 8 letras, números o signos.»
- «Hiciste muchos intentos seguidos. Esperá unos minutos y probá de nuevo.»
- Los demás avisos son los de «Ingresar», que ya estaban: una sola redacción.

**Estado del reporte y «Mis reportes»**

- La fecha se lee «23 de diciembre de 2026», en hora de San Juan. Antes era la fecha UTC: desde las nueve de la noche mostraba el día siguiente.
- El lugar se lee por su nombre, «Caucete», y no como «nodo caucete».
- Si falta el dato: «cargando la categoría…», «no se pudo cargar la categoría», «categoría sin nombre» o «día sin dato».

## 3. Piso común de categorías

Catorce nombres ya estaban ratificados en un departamento y se copian tal cual. El único nuevo es «Otro problema», que además deja ver qué categorías faltan.

| Categoría | De dónde sale |
|---|---|
| Luminaria averiada | Capital |
| Iluminación insuficiente | Capital |
| Vereda dañada | Capital y Caucete |
| Vereda obstruida o intransitable | Capital |
| Falta rampa de accesibilidad | Capital y Caucete |
| Cruce peatonal inseguro | Capital |
| Árbol en riesgo | Capital |
| Mobiliario público dañado | Capital |
| Acequia o canal obstruido | Caucete |
| Calle urbana deteriorada (baches, fisuras) | Iglesia |
| Camino rural dañado | Iglesia |
| Microbasural o residuos abandonados | Iglesia |
| Agua potable: corte, calidad o presión | Iglesia |
| Cloacas o drenaje: desborde o desagüe tapado | Iglesia |
| Otro problema | Nueva |

- Los 16 departamentos que no tenían ninguna reciben las 15.
- Capital pasa de 13 a 18. No recibe «Camino rural dañado».
- Caucete pasa de 17 a 27. No recibe «Mobiliario público dañado» ni «Agua potable», porque ya tiene «Espacio público dañado» y «Problema de calidad de agua».
- Iglesia pasa de 52 a 53: solo «Otro problema».

## 4. Centro de cada departamento

El criterio es el que la DH ya ratificó para Caucete (#145) y para Iglesia (21-dic-2026): el punto oficial de Georef de la localidad cabecera, que ya estaba cargado. Capital, Caucete e Iglesia no cambian.

| Departamento | Cabecera | Se corrió |
|---|---|---|
| 25 de Mayo | Villa Santa Rosa | 39,0 km |
| 9 de Julio | Villa Nueve de Julio | 27,4 km |
| Albardón | Villa Albardón | 3,4 km |
| Angaco | Villa El Salvador | 7,2 km |
| Calingasta | Tamberías | 78,8 km |
| Chimbas | Chimbas | 0,4 km |
| Jáchal | San José de Jáchal | 0,4 km |
| Pocito | Villa Aberastain | 2,7 km |
| Rawson | Villa Krause | 10,7 km |
| Rivadavia | Rivadavia | 1,6 km |
| San Martín | Villa San Martín | 9,1 km |
| Santa Lucía | Santa Lucía | 2,1 km |
| Sarmiento | Villa Media Agua | 14,3 km |
| Ullum | Villa Ibáñez | 17,5 km |
| Valle Fértil | Villa San Agustín | 10,4 km |
| Zonda | Villa Basilio Nievas | 0,1 km |

San Martín no tiene una cabecera clara: el catálogo habla de «localidades de igual jerarquía». Se usa la que lleva el nombre del departamento; no la vuelve más importante que las otras.

## 5. Lo que se vio y queda afuera

- Una cuenta de visitante puede enviar reportes. La regla de permisos (`apps/api/src/lib/autorizacion.ts`) y la ficha §2.2 dicen que solo mira.
- La palabra «nodo» sigue a la vista en la cuenta («Tu nodo»), en el paso 3 («cargando reportes del nodo…») y al recibir el reporte («la moderación del nodo»). La alfa va a mostrar si molesta.
- El código de la categoría todavía se ve en paneles que no son del vecino: `A1VecinoCiudadano`, `A3GestorAdmin`, `A4AuditorDatosAbiertos`, `NodoCapitalDashboard`, `InfraestructuraMovilidadPanel` y `VialidadMovilidadPanel`.
- Nadie comprueba que el punto caiga dentro del departamento elegido: no hay polígonos cargados. La pantalla solo frena los puntos fuera de San Juan; el servidor los acepta.
- Seis archivos de rutas de la API tienen escrita a mano la lista de tres departamentos: `apoyoLaboral`, `comercios`, `comision`, `cuidados`, `reciprocidad` y `tallerTransito`.
- No se puede recuperar la contraseña ni borrar la cuenta (ola 8, #1116).
