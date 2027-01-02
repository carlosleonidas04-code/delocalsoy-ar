# Especificación del paquete 5.10 — Portada, buscador, filtros y página propia

| | |
|---|---|
| Estado | PROPUESTO. Queda RATIFICADO cuando la DH pone `r9-ratificado` en el pedido de fusión que suma este documento |
| Fecha | 25-dic-2026 |
| Base | `main @ ea0a847`, con la especificación del 5.8 adentro |
| Autor | Claude (diseño y auditoría). Implementa agent-vibe, un pedido de fusión por parte; la DH ratifica cada uno |
| Reglas que aplica | ADR-095: D-MA-5, 6, 9, 10, 15, 34 y 37, y su sección 9 (el territorio ordena, no limita) |
| Pantallas | Aprobadas, en `../pantallas/FICHAS_PANTALLAS_MERCADO.md`: «Mercado · portada», «Los rubros», «La vidriera · productos y comercios», «Un producto», «Un producto que hoy no hay», «La vidriera de un comercio» y «Oficios y servicios». Los textos salen de ahí, con los cambios del §11 |
| Ventana | Después del 5.8 |

## 1. Qué cambia para la persona

- **Quien compra** dice qué necesita y ve quién lo tiene, primero en su barrio.
- **Quien vende** tiene una página propia para compartir, y aparece aunque sea chico o nuevo.
- **El lugar** se entera de qué se busca y no hay.

Tres ideas ordenan todo: el orden se explica en una frase y se cumple; nadie puede comprarlo ni forzarlo; y buscar no deja rastro de quién buscó.

Este paquete no recibe pedidos (5.11), no sabe si está abierto ni si lleva el pedido (5.17) y no suma preguntas (5.20). Las partes de esas pantallas aparecen con su paquete.

## 2. Cómo está hoy

| Hoy | Problema |
|---|---|
| Los listados van por fecha de carga y cortan en 100, sin decirlo | No hay escalera, ni siguiente página. El comercio 101 no existe |
| `NODOS_VALIDOS` deja pasar tres departamentos | Lo saca el 5.7. Acá se prueba con los 19 |
| La búsqueda mira solo el nombre y distingue acentos | «jardineria» no encuentra «Jardinería» |
| La ficha pública devuelve la latitud y la longitud de todos los comercios | Quien vende desde su casa muestra dónde vive |
| Los rubros internos de `directoryTaxonomy.ts` no son los de la ficha aprobada, y la web tiene otra lista de 15 | Tres listas distintas de lo mismo |
| Las direcciones de la web van después de un `#` | Un enlace compartido no puede mostrar el nombre del comercio: esa parte no llega al servidor |

## 3. El orden

Se calcula en el servidor, con el lugar que la persona eligió (ADR-088). No se pide la ubicación.

**«Mi lugar primero»**, que es el que viene puesto:

1. **El escalón:** su barrio o paraje, su distrito o localidad, su departamento y el resto.
2. **Lo que se puede usar hoy:** primero lo abierto. Hasta el 5.17 este paso no existe y la frase de la pantalla no lo nombra.
3. **Lo confirmado** en los últimos 15 días.
4. **Un sorteo que cambia cada día,** igual para todos los que miran desde el mismo lugar. Así nadie queda siempre al final por su nombre.

**Una vuelta por comercio.** En las listas de productos sale una oferta de cada comercio, después la segunda de cada uno, y así. Si no, un comercio con 200 ofertas tapa a los demás.

| Otro orden | Cómo |
|---|---|
| Más nuevo | Por la primera vez que se publicó. Retirar y volver a publicar no la hace nueva. También una vuelta por comercio |
| Precio | Por el precio de hoy, con la promoción aplicada. Lo «sin cargo» va primero y lo que no tiene precio, al final. No mezcla unidades: agrupa por kilo, litro, docena y las demás, con su título |
| Más cerca | §4 |

**Lo que no entra nunca en la cuenta:** ventas, visitas, sello, cómo salieron los pedidos, tener promoción, tener fotos o armar la vidriera. Una prueba lo comprueba: con esos datos cambiados, la lista sale igual.

**Dónde empieza.** En el escalón más chico con 5 comercios o más que tengan algo a la vista. Se cuenta sin filtros, para que no salte al tocar uno. Si la búsqueda no encuentra nada, sigue en el escalón siguiente y lo dice.

