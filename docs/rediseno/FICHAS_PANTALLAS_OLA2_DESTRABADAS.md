# Fichas de pantalla de la Ola 2 destrabada — diseño antes de montar

| | |
|---|---|
| Estado | PROPUESTO. Diseño: nada de esto está en `main`. Se monta solo si la DH ratifica `FICHA_RATIFICACION_DESTRABE_PANTALLAS.md` |
| Fecha | 19-dic-2026 |
| Base | `main @ 7b7b032`; endpoints de `docs/api/openapi.json` 7.104.0; código leído en `apps/web/src` |
| Origen | Mandato de la DH del 19-dic-2026 (destrabar las pantallas pospuestas e incluirlas con su diseño) y fichas que faltaban según `INVENTARIO_PANTALLAS_PRE_OLA3.md` §7 B |
| Qué cubre | Los textos y el comportamiento del WP-0.6; WP-2.1, WP-2.2, WP-2.3a y WP-2.5; un paquete nuevo propuesto (WP-2.16, selector de lugar y migas); WP-2.9 a WP-2.15 |
| Qué no cubre | Las fichas F-1 a F-8 de la Ola 3 (ya están en `ESPECIFICACION_OLA3_EXPEDIENTE.md`), las olas 4 a 6 y lo que no es pantalla (§16) |
| No toca | `App.tsx`, servidor, contratos, openapi ni migraciones |

**Actualización, 23-dic-2026:** la DH aprobó dibujos nuevos de las pantallas de §8.2, §8.4, §9 y §11 a §15. Los textos exactos y el comportamiento están en `../pantallas/FICHAS_PANTALLAS_CUENTA_Y_GESTION.md` (§9 y §12 a §14) y `../pantallas/FICHAS_PANTALLAS_EXPEDIENTE_DEL_LUGAR.md` (§8.2, §8.4, §11 y §15); donde difieren, valen esas fichas. Las medidas de §1 y los componentes de §2 siguen vigentes para todas.

## 0. Cómo leer este documento

- Cada ficha usa los rótulos de la plantilla del `INVENTARIO_PANTALLAS_PRE_OLA3.md` §8. Lo que no aplica dice «No aplica» y por qué.
- Los textos entre « » son literales y van tal cual en pantalla. Lo que va entre { } es un dato.
- Las maquetas son de baja fidelidad (ancho de unas 36 columnas, equivalente a 390 px). Muestran orden y contenido, no color ni tipografía: eso lo ponen los tokens del repo (`var(--…)`).
- «Hoy» es lo que hay en `main @ 7b7b032`, leído en el código.
- Donde una ficha propone algo que el plan no dice, lo marca **Propuesta**. Todas las propuestas se juntan en §16 para que la DH las ratifique o las saque.
- Los componentes de honestidad se nombran como en `MAPA_RUTAS_PANTALLAS_OBJETIVO.md` §6. Su estado en `main @ 7b7b032` es el de `INVENTARIO_PANTALLAS_PRE_OLA3.md` §4.2: `FuenteYFecha` está hecho (`DatoConFuente` y `PieDeFuente`, en `components/base/`); `Cobertura`, `VacioHonesto` y `EstadoEnPalabras` están a medias (`DatoConFuente` recibe «con / total» por cifra; `lib/estadosHonestos.ts`; `lib/estadosReporteVecino.ts`, solo para reportes); `Esperando` y `FallaEnPalabras` son nuevos (§2.1 y §2.2). Cuando una ficha nombra uno de estos componentes, lo que obliga es **el texto y el comportamiento que la ficha escribe**, no que exista un componente con ese nombre: si el repo ya tiene uno que sirve, se usa; si no, el PR resuelve la pantalla con el texto de la ficha y lo declara.
- No se construyen acá `DatoDelNivelSuperior`, `PocasConfirmaciones` y `PuntoProtegido` (van con la Ola 3, `INVENTARIO` §7 C), ni `PropuestaNoCompromiso` (Ola 4) ni `OfertaDeclarada` (Ola 5).

## 1. Medidas que valen para todas las fichas

