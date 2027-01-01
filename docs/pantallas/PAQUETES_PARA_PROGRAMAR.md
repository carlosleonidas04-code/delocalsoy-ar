# Paquetes para programar: qué pantallas van en cada uno

Estado: RATIFICADO por la DH el 25-dic-2026, con los 14 paquetes nuevos y el reparto de pantallas (#1149). Ordena las 357 pantallas del [lienzo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP) en los paquetes del tablero del plan, en el orden ratificado. Donde una pantalla no tenía paquete, el paquete nuevo queda marcado «nuevo». No cambia ningún texto de las fichas ni el estado de ningún paquete: el tablero lo cambia la DH.

Fuentes: el tablero de paquetes del [plan integral](https://claude.ai/artifact/7tfhr3sqGfcQLja8Rfg9RU) (24-dic-2026: 113 paquetes, 42 hechos), `../rediseno/FICHA_RATIFICACION_DESTRABE_PANTALLAS.md` §3 (orden de la Ola 2, ratificado el 20-dic-2026), `../rediseno/PLAN_OLAS_REDISENO_VIBE.md` §4, `../rediseno/ESPECIFICACION_OLA3_EXPEDIENTE.md` §7, `../mercado/ADR-095_MERCADO_ABIERTO_Y_PAGO_DIRECTO.md` §6 y §10 a §13, la especificación del 5.7 (PR #1151, sin firmar) y el encabezado de cada ficha.

## En corto

- Las 384 pantallas tienen paquete: 15 ya están programadas, 255 van en paquetes del tablero (o en el 5.19, que suma el PR #1153) y 114 en 19 paquetes nuevos (§7). El 4.8 quedó ratificado el 26-dic (ADR-098). El 4.9, el 5.24, el 5.25 y el 5.26, con las 27 pantallas de la tarde del 26-dic, esperan la firma de la DH.
- El 1-ene-2027 la DH aprobó tres vidrieras (ropa, inmuebles y turismo, 10 pantallas): son los paquetes 5.27, 5.28 y 5.29. Ese mismo día pidió sumar la marca, la búsqueda de inmuebles por barrio y paraje, y el turismo unido a las fichas del lugar y a los eventos: son dos pantallas más, 286 y 287, en el 5.29. Con ellas son 396 pantallas, todas con paquete.
- **Ahora**, en el orden ratificado: 2.13, 2.9 y 2.15. El 2.12 se fusionó hoy (#1150). No más de dos PR de pantalla abiertos a la vez.
- **Desde el 25-dic-2026**, por pedido de la DH («Continuemos programando las olas», «Si adelantado mercado para ahora»): la Ola 3, que ya tiene sus siete reglas, las cuentas de la Ola 8 que no esperan un gasto y, en el mercado, 5.7, 5.13, 5.9 y 5.12, en ese orden (especificación del 5.7, en main).
- **Del 22-mar al 16-may-2027**: el resto de la Ola 3, y se construyen la 4, la 5 y la 6.
- **Después de abrir** (2-ago-2027): 5.6, 5.14, 5.15, 5.16, 5.18 y tres de los nuevos: Organizaciones, Dar y reusar, y Trabajo y estudio.
- Tres paquetes dicen «Espera una decisión» y la DH ya decidió el 24-dic: el 4.3 (presenta quien armó la propuesta), y el 5.1 y el 5.4 (D-MA-34 y 35, en main desde el #1151). El tablero lo cambia la DH.
- Las dos decisiones de la DH del 24-dic sobre el mercado, avisos al teléfono y preguntas a la vista, son los paquetes 5.19 y 5.20 del PR #1153: van para abrir. La parte de adentro de los avisos va con el 5.7.
- El 1-ene-2027, a la tarde, la DH pidió el almacén digital, las vidrieras por rubro y más ayuda para la gestión del comercio: 24 pantallas, en los paquetes 5.30, 5.31 y 5.32 (nuevos, propuestos). La DH sumó florería y kiosco ese mismo día (D-MA-37); la vinoteca espera.
- Una cosa del orden que no estaba escrita: los referentes (3.9) van antes de Decidir juntos y de Organizaciones, que los necesitan.
- **La barra de abajo no se toca al programar otra pantalla.** Desde el 1-ene-2027 el lienzo muestra en las 435 pantallas una barra nueva, PROPUESTA, con Reportar fuera de la cabecera. Cada paquete deja la barra y la cabecera que ya están en el código. La nueva va entera en su propio PR (`FICHA_BARRA_INFERIOR_Y_MAS.md`).

## 1. Cómo se lee

- Cada paquete dice su estado en el tablero, qué espera y sus pantallas. Cada pantalla va con el título de su ficha, la ficha donde está y su nombre en el lienzo: el dibujo se abre con `#artboard-<nombre>`.
- Las fichas son `FICHAS_PANTALLAS_<NOMBRE>.md` de esta carpeta: «Mercado» es `FICHAS_PANTALLAS_MERCADO.md`, «Planificación, comunes» es `FICHAS_PANTALLAS_PLANIFICACION_COMUNES.md`, y así. Las pantallas anteriores a esta carpeta tienen su ficha en «P0» (`ESPECIFICACION_PANTALLAS_P0_vecino.md` §3), «Ola 2» (`../rediseno/FICHAS_PANTALLAS_OLA2_DESTRABADAS.md`), «Ola 3» (`../rediseno/ESPECIFICACION_OLA3_EXPEDIENTE.md` §6) y «Preguntar» (`ESPECIFICACION_PANTALLAS_PREGUNTAR_COMERCIO.md`).
- Lo que necesita cada pantalla del servidor está en la sección 3 de su ficha, «Qué falta antes de programarlas».
- «Reparto propuesto» quiere decir que el paquete está en el tablero pero ninguna ficha decía qué pantallas lleva: el reparto es mío.
- «También toca» son pantallas de otro paquete a las que este les suma una parte. «Por dibujar» es lo que falta dibujar para ese paquete (§8).
- Un paquete grande va en partes, un PR por parte, como el 0.6 y el 1.3.

## 2. Ya programadas

**P0 · Recorrido de la alfa: reportar en tres pasos, crear cuenta y estado.** En main desde antes del plan (PR #905), con los arreglos de 0.1 y de 0.7 a 0.14.

- «Reportar · Qué pasó» · P0 · `Main`
- «Reportar · Dónde» · P0 · `alfa-2-donde`
- «Reportar · Revisar» · P0 · `alfa-3-revisar`
- «Crear cuenta · ¿Dónde vivís?» · P0 · `alfa-4-cuenta`
- «Mi reporte · Estado» · P0 · `alfa-5-estado`

**0.6·1 y 0.6·4 · Esperando y Falla en palabras.**

- «Esperando (más de 20 s)» · Ola 2 §2.1 · `ola2-esperando`
- «Falla en palabras» · Ola 2 §2.2 · `ola2-falla`

**0.6·7 · Comparar (PR #1132).**

- «Dos lugares, la misma lectura» · Expediente del lugar · `ola2-comparar`

**2.16 · Selector de lugar (PR #1132).**

- «Selector de lugar» · Ola 2 §7 · `ola2-selector`

**2.5 · Mapa con Argenmap y la lista en texto (PR #1135).**

- «Mapa» · Ola 2 §8.1 · `ola2-mapa`
- «Los lugares, en lista» · Expediente del lugar · `ola2-lista`

**2.10 · Datos abiertos y fuentes (PR #1139).**

- «Datos abiertos» · Ola 2 §10 · `ola2-datos`

**2.11 · Libro de sellos (PR #1148).**

- «Libro de sellos» · Expediente del lugar · `ola2-sellos`

**2.12 · Bandeja de gestión (PR #1150, fusionado el 24-dic).**

- «Gestión · Pendientes» · Cuenta y gestión · `ola2-gestion-lista`
- «Gestión · Decidir con motivo público» · Cuenta y gestión · `ola2-gestion-decision`

Comparar, la lista y el Libro de sellos se programaron con las fichas de `../rediseno/`. Las de `FICHAS_PANTALLAS_EXPEDIENTE_DEL_LUGAR.md` son posteriores y valen donde difieren: el 2.19 propone un PR chico para ponerlas al día.

## 3. Ahora, hasta el 31-ene-2027

Es el orden de la tanda 3 ratificada, sin el 2.12, que ya se fusionó. Lo programa el hilo del plan. Cada uno se abre cuando el anterior está ratificado o descartado.

### 2.13 · Cargas de datos (`#/gestion/fuentes`)

**Estado:** Sigue. Es el próximo: el cambio ya está armado y se abre ahora que se fusionó el #1150.

- «Gestión · Cargas de datos» · Cuenta y gestión · `ola2-cargas`

### 2.9 · Mi cuenta (`#/mi`)

**Estado:** Sigue. Va después del 2.13, también armado.

- «Mi cuenta» · Cuenta y gestión · `ola2-micuenta`

### 2.15 · Más, ordenado por planos

**Estado:** Sigue. «Herramientas por rol» entra acá porque Más la abre (reparto propuesto): muestra solo las herramientas que ya existen y suma cada una con su paquete.

- «Más, ordenado por planos» · Expediente del lugar · `ola2-mas`
- «Herramientas por rol» · Roles · `rol-inicio`

## 4. Desde el 1-feb-2027 (etapa 2, hasta el 21-mar)

El plan pone acá el resto de la Ola 2, las olas 7 y 8 y el comienzo de la 3. El tablero adelanta al 1-feb el 5.7, el 5.9, el 5.12 y el 5.13. Su orden (5.7, después 5.13, 5.9 en paralelo y 5.12) está en la especificación del 5.7, §12, en main desde el #1151.

**Ola 2, el resto**

### 2.14 · Funciones por lugar (`#/gestion/capacidades`)

**Estado:** Sigue. Espera el 1.8, que espera la D-AR-5.

- «Gestión · Funciones por lugar» · Cuenta y gestión · `ola2-funciones`

### 2.17 · Lo básico: bienvenida, ayuda y cómo se ve (nuevo)

**Estado:** Nuevo, ratificado por la DH el 25-dic-2026 (#1149). No necesita servidor nuevo: la lectura fácil ya tiene su ruta. Va después del 2.15, que las abre desde Más. «Cómo se ve» reemplaza la opción «Apariencia» de Mi cuenta (2.9) y trae los tres temas de color, «Mucho contraste» incluido, para toda la web.

- «Bienvenida» · Lo básico · `ola2-bienvenida`
- «Ayuda» · Lo básico · `ola2-ayuda`
- «Cómo se ve» · Lo básico · `ola2-accesibilidad`

### 2.18 · Comprobar un registro (nuevo)

**Estado:** Nuevo, ratificado por la DH el 25-dic-2026 (#1149). Va después del 2.11. Necesita las rutas para seguir algo por su código y buscar un sello por su huella. La parte del rol de auditoría espera que ese rol exista en el servidor.

- «Comprobar un registro» · Roles · `rol-auditoria`

### 2.19 · Poner al día lo ya programado con sus fichas nuevas (nuevo)

**Estado:** Nuevo, ratificado por la DH el 25-dic-2026 (#1149). Comparar, la lista y el Libro de sellos se programaron con `../rediseno/FICHAS_PANTALLAS_OLA2_DESTRABADAS.md` §8.2, §8.4 y §11. Sus fichas de `FICHAS_PANTALLAS_EXPEDIENTE_DEL_LUGAR.md` son del 23-dic y valen donde difieren. Un PR chico que compare y corrija lo que no coincida, sin pantallas nuevas.

- **También toca:** «Dos lugares, la misma lectura» (`ola2-comparar`, del 0.6·7), «Los lugares, en lista» (`ola2-lista`, del 2.5), «Libro de sellos» (`ola2-sellos`, del 2.11).

**Ola 8 y Ola 7, las cuentas (las programa Claude)**

### 8.1 · Sesión que se renueva

**Estado:** Programados la sesión que se renueva (ADR-097, #1175) y «Ingresar», «Entrar con código» y «Activar el segundo paso», que es una pantalla propia, `#/mi/segundo-paso` (#1185). «Olvidé mi contraseña» ya lleva al 8.3. «Recuperar una cuenta» también, `#/gestion/cuentas` (EV-371). Falta el aviso de un teléfono nuevo. Lo programa Claude.

- «Ingresar» · Cuenta y gestión · `ola2-ingresar`
- «Entrar con código» · Cuenta y gestión · `ola2-codigo`
- «Activar el segundo paso» · Cuenta y gestión · `ola2-segundopaso`
- «Recuperar una cuenta» · Roles · `rol-cuenta`

### 8.3 · Recuperar la contraseña

**Estado:** Programadas las dos, `#/recuperar` y `#/clave-nueva/…`, con el correo saliente del 8.2 (EV-367). Los correos salen cuando se contrate un proveedor. Lo programa Claude.

- «Recuperar la contraseña» · Cuenta y gestión · `ola2-clave`
- «Elegir una contraseña nueva» · Cuenta y gestión · `ola2-clavenueva`

### 8.4 · Borrar y corregir la cuenta

**Estado:** Programadas las dos, `#/mi/corregir` y `#/mi/borrar` (#1188). Cambiar el correo y «No me acuerdo de la de ahora», también (EV-367). Falta la casilla «En algo que escribí puede haber datos míos»: necesita una lista donde moderación atienda el pedido. Lo programa Claude.

- «Corregir mis datos» · Cuenta y gestión · `ola2-corregir`
- «Borrar mi cuenta» · Cuenta y gestión · `ola2-borrar`

### 8.5 · Política, términos y edad mínima

**Estado:** Espera una decisión. Los textos los redacta Claude y los firma la DH. Los plazos de borrado los confirman el abogado y el contador.

- «Privacidad y condiciones» · Lo básico · `ola2-privacidad`

### 7.6 · Vigilancia

**Estado:** Sigue. Reparto propuesto, con el 8.6, como dice el ADR-095 para la D-MA-25: el registro de incidentes y la cuenta de 72 horas.

- «Incidentes con datos» · Roles · `rol-incidente`

**Ola 5, desde el 1-feb (las programa Vibe)**

### 5.7 · Titular, CUIT y cuenta de cobro comprobados

**Estado:** Sigue. Empieza el 1-feb. Su especificación, en cinco partes (A a E), está en main desde el #1151: `../mercado/ESPECIFICACION_5_7_TITULAR_Y_CUENTA_DE_COBRO.md`. Lo programa Vibe.

- «Es mi comercio» · Mi comercio · `ola5-reclamar`
- «Datos de quien vende» · Mercado · `ola5-quienvende`
- «Comprobar titulares» · Roles · `rol-titulares`
- «Mi cuenta para cobrar» · Mi comercio · `ola5-cuentacobro`
- «Cerrar o pasar el comercio» · Mi comercio · `ola5-cerrar`
- «Qué te falta para vender» · Comercio, apertura · `ola5-faltavender`
- «Recibir un comercio» · Comercio, apertura · `ola5-recibircomercio`
- «Mis datos de quien vende» · Comercio, apertura · `ola5-misdatos`

### 5.19 · Avisos: adentro y en el teléfono

**Estado:** Propuesto en el PR #1153. Espera la firma de la DH y es para abrir. La parte de adentro se programa con el 5.7, que ya deja avisos, y le sirve también al 5.13. La del teléfono la eligió la DH el 24-dic para quien vende «y también para quien compra» (D-MA-38) y va antes de abrir.

- «Avisos para mí» · Lo básico · `ola2-avisos`
- «Qué avisos veo» · Lo básico · `ola2-avisoselegir`
- «Avisos en este teléfono» · Comercio, apertura · `ola5-avisostel`

### 5.1 · Comercios en los 19 departamentos

**Estado:** Espera una decisión. La DH la decidió el 24-dic (ADR-095, D-MA-34, en main desde el #1151): el tablero todavía dice «Espera una decisión». Es un cambio de contrato y puede ir junto con el 5.7.

- «Sumar un comercio o un oficio» · Mi comercio · `ola5-sumar`

### 5.13 · Frenos contra el fraude

**Estado:** Sigue. Va después de las partes A y B del 5.7. Las pantallas las nombra su especificación, en el PR #1153, que espera la firma de la DH. «Avisar que algo está mal» y «Pedir otra revisión» sirven para todo lo publicado, no solo para el mercado: necesitan al menos dos personas que moderen en cada lugar (8.7).

- «Frenar los pedidos de un lugar» · Roles · `rol-freno`
- «Bloquear» · Mercado · `ola5-bloquear`
- «Ofertas frenadas» · Roles · `rol-ofertas`
- «Avisar que algo está mal» · Lo básico · `ola2-denunciar`
- «Pedir otra revisión» · Lo básico · `ola2-otrarevision`
- «Avisos y segundas revisiones» · Roles · `rol-denuncias`
- «Mi comercio está frenado» · Comercio, apertura · `ola5-frenado`

### 5.9 · Fotos

**Estado:** Sigue. Su pantalla propia es «Fotos nuevas», para quien modera. Lo demás es el botón de la foto de «Cargar una oferta», las fotos de «Un producto» y de «La vidriera de un comercio», y el QR de «Mi cuenta para cobrar». Puede ir en paralelo. Su especificación está en main (#1166, firmada el 25-dic). Necesita saber el servidor (11-ene).

- «Fotos nuevas» · Roles · `rol-fotos`
- **También toca:** «Cargar una oferta» (`ola5-oferta`, del 5.8), «Un producto» (`ola5-producto`, del 5.10), «La vidriera de un comercio» (`ola5-comercio`, del 5.10), «Mi cuenta para cobrar» (`ola5-cuentacobro`, del 5.7).

### 5.12 · Lo legal en pantalla

**Estado:** Sigue. Reparto propuesto. Usa «Datos de quien vende» del 5.7. Necesita la revisión del abogado (15-feb) y su especificación.

- «Botón de arrepentimiento» · Mercado · `ola5-arrepentirme`
- «Revisá tu pedido» · Mercado · `ola5-revisar`
- «Tu copia del pedido» · Mercado · `ola5-copia`
- «Cómo funciona el mercado» · Mercado · `ola5-comofunciona`
- «Ponerme en regla» · Mi comercio · `ola5-enregla`

**Ola 3, el comienzo**

### 3.1 · Lectura de cada lugar

**Estado:** Programado (PR #1179, FUSIONADO el 26-dic-2026), junto con el 1.7. Servidor, sin pantallas. D-O3-1 a 3 están ratificadas (25-dic-2026). El 1.5 y el 1.6 ya están hechos.

### 3.2 · Mi lugar y Expediente

**Estado:** Programado (PR #1179, FUSIONADO el 26-dic-2026). «Qué se hace» y «Qué circula» no se muestran hasta sus paquetes (4.2 y 5.3).

- «Mi lugar» · Ola 3 F-1 · `ola3-milugar`
- «Mi lugar · sin lugar elegido» · Ola 3 F-1 · `ola3-sinlugar`
- «Un departamento con datos · resumen» · Expediente del lugar · `ola3-capital`
- «Expediente · departamento sin activar» · Expediente del lugar · `ola3-expediente`
- «Un paraje» · Expediente del lugar · `ola3-paraje`
- «Qué hay» · Expediente del lugar · `ola3-quehay`
- «Quién lo cuida» · Expediente del lugar · `ola3-quiencuida`
- «Dónde está la plataforma» · Ola 3 F-8 · `ola3-donde`

## 5. Del 22-mar al 16-may-2027 (etapa 3)

Durante la primera beta se termina la Ola 3 y se construyen la 4, la 5 y la 6 (las programa Vibe sobre especificaciones de Claude). Se usan en la segunda beta. El orden dentro de cada ola sigue las dependencias que dice cada paquete.

**Ola 3, el resto**

### 3.3 · Qué pasa en cada lugar

**Estado:** Programado (PR #1179, FUSIONADO el 26-dic-2026).

- «Qué pasa» · Expediente del lugar · `ola3-quepasa`

### 3.5 · Detalle del reporte

**Estado:** Programado (PR #1179, FUSIONADO el 26-dic-2026). «¿Pasaste por ahí?» va en el mismo dibujo y llega con el 3.4a.

- «Detalle del reporte · ¿Pasaste por ahí?» · Ola 3 F-4 y F-5 · `ola3-detalle`

### 3.4a · «¿Pasaste por ahí?», sin fotos

**Estado:** Programado (PR #1182, FUSIONADO el 26-dic-2026). D-O3-4 a 6 están ratificadas (25-dic-2026). Suma el bloque «¿Pasaste por ahí?» del detalle y «Reportes que seguís» en Mi cuenta.

- «Gestión · Cierre con confirmaciones» · Ola 3 F-6 · `ola3-cierre`
- **También toca:** «Detalle del reporte · ¿Pasaste por ahí?» (`ola3-detalle`, del 3.5), «Mi cuenta» (`ola2-micuenta`, del 2.9).

### 3.4b · Fotos de «Se arregló»

**Estado:** Espera el 7.10 (guardado de fotos) y su gasto. D-O3-7 está ratificada (25-dic-2026). Suma la foto al bloque del detalle.

- **También toca:** «Detalle del reporte · ¿Pasaste por ahí?» (`ola3-detalle`, del 3.5).

### 3.6 · Reportes en formato abierto para la Capital

**Estado:** Programado (#1191): `/api/georeport/v2`. Servidor, sin pantallas. Queda abierto quién lo recibe en la Capital (D-AR-11).

### 3.7 · Portal: portada y tableros públicos (nuevo)

**Estado:** Programado en dos partes: la A (PR #1192, EV-341), las 8 pantallas que solo se leen, `#portal` y `#/portal/…`; y la B (PR #1194, EV-343), «Patrimonio», «Publicar un aviso» y «Cuidar el patrimonio». La portada usa «Dónde está la plataforma». Los avisos, el patrimonio y la salud ya tienen sus rutas. Sismos dice «Sin dato» hasta tener una fuente. Obras va con veredas (4.4), los pedidos con el 4.3 y las prácticas con el 5.23.

- «Portal · portada» · Portal · `portal-inicio`
- «Qué cubre y qué no» · Portal · `portal-cubre`
- «Tableros públicos» · Portal · `portal-tableros`
- «Avisos» · Portal · `portal-avisos`
- «Un aviso» · Portal · `portal-aviso`
- «Publicar un aviso» · Roles · `rol-aviso`
- «Patrimonio» · Portal · `portal-patrimonio`
- «Cuidar el patrimonio» · Roles · `rol-patrimonio`
- «Salud» · Portal · `portal-salud`
- «Sismos» · Portal · `portal-sismos`
- «Transparencia» · Portal · `portal-transparencia`

### 3.8 · Un lugar público y sumar uno que falta (nuevo)

**Estado:** Programado (EV-346, #1197): `#/que-hay/…` y `#/territorio/…/sumar`, que se abren desde «Qué hay». Lo que cuentan los vecinos se revisa en Gestión, en «Datos de lugares». Faltan los reportes de ese lugar exacto y las propuestas (ola 4).

- «Un lugar público» · Expediente del lugar · `lugar-publico`
- «Sumar un lugar que falta» · Expediente del lugar · `lugar-proponer`

### 3.9 · Referentes del lugar (nuevo)

**Estado:** Programado (EV-348, #1199, espera la firma): `#/gestion/referentes`, desde Gestión, y `#/mi/confirmo`, desde Mi cuenta. Una cuenta se une con un código que da la administración. Por ahora se confirman organizaciones; los votos llegan con el 4.7 y las convocatorias con el 5.6. Falta cómo termina alguien de ser referente.

- «Proponer y ratificar referentes» · Roles · `rol-referentes`
- «Lo que confirma un referente» · Roles · `rol-referente`

### 3.10 · Murales y arte del lugar (nuevo)

**Estado:** Programado (EV-360, #1215, en main desde el 1-ene-2027): `#/murales/:lugar`, desde «Qué hay», la capa «Murales» del mapa, `#/mi/murales` desde Más y `#/gestion/murales` desde Gestión. Faltan la fecha en que se pintó (la ficha no dice dónde se pregunta) y los enlaces a pantallas que no existen: «Avisos para mí», los oficios y reportar carteles.

- «Murales y arte» · Murales · `mur-lista`
- «Un mural» · Murales · `mur-ficha`
- «Sumar un mural» · Murales · `mur-sumar`
- «Es mi mural» · Murales · `mur-reclamar`
- «Mis murales» · Murales · `mur-mio`
- «Comprobar murales y artistas» · Murales · `rol-murales`

**Ola 4, planificación**

### 4.1 · Relevar paradas

**Estado:** Espera una decisión. Espera la D-PL-2 (fuente del listado de paradas), pero el diseño no depende de ella: arranca con el relevamiento propio. Reparto propuesto entre 4.1, 4.2 y 4.3. Las rutas están en `PEDIDO_COLA_SERVIDOR_PLANIFICACION.md`.

- «Planificación del lugar» · Planificación, comunes · `ola4-hub`
- «P1 · Ficha de la parada» · Paradas · `o4-p1-main`
- «P2 · Estados de la ficha» · Paradas · `o4-p2-estados`
- «P3 · Reportar en una parada» · Paradas · `o4-p3-reportar`
- «P4 · Confirmar la parada» · Paradas · `o4-p4-confirmar`
- «G1 · Reportes de un punto» · Planificación, comunes · `o4-g1-reportes`
- «G2 · Lo que seguís» · Planificación, comunes · `o4-g2-seguis`
- «E9 · Reporte con riesgo ahora» · Planificación, comunes · `ola4-riesgo`

### 4.2 · Propuestas con respaldo de 3 vecinos

**Estado:** Sigue. Va después del 4.1. Ninguna solución se puede presentar hasta que cada municipio designe a quien revisa (G8).

- «P5 · Ficha de intervención» · Paradas · `o4-p5-intervencion`
- «P6a · Armar, paso 1: problema» · Paradas · `o4-p6a-problema`
- «P6b · Armar, paso 2: evidencia» · Paradas · `o4-p6b-evidencia`
- «P6c · Armar, paso 3: opción» · Paradas · `o4-p6c-opcion`
- «P6 · Armar, paso 4: por qué» · Paradas · `o4-p6-armarpropuesta`
- «P7 · Propuesta publicada» · Paradas · `o4-p7-propuesta`
- «P8 · Comparar propuestas» · Paradas · `o4-p8-comparar`
- «P11 · Borrador con ayuda de inteligencia artificial» · Paradas · `o4-p11-borradoria`
- «P13 · Revisar una propuesta» · Paradas · `o4-p13-revisarpropuesta`
- «G5 · Propuestas de este lugar» · Planificación, comunes · `o4-g5-propuestas`
- «G6 · Una propuesta publicada» · Planificación, comunes · `o4-g6-propuesta`
- «G7 · Qué se puede proponer» · Planificación, comunes · `o4-g7-catalogo`
- «G8 · Revisar una solución» · Planificación, comunes · `o4-g8-revisarficha`
- «Qué se hace» · Expediente del lugar · `ola4-sehace`

### 4.3 · Envío al organismo y seguimiento

**Estado:** Espera una decisión. Esperaba quién eleva (D-PL-15). La DH lo decidió el 24-dic: presenta quien armó la propuesta, después de la revisión. El tablero todavía dice «Espera una decisión».

- «P9 · Seguimiento» · Paradas · `o4-p9-seguimiento`
- «P10 · Verificar en el lugar» · Paradas · `o4-p10-verificar`
- «P12 · Revisión y elevación» · Paradas · `o4-p12-revision`
- «G3 · Aceptar una verificación» · Planificación, comunes · `o4-g3-aceptar`
- «G4 · Registrar qué pasó» · Planificación, comunes · `o4-g4-registrar`
- «Pedidos a organismos» · Portal · `portal-pedidos`
- «Registrar pedidos a organismos» · Roles · `rol-pedidos`

### 4.4 · Veredas, sombra, luminarias y espacios verdes

**Estado:** Sigue. Un PR por tema, después del 4.2. Cada tema repite el recorrido de las paradas.

- **Parte «veredas»** (13 pantallas):
  - «V1 · Ficha del tramo de vereda» · Veredas · `o4-v1-tramo`
  - «V2 · Recorrido y cobertura» · Veredas · `o4-v2-recorrido`
  - «V3 · Reportar en un tramo» · Veredas · `o4-v3-reportartramo`
  - «V4 · Elegir tramo en una esquina» · Veredas · `o4-v4-elegirtramo`
  - «V5 · Ficha: rampa o vado en esquina» · Veredas · `o4-v5-rampa`
  - «V6a · Armar una propuesta, paso 1: problema y lugar» · Veredas · `o4-v6a-problema`
  - «V6b · Armar una propuesta, paso 2: evidencia» · Veredas · `o4-v6b-evidencia`
  - «V6c · Armar una propuesta, paso 3: opción» · Veredas · `o4-v6c-opcion`
  - «V6 · Armar una propuesta, paso 4: por qué» · Veredas · `o4-v6-propuestatramos`
  - «V7 · Propuesta publicada» · Veredas · `o4-v7-propuestavereda`
  - «V8 · Reporte que apunta a personas» · Veredas · `o4-v8-rechazo`
  - «V9 · Reportes de un tramo» · Veredas · `o4-v9-reportes`
  - «Obras y movilidad» · Portal · `portal-obras`
- **Parte «sombra y arbolado»** (9 pantallas):
  - «S1 · Sombra y arbolado del tramo» · Sombra y luz · `o4-s1-sombra`
  - «S2 · Ficha del árbol público» · Sombra y luz · `o4-s2-arbol`
  - «S3 · Observar un árbol o avisar un riesgo» · Sombra y luz · `o4-s3-arbolobservar`
  - «S4 · Proponer plantar un árbol» · Sombra y luz · `o4-s4-plantacion`
  - «S5 · Verificar un árbol en el tiempo» · Sombra y luz · `o4-s5-verificararbol`
  - «S6 · Observar la sombra» · Sombra y luz · `o4-s6-observarsombra`
  - «S7 · Árboles cargados en el tramo» · Sombra y luz · `o4-s7-arboles`
  - «S8 · ¿Es este árbol?» · Sombra y luz · `o4-s8-esestearbol`
  - «S9 · Plantación publicada» · Sombra y luz · `o4-s9-propuestaarbol`
- **Parte «luminarias»** (9 pantallas):
  - «I1 · Iluminación del tramo» · Sombra y luz · `o4-i1-luz`
  - «I2 · Ficha de la luminaria» · Sombra y luz · `o4-i2-luminaria`
  - «I3 · Reportar luz» · Sombra y luz · `o4-i3-reportarluz`
  - «I4 · Ficha con datos de energía» · Sombra y luz · `o4-i4-fichaenergia`
  - «I5 · Luminarias cargadas en el tramo» · Sombra y luz · `o4-i5-luminarias`
  - «I6 · ¿Es esta luminaria?» · Sombra y luz · `o4-i6-esestaluminaria`
  - «I7 · Ficha: luz nueva en una zona oscura» · Sombra y luz · `o4-i7-luznueva`
  - «I8 · Comprobar una reparación» · Sombra y luz · `o4-i8-comprobarluz`
  - «I9 · Proponer una mejora de luz» · Sombra y luz · `o4-i9-proponerluz`
- **Parte «espacios verdes»** (18 pantallas):
  - «E0 · Plazas y parques: lista» · Plazas y parques · `o4-e0-lista`
  - «E1 · Ficha de una plaza» · Plazas y parques · `ola4-espacio`
  - «E1b · Reportes de una plaza» · Plazas y parques · `o4-e1b-reportes`
  - «E2a · Reportar en una plaza: dónde» · Plazas y parques · `ola4-e2-donde`
  - «E2b · Reportar en una plaza: qué viste» · Plazas y parques · `ola4-e2-que`
  - «E2c · Reportar en una plaza: cuándo» · Plazas y parques · `ola4-e2-cuando`
  - «E3 · Visita a una plaza: inicio» · Plazas y parques · `ola4-e3-visita`
  - «E3b · Visita a una plaza: una pregunta por vez» · Plazas y parques · `o4-e3b-visitapaso`
  - «E3c · Visita a una plaza: cierre» · Plazas y parques · `o4-e3c-visitacierre`
  - «E4 · Un problema de la plaza» · Plazas y parques · `ola4-e4-problema`
  - «E5 · Soluciones posibles» · Plazas y parques · `ola4-e5-solucion`
  - «E5b · Ficha de una solución para plazas» · Plazas y parques · `o4-e5b-ficha`
  - «E6 · Proponer mejoras para una plaza» · Plazas y parques · `o4-e6-armar`
  - «E6b · Propuesta de la plaza, publicada» · Plazas y parques · `o4-e6b-publicada`
  - «E7 · Luz de noche en la plaza» · Plazas y parques · `ola4-e7-luz`
  - «E8 · Ruido en la plaza» · Plazas y parques · `ola4-e8-ruido`
  - «E10 · Revisión de plazas y parques» · Plazas y parques · `ola4-e10-revision`
  - «Q4 · Plaza por sector» · Lugar y otros temas · `o4-q4-espacioverde`

### 4.5 · Los otros temas, un PR por tema (nuevo)

**Estado:** Nuevo, ratificado por la DH el 25-dic-2026 (#1149). El 4.4 nombra cuatro temas y hay siete más dibujados y aprobados. Cada uno repite el recorrido, después del 4.2.

- **Parte «ruido»** (5 pantallas):
  - «R1 · Ruido del tramo» · Ruido y carteles · `o4-r1-ruido`
  - «R2 · Reportar ruido» · Ruido y carteles · `o4-r2-reportarruido`
  - «R3 · Ficha: mediación vecinal» · Ruido y carteles · `o4-r3-ficharuido`
  - «R4 · Comprobar si cambió el ruido» · Ruido y carteles · `o4-r4-cambioruido`
  - «R5 · Proponer algo por el ruido» · Ruido y carteles · `o4-r5-proponerruido`
- **Parte «carteles, cables y señales»** (6 pantallas):
  - «C1 · Carteles, cables y señales del tramo» · Ruido y carteles · `o4-c1-carteles`
  - «C2 · Reportar carteles, cables o señales» · Ruido y carteles · `o4-c2-reportarcarteles`
  - «C3 · Vista para comercios del tramo» · Ruido y carteles · `o4-c3-comerciostramo`
  - «C4 · Ficha: acuerdo sobre los carteles» · Ruido y carteles · `o4-c4-acuerdo`
  - «C5 · Proponer algo por los carteles» · Ruido y carteles · `o4-c5-proponercarteles`
  - «C6 · Acuerdo de carteles publicado» · Ruido y carteles · `o4-c6-propuestacarteles`
- **Parte «agua acumulada»** (3 pantallas):
  - «Q14 · Agua acumulada» · Lugar y otros temas · `o4-q14-agua`
  - «Q7 · Reportar agua acumulada» · Lugar y otros temas · `o4-q7-aguaacumulada`
  - «Q15 · Proponer algo por el agua» · Lugar y otros temas · `o4-q15-proponeragua`
- **Parte «calor»** (3 pantallas):
  - «Q8 · Calor» · Lugar y otros temas · `o4-q8-calor`
  - «Q16 · Contar dónde hay reparo del calor» · Lugar y otros temas · `o4-q16-contarcalor`
  - «Q17 · Proponer algo por el calor» · Lugar y otros temas · `o4-q17-proponercalor`
- **Parte «punto de encuentro»** (2 pantallas):
  - «Q9 · Punto de encuentro oficial» · Lugar y otros temas · `o4-q9-puntoencuentro`
  - «Q18 · Contar cómo está el punto de encuentro» · Lugar y otros temas · `o4-q18-contarpunto`
- **Parte «residuos»** (3 pantallas):
  - «Q10 · Residuos» · Lugar y otros temas · `o4-q10-residuos`
  - «Q19 · Reportar residuos» · Lugar y otros temas · `o4-q19-contarresiduos`
  - «Q20 · Proponer algo por los residuos» · Lugar y otros temas · `o4-q20-proponerresiduos`
- **Parte «bicicleta»** (3 pantallas):
  - «Q11 · Bicisendas» · Lugar y otros temas · `o4-q11-redciclable`
  - «Q21 · Reportar un corte o una falta» · Lugar y otros temas · `o4-q21-contarcorte`
  - «Q22 · Proponer algo para la bici» · Lugar y otros temas · `o4-q22-proponerbici`

### 4.6 · El lugar en la planificación: localidad, barrio, cuadra y corredor (nuevo)

**Estado:** Nuevo, ratificado por la DH el 25-dic-2026 (#1149). Va después del 3.1 y de los temas que junta: no tiene estado propio, dice cuánto se relevó y qué falta.

- «Q1 · Localidad» · Lugar y otros temas · `o4-q1-localidad`
- «Q13 · Barrio o paraje» · Lugar y otros temas · `o4-q13-barrio`
- «Q2 · Cuadra» · Lugar y otros temas · `o4-q2-cuadraconvergencia`
- «Q3 · Corredor entre localidades» · Lugar y otros temas · `o4-q3-corredor`
- «Q5 · Armar mejoras para la cuadra» · Lugar y otros temas · `o4-q5-paquete`
- «Q12 · Mejoras de la cuadra, publicadas» · Lugar y otros temas · `o4-q12-paquetepublicado`
- «Q6 · Seguimiento de esas mejoras» · Lugar y otros temas · `o4-q6-seguimientopaquete`

### 4.7 · Decidir juntos (nuevo)

**Estado:** Nuevo, ratificado por la DH el 25-dic-2026 (#1149). La ficha la pone en la Ola 4, junto con las propuestas: va después del 4.2 y de los referentes (3.9). Pide dos cambios al servidor: no mandar el resultado parcial de una votación abierta y que el aval lo dé el referente, no quien vota.

- «Decidir juntos» · Decidir juntos · `decidir-temas`
- «Un tema» · Decidir juntos · `decidir-tema`
- «Acuerdos y argumentos» · Decidir juntos · `decidir-acuerdos`
- «La asamblea» · Decidir juntos · `decidir-asamblea`
- «Una mesa por sorteo» · Decidir juntos · `decidir-mesa`
- «Votaciones» · Decidir juntos · `decidir-decisiones`
- «Votar» · Decidir juntos · `decidir-votar`

### 4.8 · Cómo está el lugar, la rueda vecinal y «Tu mirada» (nuevo, ratificado el 26-dic)

**Estado:** Ratificado por la DH el 26-dic-2026 (ADR-098, PR #1187). Va después del 4.6 y del 3.2 (Mi lugar). Pide rutas nuevas al servidor (ADR-098, §7). Toca además, para sumar el efecto por dimensión y «Tu mirada», pantallas de otros paquetes: las de paradas P1, P6, P7, P8 y P13 y Planificación del lugar (4.1 y 4.2), sombra y luz (4.4), ruido, calor, agua y residuos (4.5), localidad, barrio y cuadra (4.6), Mi lugar (3.2), Datos abiertos (2.10, ya programado), «Qué circula» (5.3), el portal (3.7 y 4.4), murales (3.10) y Social (5.6). Cada uno suma su parte cuando se programa; ninguno espera al 4.8.

- «245 · Cómo está este lugar» · Dimensiones · `dim-lugar`
- «246 · Contar cómo lo ves» · Dimensiones · `dim-contar`
- «247 · Una parte del lugar» · Dimensiones · `dim-una`
- «248 · Indicadores por dimensión» · Dimensiones · `dim-tecnico`

### 4.9 · El vecino elige: lo que me importa, ideas, avisos y qué cambió (nuevo, propuesto el 26-dic)

**Estado:** Propuesto, espera la firma de la DH (fichas en `FICHAS_PANTALLAS_PERSONALIZAR_Y_ENTREGA.md`). Va después del 4.8 y del 3.2. Toca además Mi lugar (3.2), Planificación del lugar (4.1) y Más (2.15), cada uno cuando se programa.

- «256 · Lo que me importa» · Personalizar · `vec-importa`
- «257 · Tengo una idea» · Personalizar · `vec-idea`
- «258 · Avisos de lo que sigo» · Personalizar · `vec-avisos`
- «259 · Qué cambió» · Personalizar · `vec-novedades`

### 4.10 · El encuentro, el lugar exacto y el hilo (nuevo, propuesto el 1-ene-2027)

**Estado:** Propuesto, espera la firma de la DH (`../rediseno/ESPECIFICACION_4_10_ENCUENTRO_LUGAR_EXACTO_E_HILO.md`). Sin pantallas nuevas. Una sola tabla de encuentros para la asamblea (4.7), la jornada (5.6), la feria (5.15) y el evento (5.29): esos paquetes no crean la suya. Su parte A, los días que un reporte está igual, puede ir antes de la beta.

**Ola 5, lo que falta para abrir**

### 5.8 · Mi comercio: publicar al instante y promociones

**Estado:** Sigue. Va después del 5.7 y del 5.13. Reparto propuesto.

- «Mi comercio · resumen» · Mi comercio · `ola5-micomercio`
- «Mi comercio · ofertas» · Mi comercio · `ola5-misofertas`
- «Cargar una oferta» · Mi comercio · `ola5-oferta`
- «Qué querés ofrecer» · Mi comercio · `ola5-ofertatipo`
- «Armar mi vidriera» · Mi comercio · `ola5-mividriera`
- «Mi comercio · ficha» · Mi comercio · `ola5-mificha`
- «Historial de una ficha» · Mi comercio · `ola5-historial`
- «Una promoción» · Mi comercio · `ola5-promocion`
- «Mi comercio · mensajes» · Mi comercio · `ola5-mensajes`
- «Mis comercios» · Comercio, apertura · `ola5-miscomercios`

### 5.10 · Portada, buscador, filtros y página propia

**Estado:** Sigue. Va después del 5.8. Reparto propuesto.

- «Mercado · portada» · Mercado · `ola5-mercado`
- «Los rubros» · Mercado · `ola5-rubros`
- «La vidriera · productos y comercios» · Mercado · `ola5-comercios`
- «Un producto» · Mercado · `ola5-producto`
- «Un producto que hoy no hay» · Mercado · `ola5-agotado`
- «La vidriera de un comercio» · Mercado · `ola5-comercio`
- «Oficios y servicios» · Mercado · `ola5-oficios`

### 5.11 · Encargos y pago directo

**Estado:** Sigue. Va después del 5.10 y de la parte de adentro del 5.19. Reparto propuesto.

- «Mi lista» · Mercado · `ola5-lista`
- «Un oficio» · Mercado · `ola5-oficio`
- «Mi encargo» · Mercado · `ola5-encargo`
- «Mis pedidos» · Mercado · `ola5-mispedidos`
- «Cómo salió» · Mercado · `ola5-comosalio`
- «Tuve un problema» · Mercado · `ola5-problema`
- «Mi comercio · encargos» · Mi comercio · `ola5-encargos`
- «Contestar un problema» · Mi comercio · `ola5-contestarproblema`
- «Dónde entrego» · Mi comercio · `ola5-zonas`
- «Cómo me fue» · Mi comercio · `ola5-comomefue`
- «Cambiar o cancelar un pedido» · Comercio, apertura · `ola5-cambiarpedido`
- «Plata para devolver» · Comercio, apertura · `ola5-devolver`

### 5.17 · Comercio abierto: horarios, entrega y cobro al entregar

**Estado:** Sigue. Va después del 5.11. Lo reparte el encabezado de su ficha.

- «Mi negocio hoy» · Comercio abierto · `ola5-tablero`
- «Mis horarios» · Comercio abierto · `ola5-horarios`
- «Entrega y cobro» · Comercio abierto · `ola5-entregas`
- «Quien compra · cómo lo recibís» · Comercio abierto · `ola5-recibir`
- «Quien compra · en camino» · Comercio abierto · `ola5-encamino`
- «Avisos del pedido» · Comercio abierto · `ola5-avisos`
- «Algo salió mal con la entrega» · Comercio abierto · `ola5-entregamal`
- «Quien reparte · mis entregas» · Comercio abierto · `ola5-reparto`
- «Pedido atrasado» · Comercio abierto · `ola5-atrasado`
- «La vuelta de una compra» · Comercio abierto · `ola5-vuelta`
- «Hoy no reparto» · Comercio abierto · `ola5-hoynoreparto`
- «Falta algo al preparar» · Comercio abierto · `ola5-faltapreparar`

### 5.20 · Preguntas a la vista

**Estado:** Propuesto en el PR #1153. Espera la firma de la DH y es para abrir: la DH eligió el 24-dic «Sí, pregunta y respuesta a la vista» (D-MA-39). Reemplaza a «Dejarle un mensaje». Va después del 5.10.

- «Preguntarle al comercio» · Comercio, apertura · `ola5-preguntar`
- **También toca:** «Un producto» (`ola5-producto`, del 5.10), «La vidriera de un comercio» (`ola5-comercio`, del 5.10), «Mi comercio · mensajes» (`ola5-mensajes`, del 5.8), «Avisos y segundas revisiones» (`rol-denuncias`, del 5.13).

### 5.24 · Comercio y quien compra eligen (nuevo, propuesto el 26-dic)

**Estado:** Propuesto, espera la firma de la DH. Va después del 5.8 y del 5.10. Suma cambios en Mis ofertas, Mi comercio, Mi vidriera, la ficha del comercio, Mercado, Mi lista y Mis pedidos.

- «249 · Publicar rápido» · Personalizar · `ola5-publicarrapido`
- «250 · Copiar una oferta» · Personalizar · `ola5-copiaroferta`
- «251 · Mi vidriera por secciones» · Personalizar · `ola5-secciones`
- «252 · Qué piden los vecinos» · Personalizar · `ola5-piden`
- «253 · Comercios que sigo» · Personalizar · `ola5-sigo`
- «254 · Cómo me gusta comprar» · Personalizar · `ola5-preferencias`
- «255 · Repetir un pedido» · Personalizar · `ola5-repetir`

### 5.25 · La entrega de punta a punta (nuevo, propuesto el 26-dic)

**Estado:** Propuesto, espera la firma de la DH. Va después del 5.17. Suma cambios en Cómo lo recibís, Mi encargo, Dónde entrego, Armar la salida y Mis pedidos.

- «260 · Entrega programada» · Entrega · `ola5-programada`
- «261 · Cambiar la franja» · Entrega · `ola5-cambiarfranja`
- «262 · Listo para retirar» · Entrega · `ola5-retirar`
- «263 · Encuentro en un lugar público» · Entrega · `ola5-encuentro`
- «264 · Revisar el paquete» · Entrega · `ola5-revisarpaquete`
- «265 · Constancia de entrega» · Entrega · `ola5-constancia`

### 5.26 · Quien reparte: su día, su tarifa y la red del lugar (nuevo, propuesto el 26-dic)

**Estado:** Propuesto, espera la firma de la DH. Va después del 5.25 y del 5.18. Parte A (266 a 271) para abrir; parte B, la red (272 a 275), puede ir después. La tarifa de referencia pública y la asignación automática no entran: esperan la consulta con el abogado.

- «266 · Mis repartos» · Reparto · `ola5-misrepartos`
- «267 · Cuándo puedo repartir» · Reparto · `ola5-horariosreparto`
- «268 · Mi tarifa» · Reparto · `ola5-mitarifa`
- «269 · El trato» · Reparto · `ola5-trato`
- «270 · Una salida para vos» · Reparto · `ola5-aceptarsalida`
- «271 · Lo que cobré» · Reparto · `ola5-locobrado`
- «272 · Sumarme a la red» · Reparto · `ola5-sumarmered`
- «273 · Publicar una salida» · Reparto · `ola5-publicarsalida`
- «274 · Salidas para tomar» · Reparto · `ola5-salidasred`
- «275 · Oferta y demanda del reparto» · Reparto · `ola5-ofertademanda`

### 5.27 · Ropa, calzado y deporte (nuevo, 1-ene-2027)

**Estado:** Nuevo, aprobado por la DH el 1-ene-2027. Va después del 5.8, del 5.9 parte B y del 5.10. Las reglas D-VI-1 a 10 quedaron ratificadas ese día. Su especificación, `../mercado/ESPECIFICACION_5_27_ROPA_TALLES_Y_COLORES.md`, espera la firma: suma las variantes por color y talle, y la marca, lo parte en cinco y pide sumar la ropa a los rubros para abrir. Propongo que vaya para abrir si entra en el tiempo; si no, primero después de abrir.

- «276 · Ropa, calzado y deporte» · Vidrieras · `ola5-ropa`
- «277 · Una prenda» · Vidrieras · `ola5-prenda`
- «278 · Cargar una prenda» · Vidrieras · `ola5-cargarprenda`

### 5.30 · El almacén digital (nuevo, propuesto el 1-ene-2027)

**Estado:** Propuesto, espera la firma de la DH. Va con el 5.10. La parte de quien vende (293 a 295) puede ir apenas termine el 5.8. «Si falta algo» va con el 5.11.

- «288 · Un almacén» · Almacén y rubros · `ola5-almacen`
- «289 · Comparar en una góndola» · Almacén y rubros · `ola5-gondola`
- «290 · Traer mi lista» · Almacén y rubros · `ola5-almacenlista`
- «291 · Si falta algo» · Almacén y rubros · `ola5-sifalta`
- «292 · Precios a la vista» · Almacén y rubros · `ola5-preciosclaros`
- «293 · Mis góndolas» · Almacén y rubros · `ola5-misgondolas`
- «294 · Cargar de a muchos» · Almacén y rubros · `ola5-cargarmuchos`
- «295 · Cambiar precios de a muchos» · Almacén y rubros · `ola5-cambiarprecios`

- **También toca:** «Mercado · portada» (`ola5-mercado`, del 5.10), «Mi lista» (`ola5-lista`, del 5.11) y «Mis ofertas» (`ola5-misofertas`, del 5.8).

### 5.31 · Vidrieras por rubro (nuevo, propuesto el 1-ene-2027)

**Estado:** Propuesto, espera la firma de la DH. Va después del 5.10; «Cargar según mi rubro» puede ir apenas termine el 5.8. Es una sola vidriera y una sola carga que cambian según el rubro. Un rubro sale solo si está abierto en `apps/api/src/lib/mercadoApertura.ts`. La DH sumó florería y kiosco el 1-ene-2027, el kiosco sin alcohol ni tabaco (D-MA-37). La vinoteca no se programa hasta que conteste el abogado y la DH decida. **Falta antes:** un código para ferretería, florería y kiosco en la taxonomía y en ese archivo; panadería, carnicería, verdulería y heladería tampoco tienen código propio.

- «296 · Las vidrieras» · Almacén y rubros · `ola5-vidrieras`
- «297 · Panadería» · Almacén y rubros · `ola5-vid-panaderia`
- «298 · Carnicería» · Almacén y rubros · `ola5-vid-carniceria`
- «299 · Verdulería» · Almacén y rubros · `ola5-vid-verduleria`
- «300 · Heladería» · Almacén y rubros · `ola5-vid-heladeria`
- «301 · Cafetería» · Almacén y rubros · `ola5-vid-cafeteria`
- «302 · Ferretería» · Almacén y rubros · `ola5-vid-ferreteria`
- «303 · Librería» · Almacén y rubros · `ola5-vid-libreria`
- «304 · Florería» · Almacén y rubros · `ola5-vid-floreria`
- «305 · Kiosco» · Almacén y rubros · `ola5-vid-kiosco`
- «306 · Vinoteca (espera decisión)» · Almacén y rubros · `ola5-vid-vinoteca`
- «307 · Cargar según mi rubro» · Almacén y rubros · `ola5-cargarubro`

### 5.3 · Vitrina por lugar

**Estado:** Sigue. Va después del 3.2 y del 5.10: es la pestaña «Qué circula» del expediente.

- «Qué circula» · Expediente del lugar · `ola5-circula`

### 5.5 · Lecturas de circuito corto

**Estado:** Sigue. Las cifras «N de M» de «Qué circula». Va después del 5.3.

- **También toca:** «Qué circula» (`ola5-circula`, del 5.3).

### 5.2 · Valor local declarado

**Estado:** Espera una decisión. Espera la otra parte de la D-AR-12: todavía no se le preguntó a la DH.

- «De dónde viene» · Mercado · `ola5-origen`

### 5.4 · Oferta local junto a cada reporte

**Estado:** Espera una decisión. La DH la decidió el 24-dic (ADR-095, D-MA-35, en main desde el #1151): alfabética y sin recomendar. El tablero todavía dice «Espera una decisión». Va después del 3.5 y del 4.2, donde se muestra.

- «Lo que hace falta» · Mercado · `ola5-oportunidades`
- «Lo que hace falta: una ficha» · Mercado · `ola5-falta`
- «Quién del lugar puede ayudar» · Comercio, apertura · `ola5-ayudan`

**Ola 6, inteligencia**

### 6.1 · Indicadores por escalón

**Estado:** Sigue.

- «Cómo viene cada lugar» · Roles · `rol-indicadores`

### 6.3 · Datos abiertos por lugar

**Estado:** Sigue. Va después del 6.1.

- «Cifras y descargas» · Expediente del lugar · `lugar-cifras`

### 6.2 · Asistente sobre los expedientes

**Estado:** Espera una decisión. Preguntar está en main en una versión anterior. Sus fichas: `ESPECIFICACION_PANTALLAS_PREGUNTAR_COMERCIO.md` §A.

- «Preguntar · escribir la pregunta» · Preguntar §A · `preg-1-preguntar`
- «Respuesta con fuente» · Preguntar §A · `preg-2-respuesta`
- «Sin respuesta: te derivamos» · Preguntar §A · `preg-3-abstencion`

**Ola 2, lo que necesita lo anterior**

### 2.20 · Buscar en toda la plataforma (nuevo)

**Estado:** Nuevo, ratificado por la DH el 25-dic-2026 (#1149). Necesita una ruta que junte lugares, reportes, propuestas y mercado: va cuando existan las cuatro partes (3.3, 4.2 y 5.10).

- «Buscar» · Lo básico · `ola2-buscar`

## 6. Después de abrir (2-ago-2027)

Van después de la apertura del 2-ago-2027, como dice el ADR-095 §6. Organizaciones va primero porque las demás la usan.

### 5.21 · Organizaciones (nuevo)

**Estado:** Nuevo, ratificado por la DH el 25-dic-2026 (#1149). La ficha dice «al principio de la Ola 5». Ninguno de los paquetes para abrir las usa, así que las pongo primero entre los de después de abrir: las ferias, las compras, el voluntariado, los talleres y los apoyos las necesitan. Va después del 3.9.

- «Organizaciones» · Organizaciones · `org-lista`
- «Una organización» · Organizaciones · `org-ficha`
- «Sumar mi organización» · Organizaciones · `org-sumar`
- «Mi organización» · Organizaciones · `org-panel`
- «La gente de la organización» · Organizaciones · `org-gente`

### 5.18 · Tablero del negocio («Mi día»)

**Estado:** Después de abrir. Lo reparte el encabezado de su ficha.

- «Mi equipo» · Comercio abierto · `ola5-equipo`
- «Entrar al equipo de un comercio» · Comercio, apertura · `ola5-entrarequipo`
- «Armar la salida» · Comercio abierto · `ola5-salida`
- «Quien reparte · entrar» · Comercio abierto · `ola5-entrarreparto`
- «Rendir el reparto» · Comercio abierto · `ola5-rendir`
- «Mi día y la caja» · Comercio abierto · `ola5-midia`
- «Mi stock» · Comercio abierto · `ola5-stock`
- «Stock de un producto» · Comercio abierto · `ola5-stockproducto`
- «Contar todo de nuevo» · Comercio abierto · `ola5-contar`
- «Qué reponer» · Comercio abierto · `ola5-reponer`
- «Movimientos del stock» · Comercio abierto · `ola5-movimientos`
- «Quien compra · no alcanza» · Comercio abierto · `ola5-noalcanza`

### 5.14 · Pago integrado, avisos, envíos y turnos

**Estado:** Después de abrir. Las clases no están en ningún paquete: las sumo acá con los turnos, porque las dos reservan un horario (propuesto). Los avisos al teléfono del mercado se adelantan para abrir, en el 5.19 (DH, 24-dic).

- «Pedir un turno» · Mercado · `ola5-turno`
- «Turnos y horarios» · Mi comercio · `ola5-agenda`
- «Una clase» · Mercado · `ola5-clase`
- «Quiénes se anotaron» · Mi comercio · `ola5-inscriptos`

### 5.15 · Compras entre varios y ferias

**Estado:** Después de abrir. Va después del 5.21. Sumo, como propuesta, «Qué hay este mes», el sello de economía social y la compra por cantidad entre comercios, que no están en ningún paquete.

- «Comprar entre varios» · Mercado · `ola5-compras`
- «Una compra entre varios» · Mercado · `ola5-compra`
- «Organizar una compra» · Mercado · `ola5-organizar`
- «Ferias» · Economía del lugar · `ola5-ferias`
- «Una feria» · Economía del lugar · `ola5-feria`
- «Mi feria» · Economía del lugar · `ola5-miferia`
- «Qué hay este mes» · Economía del lugar · `ola5-temporada`
- «Sello de economía social» · Mercado · `ola5-sello`
- «Comprarle a otro del lugar» · Mi comercio · `ola5-entrecomercios`
- «Precios que me piden» · Mi comercio · `ola5-pidenprecio`
- «Precios que me pasaron» · Mi comercio · `ola5-mepasaron`

### 5.16 · Instituciones, alquileres, horas y alojamiento

**Estado:** Después de abrir. Un PR por modalidad: el tablero pide que cada una complete una vuelta real en un lugar.

- **Parte «instituciones»** (4 pantallas):
  - «Pedidos de instituciones» · Mercado · `ola5-instituciones`
  - «Un pedido de una institución» · Mercado · `ola5-institucion`
  - «Publicar un pedido» · Mercado · `ola5-publicarpedido`
  - «Mis propuestas» · Mi comercio · `ola5-mispropuestas`
- **Parte «alquileres»** (2 pantallas):
  - «Alquilar algo» · Mercado · `ola5-alquiler`
  - «Lo que alquilo» · Mi comercio · `ola5-misalquileres`
- **Parte «cambiar por horas»** (2 pantallas):
  - «Cambiar por horas» · Mercado · `ola5-usarhoras`
  - «Un cambio por horas» · Cuidados y horas · `ola5-cambio`
- **Parte «alojamiento»** (9 pantallas):
  - «Dónde quedarse» · Alojamiento · `ola5-alojamientos`
  - «Un alojamiento» · Alojamiento · `ola5-alojamiento`
  - «Mi estadía» · Alojamiento · `ola5-estadia`
  - «Qué comprobamos» · Alojamiento · `ola5-alojaverif`
  - «Algo no coincide» · Alojamiento · `ola5-alojaaviso`
  - «Sumar mi alojamiento» · Alojamiento · `ola5-alojasumar`
  - «Mis verificaciones» · Alojamiento · `ola5-alojapapeles`
  - «Mi alojamiento» · Alojamiento · `ola5-alojagestion`
  - «Comprobar alojamientos» · Alojamiento · `rol-alojamientos`

### 5.32 · Gestión del comercio: pedidos, mañana, mercadería y lo que se pasa (nuevo, propuesto el 1-ene-2027)

**Estado:** Propuesto, espera la firma de la DH. «Preparar los pedidos» va con el 5.11 y el 5.17. El resto, con el 5.18, que tiene el stock y las ventas que necesita.

- «308 · Preparar los pedidos» · Almacén y rubros · `ola5-prepararpedidos`
- «309 · Qué preparo para mañana» · Almacén y rubros · `ola5-manana`
- «310 · Entró mercadería» · Almacén y rubros · `ola5-entromercaderia`
- «311 · Lo que se pasa» · Almacén y rubros · `ola5-loquesepasa`

- **También toca:** «Mi negocio hoy» (`ola5-tablero`).

### 5.28 · Cartelera de inmuebles (nuevo, 1-ene-2027)

**Estado:** Nuevo, aprobado por la DH el 1-ene-2027. Después de abrir. No se programa hasta que conteste el abogado: si la cartelera es corretaje para la ley 1108-A y si un dueño puede publicar directo (D-VI-10). La comparación entre lo que se ofrece y lo que se busca (D-VI-12) espera además la pregunta 35. Usa los barrios y parajes que ya están en `subnodos`.

- «279 · Cartelera de inmuebles» · Vidrieras · `ola5-inmuebles`
- «280 · Un aviso» · Vidrieras · `ola5-inmueble`
- «281 · Ponerse de acuerdo» · Vidrieras · `ola5-contactoinmueble`
- «282 · Colgar un aviso» · Vidrieras · `ola5-publicarinmueble`

### 5.29 · Turismo: circuitos y Mi viaje (nuevo, 1-ene-2027)

**Estado:** Nuevo, aprobado por la DH el 1-ene-2027. Después de abrir. Los circuitos y «Mi viaje» pueden ir primero. Los alojamientos (con el 5.16), los guías y las salidas esperan la respuesta del abogado sobre la ley 2400-T (D-VI-10).

- «283 · Turismo» · Vidrieras · `ola5-turismo`
- «284 · Un circuito» · Vidrieras · `ola5-circuito`
- «285 · Mi viaje» · Vidrieras · `ola5-miruta`
- «286 · Qué pasa estos días» · Vidrieras · `ola5-eventos`
- «287 · Sumar un evento» · Vidrieras · `ola5-sumarevento`
- **También toca:** «Un lugar público» (`lugar-publico`, del 3.8) y «Patrimonio» (`portal-patrimonio`).
- **Los eventos** piden una tabla nueva, revisión y las reglas D-VI-13 y 14, que esperan la firma. Pueden ir primero, con los circuitos. Una salida con guía o de aventura no entra como evento: va por «Guías y salidas», que sí espera al abogado.

### 5.33 · Libros (nuevo, propuesto el 1-ene-2027)

**Estado:** Propuesto, espera la firma de la DH. La librería ya es un rubro para empezar (D-MA-37). «Cargar un libro» puede ir apenas termine el 5.8; la vidriera y «Un libro», con el 5.10; «Busco un libro», después. Antes de programar, mirar si la ley 25.542 sigue vigente.

- «312 · Libros» · Libros · `ola5-libros`
- «313 · Un libro» · Libros · `ola5-libro`
- «314 · Busco un libro» · Libros · `ola5-buscolibro`
- «315 · Cargar un libro» · Libros · `ola5-cargarlibro`

### 5.34 · Bicicletería, artesanías y oficios (nuevo, propuesto el 1-ene-2027)

**Estado:** Propuesto, espera la firma de la DH. Los tres rubros ya están en la D-MA-37. Va con el 5.10; los pedidos de precio, con el 5.11.

- «316 · Bicicletería» · Oficios y belleza · `ola5-vid-bici`
- «317 · Artesanías y costura a medida» · Oficios y belleza · `ola5-vid-artesanias`
- «318 · Oficios de la casa» · Oficios y belleza · `ola5-vid-oficios`
- «325 · Cargar lo que hago o vendo» · Oficios y belleza · `ola5-cargarhago`
- **Falta antes:** un código para cada rubro en la taxonomía y en `apps/api/src/lib/mercadoApertura.ts`. Electricidad espera al abogado (D-OF-15).

### 5.35 · Belleza y bienestar, y trabajos hechos (nuevo, propuesto el 1-ene-2027)

**Estado:** Propuesto, espera la firma de la DH. El rubro ya está en la D-MA-37 (1-ene-2027) y le falta su código. Va después del 5.9 y de la agenda. Piel, depilación, aparatos y masajes esperan además al abogado (D-OF-2). El video espera una decisión de gasto (D-OF-5).

- «319 · Belleza y bienestar» · Oficios y belleza · `ola5-vid-belleza`
- «320 · Un trabajo hecho» · Oficios y belleza · `ola5-trabajo`
- «321 · Subir un trabajo» · Oficios y belleza · `ola5-subirtrabajo`
- «326 · Te piden permiso» · Oficios y belleza · `ola5-permisotrabajo`

### 5.36 · Arreglos, muebles a medida y mascotas (nuevo, propuesto el 1-ene-2027)

**Estado:** Propuesto, espera la firma de la DH. Los tres rubros ya están en la D-MA-37 (1-ene-2027) y les falta su código. Va después del 5.10.

- «322 · Arreglos y repuestos» · Oficios y belleza · `ola5-vid-arreglos`
- «323 · Muebles a medida» · Oficios y belleza · `ola5-vid-muebles`
- «324 · Mascotas» · Oficios y belleza · `ola5-vid-mascotas`

### 5.6 · Módulos sociales por lugar

**Estado:** Después de abrir. Cada módulo arranca apagado y se prende con mandato. Lo parto en siete PR (propuesto).

- **Parte «lo social en tu lugar»** (2 pantallas):
  - «Lo social en tu lugar» · Social · `soc-inicio`
  - «Qué está activo acá» · Social · `soc-activo`
- **Parte «cuidados»** (6 pantallas):
  - «Cuidados» · Cuidados y horas · `ola5-cuidados`
  - «Pedir apoyo» · Cuidados y horas · `ola5-pedirapoyo`
  - «Mi pedido de apoyo» · Cuidados y horas · `ola5-vinculo`
  - «Mi organización ofrece apoyo» · Cuidados y horas · `ola5-ofrecerapoyo`
  - «Apoyos en marcha» · Cuidados y horas · `ola5-apoyos`
  - «El apoyo que doy» · Cuidados y horas · `ola5-doyapoyo`
- **Parte «horas y fortalezas»** (5 pantallas):
  - «Mis horas» · Cuidados y horas · `ola5-mishoras`
  - «Lo que sé hacer» · Cuidados y horas · `ola5-fortalezas`
  - «Fondo de horas» · Cuidados y horas · `ola5-fondo`
  - «Mi hogar» · Social · `soc-hogar`
  - «La comisión de horas» · Social · `soc-comision`
- **Parte «voluntariado»** (3 pantallas):
  - «Voluntariado» · Economía del lugar · `ola5-voluntariado`
  - «Una convocatoria» · Economía del lugar · `ola5-convocatoria`
  - «Mi convocatoria» · Economía del lugar · `ola5-miconvocatoria`
- **Parte «cuidado pago y gastos»** (7 pantallas):
  - «Contratar a alguien que cuide» · Social · `soc-cuidadopago`
  - «Cobrar por cuidar» · Social · `soc-ofrezcocuidado`
  - «Lo que ya cuidé» · Social · `soc-antecedente`
  - «Pedidos de presupuesto» · Social · `soc-presupuestos`
  - «El presupuesto que te mandaron» · Social · `soc-presupuesto`
  - «Gastos cubiertos» · Social · `soc-gastos`
  - «Acuerdo de gastos» · Social · `soc-acuerdogastos`
- **Parte «vivir de lo que uno sabe»** (3 pantallas):
  - «De aprender a vivir de eso» · Trabajo y estudio · `est-camino`
  - «Lo que sabe hacer este lugar» · Trabajo y estudio · `est-capacidades`
  - «Trabajar entre varios» · Trabajo y estudio · `est-grupo`
- **Parte «la red del lugar»** (4 pantallas):
  - «Trabajar con otra organización» · Social · `soc-conexiones`
  - «Cómo recibe este lugar» · Social · `soc-acogida`
  - «Lo que se cuidó» · Social · `soc-informe`
  - «Revisar cómo se mide» · Social · `soc-revision`

### 5.22 · Dar y reusar (nuevo)

**Estado:** Nuevo, ratificado por la DH el 25-dic-2026 (#1149). Sin plata. No está en ningún paquete. Va después de abrir.

- «Dar y reusar» · Economía del lugar · `ola5-dar`
- «Una entrega» · Economía del lugar · `ola5-entrega`

### 5.23 · Trabajo y estudio (nuevo)

**Estado:** Nuevo, ratificado por la DH el 25-dic-2026 (#1149). La ficha lo pone después de Organizaciones (5.21). Los cursos y las prácticas ya tienen sus datos en el servidor y pueden ir antes, si la DH quiere.

- «Trabajo y estudio» · Trabajo y estudio · `est-inicio`
- «Cursos y recorridos» · Trabajo y estudio · `est-cursos`
- «Prácticas» · Trabajo y estudio · `est-practicas`
- «Publicar una práctica» · Trabajo y estudio · `rol-proyecto`
- «Prácticas universitarias» · Portal · `portal-practicas`
- «Acreditar una práctica» · Roles · `rol-practica`
- «Talleres hacia un trabajo» · Trabajo y estudio · `est-talleres`
- «Mi taller» · Trabajo y estudio · `est-mitaller`
- «Mi trabajo con apoyo» · Trabajo y estudio · `est-apoyo`
- «Acompaño a alguien» · Trabajo y estudio · `est-acompano`
- «Mi portafolio» · Trabajo y estudio · `est-portafolio`

## 7. Paquetes nuevos que propongo

Ninguno cambia una pantalla aprobada. Juntan pantallas que el tablero no nombraba. El número es una propuesta: lo fija el tablero al ratificar.

| Paquete | Pantallas | Cuándo |
|---|---|---|
| 2.17 · Lo básico: bienvenida, ayuda y cómo se ve | 3 | Desde el 1-feb |
| 2.18 · Comprobar un registro | 1 | Desde el 1-feb |
| 2.19 · Poner al día lo ya programado con sus fichas nuevas | 0 | Desde el 1-feb |
| 3.7 · Portal: portada y tableros públicos | 11 | 22-mar a 16-may |
| 3.8 · Un lugar público y sumar uno que falta | 2 | 22-mar a 16-may |
| 3.9 · Referentes del lugar | 2 | 22-mar a 16-may |
| 4.5 · Los otros temas, un PR por tema | 25 | 22-mar a 16-may |
| 4.6 · El lugar en la planificación: localidad, barrio, cuadra y corredor | 7 | 22-mar a 16-may |
| 4.7 · Decidir juntos | 7 | 22-mar a 16-may |
| 4.8 · Cómo está el lugar, la rueda vecinal y «Tu mirada» | 4 | 22-mar a 16-may (ratificado el 26-dic, ADR-098) |
| 4.9 · El vecino elige | 4 | 22-mar a 16-may (propuesto el 26-dic) |
| 4.10 · El encuentro, el lugar exacto y el hilo | 0 | 22-mar a 16-may; la parte A, antes si entra (propuesto el 1-ene-2027) |
| 5.24 · Comercio y quien compra eligen | 7 | Para abrir (propuesto el 26-dic) |
| 5.25 · La entrega de punta a punta | 6 | Para abrir (propuesto el 26-dic) |
| 5.26 · Quien reparte: su día, su tarifa y la red | 10 | Parte A para abrir; parte B después (propuesto el 26-dic) |
| 5.27 · Ropa, calzado y deporte | 3 | Para abrir si entra; si no, después (1-ene-2027) |
| 5.28 · Cartelera de inmuebles | 4 | Después de abrir y del abogado (1-ene-2027) |
| 5.29 · Turismo: circuitos, eventos y Mi viaje | 5 | Después de abrir (1-ene-2027) |
| 5.33 · Libros | 4 | Con el 5.8 y el 5.10 (propuesto el 1-ene-2027) |
| 5.34 · Bicicletería, artesanías y oficios | 4 | Con el 5.10 y el 5.11 (propuesto el 1-ene-2027) |
| 5.35 · Belleza y bienestar, y trabajos hechos | 4 | Después del 5.9 y la agenda (propuesto el 1-ene-2027) |
| 5.36 · Arreglos, muebles a medida y mascotas | 3 | Después del 5.10 (propuesto el 1-ene-2027) |
| 2.20 · Buscar en toda la plataforma | 1 | 22-mar a 16-may |
| 3.10 · Murales y arte del lugar | 6 | 22-mar a 16-may |
| 5.21 · Organizaciones | 5 | Después de abrir |
| 5.22 · Dar y reusar | 2 | Después de abrir |
| 5.23 · Trabajo y estudio | 11 | Después de abrir |
| 5.30 · El almacén digital | 8 | Para abrir (propuesto el 1-ene-2027) |
| 5.31 · Vidrieras por rubro | 12 | Para abrir, salvo la vinoteca (propuesto el 1-ene-2027) |
| 5.32 · Gestión del comercio | 4 | La 308 para abrir; el resto con el 5.18 (propuesto el 1-ene-2027) |

Además propongo, dentro de paquetes del tablero: «Herramientas por rol» en el 2.15; el segundo paso y recuperar una cuenta en el 8.1; los incidentes en el 7.6; las clases en el 5.14; «Qué hay este mes», el sello y la compra entre comercios en el 5.15; Plaza por sector con los espacios verdes del 4.4, y el reparto de las pantallas dentro del 4.1 a 4.3, del 5.8, 5.10, 5.11 y 5.12, y en partes del 5.6 y el 5.16.

## 8. Lo que falta dibujar

Pedido el 24-dic-2026, después de este orden. Cuando estén dibujadas y aprobadas, sus fichas se suman a la de su tema y este documento se pone al día.

| Qué | Paquete | Para abrir |
|---|---|---|

Lo del comercio que faltaba (11 pantallas y los cambios de avisos, preguntas y equipo) quedó dibujado el 24-dic, con sus fichas en `FICHAS_PANTALLAS_COMERCIO_APERTURA.md`, ratificadas en el #1149.

## 9. Texto para pegarle a Vibe

```
Trabajás sobre los paquetes de docs/pantallas/PAQUETES_PARA_PROGRAMAR.md, en el orden de sus secciones 4 a 6, un paquete por PR. Si el paquete se parte, una parte por PR. El diseño de cada pantalla es la ficha que el documento nombra y el dibujo del lienzo. Siguen valiendo el texto de arranque del plan (docs/rediseno/PLAN_OLAS_REDISENO_VIBE.md §0) y las reglas 1 a 6 y 9 de docs/rediseno/FICHA_RATIFICACION_DESTRABE_PANTALLAS.md §9.

Reglas:
1. Tomás solo paquetes con estado «Sigue» en el tablero. No empezás uno que «Espera una decisión», uno «Propuesto» que la DH no ratificó, ni uno «Después de abrir» antes de que la DH lo diga.
2. No tomás paquetes de otro agente: la Ola 2 la lleva hoy el hilo del plan, y el 7.6 y el 8.1 a 8.5, Claude.
3. Desde la Ola 3, cada paquete se programa sobre su especificación: la de la Ola 3 es docs/rediseno/ESPECIFICACION_OLA3_EXPEDIENTE.md, y en la Ola 5 cada paquete tiene la suya, como la del 5.7. Si no está, la pedís y seguís con otro.
4. Antes de cada pantalla, lo que su ficha pide al servidor en su sección 3. Si el paquete no lo trae, abrís un issue y seguís con otro.
5. Lo que no llegó no se muestra. Un enlace a una pantalla de otro paquete se suma cuando ese paquete se fusiona.
6. Una regla marcada «Regla propuesta por el diseño» espera que la DH la ratifique o la saque.
7. No más de dos PR de pantalla abiertos a la vez. Vos no fusionás ni ponés r9-ratificado.
```

## 10. Comprobación

Un programa cruzó las 353 pantallas del lienzo (versión 1798204628-fe71) con las 335 fichas de esta carpeta y las 18 que no tienen ficha acá: cada pantalla está en un solo paquete. Ya programadas: 15. En paquetes del tablero o del PR #1153: 255. En paquetes propuestos: 83. Hay 4 paquetes en partes y 15 pantallas que otro paquete también toca.

El 26-dic se sumaron a mano las 4 pantallas del 4.8 (`dim-lugar`, `dim-contar`, `dim-una`, `dim-tecnico`; lienzo 1798314139-aeae, fichas en `FICHAS_PANTALLAS_DIMENSIONES.md`): quedan 357 pantallas, 87 en paquetes propuestos.

El 1-ene-2027 a la tarde se sumaron a mano las 24 pantallas del 5.30, el 5.31 y el 5.32 (lienzo 1798822660-62c8, corregidas el mismo día en 1798841006-3eeb; fichas en `FICHAS_PANTALLAS_ALMACEN_Y_RUBROS.md`). El lienzo queda en 420 pantallas, contando las dos de eventos del 5.29 que suma el PR #1221.

El 26-dic a la tarde se sumaron a mano 27 pantallas en el 4.9, el 5.24, el 5.25 y el 5.26 (lienzo 1798326999-46b0, fichas en `FICHAS_PANTALLAS_PERSONALIZAR_Y_ENTREGA.md`): quedan 384 pantallas, 114 en paquetes propuestos.

El 1-ene-2027 se sumaron a mano las 10 pantallas del 5.27, el 5.28 y el 5.29 (lienzo 1798789861-78ea, fichas en `FICHAS_PANTALLAS_VIDRIERAS.md`). Son 394 pantallas. El mismo día se recuperó el dibujo de «Revisá tu pedido» (193), que desde el 26-dic estaba tapado por «Revisar el paquete» (264) por usar el mismo nombre: la 264 pasó a `ola5-revisarpaquete` (#1217).

El 1-ene-2027, a la noche, se sumaron a mano las 15 pantallas del 5.33 al 5.36 (312 a 326; lienzo 1798840886-919c, fichas en `FICHAS_PANTALLAS_LIBROS.md` y `FICHAS_PANTALLAS_OFICIOS_Y_BELLEZA.md`). Con las 24 del #1227 (288 a 311) son 435 pantallas.