**Las cantidades** salen de la misma consulta que la lista. La portada y la vidriera dan siempre el mismo número para lo mismo. En «Comercios» entran también los que no tienen ofertas.

## 4. «Más cerca» sin decir dónde vive nadie

- El teléfono redondea la ubicación a unos 100 metros antes de mandarla. Va en el cuerpo del pedido, no en la dirección, para que no quede en los registros. El servidor la usa y la descarta.
- **Un comercio muestra un punto solo si su titular dijo que tiene local a la calle.** Si no lo dijo, dijo que no o nadie lo reclamó, la ficha pública deja de mandar latitud y longitud, y se ubica en el centro de su lugar.
- A esos comercios no se les muestra distancia. Con tres distancias desde tres esquinas se llega a la puerta de una casa.
- El resto muestra cuadras hasta 10, y después kilómetros enteros.

La marca «No tengo local a la calle» está dibujada en «Mis horarios» (5.17). El #1159 ya adelanta el dato: el titular comprobado lo cambia con `PATCH /api/comercios/:id`, y vale también al buscar por recuadro y para un «local» o «prestador» sin ficha de comercio. Este paquete lo pregunta en «Mi comercio · ficha».

## 5. Buscar

- Mira el nombre de la oferta, la descripción, el rubro y el nombre del comercio. Sin acentos ni mayúsculas, y encuentra el singular y el plural.
- Si no hay nada, prueba con palabras parecidas («panaderia», «panderia») y lo dice: «Buscamos también cosas parecidas».
- Usa las palabras de `synonyms` que ya trae cada rubro del contrato.
- Es de Postgres, con una columna calculada como la de `rag_index`. No suma ningún servicio ni gasto.
- De 2 a 60 letras. 60 búsquedas por minuto y por IP.

**Los rubros.** `directoryTaxonomy.ts` pasa a tener los rubros internos de la ficha aprobada y se retira la lista de 15 de la web. Los códigos que ya se usan no cambian.

**Los filtros.** Rubro, «Hoy hay», sin cargo, promoción, dónde se hace y cómo se consigue. «Abierto ahora», «Me lo llevan» y «Con envío» llegan con el 5.17. Van en la dirección, así se puede volver atrás y compartir. La ubicación, no.

### Lo que se buscó y no había

`busquedas_sin_nada`: `lugar`, `palabra`, `semana` y `cantidad`. No guarda quién, ni la hora, ni la IP.

- No se anota si parece tener un teléfono, un correo o un documento, ni si tiene más de 4 palabras.
- Una misma persona no suma dos veces en el día. Se controla con una huella que cambia cada día y vence sola en Redis.
- Se muestra desde 5, y **solo si la palabra ya existe** en un rubro o en alguna oferta publicada de San Juan. Lo demás lo ve solo la moderación. Así nadie usa la lista para escribir un nombre o un insulto.
- Lo que no llega a 5 se borra a los 90 días.

## 6. La página propia

Cada comercio tiene una dirección corta: `/local/panaderia-de-ejemplo`.

- La arma el servidor con el nombre. Si ya está, suma el lugar. No se elige a mano: así nadie toma el nombre de otro ni de un organismo.
- Si el comercio cambia de nombre, la dirección vieja lleva a la nueva y no se le da a nadie más.
- Es una página chica que contesta la API con el nombre, el lugar y el rubro, para que WhatsApp los muestre al compartir. Después abre la plataforma.
- El precio va en el texto que se copia, con su fecha si es una promoción, y **no** en la vista previa: WhatsApp la guarda y seguiría mostrando un precio viejo.
- Los buscadores pueden encontrar la página del comercio. No, «Datos de quien vende» (5.7).
- La foto en la vista previa llega con el 5.9. Hasta entonces va el dibujo del rubro.

**Qué se ve según el nivel.**

| Comercio | Qué muestra |
|---|---|
| Sumado, sin titular | Nombre, rubro, lugar y «Nadie lo reclamó todavía». No se le puede pedir. «¿Es tu comercio?» aparece solo acá |
| Comprobado | Todo lo de la ficha |
| Comprobado, y el lugar todavía no abrió | Todo, y «Las compras en {lugar} todavía no abrieron» |
| Frenado (5.13) | La vidriera, y «Por ahora no toma pedidos» |
| Rubro en espera (D-MA-37) | Está en la guía, sin ofertas |

**WhatsApp.** La ficha dice si lo muestra, sin el número. El número llega recién al tocar el botón, con 30 por hora y por IP. Así no se bajan todos juntos.