1. **390 px sin cortes** ni desplazamiento horizontal. Se mira también a 360 px.
2. **Objetivos táctiles de 44 px o más**, separados al menos 8 px. Hoy Más tiene 47 objetivos por debajo de ese tamaño (H-9): ninguna pantalla nueva suma uno.
3. **Texto de 14 px o más**, contraste AA, y nada que dependa solo del color: el estado siempre lleva palabra.
4. **0 siglas a la vista.** Lo técnico va dentro del plegable «Detalle para quien audita», cerrado de entrada (§2.3). Esto rige para los textos fijos. Los datos que llegan de la API se muestran como llegan, salvo donde una ficha diga otra cosa.
5. **Voz:** voseo rioplatense, frases cortas, verbos en imperativo («Probá», «Elegí»), sin signos de exclamación y sin «error», «falla» o «inválido» sueltos.
6. **Siete estados:** cargando, vacío honesto, pocos datos (menos de 5), error, sin conexión, sin permiso y lleno. Cada ficha dice cuáles aplican; al que no aplica le pone la razón.
7. **«Sin dato» no es cero (R15).** Toda cifra que tenga total dice «N de M» y de qué lugar es.
8. **Sin puntaje ni ranking** entre lugares, comercios o personas (ADR-036). Orden alfabético (es-AR), por fecha o por cercanía; nunca por «mejor».
9. **Anti datos personales (ADR-038).** El aviso va antes del campo y ningún mensaje repite lo que la persona escribió.
10. **Teclado y lector de pantalla.** El orden de foco es el visual. Al abrir una pantalla, el foco va a su título. La espera se anuncia con `role="status"` y la falla con `role="alert"`. Se respeta `prefers-reduced-motion`.
11. **Alto máximo** declarado en cada ficha, en pantallas de teléfono de 844 px de alto.
12. **Peso.** El PR informa el chunk de entrada y el CSS (gzip -9) contra los topes del WP-2.6. Los topes de JavaScript de entrada son escalonados: 380 KB ya (389.120 B), 300 KB cuando el catálogo sale del chunk de entrada (WP-2.3a), 220 KB con la carga diferida por pantalla y 170 KB como meta; el de CSS es de 20 KB. En la última medición del veedor (#1061) la entrada medía 381.376 B: quedaban 7.744 B bajo el primer tope. Toda pantalla nueva va en chunk diferido.
13. **Capturas.** El PR adjunta capturas a 390 px de cada estado de la ficha, y el veedor audita la pantalla contra ella antes del merge.
14. **La alfa no se mueve.** El recorrido OP-R3 y las tareas 1 (crear cuenta y residencia) y 2 (reportar con ubicación) salen iguales: mismos pasos, mismo orden y mismos nombres de acceso.
15. **Cómo se llega a una pantalla nueva mientras no esté el WP-2.15.** El PR suma una fila al final del índice actual de Más (`ENTRADAS_MAS` en `lib/masIndice.ts`, «En esta pantalla»), con el título y la línea que dice la ficha. La fila lleva a la pantalla nueva por su dirección, no a un título de la misma pantalla: el PR amplía la forma de la entrada y su prueba, y la nota del índice pasa a «Elegí una sección para ir directo o abrir otra pantalla.», porque ya no todas están en el orden en que aparecen abajo. Las diez filas de hoy no cambian de lugar ni de nombre. El WP-2.15 las reordena todas por plano.

## 2. Componentes compartidos nuevos

### 2.1 `Esperando` (WP-0.6·1 y WP-2.2)

### Pantalla: Esperando (componente; sin ruta)
- **Para quién y para qué:** cualquier persona mientras se abre una pantalla. Que nunca vea un blanco y sepa que algo está pasando.
- **Cómo se llega:** automático, cuando el destino todavía no cargó. Hoy el único límite de espera está en la raíz y no muestra nada (H-1).
- **Datos:** ninguno.
- **Estados:** cargando, en cuatro tramos; falla (la carga terminó mal, §2.2). Vacío, pocos datos, sin permiso y lleno no aplican: es un estado de paso.
- **Componentes de honestidad que usa:** ninguno. No inventa porcentajes ni tiempos: no se sabe cuánto falta.
- **Textos visibles, exactos y sin siglas:**
  - Tramo 1 (de 0 a 300 ms): nada, para que una carga rápida no parpadee. El alto queda reservado (mínimo 320 px) y nada salta.
  - Tramo 2 (de 300 ms a 8 s): «Cargando…».
  - Tramo 3 (de 8 s a 20 s): lo anterior y, debajo, «Está tardando más de lo normal. Seguimos intentando.».
  - Tramo 4 (más de 20 s): lo anterior y los botones «Reintentar» e «Ir al inicio».
  - Una pantalla con texto propio lo pasa por parámetro y reemplaza solo «Cargando…» (por ejemplo «Cargando tu lugar…», F-1 de la Ola 3).
- **Escalones:** No aplica.
- **Paso del ciclo:** ninguno.
- **Aceptación:**
  - la cabecera y la barra siguen a la vista y se pueden usar mientras carga: se puede cambiar de pestaña;
  - con la carga del panel diferido de Más retrasada 2,5 s se lee «Cargando…» (criterio del WP-0.6);
  - con 4G lenta se ven los cuatro tramos (capturas a 0,2 s, 1 s, 9 s y 21 s);
  - el lector de pantalla anuncia «Cargando» una sola vez;
  - sin animación si la persona pidió menos movimiento;
  - pesa menos de 0,5 KB con gzip y no suma dependencias.
- **Maqueta:**

```
Tramo 2: de 300 ms a 8 s
+----------------------------------
| Cabecera                  (queda)
|-----------------------------------
|
|   Cargando…
|
|-----------------------------------
| Inicio Mapa Preguntar Más Portal
+----------------------------------

Tramo 4: más de 20 s
+----------------------------------
| Cabecera                  (queda)
|-----------------------------------
|   Cargando…
|   Está tardando más de lo normal.
|   Seguimos intentando.
|
|   [ Reintentar ]  [ Ir al inicio ]
|-----------------------------------
| Inicio Mapa Preguntar Más Portal
+----------------------------------
```

### 2.2 `FallaEnPalabras` (WP-0.6·4)

### Pantalla: Falla en palabras (componente; sin ruta)
- **Para quién y para qué:** quien intentó algo (abrir una pantalla, enviar un reporte, preguntar) y no salió. Que entienda qué pasó, qué quedó guardado y qué puede hacer. Hoy lee el mensaje técnico tal cual, por ejemplo «respuesta malformada de la plataforma» (H-6).
- **Cómo se llega:** automático, desde cualquier pantalla donde un pedido o una carga termina mal.
- **Datos:** la causa, que el cliente deduce del resultado (sin conexión, tiempo agotado, código de respuesta, respuesta que no se pudo leer). Nunca se muestra el mensaje del servidor ni el del navegador.
- **Estados:** esta ficha es el estado de error de todas las demás. Sus variantes son las causas de la tabla.
- **Componentes de honestidad que usa:** ninguno. En una escritura, dice con honestidad si se guardó, si no se guardó o si no se sabe.
- **Textos visibles, exactos y sin siglas:** tres líneas y un botón.
  - Línea 1: qué pasó (según la causa).
  - Línea 2: qué quedó guardado. Solo si la acción era una escritura:
    - «No se guardó nada.», cuando se sabe que no llegó;
    - «Tu {reporte o cambio} quedó guardado.», cuando llegó y falló un paso posterior;
    - «No sabemos si se guardó. Mirá en «Tus reportes» antes de enviarlo de nuevo.», cuando se cortó después de enviar.
  - Línea 3: qué podés hacer.
  - Botón primario según la causa; «Ir al inicio» como salida siempre disponible.

| Causa | Línea 1 | Línea 3 | Botón |
|---|---|---|---|
| Sin conexión | «Sin conexión.» | «Probá de nuevo cuando tengas señal.» | «Reintentar» |
| El servidor no responde o responde mal | «No pudimos traer la información.» | «El problema es nuestro, no tuyo. Probá de nuevo en unos minutos.» | «Reintentar» |
| Respuesta que no se pudo leer | «Recibimos una respuesta que no pudimos leer.» | «Probá de nuevo. Si sigue igual, probá más tarde.» | «Reintentar» |
| Demasiados pedidos seguidos | «Hiciste muchos pedidos seguidos.» | «Esperá un minuto y probá de nuevo.» | «Reintentar» |
| Sesión vencida | «Tu sesión se venció.» | «Ingresá de nuevo para seguir.» | «Ingresar» |
| Sin permiso | «Tu cuenta no tiene permiso para esto.» | «Podés volver al inicio.» | «Ir al inicio» |
| Cuenta de visitante | «Tu cuenta de visitante solo puede mirar.» | «Para reportar o publicar necesitás una cuenta de vecino o de ciudadano.» | «Ir al inicio» |
| No existe | «No encontramos lo que buscabas.» | «Puede que ya no exista o que el enlace esté incompleto.» | «Ir al inicio» |
| Ya cambió | «Esto ya cambió mientras lo mirabas.» | «Actualizá la pantalla para ver cómo está ahora.» | «Actualizar» |
| Lo escrito no sirve | «Revisá lo que escribiste.» y, debajo, «Falta completar: {campo}.» | (sin línea 3) | «Volver a escribir» |
| No se pudo abrir la pantalla | «No pudimos abrir esta pantalla.» | «Suele pasar con señal débil. Probá de nuevo.» | «Reintentar» |
| Cualquier otra | «Algo salió mal de nuestro lado.» | «Probá de nuevo. Si sigue igual, probá más tarde.» | «Reintentar» |

- **Escalones:** No aplica.
- **Paso del ciclo:** todos, como salida de error.
- **Aceptación:**
  - ningún texto visible contiene `malformada`, `VITE_`, `DataSource`, un código de respuesta ni el mensaje del servidor (criterio del WP-0.6);
  - el detalle técnico, si hace falta para quien audita, va en «Detalle para quien audita» (§2.3), con el camino pedido y el código de respuesta, nunca con datos de la persona;
  - ninguna falla repite lo que la persona escribió;
  - toda falla tiene una salida con objetivo táctil de 44 px;
  - la falla se anuncia con `role="alert"` y el foco va a su primera línea;
  - los textos de «Lo escrito no sirve» nombran el campo con el rótulo que la persona ve, no con el nombre del campo del contrato.
- **Maqueta:**

```
+----------------------------------
| No pudimos traer la información.
|
| No se guardó nada.
|
| El problema es nuestro, no tuyo.
| Probá de nuevo en unos minutos.
|
| [ Reintentar ]   [ Ir al inicio ]
|
| > Detalle para quien audita
+----------------------------------
```

### 2.3 «Detalle para quien audita» (patrón)

- Un plegable cerrado de entrada, con ese rótulo exacto, al pie de la pantalla o de la tarjeta que lo necesite.
- Adentro va lo que sirve a quien audita y a nadie más: códigos de control, nombres técnicos de tipos de sello, huellas completas, camino y código de la respuesta, algoritmos.
- Nunca contiene datos personales ni lo que la persona escribió.
- La prueba de siglas del WP-0.6·3 no cuenta el texto de un plegable cerrado. Si Vibe encuentra que sí lo cuenta, el detalle pasa a la pantalla de auditoría (WP-2.11) y se avisa en el PR.

## 3. WP-0.6: lo que cambia a la vista

Siete cambios, un PR por número, en el orden del plan. La ficha de los cambios 1 y 4 son §2.1 y §2.2.

### 3.1 WP-0.6·2: un solo parseo de `#nodo/:clave/:sub`

- **Hoy:** `RE_NODO` en `lib/navegacionIA.ts` solo acepta `#nodo/:clave`. Un enlace con subnodo abre Inicio (H-2).
- **Debe pasar:** `#nodo/capital/centro` abierto en una pestaña nueva lleva al Mapa con ese lugar elegido y las migas «San Juan › Capital › Centro». `#nodo/capital` lleva al Mapa con el departamento.
- **Una clave que no existe no cambia la pantalla** (parseo estricto, R15). **Propuesta, a verificar por Vibe:** el catálogo tiene una función que devuelve el primer nodo cuando no encuentra la clave (`nodosSubnodosCatalog.ts`, `find(…) || NODOS_NAV_ITEMS[0]`). Si el hash usa esa función, un lugar inexistente se vería como Capital sin avisar. Lo correcto es el Mapa sin lugar elegido y la línea «No encontramos ese lugar.».
- **Aceptación:** el caso de arriba, más una prueba por cada forma de hash de la tabla de §4.

### 3.2 WP-0.6·3: prueba de siglas y corrección de textos

- **Qué ve la persona:** ninguna sigla de ingeniería en los siete destinos. El inventario (H-5) encontró, entre otros: en Más «Demo final (VIG-007)» y «ADR-087 + registro EV-153»; en el Portal «R15», «ADR-027», «R5» y «ADR-036»; en Inicio «API» y «synthetic».
- **Regla de reemplazo:** se dice lo que la persona entiende, no la sigla expandida. Se pone la idea, no el número de la decisión. Ejemplos a confirmar contra cada pantalla:
  - «R15» pasa a «Cuando no hay dato, lo decimos.»;
  - «ADR-027» pasa a «Nunca guardamos tu domicilio.»;
  - «ADR-036» pasa a «No hacemos rankings de lugares ni de comercios.»;
  - la referencia técnica (la decisión, el registro de evidencia) se mueve a «Detalle para quien audita».
- **Aceptación:** la prueba nueva recorre los siete destinos con datos de prueba y pasa; el patrón y la lista de excepciones viven en la prueba; las pruebas existentes que afirmaban un texto corregido se nombran en el PR. Ya existe una guardia parcial (`lib/productoSinJerga.test.ts`, OP-R1): la nueva la completa sobre el texto que realmente se ve.

### 3.3 WP-0.6·5: `button { font: inherit; }`

- **Qué ve la persona:** el selector «San Juan ▼» y otros botones dejan de salir en Arial (H-10).
- **Aceptación:** captura antes y después del selector; ningún otro cambio visible. Si el cambio mueve el alto de algún botón por debajo de 44 px, el PR lo corrige en el mismo lugar.

### 3.4 WP-0.6·6: el aviso del modo de prueba

- **Hoy:** «Modo sintético: los datos no provienen de la API real.» y una línea técnica con `DataSource=…` y `VITE_MOCK_API=1` (H-12).
- **Texto nuevo, exacto:** «Estás viendo datos de prueba. Lo que hagas acá no se guarda.»
- **La línea técnica** pasa a «Detalle para quien audita» (§2.3) o a atributos `data-`, a elección de Vibe, pero no queda a la vista.
- **Se conserva:** `role="alert"` y el `data-testid` actuales, para no romper pruebas.
- **Aceptación:** a 390 px ocupa dos líneas como máximo; no contiene `DataSource`, `VITE_` ni «sintético».

### 3.5 WP-0.6·7: «Comparar»

- **Hoy:** el botón navega a `#comparar`, que ningún parseo reconoce (H-3).
- **Debe pasar:** desde cualquier destino, un toque en «Comparar» abre el Mapa con la sección «Dos lugares, la misma lectura» desplegada, a la vista y con el foco en su título. El botón «Atrás» del navegador vuelve a donde la persona estaba.
- **Se conserva** la comparación federada en el producto (P-1). Su ficha de contenido es §8.4.
- **Aceptación:** la de la lista del WP-0.6: «Comparar» lleva a la comparación federada desde cualquier destino.

## 4. WP-2.1: router por tabla (sin cambio visible)

### Pantalla: Qué abre cada dirección (sin ruta propia)
- **Para quién y para qué:** quien abre un enlace o toca la barra. Que cada dirección lleve a la misma pantalla que hoy. Es un refactor puro (D-AR-8).
- **Cómo se llega:** por el hash de la dirección.
- **Datos:** ninguno.
- **Estados:** un hash que no se reconoce no cambia la pantalla y no muestra mensaje (parseo estricto, R15). Cargando, vacío, pocos datos, error, sin conexión, sin permiso y lleno no aplican: el paquete no agrega espera ni texto.
- **Componentes de honestidad que usa:** ninguno.
- **Textos visibles, exactos y sin siglas:** ninguno nuevo.
- **La tabla** (de `ESPECIFICACION_OLA2_CARCASA_MAPA.md`, con la fila del subnodo ya corregida por el WP-0.6·2):

| Hash de hoy | Abre | Marca en la barra |
|---|---|---|
| `''`, `#`, `#inicio` | Inicio | Inicio |
| `#mapa`, `#preguntar`, `#mas`, `#portal` | la pantalla del mismo nombre | la misma |
| `#reportar` | Reportar | ninguna (es la acción primaria) |
| `#nodo/:clave` | Mapa, con ese departamento | Mapa |
| `#nodo/:clave/:sub` | Mapa, con ese lugar | Mapa |
| `#comercio/:id` | Más, con ese comercio | Más |
| `#lugar/:id` | Portal, con ese lugar | Portal |
| `#lab` | Laboratorio (`lab.html`, desde el WP-2.4) | ninguna |
| `#demo` | Demo | ninguna |

- **Las formas con barra** (`#/mi`, `#/datos`, `#/datos/auditoria`, `#/gestion`, `#/gestion/fuentes`, `#/gestion/capacidades`) entran con su pantalla como filas nuevas de la tabla, sin tocar el parser. Las redirecciones de las formas viejas a las nuevas no forman parte de este destrabe.
- **Escalones:** No aplica.
- **Paso del ciclo:** ninguno.
- **Aceptación:**
  - una prueba recorre la tabla y comprueba que cada hash abre la misma pantalla que hoy;
  - capturas a 390 px de las cinco pestañas, antes y después, idénticas;
  - el recorrido OP-R3 y las tareas 1 y 2 de la alfa salen igual;
  - `ComerciosPanel` y `PatrimonioPublicoPanel` reciben el id por parámetro y ya no leen el hash;
  - lo que la persona ve, el foco y el desplazamiento quedan como hoy: el foco al título entra con cada pantalla nueva, no acá.
- **Maqueta:** No aplica; la tabla es la maqueta.

## 5. WP-2.2: carga diferida por pantalla

### Pantalla: cualquier destino, mientras se abre
- **Para quién y para qué:** quien cambia de pestaña con señal lenta. Que la cabecera y la barra queden a la vista y que haya un texto en lugar de un blanco (H-1).
- **Cómo se llega:** automático.
- **Datos:** ninguno.
- **Estados:** cargando (`Esperando`, §2.1), falla de carga (`FallaEnPalabras`, causa «No se pudo abrir la pantalla», §2.2) y sin conexión (la misma, con la causa «Sin conexión»). Los demás no aplican.
- **Componentes de honestidad que usa:** `Esperando` y `FallaEnPalabras`.
- **Textos visibles, exactos y sin siglas:** «Cargando…» en todos los destinos. Las pantallas nuevas pasan el suyo (cada ficha lo dice). Lo demás es de §2.1 y §2.2.
- **Orden de carga** (del plan): primero `ArtefactosRoot` (con A1 a A4) y la exportación a Drive; después el resto, por plano.
- **Escalones:** No aplica.
- **Paso del ciclo:** ninguno.
- **Aceptación:**
  - `App.tsx` por debajo de 300 líneas y el chunk de entrada dentro del tope (criterios del paquete);
  - capturas a 390 px con 4G lenta en los cuatro tramos de §2.1, para Inicio, Mapa, Más y Portal;
  - sin conexión, al abrir un destino que no se cargó: «No pudimos abrir esta pantalla.» con «Reintentar»; al volver la señal y reintentar, la pantalla abre sin recargar la página y la pestaña activa sigue marcada;
  - un destino que ya cargó no vuelve a mostrar espera al volver a él en la misma visita;
  - el recorrido OP-R3 y las tareas 1 y 2 de la alfa salen igual.
- **Maqueta:** la de §2.1.

## 6. WP-2.3a: el catálogo en un chunk diferido

### Pantalla: «Crear tu cuenta» y «Entrar con tu cuenta» (en Más hoy; en Mi cuenta desde el WP-2.9)
- **Para quién y para qué:** quien se crea una cuenta y declara dónde vive (tarea 1 de la alfa). Que la lista de departamentos y zonas siga andando con 4G lenta ahora que el catálogo carga bajo demanda.
- **Cómo se llega:** como hoy; no cambia ningún acceso.
- **Datos:** el catálogo de departamentos (`NODOS_NAV_ITEMS`, que `lib/miCuenta.ts` e `IngresarCuenta.tsx` importan hoy dentro del paquete principal) y las zonas de cada departamento, que ya vienen de la API.
- **Estados:**
  - cargando el catálogo: el campo «Tu nodo» queda desactivado con el texto «Cargando los lugares…» (`role="status"`);
  - falla del catálogo: «No pudimos cargar los lugares.» con «Reintentar», y debajo «Podés crear tu cuenta ahora y declarar tu zona después.»;
  - cargando zonas, sin zonas y falla de zonas: los que ya existen, sin cambios;
  - lleno: como hoy.
- **Componentes de honestidad que usa:** `Esperando` (en su forma de campo) y `FallaEnPalabras` (en su forma de línea).
- **Textos visibles, exactos y sin siglas:** los dos de arriba. Se conservan «¿Dónde vivís?», la nota «con tu zona declarada la plataforma puede mostrarte lo que pasa cerca; tu domicilio exacto jamás se registra» (tal como está hoy), «Tu nodo», «Tu zona» y «Declarar después (podés hacerlo desde Más)». Ese último pasa a «desde Mi cuenta» en el PR del WP-2.9, no antes.
- **Escalones:** departamento y zona.
- **Paso del ciclo:** reportar (la cuenta es la puerta de entrada).
- **Aceptación:**
  - crear cuenta y elegir residencia funcionan igual con 4G lenta (criterio del paquete);
  - capturas a 390 px de los cuatro estados con el catálogo retrasado;
  - con el catálogo caído se puede terminar de crear la cuenta sin zona;
  - el tope de 300 KB del WP-2.6 (307.200 B con gzip -9) se cumple, con la medición en el PR;
  - la tarea 1 de la alfa sale igual.
- **Maqueta:**

```
+----------------------------------
| ¿Dónde vivís?
| con tu zona declarada la plataforma
| puede mostrarte lo que pasa cerca;
| tu domicilio exacto jamás se registra
|
| Tu nodo
| [ Cargando los lugares…       ▾ ] (apagado)
|
| Tu zona
| (se muestra cuando elegís nodo)
|
| [ Terminar ]  (apagado)
| [ Declarar después ]
+----------------------------------
```

**Observación que no entra en este paquete:** «Tu nodo» y «este nodo todavía no tiene zonas declaradas» usan «nodo», que para quien no conoce el proyecto no dice nada. «Departamento» lo diría. No se cambia acá para no tocar la tarea 1 de la alfa; queda en §16.

## 7. WP-2.16 (propuesto): selector de lugar y migas

**Propuesta.** El inventario (H-7) pide una ficha de `SelectorLugar` y `MigasTerritoriales` y el plan no tiene paquete que construya los componentes antes de la Ola 3. Se propone uno: WP-2.16, después del WP-2.3a (necesita el catálogo diferido) y antes del WP-2.5. Si la DH prefiere no crear el paquete, la ficha pasa al WP-3.2 sin cambios y la franja de hoy sigue como está.

**Aprobado por la DH (22-dic-2026):** el selector va en tres niveles, departamento › distrito o localidad › barrio o paraje. El dibujo que manda es la pantalla 9 del [lienzo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola2-selector). Esta ficha reemplaza a la de dos niveles.

### Pantalla: Selector de lugar y migas (componente de cabecera; reemplaza a `TerritorialNavStrip`)
- **Para quién y para qué:** quien quiere saber de qué lugar habla la pantalla o cambiarlo. Hoy la franja se corta a 390 px («San Juan ▼ › Capital · Expediente · Compar…») y «Expediente» abre el itinerario del Mapa, no un expediente (H-7).
- **Cómo se llega:** está en la cabecera del Mapa. En la Ola 3 estará también en Mi lugar y en el Expediente.
- **Datos:** el catálogo de departamentos y lugares (diferido desde el WP-2.3a; desde el WP-2.3b, `GET /api/nodos` y `GET /api/nodos/{clave}/subnodos`). Son 19 departamentos y 1.443 lugares de adentro; se muestran 1.428, porque 15 barrios están repetidos (`docs/AI_STUDIO_AUDITORIA_BARRIOS_DUPLICADOS_Y_CASCADA.md`).
  - El distrito o la localidad de cada barrio o paraje sale de `parent_key`. Para los barrios depende de la carga de `docs/georef/BARRIOS_DISTRITO_CARGA.csv`; sin ella, casi todos caen en «Sin distrito».
  - Si el padre de un lugar no es distrito ni localidad, se sube hasta encontrar uno.
  - Hay lugares con el mismo nombre en distintos departamentos: se identifican por su clave, nunca por el nombre.
- **Estados:**
  - cargando: «Cargando los lugares…»;
  - sin lugar elegido: las migas dicen solo «San Juan»;
  - lleno;
  - búsqueda sin resultados: «No encontramos ese lugar. Probá con otra parte del nombre.»;
  - barrio o paraje sin distrito cargado: se llega por «Sin distrito», al final del segundo nivel; no se le inventa uno;
  - falla del catálogo: «No pudimos cargar los lugares.» y «Reintentar»; sin conexión: «Sin conexión. Probá de nuevo cuando tengas señal.»;
  - pocos datos y sin permiso: no aplican.
- **Componentes de honestidad que usa:** ninguno propio. No muestra estados de activación ni cifras: eso lo dice el Portal (P-2).
- **Textos visibles, exactos y sin siglas:**
  - migas: «San Juan › Capital › Centro». El último tramo va en negrita y sin enlace (`aria-current="page"`). «San Juan» abre el Portal (P-2: San Juan entero no tiene expediente). Si no entra en una línea, pasa a dos; no se corta;
  - botón «Cambiar lugar»;
  - botón «Recorrido del lugar» (hoy «Expediente»; vuelve a llamarse así cuando exista el expediente de la Ola 3) y botón «Comparar» (§3.5);
  - hoja: título «Elegí un lugar»; campo «Buscá tu barrio, paraje o departamento» (el mismo texto de F-1); botón «Cerrar»;
  - sin buscar, la hoja muestra un nivel por vez, con su título y el paso:
    1. «Departamento», «1 de 3»: los 19, en orden alfabético;
    2. «Distrito o localidad», «2 de 3»: primero «Todo {departamento}»; después, cada uno con su tipo, «Distrito» o «Localidad». El que no tiene nada adentro se elige al tocarlo. Al final, si hace falta, el título «Sin distrito» y una fila «Barrios de {departamento}», «Parajes de {departamento}» o «Barrios y parajes de {departamento}», con «No tienen un distrito cargado»;
    3. «Barrio o paraje», «3 de 3»: primero «Todo {distrito}»; después, los grupos «Barrios» y «Parajes». La única parte de un paraje (`subparaje`) va con los parajes;
  - los niveles ya elegidos quedan arriba, con «Departamento» o «Distrito o localidad», su nombre y «Cambiar», que vuelve a ese nivel;
  - en el tercer nivel, bajo el título: «Agrupados por cercanía. Falta confirmar el distrito.». No va en «Sin distrito»;
  - la fila del lugar elegido dice «✓ Elegido»;
  - buscando: nombre y, debajo, «{tipo} · {distrito o localidad} · {departamento}», hasta 20 resultados. Si hay más: «Hay más resultados. Escribí más del nombre para encontrarlo.»;
  - franja, en las pantallas que no son el Mapa: el nombre del lugar más chico elegido y, debajo, los niveles que lo contienen («Barrio Agros» y «Capital › Desamparados»), con «Cambiar». Abre la misma hoja.
- **Orden de las listas:** alfabético en es-AR, con los números por su valor («9 de Julio» antes que «25 de Mayo»). Un grupo de más de 25 lugares se separa por letra, sin contar «Barrio», «Villa», «Loteo» ni «Asentamiento» al principio (Barrio Agros va en la A). Los que empiezan con un número van bajo «Con número».
- **Escalones:** la escalera del ADR-090 empieza en el departamento y baja a distrito o localidad, y a barrio o paraje. Se puede parar en cualquiera. Un departamento sin activar también se puede elegir.
- **Paso del ciclo:** ver.
- **Aceptación:**
  - a 390 px las migas y los botones no se cortan; el tercer escalón se abre (H-2 y H-7); a 360 px tampoco se cortan los nombres largos;
  - cabecera de lugar de 3 líneas como máximo (migas en 2 y botones en 1, aparte de la segunda fila de botones);
  - la hoja es un diálogo modal con título; el foco entra al campo de búsqueda, queda dentro de la hoja, `Esc` la cierra y el foco vuelve al botón «Cambiar lugar»;
  - al reabrirla, muestra el nivel donde está el lugar elegido; al pasar de nivel, la lista vuelve arriba;
  - los resultados son botones de 44 px de alto;
  - orden alfabético en es-AR, sin ranking ni «cerca de vos»;
  - el catálogo no entra al paquete de entrada (WP-2.3a);
  - capturas a 390 px: cerrado, hoja, dentro de un departamento, dentro de un distrito, «Sin distrito», búsqueda, sin resultados, cargando y falla.
- **Maqueta:**

```
Cerrado (cabecera del Mapa)
+----------------------------------
| San Juan › Capital › Centro
| [ Cambiar lugar ]
| [ Recorrido del lugar ] [ Comparar ]
+----------------------------------

Hoja, primer nivel
+----------------------------------
| Elegí un lugar            [Cerrar]
| Buscá tu barrio, paraje o
| departamento
| [                               ]
|
| Departamento                1 de 3
| 9 de Julio                      ›
| 25 de Mayo                      ›
| Albardón                        ›
| …
+----------------------------------

Hoja, segundo nivel
+----------------------------------
| Departamento
| Capital                   Cambiar
|
| Distrito o localidad        2 de 3
| Todo Capital
| Centro                          ›
|   Distrito
| Concepción                      ›
|   Distrito
| Desamparados                    ›
|   Distrito
| …
+----------------------------------

Hoja, tercer nivel
+----------------------------------
| Departamento
| Capital                   Cambiar
| Distrito o localidad
| Desamparados              Cambiar
|
| Barrio o paraje             3 de 3
| Agrupados por cercanía. Falta
| confirmar el distrito.
| Todo Desamparados
| Barrios
| A
| Barrio Agros              ✓ Elegido
| …
+----------------------------------
```

## 8. WP-2.5: mapa con Argenmap, alternativa textual y comparación

El paquete tiene cuatro fichas: el Mapa (§8.1), la lista en texto (§8.2), el paso «Dónde» de Reportar (§8.3) y la comparación federada (§8.4). Va después del WP-2.1, el WP-2.2, el WP-2.3a y el WP-2.16, porque Reportar usa el mapa (tarea 2 de la alfa) y no se toca antes de tener la carga diferida.

### 8.1 Pantalla: Mapa (`#mapa`)
- **Para quién y para qué:** cualquiera. Ver dónde están las cosas del lugar y, con las capas, qué hay y qué se reportó.
- **Cómo se llega:** la barra «Mapa»; `#nodo/:clave` y `#nodo/:clave/:sub`; «Comparar» y «Recorrido del lugar» desde la cabecera de lugar (§7).
- **Datos:** los de hoy (territorios y capas con geometría). Mapa de fondo: Argenmap (teselas del IGN, sin clave). Google Maps solo si hay clave, como opción (D-AR-10). La biblioteca (Leaflet o MapLibre) se elige con medición en una EV: la ficha no depende de ella. Cada capa lleva su fuente y fecha con `FuenteYFecha`.
- **Estados:**
  - cargando: «Cargando el mapa…» (hoy: «Geocodificando territorios vía Places API (New)…»);
  - lleno;
  - una capa sin lugares: «Todavía no hay {capa} cargados para este lugar.»;
  - el mapa de fondo no carga: «No pudimos cargar el mapa de fondo. Los lugares siguen en la lista de abajo.»;
  - error y sin conexión: `FallaEnPalabras`;
  - pocos datos: no aplica, el mapa no resume cifras; sin permiso: no aplica, es público.
- **Componentes de honestidad que usa:** `FuenteYFecha`, `VacioHonesto` y el selector de lugar con migas (§7).
- **Textos visibles, exactos y sin siglas:**
  - título: «Mapa» (hoy: «Mapa Territorial y Geometrías PostGIS — Google Maps Platform», con un párrafo que nombra «Places API (New)», «Advanced Markers» y las capas en inglés; los dos salen de la vista y los reemplaza el control «Qué ver en el mapa»);
  - gesto: «Usá dos dedos para mover el mapa.» Aparece cuando alguien arrastra con un dedo sobre el mapa y se va a los 3 s;
  - control de capas, título «Qué ver en el mapa». Las cuatro capas de hoy, con nombre llano:
    - «Recursos del lugar» (hoy «Assets (Activos)»);
    - «Problemas reportados» (hoy «Problems (Problemáticas)»);
    - «Espacio público y comunidad» (hoy «Public Space (Espacio Público)»);
    - «Corredores (trazado provisional)» (hoy «Corredores (hipótesis v0.1)»);
  - cada capa con su cantidad: «{n}» o «Sin dato» (R15). Bajo «Corredores»: «Trazado provisional: todavía no lo confirmó el territorio.»;
  - atribución del mapa de fondo, a la vista, con el texto que pida el proveedor (se verifica en el PR contra sus condiciones vigentes);
  - sin clave de Google no se dice nada de claves ni de configuración (hoy: «falta configurar VITE_GOOGLE_MAPS_API_KEY», H-6);
  - el rótulo que va arriba del título («Cartografía Geoespacial Real · Places API (New) + Capas PostGIS SRID=4326 (EV-010)») sale de la vista y pasa a «Detalle para quien audita».
- **Escalones:** con un lugar elegido, el encuadre y la lista siguen a ese lugar. Sin lugar, San Juan entero. En un departamento sin activar el mapa se muestra y «Recursos del lugar» dice «Todavía no hay recursos cargados para este lugar.».
- **Paso del ciclo:** ver.
- **Aceptación:**
  - el mapa anda sin clave (criterio del paquete);
  - con un dedo se desplaza la página y con dos se mueve el mapa;
  - el mapa se puede enfocar y mover con las flechas, con + y − para el zoom, y `Tab` lo deja (el foco no queda atrapado);
  - el control de capas tiene objetivos de 44 px y cada casilla lleva su rótulo;
  - alto del mapa de 360 px; alto máximo de la pantalla: 6 pantallas con la lista en 20 y la comparación cerrada (hoy ocupa 10, H-8);
  - ningún texto de ingeniería ni en inglés.
- **Maqueta:**

```
+----------------------------------
| San Juan › Capital › Centro
| [ Cambiar lugar ]
| [ Recorrido del lugar ] [ Comparar ]
|
| Mapa
| +------------------------------+
| |                              |
| |      (mapa, 360 px)          |
| |  Usá dos dedos para mover    |
| |  el mapa.                    |
| |                              |
| +------------------------------+
| Mapa de fondo: {proveedor}
|
| Qué ver en el mapa
| [x] Recursos del lugar        12
| [x] Problemas reportados       4
| [ ] Espacio público y …   Sin dato
| [ ] Corredores (trazado provisional)
|     Trazado provisional: todavía
|     no lo confirmó el territorio.
|
| Los lugares, en lista …
+----------------------------------
```

### 8.2 Pantalla: Los lugares, en lista (dentro del Mapa)
- **Para quién y para qué:** quien no puede usar el mapa, o prefiere texto. Es la alternativa textual accesible. Hoy lista todos los territorios y capas sin paginar (H-8).
- **Cómo se llega:** debajo del mapa. Sigue a las capas y al lugar elegidos.
- **Datos:** los mismos que el mapa.
- **Estados:** cargando («Cargando los lugares…»); lleno; vacío honesto («Todavía no hay lugares cargados para esto.»); error y sin conexión (`FallaEnPalabras`). Pocos datos y sin permiso no aplican.
- **Componentes de honestidad que usa:** `VacioHonesto` y `FuenteYFecha`.
- **Textos visibles, exactos y sin siglas:**
  - título «Los lugares, en lista» y debajo «Lo mismo que ves en el mapa, en texto.»;
  - cada fila: nombre en negrita; debajo, tipo en palabras, departamento y capa;
  - paginación: «Mostrando {a} a {b} de {n}», «Anterior», «Siguiente». 20 por página, orden alfabético en es-AR;
  - al tocar una fila se abre ese lugar como hoy (`#nodo/:clave/:sub`); en la Ola 3, su expediente.
- **Escalones:** una página por lugar elegido; en un departamento, sus lugares de adentro.
- **Paso del ciclo:** ver.
- **Aceptación:**
  - nunca más de 20 filas por pantalla;
  - la paginación se maneja con teclado y con lector de pantalla («Página {x} de {y}» anunciada);
  - al pasar de página, el foco va al título de la lista;
  - la cantidad total coincide con la del control de capas.
- **Maqueta:**

```
+----------------------------------
| Los lugares, en lista
| Lo mismo que ves en el mapa,
| en texto.
|
| Centro
| Barrio · Capital · Recursos
| ---------------------------------
| {Lugar}
| {tipo} · {departamento} · {capa}
| …
| Mostrando 1 a 20 de 87
| [ Anterior ]        [ Siguiente ]
+----------------------------------
```

### 8.3 Pantalla: Reportar, paso 2 «Dónde» (`#reportar`)
- **Para quién y para qué:** quien reporta. Elegir un punto público de referencia, sin mapa de Google. Hoy el mapa del paso solo aparece con clave de Google y sin ella el texto manda a «Avanzado» (H-6).
- **Cómo se llega:** desde el paso 1, con «Continuar al paso 2».
- **Datos:** ubicación del dispositivo, solo si la persona lo permite; toque en el mapa; o un punto escrito a mano. La plataforma nunca guarda el domicilio.
- **Estados:** sin punto (el botón de seguir queda apagado y dice por qué); leyendo la ubicación; punto elegido; ubicación denegada; mapa no disponible; sin conexión. Pocos datos y sin permiso no aplican (el permiso de ubicación es del teléfono).
- **Componentes de honestidad que usa:** ninguno; el aviso de privacidad ocupa su lugar.
- **Textos visibles, exactos y sin siglas** (hoy → pasa a):

| Hoy | Pasa a |
|---|---|
| «nodo: {clave}», por ejemplo «nodo: caucete» | «Lugar: {nombre}», con el nombre que muestra el catálogo, por ejemplo «Lugar: Caucete» o «Lugar: Valle de Iglesia» |
| «usar mi ubicación» y «leyendo tu ubicación…» | Se conservan |
| «punto cargado: {lat}, {lng}» | «Ya elegiste un punto.» Las coordenadas quedan dentro de «Escribir el punto a mano» |
| «punto cargado desde tu ubicación: usá un punto PÚBLICO de referencia — la plataforma jamás registra tu domicilio», el aviso que aparece al usar la ubicación | «Ya elegiste un punto con tu ubicación. Si estás en tu casa, movelo a un punto público cerca: una esquina, una plaza o el frente del lugar. La plataforma nunca guarda tu domicilio.» Cuando el punto viene de la ubicación, este aviso reemplaza a «Ya elegiste un punto.» |
| «el mapa de referencia no está disponible en este dispositivo: usá «usar mi ubicación» o declará el punto a mano en «Avanzado»» | «No pudimos mostrar el mapa. Podés usar tu ubicación o escribir el punto a mano.» |
| «Avanzado: declarar el punto a mano» | «Escribir el punto a mano» |
| «usá un punto PÚBLICO de referencia (esquina, plaza, frente del lugar): la plataforma jamás registra tu domicilio» | «Elegí un punto público de referencia: una esquina, una plaza o el frente del lugar. La plataforma nunca guarda tu domicilio.» |
| «un reporte sin punto no es cartografiable» | «Elegí un punto para poder seguir.» |
| «categoría, descripción y punto son obligatorios — un reporte sin punto no es cartografiable», el error al enviar | «Revisá lo que escribiste.» y «Falta completar: {categoría, descripción o punto}.» (la causa «Lo escrito no sirve» de §2.2) |
| «no se pudo leer tu ubicación (permiso o señal) — declará el punto a mano en «Avanzado»» | «No pudimos leer tu ubicación. Podés tocar el mapa o escribir el punto a mano.» |
| «Latitud», «Longitud», «Volver», «Continuar al paso 2» y «Continuar al paso 3» | Se conservan |

- **Escalones:** No aplica.
- **Paso del ciclo:** reportar.
- **Aceptación:**
  - la tarea 2 de la alfa sale igual: mismos pasos, mismos botones, mismo orden;
  - sin clave de Google el punto se elige tocando el mapa; se puede arrastrar; con teclado, las flechas lo mueven;
  - con el mapa de fondo caído se puede seguir con «usar mi ubicación» o a mano;
  - ningún texto con `VITE_` ni coordenadas sueltas a la vista;
  - las pruebas que afirmaban los textos cambiados se nombran en el PR;
  - alto máximo: 2 pantallas.
- **Maqueta:**

```
+----------------------------------
| Paso 2 de 3 · Dónde
| Lugar: Caucete
|
| [ Usar mi ubicación ]
|
| +------------------------------+
| |   (mapa, toque para poner    |
| |    el punto)            (o)  |
| +------------------------------+
| Ya elegiste un punto.
|
| > Escribir el punto a mano
|
| Elegí un punto público de
| referencia: una esquina, una
| plaza o el frente del lugar. La
| plataforma nunca guarda tu
| domicilio.
|
| [ Volver ]  [ Continuar al paso 3 ]
+----------------------------------
```

### 8.4 Pantalla: «Dos lugares, la misma lectura» (sección del Mapa)
- **Para quién y para qué:** quien quiere ver cómo se lee lo mismo en dos lugares, sin ordenar ni puntuar (ADR-036). La DH la dejó en el producto (P-1). Hoy abre con «02. Comparabilidad sin Homogeneización · Demo Base + PostGIS + R5-UI» y se lee en dos columnas.
- **Cómo se llega:** con «Comparar» (§3.5) y al final del Mapa. Llega desplegada si viene de «Comparar» y plegada si no, para que el Mapa no crezca.
- **Datos:** los de hoy: los siete dominios (`DOMAINS` en `data/federatedModel.ts`) y, por lugar, sus capas con su custodia, sus registros con su estado y sus geometrías. La persona elige un dominio por vez y dos lugares entre los que hay cargados.
- **Estados:** cargando; lleno; un lugar que no activa el dominio elegido («Este lugar todavía no tiene {dominio} cargado.»); sin dato («Sin dato», nunca 0); error y sin conexión (`FallaEnPalabras`). Pocos datos y sin permiso no aplican.
- **Componentes de honestidad que usa:** `VacioHonesto` y `FuenteYFecha`.
- **Textos visibles, exactos y sin siglas:**
  - título «Dos lugares, la misma lectura» (hoy «Comparación Federada — Misma lectura, dos departamentos de San Juan»);
  - apertura: «Elegí qué comparar y dos lugares. Cada lugar usa sus propios nombres: no hay puntajes ni se ordena a nadie.» (hoy: «Los 7 dominios transversales permiten comparar Capital, Caucete e Iglesia sin uniformar ni forzar el vocabulario local de cada nodo.»);
  - «Qué comparar» (hoy «Dominio transversal:») con los siete botones de hoy: «Activos y comercios», «Espacio público», «Problemáticas urbanas», «Salud y resiliencia», «Comunidad y educación», «Producción local» y «Turismo y patrimonio». Cada botón tiene 44 px de alto como mínimo. El elegido lleva `aria-pressed` y una marca además del color. Arranca en «Problemáticas urbanas», como hoy;
  - selectores «Primer lugar» y «Segundo lugar» (hoy son dos listas sin rótulo). Cada uno deja afuera el lugar que eligió el otro, como hoy;
  - botón «Ficha» de cada lugar: se conserva, con objetivo de 44 px;
  - por lugar, «{m} registros en {n} capas» (hoy «{n} capa(s) · {m} registro(s) · {k} WKT»; la cuenta de WKT pasa a «Detalle para quien audita»);
  - capas: «Capas: {nombre de la capa}, con datos de {custodio}» (hoy «Capas declaradas: … (tipo de geometría · Custodia: …)»; el tipo de geometría pasa al detalle). Los custodios se dicen como hoy: «Comunidad», «Instituciones» y «Comercios / Productores»;
  - lugar que no activa el dominio: «Este lugar todavía no tiene {dominio} cargado.» (hoy «Este nodo no activa el dominio “{dominio}”. La federación respeta el vocabulario local: no se fuerza la capa.»);
  - registros: hasta 10 por lugar, cada uno con su título y debajo «Fuente: {fuente} · {estado}», con «Mostrando {a} a {b} de {n}» y «Ver más». Los estados se dicen «Verificado», «Validación comunitaria», «Pendiente de validación» y «Dato de demostración» (hoy «Demo sintética (R5)»). La capa de cada registro, que hoy se ve, pasa al detalle.
- **Se quita** la barra de proporción entre activos y problemáticas («Activos en dominio (…)» y «Problemáticas en dominio (…)»): convierte a dos lugares en un puntaje (ADR-036). Es la propuesta E de §16.1.
- **Escalones:** compara departamentos, los que hay cargados.
- **Paso del ciclo:** ver e interpretar.
- **Aceptación:**
  - sin orden, sin proporciones y sin «WKT», «PostGIS», «R5» ni nombres de ingeniería a la vista;
  - a 390 px, una sola columna: primero el «Primer lugar» y después el «Segundo lugar», con las mismas partes en el mismo orden;
  - al cambiar de dominio se anuncia «Mostrando {dominio}» con `role="status"` y el foco queda en el botón elegido;
  - alto máximo con la sección desplegada: 4 pantallas con 10 registros por lugar;
  - capturas a 390 px: plegada, desplegada, un lugar sin ese dominio, sin dato, falla.
- **Maqueta:**

```
+----------------------------------
| Dos lugares, la misma lectura
| Elegí qué comparar y dos lugares.
| Cada lugar usa sus propios nombres:
| no hay puntajes ni se ordena a
| nadie.
|
| Qué comparar
| [ Activos y comercios ]
| [ Espacio público ]
| [ Problemáticas urbanas ]  ✓
| [ Salud y resiliencia ]
| …
|
| Primer lugar   [ Capital       ▾ ]
| [ Ficha ]
| 14 registros en 3 capas
| Capas: {capa}, con datos de
| {custodio}
| {título del registro}
| Fuente: {fuente} · Verificado
| …
| Mostrando 1 a 10 de 14
| [ Ver más ]
|
| Segundo lugar  [ Caucete       ▾ ]
| [ Ficha ]
| Este lugar todavía no tiene
| Problemáticas urbanas cargado.
+----------------------------------
```

## 9. WP-2.9: Mi cuenta (`#/mi`)

### Pantalla: Mi cuenta (`#/mi`)
- **Para quién y para qué:** cualquier persona. Con sesión, ver y manejar lo suyo: sus reportes, dónde vive y sus datos. Sin sesión, entrar o crear la cuenta. Junta en un solo lugar lo que hoy está repartido en Más (`MiCuenta`, `BarraSesion`, `MisReportesVecino`, `AparienciaPanel`), como pide el criterio del paquete.
- **Cómo se llega:**
  - Más › «Mi cuenta», con el mismo nombre de acceso de hoy, para que la alfa lo siga encontrando donde lo busca;
  - `#/mi`;
  - «Ingresar» desde cualquier pantalla (F1, ya construido) lleva acá cuando no hay sesión.
- **Datos:** `GET /api/auth/me` (la sesión); `GET /api/reportes/mios` (cada reporte con su historial: estado anterior, estado nuevo, justificación y fecha; el sello del moderador no se muestra); `PUT /api/me/residencia`; `GET /api/me/export`; y `POST /api/me/logout-all` (cerrar sesión en todos los dispositivos).
- **Estados:**
  - sin sesión: las formas de hoy para crear la cuenta y para entrar, sin cambios;
  - cargando: «Cargando tu cuenta…»;
  - lleno;
  - vacío honesto en «Mis reportes»: «Todavía no reportaste nada.» con «Reportar algo»;
  - error por bloque: un bloque que falla no tira a los demás (`FallaEnPalabras`);
  - sin conexión;
  - sin permiso: en una cuenta de visitante, los bloques de escritura dicen «Tu cuenta de visitante solo puede mirar.»;
  - pocos datos: no aplica.
- **Componentes de honestidad que usa:** `EstadoEnPalabras` (lo de `lib/estadosReporteVecino.ts`: Recibido, En evaluación, En gestión, Resuelto, No corresponde), `VacioHonesto` y `FuenteYFecha` en las fechas.
- **Textos visibles, exactos y sin siglas:**
  - título «Mi cuenta» y, debajo, «Entraste como {alias o correo}.»;
  - una sola frase de perfil, la que corresponda (reemplaza a la lista de tres perfiles con sus siglas):
    - vecino: «Sos vecino de {zona}. Lo declaraste vos: la plataforma no lo verifica y nunca guarda tu domicilio.»;
    - ciudadano: «Tu cuenta todavía no tiene zona. Si declarás dónde vivís, se activa el seguimiento de los pedidos de tu departamento.»;
    - visitante: «Tu cuenta es de visitante: solo podés mirar. Tu alias es {alias} y tu zona de tránsito, {zona}. Las declaraste vos y la plataforma nunca te ubica.»;
  - «Mis reportes» (no se muestra a visitantes). Cada fila: «{categoría}», «{fecha}», el estado en palabras y, si hay, «Último cambio: {justificación}». Al tocarla se abre el historial, con una línea por cambio: «{fecha} · Pasó a {estado}: {justificación}». 10 por página, con «Mostrando {a} a {b} de {n}», «Anterior» y «Siguiente»;
  - «Dónde vivís»:
    - con zona: «{zona}, {departamento}» y «Cambiar mi zona»;
    - sin zona: «Todavía no declaraste dónde vivís.» y «Declarar mi zona»;
    - el selector de §7, en modo zona (no ofrece «Todo {departamento}»);
    - nota: «La zona la declarás vos. No es tu domicilio y nadie la verifica.»;
    - listo: «Listo. Tu zona quedó declarada.»;
    - demasiados cambios: «Cambiaste tu zona muchas veces seguidas. Esperá un rato y probá de nuevo.»;
  - «Tus datos»: «La ley de protección de datos personales (Ley 25.326) te da dos derechos.»
    - «Descargar mis datos», con «Una copia de los datos de tu cuenta y de los registros de lo que hiciste.»; mientras baja «Descargando…» y al terminar «Listo. Se descargó el archivo.»;
    - «Cerrar sesión en todos los dispositivos», con «Cierra tu sesión en todos tus dispositivos, también en este. Después tenés que ingresar de nuevo.» y una confirmación en el lugar: «¿Confirmás?», «Sí, cerrar todas» y «Cancelar»;
  - «Tu código de cuenta»: «{código}» y «Copiar»; al copiar, «Código copiado.»; «Si la dirección de hito te pide acreditar tu práctica, pasale este código.»; y una de tres líneas: «Acreditación de tu práctica: sí. Podés cargar relevamientos con evidencia.», «Acreditación de tu práctica: todavía no. La da la dirección de hito con tu código de cuenta.» o «Acreditación de tu práctica: sin dato. Actualizá para verlo.»;
  - «Apariencia»: el panel de hoy, trasladado, y pasado por la prueba de siglas;
  - «Cerrar sesión» (este dispositivo), al pie;
  - el estado técnico de la sesión (modo de acceso, límite de pedidos por minuto) va a «Detalle para quien audita».
- **Escalones:** la zona es de la persona; el departamento sale de la zona.
- **Paso del ciclo:** devolver (estado en palabras y última justificación de lo que reportó). Que quien confirmó un reporte reciba el cierre (P-5) es del WP-3.4: este diseño deja sitio para un bloque «Reportes que confirmaste» arriba de «Dónde vivís», sin construirlo.
- **Aceptación:**
  - todo lo de la cuenta que hoy está en Más queda en un solo lugar (criterio del paquete); en Más queda la fila «Mi cuenta», que abre esta pantalla;
  - la tarea 1 de la alfa sale igual: se llega por Más › «Mi cuenta», se completan los mismos pasos y se pide la misma residencia; el PR lo muestra con el recorrido;
  - «Declarar después (podés hacerlo desde Más)» pasa a «desde Mi cuenta» en este mismo PR;
  - ningún texto con `AR1`, `OP-R2`, `RFC-006`, `JWT`, `R15`, `ADR-…` ni números de issue;
  - el historial de un reporte muestra todas sus justificaciones y nada que identifique al moderador;
  - los errores 403 y 429 de la residencia se leen en palabras;
  - alto máximo: 5 pantallas con 10 reportes.
- **Maqueta:**

```
+----------------------------------
| Mi cuenta
| Entraste como {alias}.
|
| Sos vecino de {zona}. Lo declaraste
| vos: la plataforma no lo verifica y
| nunca guarda tu domicilio.
|
| Mis reportes
| {categoría}               {fecha}
| [En gestión]
| Último cambio: {justificación}
| ---------------------------------
| {categoría}               {fecha}
| [Resuelto]
| …
| Mostrando 1 a 10 de 12
| [ Anterior ]        [ Siguiente ]
|
| Dónde vivís
| {zona}, {departamento}
| [ Cambiar mi zona ]
|
| Tus datos
| [ Descargar mis datos ]
| [ Cerrar sesión en todos los
|   dispositivos ]
|
| Tu código de cuenta
| {código}              [ Copiar ]
| Acreditación de tu práctica: …
|
| Apariencia
| …
| [ Cerrar sesión ]
+----------------------------------
```

## 10. WP-2.10: Datos abiertos y fuentes (`#/datos`)

### Pantalla: Datos abiertos (`#/datos`)
- **Para quién y para qué:** cualquiera, sin cuenta. Ver de dónde salen los datos de la plataforma, con qué licencia y de qué fecha, y cómo se controlan. Hoy vive en el panel técnico A4, dentro de Más.
- **Cómo se llega:** Más › «Datos abiertos» (plano Territorio); `#/datos`; el enlace «Ver el libro de sellos» lleva a §11.
- **Datos:** `GET /api/fuentes` (`key`, `organismo`, `nombre`, `url`, `tipo`, `licencia`, `estado`, `cautela`); `GET /api/ingestas` (solo las ya publicadas: el pipeline en curso no se puede listar); `GET /api/evidencias` (`code`, `status`, `title`, `result`, `verified_at`).
- **Estados:**
  - cargando: «Cargando los datos…»;
  - vacío honesto por sección: «Todavía no hay fuentes registradas.», «Todavía no hay cargas publicadas para este lugar.» y «Todavía no hay controles registrados.»;
  - lleno;
  - error y sin conexión por sección (`FallaEnPalabras`);
  - pocos datos y sin permiso: no aplican (es público).
- **Componentes de honestidad que usa:** `FuenteYFecha`, `VacioHonesto`, y `Cobertura` en su forma de «N de M» para los controles.
- **Textos visibles, exactos y sin siglas:**
  - título «Datos abiertos» y «Acá ves de dónde salen los datos de la plataforma, con qué licencia y de qué fecha.»;
  - filtro «Lugar», con «Todos los lugares» y los departamentos;
  - «De dónde salen los datos». Por fuente: nombre en negrita; organismo; «Licencia: {licencia}» o «Licencia: sin dato»; «Tené en cuenta: {cautela}» si la hay; «Ver la fuente (se abre en otra pestaña)» si tiene dirección o «Sin enlace público» si no;
  - «Cargas publicadas». Por carga: «{fuente}»; «Lugar: {departamento}»; «Datos al {fecha de corte}»; «Consultado el {fecha de acceso}»; «Licencia: {licencia}» o «sin dato»; debajo, «Acá solo aparecen las cargas que ya se publicaron.»;
  - «Controles técnicos»: «{n} verificados · {m} pendientes · {k} no pasaron», más «Cómo se lee cada estado»: «Verificado: se comprobó y pasó. Pendiente: todavía no se comprobó. No pasó: se comprobó y no cumplió; lo mostramos igual.»;
  - al pie: «Por ahora no hay descargas desde esta pantalla.»;
  - van a «Detalle para quien audita»: tipo y estado de la fuente (salvo que el PR traiga su tabla en palabras), capa de servicio, sistemas de coordenadas, escala de precisión, transformaciones, códigos de carga y de fuente, y la lista de controles (código, título, estado, fecha). La lista de controles es de ingeniería y puede tener cientos de filas: no se muestra al público como lista.
- **Escalones:** sin filtro, San Juan entero; con filtro, un departamento.
- **Paso del ciclo:** ver y verificar.
- **Aceptación:**
  - cada fuente con su fecha y cómo se lee cada estado (criterio del paquete);
  - ni `EV-…`, ni `SRID`, ni `WKT`, ni nombres de ingeniería a la vista;
  - 10 por sección, con «Mostrando {a} a {b} de {n}»;
  - sale del panel A4, en el mismo PR, solo lo que esta pantalla cubre (fuentes e ingestas publicadas y la cadena de acreditación); lo demás queda donde está hasta tener pantalla: salud del sistema, historiales públicos, indicadores del departamento, ficha patrimonial, verificación por huella;
  - alto máximo: 5 pantallas.
- **Maqueta:**

```
+----------------------------------
| Datos abiertos
| Acá vas de dónde salen los datos de
| la plataforma, con qué licencia y
| de qué fecha.
|
| Lugar [ Todos los lugares      ▾ ]
|
| De dónde salen los datos
| {nombre de la fuente}
| {organismo}
| Licencia: {licencia}
| Tené en cuenta: {cautela}
| [ Ver la fuente (otra pestaña) ]
| ---------------------------------
| …
| Mostrando 1 a 10 de {n}
|
| Cargas publicadas
| {fuente} · Lugar: {departamento}
| Datos al {fecha} · Consultado el
| {fecha} · Licencia: {licencia}
| …
|
| Controles técnicos
| 31 verificados · 2 pendientes ·
| 0 no pasaron
| Cómo se lee cada estado …
| > Detalle para quien audita
|
| Por ahora no hay descargas desde
| esta pantalla.
+----------------------------------
```

## 11. WP-2.11: Libro de sellos (`#/datos/auditoria`)

### Pantalla: Libro de sellos (`#/datos/auditoria`)
- **Para quién y para qué:** cualquiera. Comprobar qué registros dejó la plataforma sobre lo que pasó y cuánto del registro que se promete ya se usa. Sin datos personales. Hoy son dos secciones del panel A4: «Libro contable — sellos» y «Cobertura contra la matriz de sellos».
- **Cómo se llega:** Más › «Libro de sellos» (plano Territorio); el enlace de «Datos abiertos»; `#/datos/auditoria`.
- **Datos:** `GET /api/sellos` (`id`, `type`, `hash`, `occurred_at`, `payload`; filtros `nodo`, `type`, `limit` de 1 a 200 y `offset`); `GET /api/sellos/tipos` (`type`, `count`); y el espejo de la matriz (`MATRIZ_SELLOS_V0_2` en `lib/artefactoA4.ts`, copia de `docs/MATRIZ_SELLOS.md`), que en `main @ 7b7b032` tiene 132 filas. El comentario del archivo dice «46 sellos documentados» y quedó viejo (§16).
- **Estados:**
  - cargando: «Cargando los sellos…»;
  - vacío honesto: «Todavía no hay sellos para este lugar.»;
  - lleno;
  - error y sin conexión (`FallaEnPalabras`);
  - pocos datos y sin permiso: no aplican.
- **Componentes de honestidad que usa:** `Cobertura` («N de M» de los tipos documentados), `VacioHonesto` y `FuenteYFecha`.
- **Textos visibles, exactos y sin siglas:**
  - título «Libro de sellos»;
  - «Un sello es un registro con fecha de algo que pasó en la plataforma: por ejemplo, que un reporte cambió de estado. Los sellos solo se agregan: no se editan ni se borran. Cada uno lleva una huella que lo identifica.»;
  - «Sellos por tipo»: «{texto del tipo}: {n}», solo los que tienen movimientos;
  - filtros «Lugar» («Todos», «Capital», «Caucete» y «Valle de Iglesia») y «Tipo»;
  - «Últimos sellos», 20 por página, con «Mostrando {a} a {b} de {n}»:
    - cada fila: «{fecha y hora}», «{texto del tipo}» y «Lugar: {lugar}» si lo hay;
    - al tocarla se despliega: «Huella: {huella completa}» con «Copiar huella»; el tipo técnico queda en «Detalle para quien audita»;
  - «Cobertura»: «Documentamos {N} tipos de sellos. {x} ya tienen movimientos y {y} todavía no.» y, si hay tipos que aparecen en el libro sin estar documentados, «{z} tipos aparecen en el libro sin estar documentados. Los mostramos igual.», con «Ver cuáles» (en «Detalle para quien audita»);
  - texto por tipo: el PR trae una tabla `sellosEnPalabras` con **un texto por cada fila de la matriz**. Regla: una frase corta, en pasado, sin siglas y sin nombres de personas. Ejemplos de la forma: `reporte.recibido` → «Se recibió un reporte.»; `reporte.estado_cambiado` → «Cambió el estado de un reporte.»; `ingesta.estado_cambiado` → «Avanzó una carga de datos.»; `comercio.titularidad_verificada` → «Se verificó quién es el titular de un comercio.»; `residencia.declarada` → «Alguien declaró en qué zona vive.»; `subnodo.creado` → «Se agregó un lugar al mapa.»; `pedido.presentado` → «Se presentó un pedido a un organismo.». Un tipo sin texto dice «Otro tipo de registro.» y su nombre técnico va al detalle: **nunca se esconde** (R15) ni se muestra crudo (hoy `lib/comercios.ts` muestra «sello desconocido ({tipo})»).
  - el contenido (`payload`) no se muestra crudo: solo lo que la tabla declare público para ese tipo.
- **Escalones:** el filtro por lugar. **Límite honesto:** la API solo acepta tres departamentos en el filtro `nodo` (capital, caucete e iglesia); los otros 16 no se pueden filtrar. La pantalla lo dice: «El filtro por lugar todavía solo cubre Capital, Caucete y Valle de Iglesia.»
- **Paso del ciclo:** verificar.
- **Aceptación:**
  - integridad del registro y cobertura, sin datos personales (criterio del paquete);
  - una prueba comprueba que cada fila de la matriz tiene su texto y que ningún texto tiene siglas;
  - un tipo que no está en la matriz se muestra con «Otro tipo de registro.»;
  - la huella se copia con un toque y con teclado;
  - alto máximo: 5 pantallas con 20 filas;
  - el panel A4 pierde estas dos secciones en el mismo PR; la verificación por huella de la salud del sistema, que no es del libro, queda donde está.
- **Maqueta:**

```
+----------------------------------
| Libro de sellos
| Un sello es un registro con fecha
| de algo que pasó en la plataforma.
| Los sellos solo se agregan: no se
| editan ni se borran. Cada uno lleva
| una huella que lo identifica.
|
| Sellos por tipo
| Se recibió un reporte: 128
| Cambió el estado de un reporte: 61
| …
| Lugar [ Todos ▾ ]  Tipo [ Todos ▾ ]
|
| Últimos sellos
| 19 dic 2026, 14:02
| Cambió el estado de un reporte.
| Lugar: Capital
| > Huella  [ Copiar huella ]
| ---------------------------------
| …
| Mostrando 1 a 20 de {n}
|
| Cobertura
| Documentamos 132 tipos de sellos.
| 30 ya tienen movimientos y 102
| todavía no.
+----------------------------------
```

## 12. WP-2.12: bandeja de gestión (`#/gestion`)

Es la cola M-B de `ESPECIFICACION_PANTALLAS_MODERACION.md`, ya contrastada con el panel A3 como pedía su nota de la versión 2: las rutas de moderación existen (`PATCH …/estado`), el motivo **no** es una lista cerrada sino una justificación pública de al menos 10 caracteres con anti datos personales (ADR-038), y los comercios propuestos no se pueden listar.

### Pantalla: Gestión (`#/gestion`)
- **Para quién y para qué:** cuentas con rol de gestión. Decidir sobre lo que está pendiente y retirar publicaciones, siempre con un motivo público. La pantalla no inventa permisos: usa la matriz de roles que hoy tiene el panel A3 (`lib/artefactoA3.ts`) y lo que el servidor rechaza con 403 lo dice en palabras.
- **Cómo se llega:** Más › «Gestión», que solo se ve con rol; `#/gestion`. Nunca desde la navegación pública.
- **Datos:** los `GET` de lista que hoy usa el panel: reportes abiertos, ofertas (los productos), recursos propuestos (`GET /api/activos?estado=propuesto`), oportunidades y fichas de valoración; y los `PATCH …/estado` que ya existen. Para el filtro «Comercios», `GET /api/comercios`, el directorio público, que solo trae los comercios publicados (lo usa hoy «Comercios» en Más). Comercios propuestos: no se pueden listar; se atienden por código. La custodia patrimonial no entra: queda en «Herramientas por rol».
- **Estados:**
  - cargando: «Cargando los pendientes…»;
  - vacío honesto: «No hay pendientes. Todo lo que llegó ya tiene decisión.», solo cuando todas las listas cargaron bien; si una falla, la pantalla dice cuál («No pudimos traer los reportes.») y nunca la cuenta como vacía;
  - lleno;
  - error por tipo y sin conexión (`FallaEnPalabras`);
  - sin permiso: «Esta parte es solo para quienes moderan.»;
  - sesión vencida;
  - pocos datos: no aplica.
- **Componentes de honestidad que usa:** `EstadoEnPalabras` (los estados de cada tipo con su texto; la tabla de estados en palabras de ofertas, comercios, recursos, oportunidades y fichas la trae el PR y la audita el veedor), `VacioHonesto` y `FuenteYFecha`.
- **Textos visibles, exactos y sin siglas:**
  - título «Gestión»;
  - filtros de un toque: «Todo», «Reportes», «Ofertas», «Comercios», «Recursos propuestos», «Oportunidades» y «Fichas»;
  - lista «Pendientes · del más antiguo al más nuevo». Sin ranking. Cada fila: tipo en palabras, título, lugar, «Entró el {fecha}» y el estado actual;
  - «Comercios» es distinto: no muestra pendientes (los propuestos no se pueden listar) sino los comercios ya publicados, en orden alfabético y con el campo «Buscá un comercio por nombre», para poder retirar uno de la vista pública (es la lista B1 de `ESPECIFICACION_PANTALLAS_MODERACION.md`). «Todo» no los incluye. Si no hay ninguno: «Todavía no hay comercios publicados.»;
  - detalle: la publicación tal como la ve el vecino y «Estado ahora: {estado}»;
  - «Pasar a», con los estados válidos desde el actual, los mismos que ya permite la matriz de cada tipo y no otros;
  - para una publicación (oferta o comercio), el cambio que la saca de la vista se llama «Retirar de la vista pública», nunca «borrar»: queda registro. «Volver a publicar» solo aparece si la matriz del tipo lo permite y la cuenta tiene mandato;
  - aviso antes del campo: «Este motivo lo puede leer cualquiera. No escribas nombres, teléfonos ni direcciones.»;
  - campo «Motivo público» con contador «{n} de 10 caracteres como mínimo»;
  - botón «Guardar decisión» y, antes de enviar, una confirmación: «Vas a pasar {ítem} a {estado}. Queda registrado y no se borra.» con «Sí, guardar» y «Volver»;
  - listo: «Listo. {Ítem} pasó a {estado}.»;
  - errores:
    - motivo corto: «El motivo necesita al menos 10 caracteres.»;
    - datos personales: «El motivo parece incluir datos personales. Sacalos y probá de nuevo.» (sin repetir lo escrito);
    - 409 por otra decisión: «Alguien ya decidió esto mientras lo mirabas. Actualizá para ver cómo está.»;
    - 409 por mismo estado: «Ya estaba en ese estado.»;
    - 403: «Tu cuenta no tiene permiso para decidir sobre esto.»;
  - «Un comercio por código»: «Un comercio que todavía no se publicó no se puede listar. Si tenés su código, podés decidir sobre él acá.», con los campos «Código del comercio», «Pasar a» y «Motivo público». El servidor valida el paso.
- **Escalones:** el rol vale hoy para todo San Juan. Cuando existan los mandatos por lugar (WP-1.8), la bandeja mostrará solo los lugares con mandato; eso no se construye acá.
- **Paso del ciclo:** cerrar.
- **Aceptación:**
  - cada cambio con su justificación pública (criterio del paquete);
  - un motivo de menos de 10 caracteres, también con espacios, no se envía;
  - ningún mensaje repite lo escrito;
  - la confirmación evita los toques accidentales: «Guardar decisión» y «Cancelar» van separados por 8 px o más;
  - las pruebas del PR cubren 403, 409 por otra decisión y 409 por mismo estado;
  - del panel A3 sale, en el mismo PR, lo que la bandeja cubre (cola unificada, reportes, ofertas, oportunidades, fichas y comercios por código); quedan en «Herramientas por rol»: custodia patrimonial, fuentes e ingestas (hasta el WP-2.13), indicadores del departamento, acreditar práctica y publicar aviso;
  - alto máximo: 10 filas por página; el detalle, 2 pantallas.
- **Maqueta:**

```
Lista
+----------------------------------
| Gestión
| [Todo] [Reportes] [Ofertas]
| [Comercios] [Recursos propuestos]
| [Oportunidades] [Fichas]
|
| Pendientes · del más antiguo
| Reporte              Entró {fecha}
| {título}
| {lugar} · [{estado}]
| ---------------------------------
| Oferta               Entró {fecha}
| {título}
| {comercio} · [{estado}]
| …
| Mostrando 1 a 10 de {n}
|
| Un comercio por código …
+----------------------------------

Detalle y decisión
+----------------------------------
| ‹ Volver a la lista
| Reporte · {lugar}
| {descripción como la ve el vecino}
| Estado ahora: [En evaluación]
|
| Pasar a
| ( ) En gestión
| ( ) Resuelto
| ( ) No corresponde
|
| Motivo público
| Este motivo lo puede leer cualquiera.
| No escribas nombres, teléfonos ni
| direcciones.
| [                                ]
| 0 de 10 caracteres como mínimo
|
| [ Guardar decisión ]
| [ Cancelar ]
+----------------------------------
```

## 13. WP-2.13: cargas de datos (`#/gestion/fuentes`)

### Pantalla: Cargas de datos (`#/gestion/fuentes`)
- **Para quién y para qué:** quienes gestionan datos del territorio. Ver la procedencia de cada carga; y, solo la administración, hacerla avanzar. Hoy es una sección del panel A3.
- **Cómo se llega:** desde «Gestión» (un enlace arriba, «Cargas de datos»); `#/gestion/fuentes`.
- **Datos:** `GET /api/ingestas` (solo las publicadas); `GET /api/fuentes` para el nombre de cada fuente; `PATCH /api/ingestas/{id}/estado` (solo admin; el pipeline avanza hacia adelante, con motivo opcional de hasta 500 caracteres, decisión DH del 15-oct-2026).
- **Estados:**
  - cargando: «Cargando las cargas de datos…»;
  - vacío honesto: «Todavía no hay cargas publicadas.»;
  - lleno;
  - error y sin conexión (`FallaEnPalabras`);
  - sin permiso: quien no es admin ve la lista y, en lugar del bloque de avanzar, «Solo la administración puede avanzar una carga.»;
  - pocos datos: no aplica.
- **Componentes de honestidad que usa:** `FuenteYFecha` y `VacioHonesto`. Es el mismo componente de lista que usa Datos abiertos (§10), con más campos a la vista.
- **Textos visibles, exactos y sin siglas:**
  - título «Cargas de datos» y «Cada carga cuenta de qué fuente viene, de qué fecha son los datos y por qué pasos pasó.»;
  - el recorrido en palabras: «Recibida → Revisada técnicamente → Validada en el territorio → Publicada»;
  - por carga: fuente y organismo; «Lugar: {departamento}»; «Datos al {fecha de corte}»; «Consultado el {fecha de acceso}»; «Licencia: {licencia}» o «sin dato»; «Precisión: {escala}»; «Pasó por: {pasos}» si hay transformaciones en palabras. El resto, en «Detalle para quien audita»;
  - bloque solo para admin, «Avanzar una carga»: «Una carga que todavía no se publicó no se puede listar. Necesitás su código.»; campos «Código de la carga», «Pasar a» (solo el paso siguiente) y «Motivo (opcional)»; botón «Avanzar»; listo: «Listo. La carga pasó a {paso}.»; si ya estaba en ese paso: «Esa carga ya está en ese paso.»; si no es el que sigue: «Ese no es el paso que sigue. Elegí el siguiente.»;
  - la alta de una carga nueva **no** entra: sigue en «Herramientas por rol» hasta que se pida su ficha.
- **Propuesta:** el plan nombra solo la lectura (`GET /api/ingestas`). El bloque «Avanzar una carga» se suma para que la pantalla reemplace por completo la sección de A3 sin perder nada. Si la DH prefiere solo lectura, se quita ese bloque y el avance queda en «Herramientas por rol».
- **Escalones:** filtro por departamento, como en §10.
- **Paso del ciclo:** verificar.
- **Aceptación:**
  - la procedencia de cada carga a la vista (criterio del paquete);
  - un rol que no es admin no ve el bloque de avanzar y el servidor sigue siendo la compuerta (403);
  - cero siglas ni nombres de ingeniería a la vista;
  - alto máximo: 4 pantallas con 10 cargas.
- **Maqueta:**

```
+----------------------------------
| ‹ Gestión
| Cargas de datos
| Cada carga cuenta de qué fuente
| viene, de qué fecha son los datos
| y por qué pasos pasó.
|
| Recibida → Revisada técnicamente →
| Validada en el territorio →
| Publicada
|
| {fuente} · {organismo}
| Lugar: {departamento}
| Datos al {fecha}
| Consultado el {fecha}
| Licencia: {licencia}
| > Detalle para quien audita
| …
|
| Avanzar una carga  (administración)
| Código de la carga [            ]
| Pasar a [ Revisada técnicamente ▾ ]
| Motivo (opcional)  [            ]
| [ Avanzar ]
+----------------------------------
```

## 14. WP-2.14: capacidades por lugar (`#/gestion/capacidades`) — ficha provisoria

**Esta ficha queda escrita pero el paquete sigue bloqueado.** No por la fecha: espera que exista el WP-1.8 (la tabla de activación de módulos y su lectura) y la decisión D-AR-5 (herencia por escalón). Se completa cuando el contrato del WP-1.8 esté ratificado.

### Pantalla: Capacidades por lugar (`#/gestion/capacidades`)
- **Para quién y para qué:** la administración y quien tenga mandato sobre un lugar. Ver qué módulos están activos en un lugar y activarlos o pausarlos con mandato y motivo visibles.
- **Cómo se llega:** desde «Gestión»; `#/gestion/capacidades`.
- **Datos (del WP-1.8, con los nombres de `ESPECIFICACION_OLA1_NUCLEO.md` §5; el texto del plan todavía dice «capacidades» y manda el contrato que se ratifique):** tabla `activaciones_modulo` con `modulo`, `clave_lugar`, `estado` (`activo` o `pausado`), `mandato_hash`, `motivo_publico`, `desde` y `hasta` opcional; lectura pública `GET /api/plataforma/modulos?lugar={clave}`; sellos `modulo.activado` y `modulo.pausado`. Sin fila, el módulo está inactivo en ese lugar.
- **Estados:** cargando; lleno; error y sin conexión; sin permiso; vacío honesto («Este lugar todavía no tiene módulos activos.»). Pocos datos: no aplica.
- **Textos visibles, exactos y sin siglas (provisorios):**
  - título «Capacidades por lugar» y el selector de lugar (§7);
  - por módulo: nombre en palabras; estado «Activo», «Pausado» o «Inactivo»; «Desde {fecha}»; «Motivo: {motivo público}»; y, hasta que la DH decida la herencia (D-AR-5), «Vale solo para este lugar, no para los de adentro.»;
  - acciones «Activar» y «Pausar», con campo «Motivo público» y el mandato que defina el contrato del WP-1.8. La huella del mandato va en «Detalle para quien audita».
- **Escalones:** un lugar a la vez, el elegido.
- **Paso del ciclo:** decidir.
- **Aceptación:** activar o pausar con mandato y motivo visible (criterio del paquete). El resto se completa con el contrato.
- **Maqueta provisoria:**

```
+----------------------------------
| Capacidades por lugar
| Capital › Centro     [ Cambiar ]
|
| {módulo}                  [Activo]
| Desde {fecha}
| Motivo: {motivo público}
| Vale solo para este lugar, no
| para los de adentro.
| [ Pausar ]
| ---------------------------------
| {módulo}                [Inactivo]
| [ Activar ]
+----------------------------------
```

## 15. WP-2.15: Más ordenado por planos (`#mas`)

### Pantalla: Más (`#mas`)
- **Para quién y para qué:** cualquiera. Es el índice de todo lo que no está en la barra, ordenado por las preguntas del ADR-094 en lugar de apilar 30 pantallas de teléfono de paneles (H-8). Es la opción A del D-AR-7 y se hace después del WP-2.9, que se lleva lo de la cuenta.
- **Cómo se llega:** la barra «Más»; `#comercio/:id` abre Más con «Comercios» desplegada.
- **Datos:** lo que hoy monta Más, sin datos nuevos. Las filas nuevas llevan a las pantallas de §9 a §13.
- **Estados:** cargando (`Esperando`); lleno; sin permiso (la fila «Gestión» no se muestra a quien no tiene rol); un plano sin filas no se muestra; error por sección desplegada (`FallaEnPalabras`). Vacío y pocos datos: no aplican.
- **Componentes de honestidad que usa:** ninguno propio.
- **Textos visibles, exactos y sin siglas:** título «Más». Cada plano con su pregunta debajo, y sus filas con una línea cada una:
  - «Territorio · ¿Qué hay?»: «Recorrido por los nodos», «Información de Caucete», «Datos abiertos» y «Libro de sellos»;
  - «Señal · ¿Qué pasa?»: «Relevamiento» y «Mis reportes» (abre Mi cuenta en sus reportes);
  - «Decisión · ¿Qué se hace?»: «Gestión» (solo con rol) y «Herramientas por rol»;
  - «Economía · ¿Qué circula?»: «Comercios», «Ofertas», «Mi comercio» y «Cuidados» (el ADR-094 pone los cuidados en la economía de proximidad);
  - «Mi cuenta»: «Mi cuenta» y «Apariencia» (abren Mi cuenta, la segunda en su bloque);
  - cada entrada de hoy aparece una sola vez. La DH puede mover una fila de plano; el orden de los planos es fijo y no depende de métricas.
- **Cómo se abren las filas.** Las que tienen pantalla propia (Mi cuenta, Datos abiertos, Libro de sellos, Gestión) navegan. **Propuesta:** las que todavía son un panel (Recorrido, Información de Caucete, Comercios, Ofertas, Mi comercio, Cuidados, Relevamiento y Herramientas por rol) se despliegan debajo de su fila, una a la vez, con `aria-expanded` y un «Cerrar». La alternativa de cambio mínimo es dejar los paneles apilados en el orden de los planos y que cada fila lleve a su sección, como hoy; eso mejora el orden pero no el largo.
- **Escalones:** No aplica.
- **Paso del ciclo:** ver.
- **Aceptación:**
  - cada plano con su entrada y nada se pierde de lo que hoy está en Más (criterio del paquete): una prueba lista las diez entradas de hoy y las cuatro nuevas y comprueba que cada una se alcanza en dos toques como máximo desde Más;
  - Más cerrado ocupa 3 pantallas como máximo;
  - ninguna fila nueva con objetivo de menos de 44 px ni texto de menos de 14 px;
  - **riesgo declarado:** mueve de lugar la fila «Mi cuenta», que usa la tarea 1 de la alfa. Por eso es el último paquete de la tanda y el PR trae capturas del orden antes y después. El nombre de la fila no cambia.
- **Maqueta:**

```
+----------------------------------
| Más
|
| Territorio · ¿Qué hay?
| Recorrido por los nodos          ›
| Información de Caucete           ›
| Datos abiertos                   ›
| Libro de sellos                  ›
|
| Señal · ¿Qué pasa?
| Relevamiento                     ›
| Mis reportes                     ›
|
| Decisión · ¿Qué se hace?
| Gestión (solo con rol)           ›
| Herramientas por rol             ›
|
| Economía · ¿Qué circula?
| Comercios                        ›
| Ofertas                          ›
| Mi comercio                      ›
| Cuidados                         ›
|
| Mi cuenta
| Mi cuenta                        ›
| Apariencia                       ›
+----------------------------------
```

## 16. Propuestas, observaciones y lo que queda fuera

### 16.1 Propuestas de este documento (la DH las ratifica o las saca)

| # | Propuesta | Dónde | Si se saca |
|---|---|---|---|
| A | Crear el WP-2.16 (selector de lugar y migas) | §7 | La ficha pasa al WP-3.2 y la franja de hoy sigue |
| B | «Expediente» pasa a llamarse «Recorrido del lugar» hasta que exista el expediente | §7 | Queda el rótulo engañoso de hoy (H-7) |
| C | Tramos de `Esperando` en 300 ms, 8 s y 20 s, con botones desde los 20 s | §2.1 | Vibe propone otros; la ficha los fija |
| D | Una clave inexistente en `#nodo/…` abre el Mapa sin lugar y dice «No encontramos ese lugar.» | §3.1 | Si hoy cae en Capital, sigue sin avisar |
| E | Quitar la barra de proporción de la comparación federada | §8.4 | Se queda un número que ordena dos lugares |
| F | Datos abiertos muestra los controles técnicos como resumen y los deja en el detalle | §10 | Una lista de cientos de filas de ingeniería a la vista |
| G | El Libro de sellos trae un texto en palabras por cada fila de la matriz (132) | §11 | El libro muestra nombres técnicos |
| H | El WP-2.13 incluye «Avanzar una carga» | §13 | Solo lectura; el avance queda en «Herramientas por rol» |
| I | Las filas de Más que son paneles se despliegan una a la vez | §15 | Paneles apilados en orden de plano (más simple, pero igual de largo) |

### 16.2 Observaciones que no entran en estos paquetes

- «Nodo» no le dice nada a quien no conoce el proyecto: aparece en «Tu nodo», «este nodo todavía no tiene zonas declaradas» y «Recorrido por los nodos». «Departamento» lo diría. Tocarlo cambia la tarea 1 de la alfa.
- El comentario de `lib/artefactoA4.ts` dice «46 sellos documentados» y el espejo de la matriz tiene 132 filas en `main @ 7b7b032`. Cualquier texto que cite «46» está viejo.
- El filtro `nodo` de `GET /api/sellos` solo acepta capital, caucete e iglesia: los otros 16 departamentos no se pueden filtrar. Es un pedido de servidor; no está en ningún paquete.
- M-A (verificar la titularidad de un comercio) no está en ningún paquete. La ruta existe (`POST /api/comercios/{id}/titular`) y falta la pantalla. Si la DH la quiere, es un WP-2.12b.
- El Portal no tiene paquete de pantalla en este destrabe. Sus siglas (H-5) las cubre el WP-0.6·3; sus 68 textos de menos de 14 px (H-9) no tienen dueño.
- Inicio sigue abriendo con «¿Qué es DELocalSoy.AR?» (H-11) hasta Mi lugar (WP-3.2).
- Las capas por plano del mapa (qué hay, qué pasa, qué se hace, qué circula) llegan con las olas 3 a 5, cuando exista la lectura por plano. El WP-2.5 solo traduce las cuatro capas de hoy.
- Los números de las maquetas son de ejemplo: no son datos.

### 16.3 Lo que este documento no cubre, y por qué

| Qué | Por qué |
|---|---|
| Lote alfa del núcleo (autenticación, residencia y reportes en el servidor) y WP-1.10 | No son pantallas: son servidor, y el plan los pone después del 31-ene |
| WP-2.3b (catálogo leído de la API) | Espera al WP-1.6, y este al piloto (#1073) |
| WP-2.7 (entorno de desarrollo) | Espera la D-AR-14 y no es una pantalla |
| Pantallas de la Ola 3 (F-1 a F-8) | Ya tienen ficha en `ESPECIFICACION_OLA3_EXPEDIENTE.md`; esperan sus dependencias |
| Olas 4 a 6 | Tienen especificaciones de planificación y espacios verdes propias; sin pedido |

## 17. Cómo audita el veedor cada PR de pantalla

1. **Contra la ficha, literal.** Cada texto de la ficha se busca tal cual en el diff; lo que difiere se nombra.
2. **Estados.** Una captura a 390 px por cada estado que la ficha declara; los que no aplican, con su razón.
3. **Medidas.** Objetivos de 44 px y texto de 14 px, medidos sobre los estilos calculados; contraste AA.
4. **Siglas.** La prueba de WP-0.6·3 y una lectura de las capturas.
5. **Peso.** Chunk de entrada y CSS, antes y después, contra los topes del WP-2.6.
6. **La alfa.** El recorrido OP-R3 y las tareas 1 y 2 en el build del PR, a 390×844, con 4G lenta y sin conexión.
7. **Teclado y lector de pantalla.** Orden de foco, foco al título, anuncios de espera y falla.
8. **Informe.** Una ronda nueva en `REVISION_*` con el veredicto sugerido. La DH decide: `r9-ratificado` y merge son suyos.

---

## Nota de aterrizaje (agent-vibe, 20-dic-2026)

Esta ficha entra al repo byte a byte como fue entregada; esta nota es el único agregado y va al final. Para recomputar el sha256 de la ficha entregada, cortar desde la línea `---` que precede a este título.

- sha256 de la ficha entregada (sin esta nota): `524f0df31d0ac0089acdbe1a082d968e3e14aa868426075b66f2396f1a02c0c2` (78.811 bytes).
- La ficha declara base `main @ 7b7b032` con #1072 a #1075 en borrador y el piloto #1073 esperando cierre (§4 y §16.3). A la fecha de aterrizar ya entró todo: main @ `140c5596`, con #1072 a #1075 fusionados (piloto en main, sonda de la DH OK) y los PRs de AI Studio #1077 y #1079 a #1083 fusionados.
- Si entra el #1078 (renombrar el ítem «Valle de Iglesia» del catálogo a «Iglesia»), los textos de §8.3 («Lugar: Valle de Iglesia») y §11 (filtros «Todos», «Capital», «Caucete» y «Valle de Iglesia», y el límite honesto del filtro por lugar) pasan a leerse «Iglesia»: la regla de textos literales (§17.1) no revierte ese renombrado.