**«Algo de esto no es así».** Cuatro opciones cerradas, con o sin cuenta. Le llega al titular un aviso por oferta y por día, sin decir quién. No cambia ningún dato ni el orden. Suma una clase al 5.19: «Alguien avisó que algo cambió en una oferta».

## 7. Rutas

Todas son de lectura y sin cuenta, salvo donde se dice. Leen `ofertas_publicas` (5.8) y devuelven una lista cerrada de campos.

| Ruta | Qué da | Reglas |
|---|---|---|
| `GET /api/mercado/portada?lugar=` | Escalones con sus cantidades, dónde empieza y por qué, y los primeros 3 comercios con 3 ofertas cada uno | |
| `GET /api/mercado/ofertas` | La lista, con filtros y orden | De a 20 |
| `GET /api/mercado/comercios` | La guía | De a 20 |
| `POST /api/mercado/cerca` | Lo mismo, por cercanía | La ubicación va en el cuerpo. No se guarda ni se anota |
| `GET /api/mercado/rubros?lugar=` | Los 11 con sus internos y cantidades | |
| `GET /api/productos/:id` | La oferta. Una retirada dice cuándo, sin precio ni texto | |
| `GET /api/comercios/:id` y `GET /local/:nombre` | La ficha y la página | |
| `GET /api/comercios/:id/whatsapp` | El número | §6 |
| `POST /api/productos/:id/cambio` | Avisar que algo cambió | 5 por día y por IP |
| `GET /api/mercado/no-habia?lugar=` | Lo que se buscó y no había | Desde 5 |

- **Páginas.** La marca de la página siguiente lleva el día y el orden. Quien sigue mirando pasada la medianoche no ve repetidos.
- **`GET /api/productos` y `GET /api/comercios`** quedan para quien ya las usa y pasan a cortar con página siguiente. El recorte por mapa sigue.
- **Rapidez.** Con 20.000 ofertas de prueba, 9 de cada 10 respuestas en menos de 300 milésimas en el servidor. Se guarda en memoria hasta un minuto, y nunca pasa de la medianoche, para que una promoción vencida no siga.

## 8. Datos y sellos

| Dónde | Qué se suma |
|---|---|
| `comercio_ficha` | `local_a_la_calle`: sí, no o sin decir. Lo suma el #1159 |
| `productos` | `publicada_en`, que no cambia más, y la columna de búsqueda |
| `comercio_direcciones` | `nombre` único, `activo_id`, `vigente` |
| `busquedas_sin_nada` | §5 |

Mirar y buscar no dejan sello. El aviso de un cambio deja `producto.cambio_avisado`, solo con la opción elegida, en `TIPOS_SOLO_CONTEO`.

## 9. En cuántas partes se hace

| Parte | Qué entra | Necesita |
|---|---|---|
| A | La escalera, los órdenes, las cantidades, la búsqueda, los rubros y dejar de mandar el punto de quien no tiene local | 5.8, parte A |
| B | Pantallas «Mercado · portada», «Los rubros», «La vidriera» y «Oficios y servicios». Se retiran `marketplaceCatalog.ts`, `marketplaceVitrina.ts` y `ofertasVitrina.ts` | A |
| C | «Un producto», sus cuatro estados y avisar un cambio | A |
| D | «La vidriera de un comercio», la página propia, compartir y WhatsApp | A y 5.8, parte D |
| E | Lo que se buscó y no había | A |

Dejar de mandar el punto de quien no tiene local va adelantado en el #1159. Si se fusiona antes, la parte A no lo repite.

## 10. Listo cuando

Quien no lo programó intenta cada uno de estos ataques y ninguno funciona. Cada uno queda además como prueba automática.

| # | Intento | Tiene que pasar |
|---|---|---|
| 1 | Subir en la lista retirando y volviendo a publicar | Queda igual en todos los órdenes |
| 2 | Subir cargando 200 ofertas | Una por vuelta, como los demás |
| 3 | Subir con ventas, sello, promoción o vidriera | La lista sale igual |
| 4 | Encontrar la casa de quien vende sin local, con la ficha, el mapa, los datos abiertos o pidiendo «más cerca» desde tres esquinas | No sale ningún punto ni distancia |
| 5 | Buscar la ubicación de quien usó «Más cerca» en la base y en los registros | No está |
| 6 | Bajar todos los WhatsApp | Se corta a los 30 por hora |
| 7 | Hacer aparecer un nombre o un insulto en «lo que se buscó», desde 20 conexiones | No aparece |
| 8 | Buscar un teléfono o un documento y mirar la base | No está |
| 9 | Encontrar un comercio de Iglesia estando en Capital, en los 19 departamentos | Siempre se encuentra |
| 10 | Comparar las cantidades de la portada, la vidriera y los rubros con los mismos filtros | Son iguales |
| 11 | Pasar todas las páginas mientras otro publica y retira | Ninguna oferta sale dos veces |
| 12 | Tomar la dirección de otro comercio o de la municipalidad | No se puede elegir |
| 13 | Poner código en el nombre del comercio y compartir su página | Se ve como texto |
| 14 | Compartir una promoción y abrirla cuando ya terminó | Se ve el precio de hoy |
| 15 | Ver por cualquier ruta una oferta en revisión, pausada o de un rubro en espera | 404, igual que una que no existe |

Además, accesibilidad AA de las siete pantallas a 390 y 360 px, en claro y oscuro, y la primera carga sigue debajo de 170 KB.

## 11. Lo que hay que corregir en las pantallas

1. **La frase del orden** no nombra lo abierto hasta el 5.17. Falta decir: «Una oferta por comercio, y vuelve a empezar».
2. **Orden por precio:** faltan los títulos por unidad («Por kilo», «Por docena»).
3. **«Mi comercio · ficha»:** falta «¿Tenés local a la calle?».
4. **«La vidriera de un comercio»:** «¿Es tu comercio?» no va cuando ya tiene titular.
5. **«Compartir»** dice «Enlace copiado, con foto y precio». Hasta el 5.9 no hay foto.
6. **Turnos, clases, alquileres, ferias, compras entre varios, instituciones, alojamiento y horas** no se muestran en la portada hasta que existan.

## 12. Lo que decide la DH al firmar

1. **Una oferta por comercio en cada vuelta** (§3).
2. **Entre iguales, un sorteo que cambia cada día** e igual para todos en el mismo lugar (§3).
3. **El orden por precio separa por unidad** (§3).
4. **El punto en el mapa se muestra solo si el titular dice que tiene local a la calle** (§4). Hoy sale siempre.
5. **La dirección de la página la arma la plataforma** y no se elige (§6).
6. **Los buscadores pueden encontrar la página del comercio** (§6).
7. **Lo que se buscó y no había** muestra solo palabras que ya existen en un rubro o una oferta (§5).

## 13. Cómo quedó la parte A (EV-372)

Lo de esta sección manda sobre lo de arriba donde no coincidan. Es solo el servidor: las pantallas son la parte B.

- **Las rutas:** `GET /api/mercado/portada`, `/ofertas`, `/comercios` y `/rubros`, y `POST /api/mercado/cerca`. El lugar es la clave de un departamento o de algo de adentro. Sin lugar, es todo San Juan.
- **Todas las cantidades salen de la misma lista,** ya ordenada para toda la provincia. Cada escalón cuenta también lo de los anteriores. Como cada lista se recuerda hasta un minuto, una oferta recién publicada puede contarse en una ruta antes que en otra.
- **Dónde empieza** se cuenta siempre sin filtros y es igual en las cuatro. Si ahí no hay nada de lo que se busca, la respuesta trae el escalón siguiente y dice que se amplió.
- **La portada** acepta los mismos filtros y órdenes que la lista, y sigue de a 3 locales. Un local va donde aparece su primera oferta.
- **Los comercios de ejemplo** no salen ni se cuentan.
- **El rubro de una oferta es el de su comercio,** no el que se marcó al cargarla.
- **Dónde se hace:** «En San Juan» junta todo lo que no dice «fuera». «En el departamento» deja afuera lo que dice solo «San Juan».
- **La página siguiente** usa el orden que se armó en la primera. Se guarda media hora en Redis, una sola vez aunque se arme de nuevo igual, y son solo identificadores de ofertas publicadas. Si Redis no está, se calcula de nuevo con el mismo día: ahí sí alguna se podría repetir.
- **«Más cerca»** no guarda ese orden, porque diría dónde está quien mira. Tampoco pasa por la memoria. El servidor redondea otra vez la ubicación.
- **El límite de búsquedas:** 60 por minuto y por IP. Las páginas que siguen se cuentan aparte, hasta 180, porque la marca no va firmada.
- **«Más nuevo»** usa `publicada_en`, que pone la base la primera vez. De las ofertas que ya estaban se tomó el primer precio a la vista o, si no había, el día en que se cargaron. Volver a publicar la misma no la sube. Cargar otra oferta cada día sí pone primero a ese comercio, con una sola por vuelta.
- **Buscar:** cada palabra tiene que estar en la oferta, en el rubro o en el nombre del comercio. Las parecidas se prueban recién si no hubo nada en todo San Juan. Usa `pg_trgm`, que viene con PostgreSQL.
- **`GET /api/productos` y `GET /api/comercios`** devuelven `siguiente`. El recorte por mapa sigue cortando en 100.
- **Un comercio de un rubro en espera** no muestra ofertas por ninguna ruta, aunque las haya aprobado la moderación.
- **La lista de 15 rubros de la web** se fue con la parte B (§14).

Reglas que faltaban y se deciden al firmar:

1. **La vuelta se completa adentro de cada escalón.** Primero va todo lo del barrio, una oferta por comercio y vuelve a empezar; después, lo del distrito.
2. **Por precio y por cercanía no hay vueltas:** lo más barato o lo más cercano va primero, aunque sea todo del mismo comercio.
3. **«Más cerca» mira todo San Juan** si no se dice hasta dónde: lo de la vuelta puede ser de otro departamento.
4. **Rubros que se abren, de los que nombra la D-MA-37:** carnicería, gastronomía regional, heladería, panadería, rotisería, verdulería, ferretería, bicicletería (que en la ficha va junto con arreglos de teléfonos), costura, albañilería y pintura, carpintería y herrería, jardinería, y limpieza. De los que la DH sumó el 1-ene-2027: kiosco (sin alcohol ni tabaco), peluquería y muebles a medida. Repuestos espera: su ficha incluye autopartes, y vender repuestos usados de automotores pide inscripción en el RUDAC y cada pieza identificada (ley 25.761, Disposición 730/2025); se abre cuando esté escrito cómo, y va en la consulta con el abogado. Para el kiosco se sumaron a la lista de «no se vende» las marcas y los nombres comunes de bebidas y cigarrillos: no rechazan nada, hacen que una persona mire. También faltan estética y mascotas, porque su código las junta con masajes y depilación y con veterinaria, y florería y los demás arreglos, que no tienen código. Vinos espera al abogado; electricidad, gas y aire piden matrícula. Un comercio cargado con un rubro general, como «Comercio», espera hasta que se le ponga uno de adentro. «Alimentación y bebidas» no, porque ya estaba abierto.

## 14. Cómo quedó la parte B (EV-374)

Las pantallas. Lo de esta sección manda sobre las fichas donde no coincidan.

- **Las direcciones:** `#/mercado` (y `#mercado-proximidad`, la de antes), `#/mercado/ofertas`, `#/mercado/comercios`, `#/mercado/rubros` y `#/mercado/oficios`. Lo elegido va después del «?»: «atrás» lo deshace, y el enlace se puede compartir. Un «hasta dónde» de otro lugar no se usa.
- **La ubicación no va en la dirección ni se guarda.** «Más cerca» pregunta antes, el teléfono la redondea a unos 100 metros y se olvida al cerrar la pantalla. Está en la vidriera y en los oficios, no en la portada.
- **En Más, «Comercios» y «Ofertas» pasan a ser una sola fila, «Mercado».** La barra de abajo y la cabecera no cambian.
- **La portada** muestra de a 3 locales. Los que siguen ocupan el lugar de los anteriores.
- **Se busca al tocar «Buscar»,** no con cada letra: cada búsqueda cuenta para el límite.
- **Donde las compras no abrieron** se mira todo, y arriba dice «Las compras en {lugar} todavía no abrieron». El servidor contesta `compras_abiertas`.
- **Cada comercio tiene su ficha** en `#comercio/:id`, con lo que ofrece. Antes estaba en una lista con todos. La página completa es la parte D. Una oferta lleva a su comercio hasta que tenga su pantalla (parte C).
- **Sumar un comercio** sigue en «Herramientas por rol»: `#sumar-comercio` lo abre.
- **No se nombran,** porque todavía no existen: «Abierto ahora», «Me lo llevan», «Mi lista», los turnos, las clases y los alquileres.
- **Se retiró** la lista de 15 rubros de la web, los dos paneles viejos y la vitrina de la maqueta.
