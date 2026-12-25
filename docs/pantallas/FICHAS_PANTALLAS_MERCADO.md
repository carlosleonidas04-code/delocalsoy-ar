# Fichas de las pantallas del mercado

Estado: pantallas aprobadas por la DH el 23-dic-2026, y las de normas, vuelta y seguridad el 24-dic-2026. La ratificación es la etiqueta `r9-ratificado` del pedido de fusión que suma esta ficha. Nada de esto está programado. Se construye en la Ola 5.

Dibujo que manda: [lienzo de la plataforma](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP). Son 33 pantallas. Es lo que ve quien busca y compra. Lo que ve el comercio está en `FICHAS_PANTALLAS_MI_COMERCIO.md`. Parten de `../mercado/MERCADO-DISENO-ROBUSTO-v1.md`, que conserva las decisiones de origen. Donde los textos difieren, vale esta ficha.

## 1. Reglas

Valen las medidas de `../rediseno/FICHAS_PANTALLAS_OLA2_DESTRABADAS.md` §1 y los textos de espera, de falla y sin conexión de su §2. Además:

- Manda `../mercado/ADR-095_MERCADO_ABIERTO_Y_PAGO_DIRECTO.md`, secciones 2 y 9 a 13. Cómo se recibe, los avisos, la entrega, el atraso y la vuelta están en `FICHAS_PANTALLAS_COMERCIO_ABIERTO.md`. Esta versión pone al día las fichas anteriores con esas reglas.
- La plataforma no vende, no recibe plata ajena, no pide comisión y no hace envíos. Muestra qué hay y junta a las partes.
- **Se paga directo al comercio, con el pedido aceptado** (D-MA-3): alias, QR, enlace de pago o efectivo. Siempre se ve a nombre de quién está la cuenta. El pedido avanza cuando el comercio dice que la plata entró. No se suben capturas.
- **Quién vende está comprobado o lo dice** (D-MA-1). Un comercio está sumado, comprobado o cobra por acá. El comprobado publica en el momento. Del CUIT se guarda completo y se muestra antes de confirmar la compra, y sigue a la vista de quien compró tras aceptarse el pedido, siempre (D-MA-8, cambio de veredicto de la DH del 23-dic-2026, noche, adelantado por la D-MA-15: antes de confirmar, no después de aceptado).
- **Promociones** (D-MA-2 y D-MA-4). Las pone el comercio, con su nombre, fecha de fin y el precio que la oferta tuvo de verdad. No hay sorteos atados a una compra.
- No hay estrellas, puntajes, comentarios, «más vendidos» ni avisos pagos.
- **Decisión de la DH del 23-dic-2026: se valora «con hechos, sin estrellas».** Al terminar un pedido se contesta si se dio lo pedido, a ese precio y ese día. Se muestra la suma, por ejemplo «11 de 12», desde 5 respuestas y de los últimos 12 meses. Ajusta `../mv/MV-CONFIANZA-AUTORREGULACION.md` §3, que no admite contadores: este se admite porque cuenta respuestas a preguntas cerradas de pedidos que se hicieron, no opiniones. Sigue en pie «v1 sin estrellas» (#243).
- Un problema se le cuenta al comercio, que tiene 5 días hábiles y contesta una vez. No se publica. La plataforma no decide quién tiene razón.
- **El orden lo elige quien busca** (D-MA-5): su lugar primero, más cerca, más nuevo o precio. Si no elige, va primero su barrio o paraje, después su distrito, su departamento y el resto. En cada escalón, primero lo que está abierto y confirmado. Entre iguales, cambia cada día. La regla está escrita en la pantalla.
- **El territorio ordena, no limita.** Se empieza en el escalón más chico que tenga al menos 5 comercios. La pantalla lo dice y deja cambiarlo. Cualquier comercio se encuentra desde cualquier lugar.
- Nadie sube por pagar, por vender más, por tener el sello, por cómo salieron sus pedidos ni por armar su vidriera. En los pedidos de instituciones y en las compras entre varios, primero va lo que vence antes.
- **Los datos de quien vende se ven antes de comprar** (D-MA-15): nombre, CUIT, domicilio y correo. No aparecen en los listados.
- **Se revisa todo antes de confirmar, y queda una copia que no cambia** (D-MA-16 y D-MA-17). El camino es: «Mi lista», «Cómo lo recibís», «Revisá tu pedido» y la copia.
- **Bloquear** (D-MA-32) corta los pedidos y los mensajes nuevos entre dos partes, y no avisa.
- Al abrir no se vende lo que nombra la D-MA-31. La lista está en «Cómo funciona el mercado».
- **Envíos** (D-MA-9). El comercio dice en qué lugares entrega y cuánto cuesta en cada uno. Se ve antes de pedir. Entrega el comercio.
- El precio lo pone el comercio o quien produce, y es el final, en pesos. La plataforma no lo sugiere.
- Cada dato dice de quién viene: «Comprobado», con fuente y fecha; «Lo dice el comercio»; o «Sin dato».
- La plataforma no le muestra al comercio quién compra: ni nombre, ni alias, ni correo, ni teléfono. En una compra entre varios la organización ve el alias.
- **WhatsApp a la vista, solo si el comercio lo elige** (D-MA-6). El permiso nunca viene marcado. Al sacarlo, el número deja de verse en el momento. Si no lo elige, vale la regla que sigue.
- **Decisión de la DH del 23-dic-2026: con el pedido aceptado se ve el teléfono de quien ofrece.** Lo cargan el comercio, el oficio y quien ofrece algo por horas. Lo ve solo quien tiene el pedido aceptado, y deja de verse cuando termina o se cancela. La plataforma no muestra nunca el teléfono de quien pide. Si llama, su número lo va a ver quien atiende, y la pantalla se lo dice antes. Responde lo que `../nodes/capital/MARKET-CAP-DISENO-MK0.md` dejó para MK-4, el contacto directo con consentimiento. Fuera del permiso de WhatsApp no cambia ADR-041: el teléfono no es público.
- El comercio contesta un encargo con respuestas cerradas. Los mensajes van en un solo sentido, del vecino al comercio. No hay chat.
- Las cantidades que cuentan personas se muestran desde 5.
- Los rubros son los 11 de la doctrina del mercado. Los 15 de barrio van adentro de esos 11.
- Una hora vale una hora. No se cambia por plata en ninguna pantalla.
- Hasta 3 fotos por oferta, sin la ubicación adentro (D-MA-7). Mientras no haya dónde guardarlas, se ve un dibujo del rubro.
- **Arrepentirse no pide cuenta ni motivo.** El botón está a la vista en la portada del mercado. Sigue la disposición 954/2025, que revisa un abogado antes de abrir.
- **Forma de las pantallas.** Quien compra ve un toldo amarillo y quien vende, uno verde. Se elige tocando opciones grandes, de 44 px o más. Escribir es opcional donde se puede. El color nunca es la única señal: lo elegido lleva tilde o palabra.

## 2. Pantallas

En los textos:

- `[ … ]` es un botón o un enlace y `→` dice qué pantalla abre. `( )` es una opción única y `[ ]`, una que se suma a otras. «(viene elegida)» y «(viene marcada)» dicen cómo se abre la pantalla.
- `|` separa lo que va en la misma línea. «(acá)» es la pestaña abierta.
- Primero va la pantalla como se abre. Después de cada línea en blanco va lo que cambia, y entre paréntesis, cuándo. Lo que no se nombra queda igual.
- `{…}` se completa con el dato. `{…}` solo en una línea quiere decir que la lista sigue con los demás datos.

Nombres, lugares, fechas, precios y cantidades son de ejemplo: en la plataforma salen de los datos. No se copian los avisos de «diseño propuesto» ni los «atajos del prototipo».

### Mercado · portada

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-mercado)

**Para qué:** decir qué hace falta y ver enseguida qué locales lo tienen.

**Cómo se comporta:**

- Se elige con opciones grandes: qué se busca, qué se quiere ver y hasta dónde. Escribir es opcional.
- Empieza en el escalón más chico que tenga al menos 5 comercios. Dice cuál es, por qué, y permite cambiarlo.
- Cada local muestra si está abierto, si lleva el pedido al lugar elegido, cuánto cuesta y hasta 3 productos.
- Se ven 3 locales por vez.
- Lo que está cerrado se ve igual, después de lo abierto, y dice cuándo abre.
- Las otras formas de conseguir algo llevan cada una a su pantalla: oficios, turnos, compras entre varios, ferias, pedidos de instituciones, alojamiento y horas.
- «Mi lista» dice cuántas cosas hay guardadas en el teléfono. Con la lista vacía no lleva número. «Mis pedidos» cuenta todo lo que está en marcha.
- Si el lugar no tiene nada cargado, se muestra el dato del departamento, aparte y con su nombre.

**Aceptación:**

- El orden por cercanía se calcula en el servidor con el lugar elegido. No se pide la ubicación.
- Una búsqueda sin resultados sigue en el escalón siguiente antes de decir que no hay.
- La regla del orden está escrita en la pantalla y cambia con el orden elegido.
- Las cantidades de cada escalón coinciden con las de la vidriera.
- El botón de arrepentimiento se ve sin entrar a ninguna otra pantalla y sin cuenta.

**Textos, en orden:**

```text
¿Qué necesitás hoy?
Tocá una opción y mirá los locales.
[ Comida ]
[ Un arreglo ]
[ Promociones ]
[ Ver todo · ✓ ]
Mostrar solo
[ Abierto ahora ]
[ Hoy hay ]
[ Me lo llevan ]
¿Hasta dónde?
[ Centro · 4 locales ]
[ Capital · 6 locales ]
[ Todo San Juan · 8 locales ]
Empezamos por Capital porque en Centro hay menos de 5 locales. Igual, lo de Centro va primero.
¿Buscás algo puntual? (opcional)
(campo: «Pan, arreglos, tomate…»)
6 locales · 8 cosas para ver
En Centro
Panadería de ejemplo
Abierto · cierra a las 13 · Centro
Te lo lleva a Centro por $ 800
[ Pan casero · $ 2.800 · el kilo · Antes $ 3.100 · hasta el 20 dic ] → Un producto
[ Semitas · $ 1.500 · la docena ] → Un producto
[ Budín de naranja · A consultar ] → Un producto
[ Entrar al local ] → La vidriera de un comercio
Verdulería de ejemplo
Abierto · cierra a las 13:30 · Centro
No lleva: pasás a buscarlo
[ Cajón de tomate · $ 9.000 · el cajón ] → Un producto
[ Entrar al local ] → La vidriera de un comercio
Electricista de ejemplo
Contesta hoy · Centro
Va a tu casa, en todo Capital
[ Instalación de enchufes · A convenir ] → Un oficio
[ Entrar al local ] → Un oficio
[ Ver los 3 locales que siguen ]
Orden
[ Mi lugar primero ]
[ Lo más nuevo ]
[ Precio ]
Primero tu lugar, después lo que sigue alrededor. Una oferta por comercio, y vuelve a empezar. Nadie paga para aparecer primero.
[ Mi lista · 3 ] → Mi lista
[ Mis pedidos · 14 ] → Mis pedidos
[ Botón de arrepentimiento ] → Botón de arrepentimiento
¿O buscás otra cosa?
[ Los 11 rubros ] → Los rubros
[ Oficios ] → Oficios y servicios
Los turnos, las clases, los alquileres, las ferias, las compras entre varios, los pedidos de instituciones, dónde quedarse y las horas aparecen acá cuando existan.
Hecho en San Juan
5 de 7 ofertas de Centro dicen que se hacen acá. Lo declara cada comercio.
[ Qué circula en este lugar ] → Qué circula
Poné tu local
Una foto, un nombre, un precio, y ya se ve. Cobrás vos, sin comisión.
[ Abrir mi local ] → Mi comercio
[ Sumar un comercio que conocés ] → Sumar un comercio o un oficio
[ Cómo funciona el mercado ] → Cómo funciona el mercado

(al tocar «Abierto ahora»)
[ ✓ Abierto ahora ]
4 locales · 6 cosas para ver
[ Ver el local que sigue ]

(si no hay nada con lo que eligió)
0 locales · 0 cosas para ver
No hay nada con esas opciones, ni en el resto de San Juan.
[ Empezar de nuevo ]
[ Avisar que hace falta ] → Lo que hace falta

(al tocar «Hoy hay»)
[ ✓ Hoy hay ]
4 locales · 5 cosas para ver
[ Ver el local que sigue ]

(al tocar «Comida»)
[ Comida · ✓ ]
[ Ver todo ]
3 locales · 5 cosas para ver
En el resto de Capital
Panificadora de ejemplo
Abierto · cierra a las 14 · Desamparados, Capital
Te lo lleva a Centro por $ 1.200
[ Facturas surtidas · $ 3.000 · la docena ] → Un producto
[ Entrar al local ] → La vidriera de un comercio

(al tocar «Un arreglo»)
[ Un arreglo · ✓ ]
[ Ver todo ]
3 locales · 3 cosas para ver
Taller de bicicletas de ejemplo
Cerrado · abre a las 17 · Centro
Lo llevás al taller
[ Arreglo de cámaras · $ 3.000 · cada una ] → Un oficio
[ Entrar al local ] → Un oficio
En el resto de Capital
Taller de luz de ejemplo
Cerrado · abre mañana · Concepción, Capital
Va a tu casa, en todo Capital
[ Colocación de luces · A convenir ] → Un oficio
[ Entrar al local ] → Un oficio

(al tocar «Promociones»)
[ Promociones · ✓ ]
[ Ver todo ]
1 local · 1 cosa para ver

(al tocar «Me lo llevan»)
[ ✓ Me lo llevan ]
2 locales · 4 cosas para ver
En el resto de Capital
Panificadora de ejemplo
Abierto · cierra a las 14 · Desamparados, Capital
Te lo lleva a Centro por $ 1.200
[ Facturas surtidas · $ 3.000 · la docena ] → Un producto

(al tocar «Centro»)
Lo más cercano a Centro va primero.
4 locales · 6 cosas para ver
[ Ver el local que sigue ]

(al tocar «Ver el local que sigue»)
Taller de bicicletas de ejemplo
Cerrado · abre a las 17 · Centro
Lo llevás al taller
[ Arreglo de cámaras · $ 3.000 · cada una ] → Un oficio
[ Volver a los primeros ]

(al tocar «Todo San Juan»)
Lo más cercano a Centro va primero.
8 locales · 10 cosas para ver

(al tocar «Lo más nuevo»)
Lo último que se publicó
Taller de bicicletas de ejemplo
Cerrado · abre a las 17 · Centro
Lo llevás al taller
[ Arreglo de cámaras · $ 3.000 · cada una ] → Un oficio
Primero lo último que se publicó. Nadie paga para aparecer primero.

(en un lugar sin nada cargado)
Mercado de Malimán
Paraje · Iglesia
Todavía no hay nada en la vidriera.
No quiere decir que no se venda ni se haga nada: nadie lo cargó todavía.
[ Sumar un comercio o un oficio ] → Sumar un comercio o un oficio
Dato de Iglesia
9 comercios y 14 ofertas
Son de todo el departamento, no de Malimán.
[ Ver los de Iglesia ] → La vidriera
[ Botón de arrepentimiento ] → Botón de arrepentimiento
[ Cómo funciona el mercado ] → Cómo funciona el mercado

(al tocar «Ver los 3 locales que siguen»)
Taller de bicicletas de ejemplo
Cerrado · abre a las 17 · Centro
Lo llevás al taller
[ Arreglo de cámaras · $ 3.000 · cada una ] → Un oficio
En el resto de Capital
Panificadora de ejemplo
Abierto · cierra a las 14 · Desamparados, Capital
Te lo lleva a Centro por $ 1.200
[ Facturas surtidas · $ 3.000 · la docena ] → Un producto
Taller de luz de ejemplo
Cerrado · abre mañana · Concepción, Capital
[ Colocación de luces · A convenir ] → Un oficio
[ Entrar al local ] → Un oficio
[ Ver los 2 locales que siguen ]

(al tocar «Precio»)
Del precio más bajo al más alto
Horno de campo de ejemplo
Abierto · cierra a las 20 · Caucete
No lleva: pasás a buscarlo
[ Pan de campo · $ 3.400 · cada uno ] → Un producto
Finca de ejemplo
Abierto · cierra a las 19 · Pocito
Te lo lleva a Centro por $ 2.500
[ Cajón de tomate · $ 7.500 · el cajón ] → Un producto
[ Entrar al local ] → La vidriera de un comercio
Verdulería de ejemplo
Abierto · cierra a las 13:30 · Centro
No lleva: pasás a buscarlo
[ Cajón de tomate · $ 9.000 · el cajón ] → Un producto
[ Entrar al local ] → La vidriera de un comercio
Del precio más bajo al más alto, sin mezclar: por kilo, por docena, por unidad, cada uno con su título. Nadie paga para aparecer primero.
```

### Los rubros

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-rubros)

**Para qué:** encontrar algo por rubro.

**Cómo se comporta:**

- Son los 11 rubros de la doctrina del mercado. Los de barrio van adentro.
- Se abre un rubro por vez. Al tocar uno abierto, se cierra.
- Un rubro sin comercios se puede abrir igual, para saber qué va adentro.

**Aceptación:**

- Un rubro interno abre la vidriera con ese filtro puesto.
- «Sin comercios cargados» nunca aparece como cero.

**Textos, en orden:**

```text
[ Mercado ] → Mercado
Los rubros
11 rubros, y adentro los de todos los días. En orden alfabético.
[ Alimentación y bebidas · 2 comercios · 5 ofertas · – ]
[ Almacén y alimentos ] → La vidriera
[ Cafetería ] → La vidriera
[ Carnicería, fiambrería y granja ] → La vidriera
[ Gastronomía regional ] → La vidriera
[ Heladería ] → La vidriera
[ Kiosco y despensa ] → La vidriera
[ Panadería y elaborados ] → La vidriera
[ Restaurante ] → La vidriera
[ Rotisería y viandas ] → La vidriera
[ Verdulería y agroecología ] → La vidriera
[ Vinos y otras bebidas ] → La vidriera
[ Ver todo el rubro ] → La vidriera
[ Comercio · Sin comercios cargados · + ]
[ Cultura, arte y recreación · 1 comercio · 1 oferta · + ]
[ Economía social y solidaria · 2 comercios · 1 oferta · + ]
[ Educación y formación · Sin comercios cargados · + ]
[ Espacios y alquileres · 1 comercio · 2 ofertas · + ]
[ Hogar y servicios técnicos · 2 comercios · 2 ofertas · + ]
[ Instituciones y organizaciones · Sin comercios cargados · + ]
[ Producción y emprendimientos · 2 comercios · 3 ofertas · + ]
[ Salud y bienestar · 1 comercio · 1 oferta · + ]
[ Servicios profesionales · Sin comercios cargados · + ]
Las cantidades son de todo Capital. Donde dice «sin comercios» es que nadie los cargó.
¿No encontrás tu rubro?
Elegí el más parecido al sumar tu comercio. La moderación lo puede corregir y te dice por qué.
[ Sumar un comercio ] → Sumar un comercio o un oficio
```

Los rubros y lo que va adentro de cada uno:

| Rubro | Adentro |
|---|---|
| Alimentación y bebidas | Almacén y alimentos; Cafetería; Carnicería, fiambrería y granja; Gastronomía regional; Heladería; Kiosco y despensa; Panadería y elaborados; Restaurante; Rotisería y viandas; Verdulería y agroecología; Vinos y otras bebidas |
| Comercio | Ferretería, electricidad y bazar; Indumentaria, calzado y arreglos; Juguetería y regalos; Librería y papelería; Limpieza suelta e higiene; Materiales de construcción; Muebles y artículos del hogar; Repuestos; Veterinaria, forrajería y mascotas |
| Cultura, arte y recreación | Excursiones y guías de turismo; Fiestas y eventos; Gimnasio y deporte; Música y baile; Teatros y auditorios |
| Economía social y solidaria | Cooperativa textil y lanas; Cooperativas de trabajo y servicios; Ferias y productores asociados; Recuperación y reciclado |
| Educación y formación | Apoyo escolar; Centros universitarios e institutos; Cursos y talleres; Idiomas |
| Espacios y alquileres | Canchas; Herramientas y equipos; Salones de fiesta; Salones y espacios de trabajo compartidos |
| Hogar y servicios técnicos | Aire y calefacción; Albañilería y pintura; Bicicletería, telefonía y reparaciones; Carpintería y herrería; Electricidad; Fletes y mudanzas; Gas y plomería; Jardinería y riego; Limpieza; Mecánica y gomería |
| Instituciones y organizaciones | Bibliotecas populares; Centros vecinales y cívicos; Clubes y uniones vecinales |
| Producción y emprendimientos | Artesanías y cerámica cuyana; Costura y tejido; Dulces, conservas y aceites; Fruta y verdura de la finca; Muebles a medida; Semillas y vivero |
| Salud y bienestar | Estética y masajes; Farmacia y salud; Kinesiología y rehabilitación; Óptica y ortopedia; Peluquería y barbería |
| Servicios profesionales | Abogacía; Arquitectura y planos; Computación y páginas web; Contaduría y trámites; Fotografía; Imprenta y diseño; Ingeniería y cálculo |

### La vidriera · productos y comercios

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-comercios)

**Para qué:** ver qué se ofrece y qué comercios hay, con filtros simples.

**Cómo se comporta:**

- Tiene dos vistas, productos y comercios. El lugar y la búsqueda se conservan al pasar de una a otra.
- «¿Hasta dónde?» ofrece el distrito, el departamento y toda la provincia, con cuántos comercios hay en cada uno. Empieza en el más chico que tenga al menos 5.
- Se ordena por «Mi lugar primero», «Más cerca», «Más nuevo» o «Precio». Si nadie elige, rige el primero.
- «Más cerca» pide la ubicación en el momento. Se puede decir que no, y la lista sigue andando.
- Los filtros se aplican al tocarlos y el botón dice cuántos hay puestos.
- Una oferta que lleva 15 días sin confirmarse sigue a la vista y lo dice.
- Una promoción muestra el precio anterior y hasta cuándo dura.
- La búsqueda no distingue acentos ni mayúsculas.

**Aceptación:**

- Cualquier comercio se encuentra desde cualquier lugar: el escalón ordena y no esconde.
- La ubicación se usa una vez y no llega a guardarse en el servidor ni en sus registros.
- Al ordenar por precio, lo que no tiene precio va al final.
- Una búsqueda sin resultados ofrece anotar que hace falta.
- La lista de compras no se pierde si la vidriera no carga.

**Textos, en orden:**

```text
[ Mercado ] → Mercado
La vidriera
[ Mi lista · 3 ] → Mi lista
¿Hasta dónde?
[ Centro · 4 comercios ]
[ Capital · 11 comercios ]
[ Todo San Juan · 13 comercios ]
Empezamos por Capital porque en Centro hay menos de 5 comercios. Igual, lo de Centro va primero.
[ Productos y servicios ]
[ Comercios ]
Buscá por nombre
(campo)
[ Filtrar ]
Ordenar por
[ Mi lugar primero ]
[ Más cerca ]
[ Más nuevo ]
[ Precio ]
Primero tu lugar, después lo que sigue alrededor. Una oferta por comercio, y vuelve a empezar. Nadie paga para aparecer primero.
15 ofertas en Capital
8 de 15 dicen que se hacen en San Juan. Lo declara cada comercio.
[ Semitas · $ 1.500 la docena · Panadería de ejemplo · Centro · Disponible ] → Un producto
[ Pan casero · $ 2.800 por kilo · Antes $ 3.100 · Hasta el 20 dic · Panadería de ejemplo · Centro · Disponible ] → Un producto
[ Instalación de enchufes · A convenir · Electricista de ejemplo · Centro · Disponible ] → Un oficio
[ Cajón de tomate · $ 9.000 por cajón · Verdulería de ejemplo · Centro · Sin confirmar hace 15 días ] → Un producto
[ Budín de naranja · A consultar · Panadería de ejemplo · Centro · A pedido ] → Un producto
[ Facturas surtidas · $ 3.200 la docena · Panadería de ejemplo · Centro · Sin confirmar hace 15 días ] → Un producto
[ Arreglo de cámaras · $ 3.000 cada una · Taller de bicicletas de ejemplo · Centro · cerrado ahora · Disponible ] → Un oficio
[ Corte de pelo · $ 6.000 · Peluquería de ejemplo · Trinidad · Disponible ] → Pedir un turno
[ Aceite de oliva · $ 8.500 por litro · Cooperativa de ejemplo · Concepción · Disponible ] → Un producto
[ Salón para reuniones · $ 3.000 por hora · Centro vecinal de ejemplo · Concepción · Disponible ] → Alquilar algo
[ Hormigonera · $ 9.000 por día · Centro vecinal de ejemplo · Concepción · Disponible ] → Alquilar algo
[ Dulce de membrillo · $ 4.200 por frasco · Dulces caseros de ejemplo · Concepción · cerrado ahora · Disponible ] → Un producto
[ Clase de guitarra · $ 4.000 por clase · Taller de música de ejemplo · Trinidad · cerrado ahora · Disponible ] → Una clase
[ Plantines de aromáticas · Sin cargo · Huerta comunitaria de ejemplo · Desamparados · cerrado ahora · Disponible ] → Un producto
[ Ruedos y cierres · A consultar · Taller de costura de ejemplo · Desamparados · cerrado ahora · Hoy no hay ] → Un oficio
[ Sumar un comercio ] → Sumar un comercio o un oficio

(si la búsqueda no encuentra nada)
No hay nada con esa búsqueda.
Si es algo que hace falta acá, lo podés dejar anotado.
[ Sacar los filtros ]
[ Anotar que hace falta ] → Lo que hace falta

(al tocar «Centro», en «¿Hasta dónde?»)
Lo de Centro va primero.
7 ofertas en Centro
5 de 7 dicen que se hacen en San Juan. Lo declara cada comercio.

(al tocar «Todo San Juan»)
Lo de Centro va primero.
17 ofertas en San Juan
10 de 17 dicen que se hacen en San Juan. Lo declara cada comercio.
[ Pan de campo · $ 3.400 cada uno · Horno de campo de ejemplo · Caucete · Disponible ] → Un producto
[ Tomate por cajón · $ 7.500 por cajón · Finca de ejemplo · Pocito · Disponible ] → Un producto

(al tocar «Comercios»)
Primero tu lugar, después lo que sigue alrededor. Una oferta por comercio, y vuelve a empezar. Entre iguales, cambia cada día. Nadie paga para aparecer primero.
11 comercios en Capital
[ Verdulería de ejemplo · Alimentación y bebidas · Centro · abierto · Habilitación en trámite ] → La vidriera de un comercio
[ Panadería de ejemplo · Alimentación y bebidas · Centro · abierto · Habilitación comprobada ] → La vidriera de un comercio
[ Electricista de ejemplo · Hogar y servicios técnicos · Centro · abierto · Sin dato de habilitación ] → Un oficio
[ Taller de bicicletas de ejemplo · Hogar y servicios técnicos · Centro · cerrado ahora · Sin dato de habilitación ] → Un oficio
[ Cooperativa de ejemplo · Economía social y solidaria · Concepción · abierto · Sello de economía social · Habilitación comprobada ] → La vidriera de un comercio
[ Centro vecinal de ejemplo · Espacios y alquileres · Concepción · abierto · Sin dato de habilitación ] → Alquilar algo
[ Peluquería de ejemplo · Salud y bienestar · Trinidad · abierto · Habilitación comprobada ] → Pedir un turno
[ Taller de costura de ejemplo · Producción y emprendimientos · Desamparados · cerrado ahora · Habilitada: el municipio no contestó en plazo ] → Un oficio
[ Dulces caseros de ejemplo · Producción y emprendimientos · Concepción · cerrado ahora · Habilitación en trámite ] → La vidriera de un comercio
[ Huerta comunitaria de ejemplo · Economía social y solidaria · Desamparados · cerrado ahora · Sello de economía social · Sin dato de habilitación ] → La vidriera de un comercio
[ Taller de música de ejemplo · Cultura, arte y recreación · Trinidad · cerrado ahora · Sin dato de habilitación ] → Una clase
[ Sumar un comercio ] → Sumar un comercio o un oficio

(al tocar «Filtrar»)
[ Cerrar los filtros ]
Rubro
(lista: Todos los rubros / Alimentación y bebidas / Comercio / Cultura, arte y recreación / Economía social y solidaria / Educación y formación / Espacios y alquileres / Hogar y servicios técnicos / Instituciones y organizaciones / Producción y emprendimientos / Salud y bienestar / Servicios profesionales)
Cómo se consigue
[ Todas ]
[ En el local ]
[ Con envío ]
[ Por encargo ]
[ Con turno ]
[ En conjunto ]
[ Para alquilar ]
Dónde se hace
[ Todo ]
[ En Capital ]
[ En San Juan ]
[ ] Solo lo que está disponible
[ ] Solo lo que es sin cargo
[ ] Solo lo que tiene promoción
[ Ver los resultados ]
[ Sacar todos los filtros ]

(con un filtro puesto)
[ Cerrar los filtros · 1 puesto ]
10 ofertas en Capital
8 de 10 dicen que se hacen en San Juan. Lo declara cada comercio.

(al tocar «Más cerca»)
Para saber qué queda cerca, usamos tu ubicación una sola vez. No la guardamos.
[ Usar mi ubicación ]
[ No, gracias ]

(al tocar «Usar mi ubicación»)
Primero lo que te queda más cerca. Nadie paga para aparecer primero.
[ Budín de naranja · A consultar · Panadería de ejemplo · Centro · a 2 cuadras · A pedido ] → Un producto
[ Facturas surtidas · $ 3.200 la docena · Panadería de ejemplo · Centro · a 2 cuadras · Sin confirmar hace 15 días ] → Un producto
[ Pan casero · $ 2.800 por kilo · Antes $ 3.100 · Hasta el 20 dic · Panadería de ejemplo · Centro · a 2 cuadras · Disponible ] → Un producto
{…}

(al tocar «Más nuevo»)
Primero lo último que se publicó. Nadie paga para aparecer primero.

(al tocar «Precio»)
Del precio más bajo al más alto, sin mezclar: por kilo, por docena, por unidad, cada uno con su título. Primero lo sin cargo; al final, lo que no tiene precio. Nadie paga para aparecer primero.
(con «Precio», la lista va en grupos con su título: Sin cargo · Por kilo · Por docena · Por litro · Por unidad · las demás unidades · Sin precio)

(al tocar «Filtrar», en «Comercios»)
[ Cerrar los filtros ]
Rubro
(lista: Todos los rubros / Alimentación y bebidas / Comercio / Cultura, arte y recreación / Economía social y solidaria / Educación y formación / Espacios y alquileres / Hogar y servicios técnicos / Instituciones y organizaciones / Producción y emprendimientos / Salud y bienestar / Servicios profesionales)
[ ] Solo economía social con sello
[ Ver los resultados ]
[ Sacar todos los filtros ]

(si la vidriera no carga)
No pudimos traer la vidriera. Tu lista sigue guardada en este teléfono. · [ Probar de nuevo ]

(si el teléfono no da la ubicación)
No pudimos saber dónde estás. Mientras tanto, va primero tu lugar.
```

### Un producto

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-producto)

**Para qué:** decidir si conviene ir a buscar algo y sumarlo a la lista.

**Cómo se comporta:**

- La cantidad, el corte y la forma de conseguirlo se eligen tocando. La suma cambia en el momento.
- Con «Que me lo lleven», la suma incluye el envío al lugar elegido.
- El costo del envío a cada lugar se ve antes de pedir.
- Las formas de conseguirlo son las que cargó el comercio. Las que no ofrece no aparecen.
- Una promoción muestra el precio anterior tachado y su fecha de fin. «Sobre este precio» dice quién la pone, desde cuándo, el límite y el precio sin impuestos nacionales.
- Agregar a la lista no reserva ni avisa al comercio.
- Hasta 3 fotos, cada una con su descripción. Sin fotos se ve un dibujo del rubro.
- WhatsApp aparece solo si el comercio eligió mostrarlo.
- Un aviso de «Algo de esto no es así» le llega al comercio. No cambia el dato solo.
- «De dónde viene» abre el origen parte por parte.
- Muestra el precio sin impuestos nacionales y, si se vende por peso o medida, el precio por kilo, litro o metro.
- Dice antes de comprar si no tiene arrepentimiento, y por qué. «Datos de quien vende» está a un toque.

**Aceptación:**

- La suma es precio por cantidad, más el envío si corresponde, y se anuncia al cambiar.
- Con el precio a consultar no hay suma.
- El precio anterior sale del historial de la oferta. Nadie lo escribe a mano.
- Al vencer la promoción, el precio vuelve solo al de antes en todas las pantallas.
- No hay botón de pago: se paga con el pedido aceptado.
- Lo que no entra en una moto dice que el envío se arregla antes de confirmar.

**Textos, en orden:**

```text
[ Al local ] → La vidriera de un comercio
[ Entero ]
[ En rodajas ]
[ La bolsa ]
Pan casero
$ 2.800 el kilo
Antes $ 3.100
hasta el 20 dic
Precio sin impuestos nacionales: $ [monto]
Pan de harina común, horneado a la mañana.
Hoy hay · hecho en Capital, según el comercio
[ De dónde viene ] → De dónde viene
No tiene arrepentimiento, porque se echa a perder. Si viene mal, podés reclamar.
Llega a Centro por $ 800
[ ¿Y a otro lugar? ]
¿Cuánto?
[ 1 kilo ]
[ 2 kilos ]
[ 3 kilos ]
[ 4 kilos ]
¿Cómo lo conseguís?
[ Paso a buscarlo · Hoy, hasta las 13 · ✓ ]
[ Que me lo lleven · A Centro, $ 800 ]
[ Lo encargo para otro día · Con un día de anticipación ]
1 kilo | $ 2.800
Paso a buscarlo. Le pagás directo al comercio, cuando acepta.
[ Agregar a mi lista ]
Panadería de ejemplo
Abierto · cierra a las 13 · en Centro
[ Entrar al local ] → La vidriera de un comercio
[ WhatsApp ]
[ Datos de quien vende ] → Datos de quien vende
Cuándo hay
E · F · M · A · M · J · J · A · S · O · N · D
Todo el año, de lunes a sábado. Encargos con un día de anticipación.
Del mismo comercio
[ Budín de naranja · A consultar · A pedido ] → Un producto
[ Semitas · $ 1.500 la docena · Disponible ] → Un producto
[ Algo de esto no es así ]
[ Sobre este precio ]

(si falta algo o hay un error, uno por vez)
Elegí qué cambió.

(al tocar «Agregar a mi lista»)
✓ Está en tu lista
[ Ver mi lista ] → Mi lista

(al abrir «¿Y a otro lugar?»)
Centro | $ 800
El resto de Capital | $ 1.500
Rivadavia | $ 2.200
Otros lugares | no llega
Lo lleva el comercio, no la plataforma. Los precios los pone el comercio.

(al elegir otra cantidad)
2 kilos · entero | $ 5.600

(al elegir otro corte)
1 kilo · en rodajas | $ 2.800

(al elegir «Que me lo lleven»)
1 kilo · entero | $ 3.600
Me lo llevan a Centro, con $ 800 de envío. Le pagás directo al comercio, cuando acepta.

(al elegir «Lo encargo para otro día»)
Para otro día. Le pagás directo al comercio, cuando acepta.

(al tocar «WhatsApp»)
Se abre WhatsApp en tu teléfono.

(al abrir «Algo de esto no es así»)
¿Qué cambió?
( ) El precio es otro
( ) Ya no lo tienen
( ) No se hace donde dice
( ) Otra cosa
[ Avisarle al comercio ]

(al abrir «Sobre este precio»)
La promoción la pone Panadería de ejemplo, del 13 al 20 dic, hasta 20 kilos por día. $ 3.100 es el precio que tuvo hasta el 12 dic.

(al avisar)
✓ Le avisamos al comercio. Gracias.
```

### Un producto que hoy no hay

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-agotado)

**Para qué:** saber qué pasa con algo que hoy no se consigue.

**Cómo se comporta:**

- Es la misma pantalla del producto en cuatro estados: hoy no hay, a pedido, sin confirmar y retirado.
- A los 15 días sin confirmar, el estado cambia solo.
- Lo retirado se puede abrir desde una lista guardada, pero ya no está en la vidriera.

**Aceptación:**

- En ningún estado se puede agregar a la lista, salvo «A pedido», que se encarga.
- La fecha del último dato está siempre a la vista.

**Textos, en orden:**

```text
[ La vidriera ] → La vidriera
Budín de naranja
Precio a consultar
Hoy no hay
El comercio lo dijo ayer.
Cuándo hay
De mayo a octubre, cuando hay naranja.
[ Ver qué más tiene la panadería ] → La vidriera de un comercio
Del mismo comercio
[ Pan casero · $ 2.800 por kilo · Disponible ] → Un producto
[ Semitas · $ 1.500 la docena · Disponible ] → Un producto

(si es a pedido)
A pedido
Lo hacen cuando lo encargás. Avisá con 2 días.
[ Encargarlo ] → Mi encargo

(si pasaron 15 días sin confirmar)
Sin confirmar hace 15 días
No sabemos si sigue.
Pasaron 15 días sin que el comercio lo confirme. Puede ser que ya no esté.
[ Preguntarle al comercio ] → La vidriera de un comercio

(si el comercio la retiró)
Ya no se ofrece
Esta oferta se retiró el 10 dic.
El comercio la sacó. Lo que tenías en tu lista queda marcado.
[ Ver mi lista ] → Mi lista
```

### La vidriera de un comercio

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-comercio)

**Para qué:** conocer un comercio por lo que se puede comprobar y escribirle.

**Cómo se comporta:**

- Arriba dice si está abierto y si toma pedidos. Son dos cosas distintas, y la frase es la misma que en la lista y el encargo.
- Arriba va lo que hace falta para comprar: si está abierto, cómo llegar, WhatsApp y cuánto sale el envío al lugar elegido.
- Lo demás está en cuatro opciones: lo que hay, cómo atiende, quién vende y dejarle un mensaje.
- «Quién vende» separa lo comprobado, con su fecha, de lo que cuenta el comercio.
- Dice que el CUIT está comprobado. El número se ve a un toque, antes de confirmar la compra (D-MA-15).
- WhatsApp aparece solo si el comercio eligió mostrarlo.
- El mensaje pasa por el filtro de datos personales antes de salir. Si no pasa, no se manda. Va en un solo sentido.
- Si no hay titular, no se puede escribir ni encargar.
- Hasta 3 productos elegidos por el comercio van primero en su propia ficha. En la vidriera del lugar no cambia nada.
- «Salió como decía» se muestra desde 5 respuestas de los últimos 12 meses. Antes de eso dice que hay pocas.
- «Avisar que algo está mal publicado» llega con el comercio ya puesto.
- «Datos de quien vende» está arriba, a un toque. El comercio que lleva comida muestra cómo la lleva, como «declarado».

**Aceptación:**

- El comercio no recibe el nombre, el alias ni el correo de quien escribe un mensaje.
- El número de CUIT y el alias de cobro no llegan al navegador en esta pantalla: el CUIT se ve a un toque desde el comercio, antes de confirmar (D-MA-15).
- Al sacar el permiso de WhatsApp, el número deja de verse en ese momento.
- No hay estrellas, comentarios públicos ni cantidad de ventas. Tampoco dice cuántos problemas tuvo.
- La habilitación dice su fecha, o «Sin dato de habilitación».

**Textos, en orden:**

```text
Abierto hasta las 13
Panadería de ejemplo
Centro, Capital
Pedí o pasá
[ Datos de quien vende ] → Datos de quien vende
[ WhatsApp ]
[ Cómo llegar ] → Mapa
[ Compartir ]
Llega a Centro por $ 800
[ ¿Y a otro lugar? ]
Dice el comercio: esta semana hay facturas de membrillo.
[ Lo que hay ]
[ Cómo atiende ]
[ Quién vende ]
[ Dejarle un mensaje ]
[ Pan casero · $ 2.800 · el kilo · Antes $ 3.100 · hasta el 20 dic ] → Un producto
[ Semitas · $ 1.500 · la docena ] → Un producto
[ Budín de naranja · A consultar ] → Un producto
[ Facturas surtidas · $ 3.200 · la docena ] → Un producto
El precio lo pone el comercio.
[ Historial de esta ficha · Qué cambió y cuándo ] → Historial de una ficha
[ ¿Es tu comercio? Reclamalo para armar tu vidriera ] → Es mi comercio (solo cuando nadie lo reclamó todavía)
[ Botón de arrepentimiento ] → Botón de arrepentimiento
[ Cómo funciona el mercado ] → Cómo funciona el mercado
[ Avisar que algo está mal publicado ] → Avisar que algo está mal

(si falta algo o hay un error, uno por vez)
Escribí al menos 10 letras.
Parece que hay un teléfono o un correo. Sacalo y probá de nuevo.

(al tocar «WhatsApp»)
Se abre WhatsApp en tu teléfono.

(al tocar «Compartir»)
✓ Enlace copiado, con el nombre, el rubro y el precio.

(al abrir «¿Y a otro lugar?»)
Centro | $ 800
El resto de Capital | $ 1.500
Rivadavia | $ 2.200
Otros lugares | no llega
Lo lleva el comercio, no la plataforma. Los precios los pone el comercio.

(al tocar «Cómo atiende»)
Cómo atiende
Lunes a sábado | 8 a 13 y 17 a 21
Envíos | Centro, Capital y Rivadavia
Encargos | Con un día
Se paga con | Transferencia, QR, débito y efectivo
Entrada accesible | Dice que sí
Cómo lleva la comida | en caja cerrada, declarado
Lo cuenta el comercio. La plataforma no lo comprueba.

(al tocar «Quién vende»)
Quién vende
Titular | comprobado el 12 dic
CUIT | en «Datos de quien vende»
Cuenta para cobrar | a nombre de quien vende
Habilitación | municipal, al 2 dic
Los precios y las promociones los pone el comercio.
Salió como decía: 11 de 12
Dieron lo pedido | 12 de 12
Al precio que decía | 12 de 12
El día acordado | 11 de 12
Lo contestan quienes compraron, en los últimos 12 meses. Sin estrellas.
[ Tuve un problema ] → Tuve un problema

(al tocar «Dejarle un mensaje»)
Dejarle un mensaje
Para preguntar algo. Si querés pedir, agregá las cosas a tu lista y mandá el encargo.
Tu mensaje
No escribas teléfonos ni direcciones: el mensaje no sale.
(campo)
[ Enviar mensaje ]
Hace falta una cuenta. El comercio no ve tu nombre ni tu correo, y no puede contestarte por acá. Si querés respuesta, usá WhatsApp.

(al tocar «Quién vende», si el comercio no tiene titular)
Quién vende
Nadie lo reclamó todavía. La ficha la cargó otra persona.
Habilitación | municipal, al 2 dic
{…}

(al tocar «Dejarle un mensaje», si el comercio no tiene titular)
Dejarle un mensaje
Este comercio todavía no tiene a nadie que lea los mensajes ni los encargos.
Cuando su titular lo reclame, vas a poder escribirle.

(al enviar)
✓ Mensaje enviado
El comercio lo va a encontrar en su bandeja.
[ Escribir otro ]
```

### Oficios y servicios

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-oficios)

**Para qué:** encontrar quién arregla, enseña, atiende con turno o alquila algo.

**Cómo se comporta:**

- Junta trabajos, clases, turnos y alquileres. Cada uno abre su propia pantalla.
- El filtro separa los cuatro.

**Aceptación:**

- Se ordena igual que la vidriera: el lugar de la persona primero, o más cerca, más nuevo o precio. No se destaca a nadie.
- Desde acá se puede anotar algo que falta o sumar el propio oficio.

**Textos, en orden:**

```text
[ Mercado ] → Mercado
Oficios y servicios
Arreglos, clases, turnos y alquileres. El precio lo pone quien ofrece.
Mostrar
[ Todo ]
[ Arreglos y trabajos ]
[ Clases ]
[ Turnos ]
[ Alquileres ]
Ordenar por
[ Mi lugar primero ]
[ Más cerca ]
[ Más nuevo ]
[ Precio ]
Primero tu lugar, después lo que sigue alrededor. Una oferta por comercio, y vuelve a empezar. Nadie paga para aparecer primero.
7 ofertas en Capital
[ Instalación de enchufes · Electricista de ejemplo · Centro · A convenir ] → Un oficio
[ Arreglo de cámaras · Taller de bicicletas de ejemplo · Centro · $ 3.000 cada una ] → Un oficio
[ Corte de pelo · Peluquería de ejemplo · Trinidad · $ 6.000 ] → Pedir un turno
[ Salón para reuniones · Centro vecinal de ejemplo · Concepción · $ 3.000 por hora ] → Alquilar algo
[ Hormigonera · Centro vecinal de ejemplo · Concepción · $ 9.000 por día ] → Alquilar algo
[ Clase de guitarra · Taller de música de ejemplo · Trinidad · $ 4.000 por clase ] → Una clase
[ Ruedos y cierres · Taller de costura de ejemplo · Desamparados · A consultar ] → Un oficio
¿Buscás algo que no está?
Contá qué hace falta. Si alguien del lugar lo hace, lo puede ofrecer.
[ Anotar que hace falta ] → Lo que hace falta
¿Sabés hacer algo?
[ Sumar mi oficio ] → Sumar un comercio o un oficio
[ Ofrecerlo por horas, sin plata ] → Lo que sé hacer

(al tocar «Más cerca»)
Para saber qué queda cerca, usamos tu ubicación una sola vez. No la guardamos.
[ Usar mi ubicación ]
[ No, gracias ]

(al tocar «Usar mi ubicación»)
Primero lo que te queda más cerca. Nadie paga para aparecer primero.
[ Instalación de enchufes · Electricista de ejemplo · Centro · a 4 cuadras · A convenir ] → Un oficio
[ Arreglo de cámaras · Taller de bicicletas de ejemplo · Centro · a 7 cuadras · $ 3.000 cada una ] → Un oficio
[ Corte de pelo · Peluquería de ejemplo · Trinidad · a 12 cuadras · $ 6.000 ] → Pedir un turno
{…}

(al tocar «Más nuevo»)
Primero lo último que se publicó. Nadie paga para aparecer primero.

(al tocar «Precio»)
Del precio más bajo al más alto, sin mezclar: por kilo, por docena, por unidad, cada uno con su título. Primero lo sin cargo; al final, lo que no tiene precio. Nadie paga para aparecer primero.
```

### Un oficio

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-oficio)

**Para qué:** pedir un presupuesto sin dar datos de más.

**Cómo se comporta:**

- El pedido lleva qué se necesita, para cuándo y en qué zona. No pide dirección ni teléfono.
- La respuesta llega a «Mi encargo» con el precio y hasta cuándo vale.
- El pedido no lleva la dirección. Se da por teléfono, después de aceptar el presupuesto.
- «Salió como decía» se muestra desde 5 respuestas de los últimos 12 meses. Antes de eso dice que hay pocas.
- WhatsApp aparece solo si quien ofrece eligió mostrarlo. Avisa que esa persona va a ver el número de quien escribe.

**Aceptación:**

- Un texto con un teléfono o un correo no se envía.
- Sin habilitación cargada dice «Sin dato de habilitación», nunca «sin habilitación».

**Textos, en orden:**

```text
[ Oficios y servicios ] → Oficios y servicios
Electricista de ejemplo
Electricidad · trabaja en Centro y Trinidad
✓ Titular comprobado | Sin dato de habilitación
No quiere decir que no la tenga. Si te importa, pedile que te muestre la matrícula.
[ Escribirle por WhatsApp ]
Qué hace
Cambio de térmica | A convenir
Instalación de enchufes | A convenir
Visita y presupuesto | $ 6.000
Los precios los pone quien hace el trabajo.
Pedir un presupuesto
¿Qué necesitás?
No escribas tu dirección ni tu teléfono.
(campo: «Ej.: poner dos enchufes en una cocina»)
¿Para cuándo?
[ Esta semana ]
[ Este mes ]
[ Sin apuro ]
¿En qué zona?
[ Centro ]
[ Trinidad ]
[ Pedir presupuesto ]
Hace falta una cuenta. No ve tu nombre ni tu correo. Si aceptás su presupuesto, vas a ver su teléfono para darle la dirección.
Salió como decía
Todavía hay pocas respuestas. Se muestra desde 5.
Lo contestan quienes le encargaron un trabajo. No hay estrellas ni comentarios.
[ Cómo se cuenta ] → Cómo funciona el mercado
Antes de empezar
- Pedí el presupuesto por escrito.
- Arreglen el día, el precio y quién compra los materiales.
- Le pagás a quien hace el trabajo. La plataforma no recibe la plata ni responde por el trabajo.
[ Historial de esta ficha ] → Historial de una ficha

(si falta algo o hay un error, uno por vez)
Contá qué necesitás, con al menos 10 letras.
Elegí para cuándo y en qué zona.
Parece que hay un teléfono o un correo. Sacalo y probá de nuevo.

(al enviar)
✓ Pedido enviado
Cuando conteste, lo vas a ver en «Mis pedidos».
[ Ver mis pedidos ] → Mis pedidos

(al tocar «Escribirle por WhatsApp»)
Se abre WhatsApp en tu teléfono. Quien hace el trabajo ve tu número, como en cualquier mensaje.
```

### Mi lista

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-lista)

**Para qué:** juntar lo que se quiere comprar, comercio por comercio.

**Cómo se comporta:**

- Se guarda en el teléfono y sirve sin cuenta y sin conexión.
- Cada comercio tiene su suma y su encargo. No hay un total general.
- Si el comercio no recibe encargos, la lista sirve para llevarla. La cuenta se pide recién al confirmar.
- «Que me lo lleven» dice adónde y cuánto cuesta, según las zonas del comercio. Si no llega a ese lugar, la opción no aparece.
- La dirección no se escribe acá. Se pide en «Cómo lo recibís», solo si hay entrega.
- Lo que ya no se ofrece queda marcado y no suma.
- Se paga recién cuando el comercio acepta, y la pantalla lo dice.
- «Seguir: cómo lo recibo» lleva a las formas de entrega y de pago. Después viene «Revisá tu pedido».

**Aceptación:**

- Poner cero saca la cosa de la lista.
- «Mostrar la lista en grande» se lee sin conexión.
- La lista no se manda a ningún lado hasta tocar «Confirmar el pedido».

**Textos, en orden:**

```text
[ La vidriera ] → La vidriera
Mi lista
Está guardada en este teléfono. Ponés cero para sacar algo.
Panadería de ejemplo
Centro
Pan casero | $ 5.600
$ 2.800 por kilo
[ Uno menos ]
2
[ Uno más ]
Semitas | $ 1.500
$ 1.500 la docena
[ Uno menos ]
1
[ Uno más ]
Suma | $ 7.100
¿Cómo lo querés?
( ) Paso a buscarlo (viene elegida)
( ) Que me lo lleven a Centro, por $ 800
Para cuándo lo querés lo elegís en el paso que sigue.
[ Seguir: cómo lo recibo ] → Quien compra · cómo lo recibís
El comercio te contesta si puede. Hasta que acepte, no está reservado.
Verdulería de ejemplo
Centro
Cajón de tomate | $ 9.000
$ 9.000 por cajón
[ Uno menos ]
1
[ Uno más ]
Este comercio no recibe encargos todavía. Llevá la lista y comprá allá.
[ Mostrar la lista en grande ]
Le pagás directo a cada comercio, cuando acepta. Hasta entonces no pagues nada. El total final lo dice el comercio antes de que pagues.
[ Vaciar la lista ]

(al tocar «Uno menos»)
Pan casero | $ 2.800
Suma | $ 4.300
1

(al elegir «Que me lo lleven a Centro, por $ 800»)
Suma con el envío | $ 7.900
Cuando el comercio acepte, vas a ver su teléfono para decirle adónde.

(al tocar «Mostrar la lista en grande»)
Verdulería de ejemplo
1 × Cajón de tomate
[ Cerrar ]

(al tocar «Vaciar la lista»)
[ La vidriera ] → La vidriera
Mi lista
Está guardada en este teléfono. Ponés cero para sacar algo.
Tu lista está vacía.
[ Ir a la vidriera ] → La vidriera
```

### Mi encargo

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-encargo)

**Para qué:** saber en qué quedó un encargo o un presupuesto.

**Cómo se comporta:**

- El comercio contesta con respuestas cerradas: acepta, no puede y por qué, o está listo. No hay chat.
- «Cancelar el encargo» se ve enviado, y aceptado mientras no esté pagado ni listo. Ya pagado, solo con arrepentimiento (5.11 §6).
- Hasta que el comercio acepta, no está reservado y no se muestra cómo pagar.
- Con el encargo aceptado se ve cómo pagarle: alias, QR, enlace o efectivo, según lo que cargó el comercio. Siempre dice a nombre de quién está la cuenta.
- «Ya pagué» avisa al comercio. El encargo sigue recién cuando el comercio dice que la plata entró en su cuenta. No se suben capturas.
- Si el comercio cambió la cuenta hace menos de 24 horas, no se muestra ninguna y se ofrece efectivo.
- Un oficio contesta con un precio, si incluye materiales y hasta cuándo vale.
- Con el encargo o el presupuesto aceptado se ve el teléfono de quien lo hace. «Llamar» abre la llamada del celular.
- El precio queda como estaba al hacer el encargo, aunque la promoción termine.
- Si se cancela con el pago hecho, la plata la devuelve el comercio.
- Mientras se puede arrepentir, dice hasta qué día, arriba del «Botón de arrepentimiento» (especificación del 5.12, §15, firmada por la DH el 25-dic-2026).
- Si salió mal, «Hubo un problema» se lo dice al comercio por escrito. Al terminar, se puede contar cómo salió.
- Muestra quién vende, con su CUIT, y lleva a «Datos de quien vende». Sigue a la vista después de recibirlo (D-MA-8 y D-MA-15).
- Lleva a la copia del pedido y a bloquear.
- Si se atrasó, si falta algo o si hoy no reparten, lleva a esa pantalla.

**Aceptación:**

- Solo lo ven quien encargó y el comercio.
- El alias, el QR, el enlace y el teléfono no llegan al navegador antes de que acepten ni después de que termina o se cancela.
- Ningún texto de la plataforma dice «pagado» sin que lo haya dicho el comercio.
- Un enlace de cobro fuera de la lista de medios conocidos no se muestra.
- Cancelar pide confirmación y le avisa al comercio.
- El paso actual se entiende sin el color: lleva signo y palabra.
- El CUIT se ve también antes de confirmar, en «Revisá tu pedido». En los listados no aparece.

**Textos, en orden:**

```text
[ Mis pedidos ] → Mis pedidos
Mi encargo
Panadería de ejemplo · para el sábado
Enviado
Todavía no está reservado. Vas a ver la respuesta acá.
Cómo va
- ✓ Enviado · Listo · 14 dic
- ● Aceptado por el comercio · Ahora
- ○ La plata entró · Falta
- ○ Listo para retirar · Falta
- ○ Retirado · Falta
Qué pediste
2 × Pan casero | $ 5.600
1 × Semitas | $ 1.500
Suma | $ 7.100
El precio queda como cuando lo pediste.
Quién te vende
Titular | [titular del comercio]
CUIT | [CUIT del comercio]
[ Datos de quien vende ] → Datos de quien vende
[ Mi copia del pedido ] → Tu copia del pedido
[ Bloquear a este comercio ] → Bloquear
[ Cancelar el encargo ]

(al tocar «Cancelar el encargo»)
¿Cancelamos el encargo? El comercio se entera.
[ Sí, cancelar ]
[ Volver ]

(al confirmar)
Cancelado
Se canceló. No hay nada para pagar.
- ○ Aceptado por el comercio · No sigue
- ○ La plata entró · No sigue
- ○ Listo para retirar · No sigue
- ○ Retirado · No sigue
Tu encargo no aparece en ningún lado público.
[ Volver al mercado ] → Mercado

(cuando el comercio acepta)
Aceptado
Lo tiene para el sábado, desde las 9. Falta el pago.
- ✓ Aceptado por el comercio · Listo · 14 dic
- ● La plata entró · Ahora
Cómo pagar
¿Cómo le pagás al comercio?
[ Transferencia ]
[ QR ]
[ Enlace ]
[ Efectivo ]
Alias | panaderia.ejemplo
A nombre de | [titular del comercio]
Monto | $ 7.100
[ Copiar el alias ]
Antes de confirmar, mirá que tu banco o billetera muestre ese mismo nombre.
[ Ya pagué ]
No subas ni mandes la captura: el comercio mira su propia cuenta.
Si te mandan otro alias por mensaje, no pagues. La cuenta que vale es la que ves acá.
Por si hace falta avisar algo. La dirección no se da por teléfono: si te lo llevan, va en «Cómo lo recibís».
Teléfono de la panadería | 264 [número]
[ Llamar ]
[ Copiar ]
Lo ves porque el pedido está aceptado. Cuando termina, deja de mostrarse. Tu número no lo damos: lo ve solo si llamás.
Te podés arrepentir hasta el 24 de diciembre, en lo que tiene arrepentimiento.
[ Botón de arrepentimiento ] → Botón de arrepentimiento
Lo que se come y se echa a perder no tiene arrepentimiento. Si algo salió mal, contalo como un problema.

(al tocar «Ya pagué»)
Dijiste que pagaste
Le avisamos al comercio. Falta que vea la plata en su cuenta.
Si en un día no contesta, llamalo o contalo como un problema.
[ Todavía no pagué ]

(al elegir «QR»)
Acá va el QR del comercio
Descargalo o mostralo en otra pantalla. A nombre de [titular del comercio].
[ Descargar el QR ]

(al elegir «Enlace»)
Enlace de | [medio de cobro]
[ Abrir el enlace de pago ]

(al elegir «Efectivo»)
Lo tiene para el sábado, desde las 9. Pagás al retirar.
- ● Listo para retirar · Ahora
Pagás $ 7.100 cuando lo retirás. No hace falta nada más.

(al tocar «Copiar el alias»)
[ ✓ Alias copiado ]

(al tocar «Llamar»)
Se abre la llamada en tu teléfono.

(al tocar «Copiar»)
✓ Número copiado.

(cuando está listo)
Listo para retirar
Ya podés pasar a buscarlo.
- ✓ Aceptado por el comercio · Listo · 14 dic
- ✓ La plata entró · Listo
- ✓ Listo para retirar · Listo · sábado
- ● Retirado · Ahora
Pagado
✓ El comercio dice que la plata entró: $ 7.100.
La plata la tiene el comercio, no la plataforma.
Por si hace falta avisar algo. La dirección no se da por teléfono: si te lo llevan, va en «Cómo lo recibís».
Teléfono de la panadería | 264 [número]
[ Llamar ]
[ Copiar ]
Lo ves porque el pedido está aceptado. Cuando termina, deja de mostrarse. Tu número no lo damos: lo ve solo si llamás.
[ Ya lo retiré ]
[ Hubo un problema ]
[ Botón de arrepentimiento ] → Botón de arrepentimiento
Lo que se come y se echa a perder no tiene arrepentimiento. Si algo salió mal, contalo como un problema.

(al tocar «Ya lo retiré»)
Entregado
Lo retiraste el sábado.
- ✓ Retirado · Listo
✓ Listo. Gracias por comprar cerca.
[ Contar cómo salió ] → Cómo salió
Tu encargo no aparece en ningún lado público.
[ Volver al mercado ] → Mercado

(al tocar «Hubo un problema»)
Con un problema
Lamentamos que no haya salido bien.
Qué podés hacer
- Hablalo primero con el comercio, en el local o por teléfono.
- Si no se arregla, contale por acá qué pasó. Tiene 5 días hábiles para contestar.
- Si no contesta, hay lugares donde reclamar.
La plataforma no decide quién tiene razón. Guardá el ticket.
[ Contarle qué pasó ] → Tuve un problema
[ Dónde reclamar ] → Cómo funciona el mercado

(si el comercio no ve la plata en su cuenta)
Aceptado
Lo tiene para el sábado, desde las 9. Falta el pago.
- ✓ Aceptado por el comercio · Listo · 14 dic
- ● La plata entró · Ahora
Falta ver la plata
El comercio todavía no la ve en su cuenta.
Fijate en tu banco si salió y a nombre de quién. A veces tarda.
[ Avisarle de nuevo ]
[ Contar un problema ] → Tuve un problema
Si te mandan otro alias por mensaje, no pagues. La cuenta que vale es la que ves acá.
Por si hace falta avisar algo. La dirección no se da por teléfono: si te lo llevan, va en «Cómo lo recibís».
Teléfono de la panadería | 264 [número]
[ Llamar ]
[ Copiar ]
Lo ves porque el pedido está aceptado. Cuando termina, deja de mostrarse. Tu número no lo damos: lo ve solo si llamás.
[ Botón de arrepentimiento ] → Botón de arrepentimiento
Lo que se come y se echa a perder no tiene arrepentimiento. Si algo salió mal, contalo como un problema.

(cuando entró la plata)
Aceptado
Lo tiene para el sábado, desde las 9. Ya está pago.
- ✓ Aceptado por el comercio · Listo · 14 dic
- ✓ La plata entró · Listo
- ● Listo para retirar · Ahora
Pagado
✓ El comercio dice que la plata entró: $ 7.100.
La plata la tiene el comercio, no la plataforma.
Por si hace falta avisar algo. La dirección no se da por teléfono: si te lo llevan, va en «Cómo lo recibís».
Teléfono de la panadería | 264 [número]
[ Llamar ]
[ Copiar ]
Lo ves porque el pedido está aceptado. Cuando termina, deja de mostrarse. Tu número no lo damos: lo ve solo si llamás.
[ Botón de arrepentimiento ] → Botón de arrepentimiento
Lo que se come y se echa a perder no tiene arrepentimiento. Si algo salió mal, contalo como un problema.

(si el comercio cambió su cuenta hace menos de un día)
Aceptado
Lo tiene para el sábado, desde las 9. Falta el pago.
- ✓ Aceptado por el comercio · Listo · 14 dic
- ● La plata entró · Ahora
Cómo pagar
El comercio cambió su cuenta. La nueva se muestra mañana a las 10.
Esperamos un día por seguridad. Mientras tanto podés pagar en efectivo al retirar.
Por si hace falta avisar algo. La dirección no se da por teléfono: si te lo llevan, va en «Cómo lo recibís».
Teléfono de la panadería | 264 [número]
[ Llamar ]
[ Copiar ]
Lo ves porque el pedido está aceptado. Cuando termina, deja de mostrarse. Tu número no lo damos: lo ve solo si llamás.
[ Botón de arrepentimiento ] → Botón de arrepentimiento
Lo que se come y se echa a perder no tiene arrepentimiento. Si algo salió mal, contalo como un problema.

(si el comercio no puede)
No puede
Motivo: el sábado cierran al mediodía. Podés pedirlo para otro día.
- ○ Aceptado por el comercio · No sigue
- ○ La plata entró · No sigue
- ○ Listo para retirar · No sigue
- ○ Retirado · No sigue
[ Escribirle al comercio ] → La vidriera de un comercio
[ Buscar en otro lado ] → La vidriera

(si el comercio no contestó en 48 horas o pasó el día pedido)
No contestó
Pasaron 48 horas sin respuesta. Nunca estuvo reservado: podés pedirlo para otro día o en otro comercio.
- ✓ Enviado · Listo · 14 dic
- ○ Aceptado por el comercio · No sigue
[ Escribirle al comercio ] → La vidriera de un comercio
[ Buscar en otro lado ] → La vidriera

(si el comercio dice que lo retiraste y vos no lo dijiste)
El comercio dice que lo retiraste
Si no lo retiraste, avisalo en los próximos 7 días. Se abre un problema y el comercio tiene que contestar.
[ Sí, ya lo retiré ]
[ No lo retiré ] → abre «Con un problema»

(si es un pedido a un oficio y ya contestó)
[ Mis pedidos ] → Mis pedidos
Mi encargo
Electricista de ejemplo
Te contestó
El electricista te pasó un presupuesto.
Cómo va
- ✓ Pediste el presupuesto · Listo · 14 dic
- ● Lo aceptaste · Ahora
- ○ Trabajo hecho · Falta
El presupuesto
Poner dos enchufes | $ 18.000
Incluye | materiales
Vale hasta | 30 dic
El precio lo puso quien hace el trabajo. Si aceptás, vas a ver su teléfono para arreglar el día y la dirección.
[ Aceptar el presupuesto ]
[ No, gracias ]

(al tocar «Aceptar el presupuesto»)
[ Mis pedidos ] → Mis pedidos
Mi encargo
Electricista de ejemplo
Aceptaste el presupuesto
Llamá para arreglar el día y la dirección.
Cómo va
- ✓ Pediste el presupuesto · Listo · 14 dic
- ✓ Lo aceptaste · Listo
- ● Trabajo hecho · Ahora
Para arreglar el día y la dirección
Teléfono del electricista | 264 [número]
[ Llamar ]
[ Copiar ]
Lo ves porque el pedido está aceptado. Cuando termina, deja de mostrarse. Tu número no lo damos: lo ve solo si llamás.
[ El trabajo ya está hecho ]

(al tocar «No, gracias»)
[ Mis pedidos ] → Mis pedidos
Mi encargo
Electricista de ejemplo
No lo aceptaste
Le avisamos que no seguís. No hay nada para pagar.
Cómo va
- ✓ Pediste el presupuesto · Listo · 14 dic
- ○ Lo aceptaste · No sigue
- ○ Trabajo hecho · No sigue
Tu encargo no aparece en ningún lado público.
[ Volver al mercado ] → Mercado

(al tocar «Descargar el QR»)
[ ✓ QR descargado ]

(al tocar «Abrir el enlace de pago»)
Se abre fuera de la plataforma. Volvé acá cuando termines.

(al confirmar, si ya había dicho que pagó)
Cancelado
Se canceló. La plata te la devuelve el comercio: la plataforma no la tiene.
- ○ Aceptado por el comercio · No sigue
- ○ La plata entró · No sigue
- ○ Listo para retirar · No sigue
- ○ Retirado · No sigue
Tu encargo no aparece en ningún lado público.
[ Volver al mercado ] → Mercado
```

### Cómo funciona el mercado

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-comofunciona)

**Para qué:** entender en una página cómo funciona cada forma de comprar y dónde reclamar.

**Cómo se comporta:**

- Es texto fijo. Cada forma contesta las mismas tres preguntas: quién pone el precio, cómo se paga y cuándo queda firme.
- Explica los tres niveles de un comercio, cómo se ordenan las listas, las promociones, el pago directo y el arrepentimiento.
- Dice dónde reclamar, con fuente y fecha: la Ventanilla Federal Única y Defensa al Consumidor de San Juan, en el Centro Cívico (especificación del 5.12, §15, firmada por la DH el 25-dic-2026). Antes de publicar el piso y el horario de la oficina provincial, hay que llamar. Las oficinas municipales y las asociaciones no se publican hasta comprobarlas. Si pasan 6 meses sin mirarlo, dice «Puede haber cambiado».
- Explica cómo se valora sin estrellas y qué hacer si algo sale mal.
- Dice qué no se vende al abrir. La lista es pública y la cambia la DH (D-MA-31).

**Aceptación:**

- Lo que dice que no se hace no existe en ninguna pantalla: ni recibir plata, ni comisiones, ni estrellas, ni promociones de la plataforma.
- La regla del orden que explica es la que aplica el servidor.
- La lista de lo que no se vende es la misma que frena una oferta al cargarla.

**Textos, en orden:**

```text
[ Mercado ] → Mercado
Cómo funciona el mercado
La plataforma muestra qué hay y junta a las partes. No vende, no recibe tu plata y no reparte.
Ir al comercio
El precio | lo pone el comercio
Se paga | en el local
Sirve para | ver antes de ir
Encargar
El precio | lo pone el comercio
Se paga | directo al comercio, cuando acepta
Queda firme | cuando el comercio acepta
Comprar entre varios
El precio | lo pone quien produce
Se paga | al retirar
Se retira | un día, en un lugar
Pedidos de instituciones
El precio | va en tu propuesta
Elige | una persona, y dice por qué
Si no contesta | se ve
Oficios y servicios
El precio | se arregla antes
Se paga | a quien hace el trabajo
Conviene | un presupuesto escrito
Cambiar por horas
Vale | una hora por una hora
Se paga | con horas, nunca con plata
Queda firme | cuando aceptan las dos partes
Pedir un turno
El precio | lo pone quien atiende
Se paga | ahí, cuando vas
Queda firme | cuando lo confirman
[ Ver un ejemplo ] → Pedir un turno
Alquilar
El precio | por hora o por día
Se paga | a quien lo alquila
Queda firme | cuando lo aceptan
[ Ver un ejemplo ] → Alquilar algo
Quedarse a dormir
Se publica solo lo inscripto en Turismo y habilitado. La seña se arregla con quien hospeda, después de que te acepta.
[ Qué comprobamos ] → Qué comprobamos
Cómo se paga
Le pagás directo al comercio: alias, QR, enlace de pago o efectivo. La plataforma muestra a nombre de quién está la cuenta y no toca la plata.
- Pagá recién cuando te aceptan el pedido.
- El pedido avanza cuando el comercio dice que la plata entró.
- No hace falta mandar capturas.
- Si el comercio cambia de cuenta, la nueva se ve un día después.
Qué comprobamos de quien vende
Sumado
Lo cargó cualquiera y lo revisó una persona. Muestra nombre, rubro y zona.
✓ Titular comprobado
Vimos quién es y su CUIT. Publica en el momento, pone promociones y recibe encargos.
✓ Cobra por acá
Además, la cuenta está a nombre de quien vende. Te muestra cómo pagarle.
Cómo se ordenan las listas
Lo elegís vos: más cerca, más nuevo o precio. Si no elegís, va primero lo de tu lugar y después lo que sigue alrededor. Una oferta por comercio, y vuelve a empezar.
Nadie paga para aparecer primero. Las ventas, los sellos y las respuestas no cambian el orden.
Las promociones
Las pone cada comercio, con fecha de fin. El precio tachado es uno que la oferta tuvo de verdad.
Se apagan solas. No hay sorteos atados a una compra.
Cómo se valora
Sin estrellas ni comentarios. Cuando termina un pedido, quien compró contesta tres cosas: si le dieron lo pedido, a ese precio y ese día.
- Se muestra la suma, desde 5 respuestas.
- El comercio no ve quién contestó.
- No cambia el orden de ninguna lista.
Cómo se ponen en contacto
Algunos comercios muestran su WhatsApp siempre, porque así lo eligieron. Si no, ves el teléfono cuando aceptan tu pedido, y deja de mostrarse cuando termina.
El tuyo no lo damos: lo ve solo si llamás.
Lo que no hacemos
- Recibir tu plata, ni guardar tarjetas.
- Pedir comisión.
- Poner a alguien primero porque paga.
- Poner estrellas o puntajes.
- Crear promociones ni recomendar comercios.
- Hacer envíos: los hace el comercio, y dice adónde llega y cuánto cuesta.
Cómo leer cada dato
✓ Comprobado
Lo vimos en una fuente, y decimos cuál.
Lo dice el comercio
No lo comprobamos.
Sin dato
Nadie lo cargó. No quiere decir que no.
Qué no se vende por acá, por ahora
- Armas, pirotecnia, garrafas y combustibles.
- Agroquímicos y medicamentos.
- Animales.
- Tabaco, vapeadores y bebidas con alcohol.
- Réplicas de marcas.
- Comida casera sin habilitación.
Si te arrepentís
Tenés 10 días para dejar sin efecto una compra hecha a distancia. No hace falta cuenta ni explicar por qué.
No vale para lo que se echa a perder, lo hecho a medida ni lo que ya usaste.
[ Botón de arrepentimiento ] → Botón de arrepentimiento
Si algo sale mal
- Hablalo con el comercio · Guardá el ticket. También podés contarle por acá qué pasó: tiene 5 días hábiles para contestar.
- Andá a la oficina de consumidores del municipio
- Pedí ayuda a una asociación de consumidores
- Hacé el reclamo en Defensa del Consumidor
El reclamo va donde recibiste la compra. Llevá tu copia del pedido y lo que contaste en «Tuve un problema».
Dónde reclamar
Ventanilla Federal Única
Por internet y gratis. Deriva el reclamo a quien corresponde.
Fuente: argentina.gob.ar · comprobado el 25 dic 2026
Defensa al Consumidor de San Juan
En el Centro Cívico, gratis. Llamá antes de ir: el piso y el horario los estamos comprobando.
Fuente: tramite.sanjuan.gov.ar · comprobado el 25 dic 2026
Las oficinas municipales y las asociaciones se suman cuando estén comprobadas, con su fuente. Si pasan 6 meses sin mirarlo, dice «Puede haber cambiado».
[ El sello de economía social ] → Sello de economía social
[ Sumar un comercio o un oficio ] → Sumar un comercio o un oficio
[ Ir al mercado ] → Mercado
```

### Comprar entre varios

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-compras)

**Para qué:** encontrar una compra entre varios para sumarse.

**Cómo se comporta:**

- Las abiertas van por fecha de cierre. Las demás quedan a la vista con cómo terminaron.
- Una compra cancelada muestra el motivo.

**Aceptación:**

- Una compra pasa a cerrada el día que vence, aunque la organización no haga nada.

**Textos, en orden:**

```text
[ Mercado ] → Mercado
Comprar entre varios
Una organización junta los pedidos, compra a quien produce y se retira todo en un solo lugar.
[ Abiertas ]
[ Cerradas y anteriores ]
[ Verdura de la semana · Cooperativa de ejemplo · Concepción · Abierta · Podés anotarte hasta el 17 dic. Se retira el 19. ] → Una compra entre varios
[ Aceite de la cosecha · Cooperativa de ejemplo · Concepción · Abierta · Podés anotarte hasta el 22 dic. Se retira el 26. ] → Una compra entre varios
Cómo funciona
- Se arma · La organización dice qué, dónde y cuándo.
- Se abre · Cada persona anota lo suyo.
- Se cierra · Se compra todo junto a quien produce.
- Se retira · Un día y un lugar para todos.
¿Tu organización quiere armar una?
Puede hacerlo una cooperativa, un centro vecinal o una escuela.
[ Armar una compra ] → Organizar una compra

(al tocar «Cerradas y anteriores»)
[ Mercadería del mes · Centro vecinal de ejemplo · Centro · Cerrada · Ya se juntaron los pedidos. Se retira el 16 dic. ] → Una compra entre varios
[ Verdura de noviembre · Cooperativa de ejemplo · Concepción · Entregada · Se retiró el 28 nov. ] → Una compra entre varios
[ Tela para guardapolvos · Escuela de ejemplo · Trinidad · Cancelada · Motivo: no se llegó a juntar para el flete. ] → Una compra entre varios
```

### Una compra entre varios

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-compra)

**Para qué:** anotarse en una compra, cambiar el pedido o salir.

**Cómo se comporta:**

- Se paga al retirar. La plataforma no junta la plata.
- La cantidad de gente se muestra desde 5.
- Se paga todo con plata. Dar una mano, como armar los bolsones, es opcional y va aparte: no cambia el precio, porque las horas no se cambian por plata (ADR-067).
- El pedido se puede cambiar hasta el cierre.
- Pasa por abierta, cerrada, para retirar y terminada, o se cancela con motivo.
- Quien no puede ir avisa, y otra persona lo retira con el número.

**Aceptación:**

- La organización ve el alias y el pedido. No ve el nombre ni el correo.
- Después del cierre no se puede cambiar el pedido ni salir.
- Lo que se paga no depende de dar una mano: el servidor no descuenta horas de ningún precio.

**Textos, en orden:**

```text
[ Comprar entre varios ] → Comprar entre varios
Verdura de la semana
La organiza la Cooperativa de ejemplo
Abierta | Sello de economía social
Anotarse | hasta el jueves 17 dic
Se retira | sábado 19, de 9 a 12
Dónde | Centro vecinal de ejemplo
Se paga | al retirar, en efectivo o QR
Qué querés
El precio lo pone quien produce.
Bolsón de verdura
$ 6.000 · 5 kilos
[ Uno menos ]
1
[ Uno más ]
Aromáticas
$ 800 el atado
[ Uno menos ]
0
[ Uno más ]
Dulce de tomate
$ 3.500 el frasco
[ Uno menos ]
0
[ Uno más ]
Suma | $ 6.000
¿Querés dar una mano? Es opcional.
[ ] Puedo ayudar a armar los bolsones
[ Anotarme ]
Hace falta una cuenta. La organización ve tu alias, no tu nombre.
Cuántos se sumaron
Pocos pedidos todavía.
Mostramos la cantidad desde 5, para que no se sepa quién pidió qué.
Si no se llega
La organización puede cancelarla y tiene que decir por qué. Como no se paga antes, no hay nada que devolver.
[ Qué es el sello de economía social ] → Sello de economía social

(si falta algo o hay un error, uno por vez)
Decí cuántas horas podés.
Elegí al menos una cosa.

(al anotarse)
✓ Estás en la compra
1 × Bolsón de verdura · $ 6.000
Lo podés cambiar hasta el jueves 17. Después se cierra y se compra.
[ Cambiar mi pedido ]
[ Salir de la compra ]

(al tocar «Uno más»)
2
Suma | $ 12.000

(al marcar «Puedo ayudar a armar los bolsones»)
[x] Puedo ayudar a armar los bolsones
¿Cuántas horas podés?
(lista: Elegí / 1 hora / 2 horas / … / 24 horas)
Es aparte del pago: no cambia lo que pagás. El día lo arreglás con la organización.

(con la compra cerrada)
[ Comprar entre varios ] → Comprar entre varios
Verdura de la semana
La organiza la Cooperativa de ejemplo
Cerrada | Sello de economía social
Anotarse | hasta el jueves 17 dic
Se retira | sábado 19, de 9 a 12
Dónde | Centro vecinal de ejemplo
Se paga | al retirar, en efectivo o QR
Qué querés
El precio lo pone quien produce.
Tu pedido 8
1 × Bolsón de verdura · $ 6.000
Ya se cerró y la cooperativa está comprando. Ya no se puede cambiar.
Si no podés ir el sábado, avisá así lo retira otra persona.
[ No puedo ir a buscarlo ]
Cuántos se sumaron
12 pedidos.
Mostramos la cantidad desde 5, para que no se sepa quién pidió qué.
Si no se llega
La organización puede cancelarla y tiene que decir por qué. Como no se paga antes, no hay nada que devolver.
[ Qué es el sello de economía social ] → Sello de economía social

(al tocar «No puedo ir a buscarlo»)
✓ Avisado. Puede ir otra persona con el número 8.

(cuando está para retirar)
[ Comprar entre varios ] → Comprar entre varios
Verdura de la semana
La organiza la Cooperativa de ejemplo
Para retirar | Sello de economía social
Anotarse | hasta el jueves 17 dic
Se retira | sábado 19, de 9 a 12
Dónde | Centro vecinal de ejemplo
Se paga | al retirar, en efectivo o QR
Qué querés
El precio lo pone quien produce.
Pedido 8, listo para retirar
1 × Bolsón de verdura · $ 6.000
Hoy, de 9 a 12, en el centro vecinal. Decí el número 8. Pagás ahí.
[ Ya lo retiré ]
[ Tuve un problema ] → Tuve un problema
Cuántos se sumaron
12 pedidos.
Mostramos la cantidad desde 5, para que no se sepa quién pidió qué.
Si no se llega
La organización puede cancelarla y tiene que decir por qué. Como no se paga antes, no hay nada que devolver.
[ Qué es el sello de economía social ] → Sello de economía social

(al tocar «Ya lo retiré»)
Terminada | Sello de economía social
✓ Lo retiraste
[ Contar cómo salió ] → Cómo salió
[ Faltó algo o vino mal ] → Tuve un problema

(si se canceló)
[ Comprar entre varios ] → Comprar entre varios
Verdura de la semana
La organiza la Cooperativa de ejemplo
Cancelada | Sello de economía social
Anotarse | hasta el jueves 17 dic
Se retira | sábado 19, de 9 a 12
Dónde | Centro vecinal de ejemplo
Se paga | al retirar, en efectivo o QR
Qué querés
El precio lo pone quien produce.
Se canceló
Motivo: no se llegó a los 10 bolsones que pide el productor.
No pagaste nada, así que no hay nada para devolver.
[ Ver otras compras ] → Comprar entre varios
Cuántos se sumaron
Pocos pedidos todavía.
Mostramos la cantidad desde 5, para que no se sepa quién pidió qué.
Si no se llega
La organización puede cancelarla y tiene que decir por qué. Como no se paga antes, no hay nada que devolver.
[ Qué es el sello de economía social ] → Sello de economía social

(al anotarse dando una mano)
✓ Estás en la compra
1 × Bolsón de verdura · $ 6.000
Además das una mano: 2 horas, armando los bolsones.
Lo podés cambiar hasta el jueves 17. Después se cierra y se compra.
[ Cambiar mi pedido ]
[ Salir de la compra ]
```

### Organizar una compra

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-organizar)

**Para qué:** armar una compra, cerrarla y anotar las entregas.

**Cómo se comporta:**

- Solo la pueden armar organizaciones cargadas en la plataforma.
- Pasa por cuatro momentos: borrador, abierta, cerrada y entregada. Mientras está abierta se puede cancelar, con un motivo.
- Lo que hay que comprar se suma solo.
- Cómo quedó anotado el pago es un texto de la organización. La plataforma no recibe plata.

**Aceptación:**

- El motivo de una cancelación lo leen todos los que se anotaron.
- La fecha de retiro es siempre posterior al cierre.
- El lugar de retiro es uno solo y no es una casa.

**Textos, en orden:**

```text
[ Comprar entre varios ] → Comprar entre varios
Armar una compra
Cooperativa de ejemplo
¿Qué van a comprar?
(campo)
Contalo en pocas palabras
De quién se compra, cuánto conviene juntar. Sin teléfonos ni direcciones de casas.
(campo)
Anotarse hasta
(campo: fecha)
Se retira el
(campo: fecha)
Lugar de retiro
(campo)
Un lugar público o de la organización. Es uno solo para todos.
[ Abrir la compra ]
[ Guardar sin abrir ]
Solo pueden armarla las organizaciones, no las personas sueltas.

(si falta algo o hay un error, uno por vez)
Decí qué van a comprar.
Poné hasta cuándo se anotan y cuándo se retira.
La fecha de retiro tiene que ser después del cierre.
Parece que hay un teléfono o un correo. Sacalo y probá de nuevo.
Contá cómo quedó anotado el pago.
Contá por qué, con al menos 10 letras.
Decí dónde se retira.

(al tocar «Guardar sin abrir»)
[ Comprar entre varios ] → Comprar entre varios
✓ Quedó guardada. Todavía no la ve nadie.
[ Seguir editando ]

(cuando está abierta)
[ Comprar entre varios ] → Comprar entre varios
Verdura de la semana
Cooperativa de ejemplo
Abierta
12 pedidos. Se cierra el 17 dic.
Qué hay que comprar
Bolsón de verdura | 14
Aromáticas | 9 atados
Dulce de tomate | 6 frascos
Se suma solo a medida que se anotan.
[ Cerrar y comprar ]
[ Cancelar la compra ]

(al tocar «Cerrar y comprar»)
[ Comprar entre varios ] → Comprar entre varios
Verdura de la semana
Cooperativa de ejemplo
Cerrada
Entregas del sábado 19
[ ] luna_centro · 2 bolsones, 1 dulce
[ ] pedro_h · 1 bolsón
[ ] vecina_7 · 3 aromáticas, 1 bolsón
Aparece el alias de cada persona, no su nombre.
Cómo quedó anotado el pago
(campo)
Ej.: recibo de la cooperativa número 12. La plataforma no recibe plata.
[ Marcar como entregada ]

(al tocar «Marcar como entregada», con el pago anotado)
[ Comprar entre varios ] → Comprar entre varios
✓ Listo. La compra quedó entregada.
[ Volver a las compras ] → Comprar entre varios
[ Armar otra ]

(al tocar «Cancelar la compra»)
[ Comprar entre varios ] → Comprar entre varios
Cancelar la compra
¿Por qué?
Lo leen quienes se anotaron. Mínimo 10 letras.
(campo)
[ Cancelar la compra ]
[ Volver ]

(al cancelar, con el motivo)
✓ La compra quedó cancelada, con tu motivo a la vista.
[ Volver a las compras ] → Comprar entre varios
[ Armar otra ]
```

### Pedidos de instituciones

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-instituciones)

**Para qué:** ver qué necesitan las escuelas, los hospitales y los municipios.

**Cómo se comporta:**

- Primero va lo que vence antes.
- Un pedido vencido y sin respuesta pasa solo a «La institución no contestó».

**Aceptación:**

- Los tres filtros muestran todos los pedidos entre los tres, sin repetir.

**Textos, en orden:**

```text
[ Mercado ] → Mercado
Pedidos de instituciones
Escuelas, hospitales y municipios dicen qué necesitan y hasta cuándo. Puede ofrecerse cualquiera del lugar.
[ Abiertos ]
[ Esperando ]
[ Terminados ]
[ Pan para la merienda · Escuela de ejemplo · Centro · Recibe ofrecimientos · Hasta el 18 dic · 2 ofrecimientos ] → Un pedido de una institución
[ Arreglo de 30 bancos · Escuela de ejemplo · Trinidad · Nadie ofreció todavía · Hasta el 28 dic ] → Un pedido de una institución
Primero el que vence antes. Cuando una institución no contesta, lo decimos.
¿Trabajás en una institución?
[ Publicar un pedido ] → Publicar un pedido

(al tocar «Esperando»)
[ Verdura para el comedor · Hospital de ejemplo · Concepción · La institución no contestó · El plazo venció el 5 dic y hay 3 ofrecimientos esperando ] → Un pedido de una institución
[ Guardapolvos · Municipio de ejemplo · Ya eligió · Eligió el 9 dic. Falta la entrega. ] → Un pedido de una institución

(al tocar «Terminados»)
[ Pintura del patio · Escuela de ejemplo · Centro · Cumplido · Se entregó el 30 nov ] → Un pedido de una institución
[ Mesas para el taller · Centro de día de ejemplo · Cancelado · Motivo: se consiguieron por donación. ] → Un pedido de una institución
```

### Un pedido de una institución

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-institucion)

**Para qué:** ofrecerse para un pedido y saber qué se decidió.

**Cómo se comporta:**

- Para ofrecerse hace falta un comercio o un oficio con titular confirmado y un teléfono cargado. La institución ve ese teléfono solo si lo elige.
- La propuesta la lee la institución. No se publica.
- Quien elige es una persona de la institución y escribe por qué.
- La plataforma no firma contratos ni reemplaza las reglas de compra pública.
- Quien entregó lo avisa. Lo da por cumplido la institución. Si en 7 días no lo hace, se le avisa.

**Aceptación:**

- El motivo lo puede leer cualquiera y no nombra a quien no fue elegido.
- Se puede retirar la propuesta hasta que venza el plazo.

**Textos, en orden:**

```text
[ Pedidos de instituciones ] → Pedidos de instituciones
Pan para la merienda
Escuela de ejemplo · Centro, Capital
Recibe ofrecimientos
Qué necesitan
Pan fresco para 120 meriendas, de lunes a viernes, durante marzo.
Para ofrecerse | hasta el 18 dic
Ofrecimientos | 2
Referencia | Expediente [número]
Ofrecerme
Tu propuesta
La lee la institución. No escribas teléfonos ni direcciones.
(campo: «Qué ofrecés, cuánto, a qué precio y desde cuándo»)
[ ] Lo hago junto con otros comercios u oficios
[ Enviar mi propuesta ]
Hace falta tener un comercio o un oficio en la plataforma, con un teléfono cargado. La institución lo ve solo si te elige.
[ Ir a Mi comercio ] → Mi comercio
Cómo se elige
- Elige una persona de la institución, no la plataforma.
- Tiene que decir por qué.
- Las compras públicas siguen además sus propias reglas.

(si falta algo o hay un error, uno por vez)
Contá un poco más: qué ofrecés, cuánto y a qué precio.
Parece que hay un teléfono o un correo. Sacalo y probá de nuevo.

(al enviar)
✓ Enviada
La institución elige después del 18 dic. Vas a ver qué decidió y por qué.
[ Retirar mi propuesta ]

(si la eligieron)
Ya eligió
Te eligieron
Motivo: puede entregar todos los días y está a tres cuadras.
La institución ya ve el teléfono de tu comercio y te va a llamar. La plataforma no cobra ni firma contratos.
[ Ya entregué todo ]
[ Ver mis propuestas ] → Mis propuestas

(al tocar «Ya entregué todo»)
Entregaste todo
Falta que la institución lo marque como cumplido. Si en 7 días no lo hace, le avisamos.

(si eligieron otra)
Ya eligió
Eligieron otra propuesta
Motivo: podía empezar la primera semana de marzo.
[ Ver otros pedidos ] → Pedidos de instituciones

(si venció el plazo y no contestaron)
La institución no contestó
Para ofrecerse | venció el 5 dic
El plazo venció hace 9 días y la institución no contestó. Queda a la vista hasta que conteste.

(cuando la institución lo marca como cumplido)
Cumplido
✓ Cumplido.
La institución dijo que recibió todo el 20 dic. Tu teléfono dejó de verse.
[ Ver cómo me fue ] → Cómo me fue
```

### Publicar un pedido

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-publicarpedido)

**Para qué:** publicar lo que una institución necesita y elegir con un motivo.

**Cómo se comporta:**

- Solo para instituciones cargadas en la plataforma.
- Recién publicado no tiene propuestas y dice «Nadie ofreció todavía», como en la lista de pedidos.
- Las propuestas van por orden de llegada, sin puntaje ni comparación de precios.
- Elegir y cancelar piden un motivo de 10 letras como mínimo.
- Al elegir, la institución ve el teléfono de ese comercio y de ningún otro. Deja de verlo cuando marca el pedido como cumplido.

**Aceptación:**

- No se puede elegir sin motivo.
- Al vencer el plazo sin elegir, el pedido lo dice solo.

**Textos, en orden:**

```text
[ Pedidos de instituciones ] → Pedidos de instituciones
Publicar un pedido
Escuela de ejemplo
¿Qué necesitan?
(campo)
Cuánto, para cuándo y para qué
Sin nombres, teléfonos ni datos de alumnos o pacientes.
(campo)
Reciben propuestas hasta
(campo: fecha)
Expediente o referencia (opcional)
(campo)
[ Publicar ]
Si vence el plazo y no contestan, el pedido va a decir «La institución no contestó».

(si falta algo o hay un error, uno por vez)
Decí qué necesitan.
Poné hasta cuándo reciben propuestas.
Contá por qué, con al menos 10 letras.
Parece que hay un teléfono o un correo. Sacalo y probá de nuevo.
Elegí una propuesta.

(cuando llegan propuestas)
[ Pedidos de instituciones ] → Pedidos de instituciones
Pan para la merienda
Escuela de ejemplo
Recibe ofrecimientos
2 propuestas, en orden de llegada.
( ) Panadería de ejemplo · Pan todos los días a las 8. $ 2.600 el kilo.
( ) Cooperativa de ejemplo · Pan y semitas, tres veces por semana. $ 2.400 el kilo.
¿Por qué la eligen?
Lo lee cualquiera. Mínimo 10 letras.
(campo)
[ Elegir esta propuesta ]
[ Cancelar el pedido ]

(al elegir una)
[ Pedidos de instituciones ] → Pedidos de instituciones
Pan para la merienda
Escuela de ejemplo
Ya eligieron
Por si hace falta avisar algo. La dirección no se da por teléfono: si te lo llevan, va en «Cómo lo recibís».
Panadería de ejemplo | 264 [número]
[ Llamar ]
[ Copiar ]
Lo ven porque eligieron esa propuesta. Cuando el pedido se cumple, deja de mostrarse.
Cuando reciban todo, márquenlo como cumplido.
[ Marcar como cumplido ]

(al tocar «Cancelar el pedido»)
[ Pedidos de instituciones ] → Pedidos de instituciones
Cancelar el pedido
¿Por qué?
Lo leen quienes se ofrecieron. Mínimo 10 letras.
(campo)
[ Cancelar el pedido ]
[ Volver ]

(al tocar «Marcar como cumplido»)
[ Pedidos de instituciones ] → Pedidos de instituciones
✓ Listo. El pedido quedó cumplido.
[ Volver a los pedidos ] → Pedidos de instituciones

(al cancelar, con el motivo)
✓ El pedido quedó cancelado, con el motivo a la vista.
[ Volver a los pedidos ] → Pedidos de instituciones
```

### Cambiar por horas

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-usarhoras)

**Para qué:** conseguir algo con las horas que uno dio.

**Cómo se comporta:**

- Una hora vale una hora. No hay equivalencia con plata en ningún lado.
- Las horas se descuentan cuando la otra parte acepta.
- Cuando aceptan, se ve el teléfono de quien ofrece. Al tocar «Ya se hizo», deja de mostrarse.
- «Completo» lo decide quien ofrece, y esa fila no se puede tocar.

**Aceptación:**

- Con 6 horas no se puede pedir 7.
- Cancelar un pedido sin aceptar no mueve el saldo.

**Textos, en orden:**

```text
[ Mercado ] → Mercado
Cambiar por horas
Conseguís algo con las horas que diste. Sin plata.
Tenés 6 horas
[ Ver mis horas ] → Mis horas
[ Arreglo de ropa · Taller de costura de ejemplo · 2 horas · Recibe pedidos ]
[ Clase de guitarra · Taller de música de ejemplo · 1 hora · Recibe pedidos ]
[ Corte de pelo · Peluquería de ejemplo · 1 hora · Completo ]
[ Taller de huerta · Huerta comunitaria de ejemplo · 1 hora · Recibe pedidos ]
En orden alfabético. «Completo» lo dice quien ofrece.

(si falta algo o hay un error, uno por vez)
Pedís más horas de las que tenés.

(al tocar algo que recibe pedidos)
[ Arreglo de ropa · Taller de costura de ejemplo · 2 horas · Recibe pedidos · ✓ ]
Arreglo de ropa
Horas
[ Una menos ]
2
[ Una más ]
Te quedarían 4 horas.
[ Pedir el cambio ]
Se descuenta cuando la otra parte acepta. Ahí vas a ver su teléfono para arreglar el día.

(al tocar «Pedir el cambio»)
[ Mercado ] → Mercado
Pedido enviado
Arreglo de ropa · 2 horas
Falta que acepte la otra parte.
Hasta entonces no se descuenta nada. Lo ves en «Mis horas».
[ Cancelar el pedido ]
[ Ir a mis horas ] → Mis horas

(cuando la otra parte acepta)
[ Mercado ] → Mercado
Te aceptaron
Arreglo de ropa · 2 horas
Para arreglar el día
Taller de costura de ejemplo | 264 [número]
[ Llamar ]
[ Copiar ]
Lo ves porque aceptaron tu pedido. Cuando se hace, deja de mostrarse. Tu número no lo damos: lo ve solo si llamás.
[ Ya se hizo ]
[ Ir a mis horas ] → Mis horas

(al tocar «Ya se hizo»)
[ Mercado ] → Mercado
✓ Listo. Gracias por contarlo.
El teléfono ya no se muestra.
[ Ir a mis horas ] → Mis horas

(si pide más horas de las que tiene)
7
No te alcanzan: tenés 6.
```

### Sello de economía social

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-sello)

**Para qué:** entender qué dice el sello de economía social y pedirlo.

**Cómo se comporta:**

- Lo piden organizaciones, no personas. Dura un año.
- Lo revisa alguien de otra organización, desde Gestión.
- También se ve quién lo perdió y por qué.
- El sello es un filtro. No cambia el orden en ninguna lista.
- Se renueva una vez por año. Mientras se revisa, sigue valiendo.
- Si la organización dice que ya no cumple con algo, queda en revisión y se le dice qué falta.

**Aceptación:**

- Un sello vencido deja de verse el mismo día en todas las pantallas.
- Quien pidió el sello no lo puede decidir.

**Textos, en orden:**

```text
[ Cómo funciona ] → Cómo funciona el mercado
El sello de economía social
Dice que una organización trabaja con estos cuatro principios. No la hace mejor que otra, ni la muestra primero.
Los cuatro principios
- Reciprocidad: devuelve algo a su comunidad.
- Trabajo digno: cuida a quienes trabajan.
- Precios de quien produce: los pone quien hace el producto.
- Sin descarte: aprovecha y no tira.
Quién lo tiene
Cooperativa de ejemplo | Hasta dic 2027
Huerta comunitaria de ejemplo | Hasta ene 2027
En orden alfabético. Se renueva todos los años.
Quién lo perdió
Textil de ejemplo | 3 nov 2026
Motivo: no renovó la revisión anual.
El de mi organización
Huerta comunitaria de ejemplo
Vence en enero de 2027
Se renueva una vez por año. Si vence, dejamos de mostrarlo y decimos por qué.
[ Renovarlo ]
Pedir el sello
Es para organizaciones, no para personas.
[ Pedirlo para mi organización ]
El sello no reemplaza la habilitación.

(si falta algo o hay un error, uno por vez)
Escribí el nombre de la organización.
Contestá si siguen cumpliendo.
El sello pide los cuatro principios.

(al tocar «Renovarlo»)
¿Siguen cumpliendo los cuatro principios?
( ) Sí, los cuatro
( ) Alguno ya no
¿Qué cambió este año? (opcional)
(campo)
Sin nombres de personas.
[ Mandarlo ]
[ Volver ]

(al mandarlo, si siguen cumpliendo los cuatro)
✓ Mandado. Lo revisa una persona de otra organización.
Mientras tanto, el sello sigue valiendo.

(al tocar «Pedirlo para mi organización»)
Nombre de la organización
(campo)
Declaramos que cumplimos con
[ ] Reciprocidad
[ ] Trabajo digno
[ ] Precios puestos por quien produce
[ ] Sin descarte
[ Enviar ]
[ Cancelar ]

(al mandarlo, si alguno ya no)
✓ Gracias por decirlo.
Queda en revisión. Les escribimos en «Avisos para mí» con lo que falta.

(al enviar)
✓ Enviado. Lo revisa una persona de otra organización.
```

### Lo que hace falta

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-oportunidades)

**Para qué:** anotar lo que no se consigue cerca y encontrar qué se podría hacer.

**Cómo se comporta:**

- Lo que se anota pasa por revisión y no dice quién lo anotó. La lista muestra solo lo publicado: lo que está en revisión lo ve quien lo anotó, en Mi cuenta, y quien modera (especificación del 5.2 a 5.5, §11, firmada por la DH el 25-dic-2026).
- Cada cosa dice cómo se sabe y en qué está.
- Cada cosa comprobada abre su ficha, donde se puede ofrecer resolverla.

**Aceptación:**

- El orden es alfabético por título. No es un ranking de necesidades.
- Un texto con datos de personas no se envía.

**Textos, en orden:**

```text
[ Mercado ] → Mercado
Lo que hace falta
Cosas que no se consiguen cerca, o que se podrían hacer acá.
No se consigue acá · Desamparados
Alguien que arregle bombas de agua
Publicada
2 fuentes · 9 dic
Lo pide mucha gente · Centro
Pan para celíacos
Comprobada
3 fuentes · 2 dic
[ Ver y ayudar a resolverlo ] → Lo que hace falta: una ficha
Se podría hacer acá · Trinidad
Un taller de costura para guardapolvos
En marcha
La lleva la Cooperativa de ejemplo
En orden alfabético por título. No es un ranking de necesidades.
Acá se ve solo lo que ya revisó una persona. Lo que anotaste y está en revisión lo ves vos, en Mi cuenta.
[ Mi cuenta ] → Mi cuenta
Anotar algo que falta
¿Qué es?
( ) No se consigue acá
( ) Lo necesita mucha gente
( ) Se podría hacer acá
¿Qué hace falta?
(campo)
Contá un poco más
Por qué hace falta y desde cuándo. Sin nombres ni teléfonos.
(campo)
¿Cómo lo sabés?
(campo)
Ej.: lo preguntaron varios vecinos en la verdulería.
[ Enviar a revisión ]
Hace falta una cuenta. No se muestra quién lo anotó.
[ Yo lo hago: sumar mi comercio u oficio ] → Sumar un comercio o un oficio

(si falta algo o hay un error, uno por vez)
Elegí qué es.
Decí qué hace falta.
Contá un poco más, con al menos 10 letras.
Decí cómo lo sabés.
Parece que hay un teléfono o un correo. Sacalo y probá de nuevo.

(al enviar)
✓ Quedó en revisión
Mientras tanto lo ves solo vos, en Mi cuenta. Si se publica, cualquiera del lugar puede ofrecer una solución.
[ Anotar otra ]
```

### Mis pedidos

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-mispedidos)

**Para qué:** seguir en un solo lugar todo lo que uno encargó, reservó o cambió.

**Cómo se comporta:**

- Junta encargos, presupuestos, precios por cantidad, turnos, clases, alquileres, compras entre varios, puestos de feria, entregas, estadías y cambios por horas.
- Lo que espera una respuesta de la persona va primero. El resto va por fecha, la más cercana arriba.
- Cada renglón abre la pantalla de ese pedido.
- Un encargo aceptado y sin pagar dice cuánto falta pagar y va entre lo que espera a la persona.
- El presupuesto de un cuidado pago aparece entre los que esperan algo, y lleva a «El presupuesto que te mandaron».
- Un encargo con envío dice «En camino» mientras viaja y lleva a «Quien compra · en camino».
- Un problema contado sigue en «En marcha» hasta que se cierra, y lleva a «Tuve un problema».

**Aceptación:**

- Lo ve solo quien pidió, y el servidor lo comprueba.
- El número al lado de «Mis pedidos» en el Mercado coincide con los renglones de «En marcha».
- Un pedido que no se hizo muestra el motivo.

**Textos, en orden:**

```text
[ Mercado ] → Mercado
Mis pedidos
Todo lo que encargaste, reservaste o cambiaste. Lo ves solo vos.
[ En marcha ]
[ Terminados ]
Esperan algo tuyo
[ Presupuesto · Poner dos enchufes · Electricista de ejemplo · Te toca contestar · Te pasó un precio. Vale hasta el 30 dic. ] → Mi encargo
[ Presupuesto de cuidado · Compañía en casa · Cuidados de ejemplo · Te toca contestar · Te pasó $ 5.400 la hora. Vale hasta el 31 dic. ] → El presupuesto que te mandaron
[ Encargo · 2 × Pan casero, 1 × Semitas · Panadería de ejemplo · Te toca pagar · Te lo aceptaron. Falta que pagues $ 7.100. ] → Mi encargo
[ Precio por cantidad · 50 kilos de harina · Para tu comercio · Te toca elegir · Dos te pasaron su precio. ] → Precios que me pasaron
En marcha
[ Encargo con envío · Pedido 114 · Panadería de ejemplo · En camino · Salió del local. Llega entre las 18 y las 21. ] → Quien compra · en camino
[ Dar y reusar · Cuna de madera · De alguien del lugar · Entrega arreglada · Viernes 18 dic, a las 18, en la plaza. ] → Una entrega
[ Turno · Corte de pelo · Peluquería de ejemplo · Confirmado · Jueves 17 dic, a las 10:30. ] → Pedir un turno
[ Compra entre varios · Verdura de la semana · Cooperativa de ejemplo · Anotado · Se retira el sábado 19 dic. ] → Una compra entre varios
[ Feria · Un puesto de comida · Unión vecinal de ejemplo · Falta que te acepten · Sábado 19 dic, desde las 17. ] → Una feria
[ Problema · Un problema con el encargo 118 · Panadería de ejemplo · Esperando respuesta · Contesta hasta el 22 dic. ] → Tuve un problema
[ Clase · Clase de guitarra · Taller de música de ejemplo · Te aceptaron · Martes 5 ene, a las 18. ] → Una clase
[ Alquiler · Salón para reuniones · Centro vecinal de ejemplo · Falta que acepten · Sábado 26 dic, de 16 a 19. ] → Alquilar algo
[ Alojamiento · Cabaña en Rodeo · Cabañas de ejemplo · Aceptada · Del 8 al 11 ene. Ya podés llamar. ] → Mi estadía
[ Cambio por horas · Arreglo de ropa · Taller de costura de ejemplo · Falta que acepten · 2 horas. ] → Cambiar por horas
Primero lo que tiene la fecha más cerca.
[ Mi lista · 3 cosas sin mandar ] → Mi lista
[ Botón de arrepentimiento · Para dejar sin efecto una compra ] → Botón de arrepentimiento
[ Mis horas · 6 horas para usar ] → Mis horas

(al tocar «Terminados»)
[ Mercado ] → Mercado
Mis pedidos
Todo lo que encargaste, reservaste o cambiaste. Lo ves solo vos.
[ En marcha ]
[ Terminados ]
[ Trabajo · Arreglo de cámaras · Taller de bicicletas de ejemplo · Terminado · Terminó el 9 dic. Contá cómo salió. ] → Cómo salió
[ Encargo · 1 × Pan casero · Panadería de ejemplo · Terminado · Lo retiraste el 10 dic. Ya contaste cómo salió. ] → Cómo salió
[ Encargo · Facturas surtidas · Panadería de ejemplo · No se hizo · Motivo: no llegaba para ese día. ] → Mi encargo
Del más nuevo al más viejo.
[ Mi lista · 3 cosas sin mandar ] → Mi lista
[ Botón de arrepentimiento · Para dejar sin efecto una compra ] → Botón de arrepentimiento
[ Mis horas · 6 horas para usar ] → Mis horas

(sin pedidos)
[ Mercado ] → Mercado
Mis pedidos
Todo lo que encargaste, reservaste o cambiaste. Lo ves solo vos.
[ En marcha ]
[ Terminados ]
Todavía no pediste nada.
Cuando encargues algo, pidas un turno o te sumes a una compra, lo vas a seguir desde acá.
[ Ir al mercado ] → Mercado
[ Mi lista · 3 cosas sin mandar ] → Mi lista
[ Botón de arrepentimiento · Para dejar sin efecto una compra ] → Botón de arrepentimiento
[ Mis horas · 6 horas para usar ] → Mis horas
```

### Cómo salió

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-comosalio)

**Para qué:** contar si un pedido salió como decía, sin poner nota ni escribir una reseña.

**Cómo se comporta:**

- Son tres preguntas de sí o no. No hay estrellas, puntaje ni comentario.
- En un trabajo, una clase, un turno, un alquiler o una estadía cambian las palabras y no las preguntas.
- La respuesta se puede cambiar durante 7 días.
- La suma cuenta los últimos 12 meses.

**Aceptación:**

- Contesta solo quien tuvo un pedido terminado, una vez por pedido.
- Con menos de 5 respuestas se dice «pocas respuestas todavía», sin ninguna cifra.
- El comercio recibe la suma. El servidor no le manda quién contestó ni cuándo.
- Ninguna lista se ordena ni se filtra por este dato.

**Textos, en orden:**

```text
[ Mis pedidos ] → Mis pedidos
¿Cómo salió?
1 × Pan casero · Panadería de ejemplo
¿Te dieron lo que pediste?
( ) Sí
( ) No
¿Te cobraron el precio que decía?
( ) Sí
( ) No
¿Estuvo el día acordado?
( ) Sí
( ) No
( ) No acordamos un día
[ Enviar ]
[ Ahora no ] → Mis pedidos
Así se va a ver
Salió como decía | 11 de 12
Dieron lo pedido | 12 de 12
Al precio que decía | 12 de 12
El día acordado | 11 de 12
Es un ejemplo. Cuenta las respuestas de los últimos 12 meses.
Cómo se usa
- Contesta solo quien tuvo un pedido terminado, una vez por pedido.
- Se muestra desde 5 respuestas.
- El comercio ve la suma, no quién contestó. La suma cambia los lunes, así no se sabe por el día.
- Cuenta una vez por persona: vale tu última respuesta.
- No cambia el orden de ninguna lista.

(si falta algo o hay un error, uno por vez)
Contestá las tres preguntas.

(al enviar)
Gracias por contarlo
[ Cambiar mi respuesta ]
La podés cambiar durante 7 días.
[ Volver a mis pedidos ] → Mis pedidos

(si fue un trabajo)
Arreglo de cámaras · Taller de bicicletas de ejemplo
¿Hizo lo que acordaron?
¿Cobró lo que te había dicho?
¿Vino o lo entregó el día acordado?
```

### Tuve un problema

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-problema)

**Para qué:** decirle al comercio qué salió mal y dejarlo por escrito.

**Cómo se comporta:**

- Lo leen quien lo cuenta y el comercio. No se publica en ningún lado.
- El comercio tiene 5 días hábiles y contesta una sola vez.
- Si no contesta, o si la respuesta no sirve, se ofrece dónde reclamar y descargar lo escrito.
- La plataforma no decide quién tiene razón.
- Una de las opciones es haber pagado y que el comercio diga que no le entró.
- Vale aunque ya se haya dado el código de entrega.
- Se puede sumar una foto, sin la ubicación.

**Aceptación:**

- Un texto con un teléfono o un correo no se manda.
- Los días hábiles los calcula el servidor, y la fecha límite está siempre a la vista.
- Al retirarlo, el comercio deja de verlo en el momento.
- La foto la ven solo las dos partes y quien media. Se borra a los 15 días de cerrarse el problema.

**Textos, en orden:**

```text
[ Mis pedidos ] → Mis pedidos
Tuve un problema
Encargo 118 · Panadería de ejemplo
¿Qué pasó?
( ) No me dieron lo que pedí
( ) No era lo que decía
( ) Estaba en mal estado
( ) Estaba vencido
( ) Me cobraron otro precio
( ) Pagué y dice que no le entró
( ) No fue el día acordado
( ) Otra cosa
Contalo con tus palabras
Sin nombres, teléfonos ni direcciones. Mínimo 10 letras.
(campo)
¿Qué te serviría?
( ) Que me lo cambien
( ) Que me devuelvan la plata
( ) Que terminen o rehagan el trabajo
( ) Solo que lo sepan
[ Enviar al comercio ]
Lo leen vos y el comercio. No se publica. Vale aunque ya hayas dado el código de entrega.

(si falta algo o hay un error, uno por vez)
Elegí qué pasó.
Contá un poco más, con al menos 10 letras.
Elegí qué te serviría.
Parece que hay un teléfono o un correo. Sacalo y probá de nuevo.

(al enviar)
[ Mis pedidos ] → Mis pedidos
Tuve un problema
Encargo 118 · Panadería de ejemplo
Esperando respuesta
El comercio tiene 5 días hábiles para contestar, hasta el 22 dic.
Cómo va
- ✓ Lo contaste · Listo · 15 dic
- ● Contesta el comercio · Ahora · hasta el 22 dic
- ○ Se cierra · Falta
Qué contaste
Qué pasó | No me dieron lo que pedí
Qué te serviría | Que me lo cambien
«{texto}»
[ Retirar lo que conté ]

(la foto se suma con el 5.9: hasta entonces el botón no aparece)

(cuando el comercio contesta)
[ Mis pedidos ] → Mis pedidos
Tuve un problema
Encargo 118 · Panadería de ejemplo
Te contestó
Qué dijo el comercio
Te lo cambia. «Pasá con el ticket cualquier día de esta semana.»
Contesta una sola vez. Si hace falta hablar más, su teléfono sigue en tu encargo.
[ Quedó resuelto ]
[ No me sirve ]
Cómo va
- ✓ Lo contaste · Listo · 15 dic
- ✓ Contesta el comercio · Listo · 17 dic
- ● Se cierra · Ahora
Qué contaste
Qué pasó | No era lo que decía
Qué te serviría | Que me lo cambien
«Pedí pan casero y me dieron pan lactal.»

(al tocar «Quedó resuelto»)
[ Mis pedidos ] → Mis pedidos
Tuve un problema
Encargo 118 · Panadería de ejemplo
✓ Quedó resuelto. Gracias por contarlo.
[ Volver a mis pedidos ] → Mis pedidos

(al tocar «No me sirve»)
[ Mis pedidos ] → Mis pedidos
Tuve un problema
Encargo 118 · Panadería de ejemplo
Qué contaste
Qué pasó | No era lo que decía
Qué te serviría | Que me lo cambien
«Pedí pan casero y me dieron pan lactal.»
Dónde reclamar
La plataforma no decide quién tiene razón. Lo que quedó escrito te sirve para reclamar.
[ Descargar lo que quedó escrito ]
[ Ver los lugares de reclamo ] → Cómo funciona el mercado

(si el comercio no contesta)
[ Mis pedidos ] → Mis pedidos
Tuve un problema
Encargo 118 · Panadería de ejemplo
El comercio no contestó
Pasaron los 5 días hábiles.
Qué contaste
Qué pasó | No era lo que decía
Qué te serviría | Que me lo cambien
«Pedí pan casero y me dieron pan lactal.»
Dónde reclamar
La plataforma no decide quién tiene razón. Lo que quedó escrito te sirve para reclamar.
[ Descargar lo que quedó escrito ]
[ Ver los lugares de reclamo ] → Cómo funciona el mercado

(al tocar «Descargar lo que quedó escrito»)
[ ✓ Se descargó ]

(al tocar «Retirar lo que conté»)
✓ Lo retiraste. El comercio ya no lo ve.
[ Volver a mis pedidos ] → Mis pedidos
```

### Una clase

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-clase)

**Para qué:** anotarse en una clase o un taller.

**Cómo se comporta:**

- Muestra los lugares que quedan. No muestra quiénes se anotaron.
- Si es para alguien a cargo, no se pide el nombre ni la edad: se arregla por teléfono después.
- Con la clase completa se puede pedir un aviso. Se le avisa a quien esté primero en la espera.
- Cuando termina la clase, la persona lo marca, y desde ahí cuenta cómo salió.

**Aceptación:**

- No se puede anotar más gente que lugares, aunque dos personas toquen a la vez.
- El teléfono se ve recién con el lugar aceptado y deja de verse cuando la clase termina.
- Quien da la clase no recibe el nombre de quien se anota.

**Textos, en orden:**

```text
[ Oficios y servicios ] → Oficios y servicios
Clase de guitarra
Taller de música de ejemplo · Trinidad, Capital
Hay lugares
Cuándo | martes, de 18 a 19
Empieza | martes 5 ene
Para quién | todas las edades
Dónde | en el local
Precio | $ 4.000 por clase
Lugares | quedan 4 de 10
Lo cuenta quien la da. Se paga en el local.
¿Para quién es?
( ) Para mí
( ) Para alguien a mi cargo
[ Anotarme ]
Hace falta una cuenta. Quien da la clase no ve tu nombre.
Quién la da
Titular | comprobado
Habilitación | sin dato
Salió como decía | pocas respuestas todavía
[ Ver la ficha ] → La vidriera de un comercio

(si falta algo o hay un error, uno por vez)
Decí para quién es.

(al anotarse)
Falta que te acepten
Tu lugar
✓ Pediste un lugar
Queda firme cuando el taller te acepta. Lo seguís en «Mis pedidos».
[ Ya no quiero ir ]
[ Ver mis pedidos ] → Mis pedidos

(al elegir «Para alguien a mi cargo»)
No pongas el nombre ni la edad. Se lo decís a quien da la clase, cuando te acepte.

(cuando la aceptan)
Te aceptaron
Tenés tu lugar
Taller de música de ejemplo | 264 [número]
[ Llamar ]
[ Copiar ]
Lo ves porque el pedido está aceptado. Cuando termina, deja de mostrarse. Tu número no lo damos: lo ve solo si llamás.
[ Ya terminaron las clases ]
[ Ya no voy ]

(al tocar «Ya terminaron las clases»)
Terminada
✓ Terminado.
El teléfono ya no se muestra.
[ Contar cómo salió ] → Cómo salió
[ Tuve un problema ] → Tuve un problema
[ Ver otras clases ] → Oficios y servicios

(al tocar «Llamar»)
Se abre la llamada en tu teléfono.

(al tocar «Copiar»)
✓ Número copiado.

(al tocar «Ya no voy»)
¿Dejás tu lugar? Queda libre para otra persona.
[ Sí, cancelar ]
[ Volver ]

(con la clase completa)
Completa
Lugares | 10 de 10 ocupados
No quedan lugares
Si alguien deja el suyo, le avisamos a quien esté primero en la espera.
[ Avisame si se libera uno ]

(al tocar «Avisame si se libera uno»)
✓ Te avisamos acá.
[ No me avisen más ]

(al confirmar)
Hay lugares
✓ Dejaste tu lugar.
[ Anotarme de nuevo ]
[ Ver otras clases ] → Oficios y servicios
```

### Alquilar algo

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-alquiler)

**Para qué:** pedir un salón, una herramienta o una cancha por un tiempo.

**Cómo se comporta:**

- Un espacio se pide por horas y una herramienta, por días. La suma se calcula sola.
- Las condiciones de quien alquila se leen antes de pedir.
- La seña o la garantía se arreglan con quien alquila. No pasan por la plataforma.
- Pasa por aceptado, en uso y terminado. Lo da por terminado quien alquila, o pasan 2 días sin que conteste.
- Si algo se rompe, se llama y se deja escrito en el momento.

**Aceptación:**

- Dos pedidos aceptados no se pisan en el mismo horario.
- Cancelar pide confirmación y libera el día.
- Si es para dormir, no se ofrece acá: va en «Dónde quedarse», con sus verificaciones.

**Textos, en orden:**

```text
[ Oficios y servicios ] → Oficios y servicios
Salón para reuniones
Centro vecinal de ejemplo · Concepción, Capital
Precio | $ 3.000 por hora
Entran | 40 personas
Días | viernes a domingo, de 9 a 22
Seña | no pide
Entrada accesible | dice que sí
Lo cuenta quien alquila.
¿Cuándo lo necesitás?
Día
[ Viernes 18 ]
[ Sábado 19 ]
[ Sábado 26 ]
Desde
[ 9 h ]
[ 14 h ]
[ 16 h ]
¿Cuántas horas?
[ Uno menos ]
3
[ Uno más ]
Suma | $ 9.000
[ Pedirlo ]
Hace falta una cuenta. No se paga acá: se arregla con quien alquila.
Qué pide
- Devolverlo limpio y a la hora.
- Si algo se rompe, avisar en el momento.
Son condiciones de quien alquila. Leelas antes de pedir.

(si falta algo o hay un error, uno por vez)
Elegí un día.
Elegí desde qué hora.

(al pedirlo)
[ Oficios y servicios ] → Oficios y servicios
Salón para reuniones
Centro vecinal de ejemplo · Concepción, Capital
Precio | $ 3.000 por hora
Entran | 40 personas
Días | viernes a domingo, de 9 a 22
Seña | no pide
Entrada accesible | dice que sí
Lo cuenta quien alquila.
Lo pediste
Viernes 18 dic, de 9 a 12 · $ 9.000
Queda firme cuando el centro vecinal acepta. Lo seguís en «Mis pedidos».
[ Cambiarlo ]
[ Ver mis pedidos ] → Mis pedidos
Qué pide
- Devolverlo limpio y a la hora.
- Si algo se rompe, avisar en el momento.
Son condiciones de quien alquila. Leelas antes de pedir.

(al tocar «Uno menos»)
2
Suma | $ 6.000

(al tocar «Uno más»)
4
Suma | $ 12.000

(si es una herramienta)
Hormigonera
Precio | $ 9.000 por día
Garantía | pide un documento de compra
Se retira | de 9 a 12
Lleva electricidad | sí, 220 volts
¿Cuántos días?
1

(al pedir una herramienta)
Viernes 18 dic, por 1 día · $ 9.000

(cuando lo aceptan)
[ Oficios y servicios ] → Oficios y servicios
Salón para reuniones
Centro vecinal de ejemplo · Concepción, Capital
Precio | $ 3.000 por hora
Entran | 40 personas
Días | viernes a domingo, de 9 a 22
Seña | no pide
Entrada accesible | dice que sí
Lo cuenta quien alquila.
Te lo aceptaron
Sábado 26 dic, de 16 a 19 · $ 9.000
Por si hace falta avisar algo. La dirección no se da por teléfono: si te lo llevan, va en «Cómo lo recibís».
Centro vecinal de ejemplo | 264 [número]
[ Llamar ]
[ Copiar ]
Lo ves porque el pedido está aceptado. Cuando termina, deja de mostrarse. Tu número no lo damos: lo ve solo si llamás.
[ Ya estamos ahí ]
[ Cancelar el alquiler ]
Qué pide
- Devolverlo limpio y a la hora.
- Si algo se rompe, avisar en el momento.
Son condiciones de quien alquila. Leelas antes de pedir.

(al tocar «Ya estamos ahí»)
Lo están usando
Déjenlo limpio y a la hora.
[ Ya lo dejamos ]
[ Se rompió algo ]

(al tocar «Llamar»)
Se abre la llamada en tu teléfono.

(al tocar «Copiar»)
✓ Número copiado.

(al tocar «Cancelar el alquiler»)
¿Cancelamos? El día queda libre para otra persona.
[ Sí, cancelar ]
[ Volver ]

(si no puede)
[ Oficios y servicios ] → Oficios y servicios
Salón para reuniones
Centro vecinal de ejemplo · Concepción, Capital
Precio | $ 3.000 por hora
Entran | 40 personas
Días | viernes a domingo, de 9 a 22
Seña | no pide
Entrada accesible | dice que sí
Lo cuenta quien alquila.
No puede ese día
Motivo: ya hay una reunión.
[ Elegir otro día ]
Qué pide
- Devolverlo limpio y a la hora.
- Si algo se rompe, avisar en el momento.
Son condiciones de quien alquila. Leelas antes de pedir.

(cuando terminó)
[ Oficios y servicios ] → Oficios y servicios
Salón para reuniones
Centro vecinal de ejemplo · Concepción, Capital
Precio | $ 3.000 por hora
Entran | 40 personas
Días | viernes a domingo, de 9 a 22
Seña | no pide
Entrada accesible | dice que sí
Lo cuenta quien alquila.
✓ Terminado.
El teléfono ya no se muestra.
[ Contar cómo salió ] → Cómo salió
[ Tuve un problema ] → Tuve un problema
Qué pide
- Devolverlo limpio y a la hora.
- Si algo se rompe, avisar en el momento.
Son condiciones de quien alquila. Leelas antes de pedir.

(al tocar «Se rompió algo»)
Llamá ahora a quien te lo alquiló. Después dejalo escrito acá, así queda la fecha.
[ Dejarlo escrito ] → Tuve un problema

(al tocar «Ya lo dejamos»)
Falta que digan que está todo bien
Lo revisa quien te lo alquiló. Si pidió algo de garantía, te lo devuelve en ese momento.
Si en 2 días no contesta, se da por terminado.

(cuando aceptan una herramienta)
Te lo aceptaron
Sábado 26 dic, por 1 día · $ 9.000
Por si hace falta avisar algo. La dirección no se da por teléfono: si te lo llevan, va en «Cómo lo recibís».
Centro vecinal de ejemplo | 264 [número]
[ Llamar ]
[ Copiar ]
Lo ves porque el pedido está aceptado. Cuando termina, deja de mostrarse. Tu número no lo damos: lo ve solo si llamás.
[ Ya la retiré ]
[ Cancelar el alquiler ]

(al confirmar)
✓ Se canceló. No hay nada para pagar.
[ Volver a oficios y servicios ] → Oficios y servicios
```

### Pedir un turno

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-turno)

**Para qué:** pedir un turno y saber si quedó firme.

**Cómo se comporta:**

- Se ven solo los horarios libres de los días que atiende.
- El turno queda firme cuando el comercio lo confirma.
- Quien pide se presenta con el número de turno.
- Cuando termina el turno, la persona lo marca, y desde ahí cuenta cómo salió.

**Aceptación:**

- Un horario confirmado deja de ofrecerse a los demás en el momento.
- Cancelar avisa al comercio y libera el horario.
- Una persona no puede tener dos turnos abiertos a la misma hora.

**Textos, en orden:**

```text
[ Oficios y servicios ] → Oficios y servicios
Pedir un turno
Peluquería de ejemplo · Trinidad, Capital
¿Qué te hacés?
( ) Color · 2 horas · A consultar
( ) Corte de barba · 20 minutos · $ 4.000
( ) Corte de pelo · 30 minutos · $ 6.000
¿Qué día?
[ Jueves 17 ]
[ Viernes 18 ]
[ Sábado 19 ]
[ Pedir este turno ]
Hace falta una cuenta. La peluquería no ve tu nombre: te presentás con el número de turno.
Sobre la peluquería
Titular | comprobado
Habilitación | comprobada
Salió como decía | 23 de 24
[ Ver la ficha ] → La vidriera de un comercio

(si falta algo o hay un error, uno por vez)
Elegí qué te hacés.
Elegí un día.
Elegí una hora.

(al elegir el día)
¿A qué hora?
[ 9:00 ]
[ 10:30 ]
[ 17:00 ]

(al pedirlo)
[ Oficios y servicios ] → Oficios y servicios
Pedir un turno
Peluquería de ejemplo · Trinidad, Capital
Tu turno 31
Falta que lo confirmen
Color · jueves 17 dic, a las 9:00
Queda firme cuando la peluquería lo confirma. Lo seguís en «Mis pedidos».
[ Cambiarlo ]
[ Ver mis pedidos ] → Mis pedidos
Sobre la peluquería
Titular | comprobado
Habilitación | comprobada
Salió como decía | 23 de 24
[ Ver la ficha ] → La vidriera de un comercio

(si ese día no quedan)
Ese día no quedan turnos.

(cuando lo confirman)
[ Oficios y servicios ] → Oficios y servicios
Pedir un turno
Peluquería de ejemplo · Trinidad, Capital
Tu turno 31
Confirmado
Corte de pelo · jueves 17 dic, a las 10:30
Se paga en el local.
Si vas a llegar tarde
Peluquería de ejemplo | 264 [número]
[ Llamar ]
[ Copiar ]
Lo ves porque el pedido está aceptado. Cuando termina, deja de mostrarse. Tu número no lo damos: lo ve solo si llamás.
[ Ya fui ]
[ Cancelar el turno ]
Sobre la peluquería
Titular | comprobado
Habilitación | comprobada
Salió como decía | 23 de 24
[ Ver la ficha ] → La vidriera de un comercio

(al tocar «Ya fui»)
[ Oficios y servicios ] → Oficios y servicios
Pedir un turno
Peluquería de ejemplo · Trinidad, Capital
✓ Terminado.
El teléfono ya no se muestra.
[ Contar cómo salió ] → Cómo salió
[ Tuve un problema ] → Tuve un problema
Sobre la peluquería
Titular | comprobado
Habilitación | comprobada
Salió como decía | 23 de 24
[ Ver la ficha ] → La vidriera de un comercio

(al tocar «Llamar»)
Se abre la llamada en tu teléfono.

(al tocar «Copiar»)
✓ Número copiado.

(al tocar «Cancelar el turno»)
¿Cancelamos? El horario queda libre para otra persona.
[ Sí, cancelar ]
[ Volver ]

(si no puede)
[ Oficios y servicios ] → Oficios y servicios
Pedir un turno
Peluquería de ejemplo · Trinidad, Capital
No puede a esa hora
Motivo: ese día cierra antes.
[ Elegir otro ]
Sobre la peluquería
Titular | comprobado
Habilitación | comprobada
Salió como decía | 23 de 24
[ Ver la ficha ] → La vidriera de un comercio

(al confirmar)
[ Oficios y servicios ] → Oficios y servicios
Pedir un turno
Peluquería de ejemplo · Trinidad, Capital
✓ Turno cancelado. Gracias por avisar.
[ Pedir otro ]
[ Volver a mis pedidos ] → Mis pedidos
Sobre la peluquería
Titular | comprobado
Habilitación | comprobada
Salió como decía | 23 de 24
[ Ver la ficha ] → La vidriera de un comercio
```

### De dónde viene

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-origen)

**Para qué:** saber de dónde viene un producto y quién lo dice.

**Cómo se comporta:**

- Al abrir dice solo dónde se hace y quién lo dice (decisión de la DH del 25-dic-2026, «Solo dónde se hace») (especificación del 5.2 a 5.5, §11, firmada por la DH el 25-dic-2026). Con qué está hecho y el recorrido quedan para después de abrir: no hay pantalla para cargarlos.
- Dónde se hace se elige al cargar la oferta: en el lugar, en el departamento, en otro lugar de San Juan, fuera de San Juan o «Prefiero no decirlo». Un trabajo no lo lleva.
- Siempre dice que lo declara el comercio y que no se comprobó. Lo que no se dice se lee «No dice dónde se hace», no como «de afuera».

**Aceptación:**

- Si el comercio se muda, lo que ya dijo sigue igual: se guarda el lugar, no «acá».
- No se muestra un porcentaje ni un sello de «hecho acá».
- Un aviso no cambia el dato solo: lo mira una persona en 5 días hábiles. Si no era cierto, se le pide al comercio que lo corrija y mientras tanto el dato no se ve. La oferta sigue a la vista.

**Textos, en orden:**

```text
[ El producto ] → Un producto
De dónde viene
Pan casero · Panadería de ejemplo
Quién lo hace
Se hace en | Centro, Capital
Lo hace | el mismo comercio
Desde | sin dato
Quién lo dice
Lo declaró el comercio el 2 dic. No lo comprobamos.
Si sabés que no es así, avisá. Lo mira una persona.
[ Avisar que no es así ]
[ Qué más se hace acá ] → Qué circula

(al tocar «Avisar que no es así»)
✓ Aviso recibido. Lo miran en 5 días hábiles.
```

### Lo que hace falta: una ficha

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-falta)

**Para qué:** saber por qué falta algo, ofrecerse para resolverlo y ver si se consiguió.

**Cómo se comporta:**

- Dice desde cuándo falta y cómo se sabe.
- Para ofrecerse hace falta un comercio, un oficio o una organización. Pasa por revisión.
- «Conozco a alguien» no pide ni guarda el nombre de nadie: ofrece copiar el enlace para pasárselo (especificación del 5.2 a 5.5, §11, firmada por la DH el 25-dic-2026).
- Si pasan 60 días sin novedades, vuelve a quedar abierto.
- Cuando ya se consigue, se pregunta si sirvió. Si a la mayoría no le sirve, se abre de nuevo.

**Aceptación:**

- La cantidad de personas se muestra desde 5 y sin decir quiénes. Antes dice «Todavía son pocas personas».
- La misma cuenta suma una sola vez.
- La casilla para mostrar el nombre del comercio no viene marcada.

**Textos, en orden:**

```text
[ Lo que hace falta ] → Lo que hace falta
Pan para celíacos
Lo pide mucha gente · Centro
Comprobado: falta
Por qué hace falta
No hay ninguna panadería cerca que lo haga. Hay que ir hasta otro departamento.
Desde | agosto de 2026
Cómo se sabe | 3 fuentes, la última del 2 dic
A cuántos les falta | 9 personas
[ A mí también me hace falta ]
¿Lo podés resolver?
[ Lo hago yo ]
[ Lo hace mi organización ]
[ Conozco a alguien ]
Contá cómo
Mínimo 10 letras. Sin teléfonos ni direcciones.
(campo)
[ ] Si se publica, se puede mostrar el nombre de mi comercio, oficio u organización.
[ Ofrecerme ]
Hace falta tener un comercio, un oficio o una organización en la plataforma.
[ Sumar el mío ] → Sumar un comercio o un oficio
[ Avisar que algo no es así ] → Avisar que algo está mal

(si falta algo o hay un error, uno por vez)
Contá cómo, con al menos 10 letras.
Marcá que se puede mostrar el nombre. Si no, no te pueden encontrar.
Parece que hay un teléfono o un correo. Sacalo y probá de nuevo.

(al tocar «Ofrecerme»)
✓ Lo mira una persona antes de publicarlo.
[ Retirar lo que mandé ]

(al tocar «A mí también me hace falta»)
A cuántos les falta | 10 personas
✓ Anotado, sin tu nombre.
[ Sacarlo ]

(si alguien lo está haciendo)
Alguien lo está haciendo
Quién lo está haciendo
La Cooperativa de ejemplo arma una cocina aparte, sin gluten.
- ✓ Se comprobó que falta · Listo · 2 dic
- ✓ Alguien se ofreció · Listo · 6 dic
- ● Se está armando · Ahora · avisaron el 14 dic
- ○ Ya se consigue · Falta
Si pasan 60 días sin novedades, vuelve a quedar abierto.
[ Ver la organización ] → Una organización

(cuando ya se consigue)
[ Lo que hace falta ] → Lo que hace falta
Pan para celíacos
Lo pide mucha gente · Centro
Ya se consigue
Por qué hace falta
No hay ninguna panadería cerca que lo haga. Hay que ir hasta otro departamento.
Desde | agosto de 2026
Cómo se sabe | 3 fuentes, la última del 2 dic
A cuántos les falta | 9 personas
Ya se consigue
Pan para celíacos, en Centro. Desde el 20 dic.
[ Ver quién lo hace ] → La vidriera de un comercio
¿Te sirvió?
Si a la mayoría no le sirve, lo volvemos a abrir.
[ Sí ]
[ Todavía no ]
[ Avisar que algo no es así ] → Avisar que algo está mal

(al tocar «Sí»)
✓ Gracias por contarlo.

(al tocar «Conozco a alguien»)
Pasale el enlace a quien lo puede resolver. No te pedimos su nombre ni lo guardamos.
[ Copiar el enlace ]
✓ Enlace copiado.

(si son menos de 5)
A cuántos les falta | Todavía son pocas personas
```

### Botón de arrepentimiento

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-arrepentirme)

**Para qué:** dejar sin efecto una compra hecha a distancia, sin cuenta y sin explicar por qué.

**Cómo se comporta:**

- Se llega desde el mercado, la ficha del comercio, el encargo y «Mis pedidos».
- Al mandarlo da un código en el momento. También lo manda adonde dijo la persona, dentro de las 24 horas.
- Si parece que no corresponde, por ejemplo comida o más de 10 días, lo avisa y deja mandarlo igual. Contesta el comercio.
- Desde un encargo propio entra con el pedido, el comercio, lo comprado y hasta qué día se puede arrepentir. No pide correo: el código queda en el encargo (especificación del 5.12, §15, firmada por la DH el 25-dic-2026).
- Con el código se ve cómo va, sin cuenta.
- La plata la devuelve el comercio, porque la tiene él.
- Si el comercio no contesta, muestra dónde reclamar.
- Si el pedido no salió, se cancela. Si ya llegó, lleva a «La vuelta de una compra».

**Aceptación:**

- No pide registrarse ni entrar.
- El código llega dentro de las 24 horas y sirve de constancia del día en que se pidió.
- El correo o el teléfono se le pasan al comercio solo para esto. **Regla ratificada por la DH (24-dic-2026):** se borran a los 90 días.
- Con un código ajeno o equivocado no se ve ningún dato de la compra.
- El botón está a la vista en el pie de todas las pantallas, en la bienvenida, en la portada del mercado y en cada pedido, no dentro de un menú (especificación del 5.12, §15, firmada por la DH el 25-dic-2026).

**Textos, en orden:**

```text
[ Mercado ] → Mercado
Botón de arrepentimiento
Para dejar sin efecto una compra hecha a distancia. No hace falta tener cuenta ni explicar por qué.
Tenés 10 días
Se cuentan desde que compraste o desde que lo recibiste, lo que haya pasado último.
No vale para lo que se echa a perder, como la comida del día, para lo hecho a medida, ni para lo que ya usaste.
¿A qué comercio le compraste?
(campo)
Número de encargo (si lo tenés)
(campo)
¿Qué compraste?
(campo)
¿Qué día?
(campo: fecha)
Tu correo
(campo)
Lo ve solo el comercio, para contestarte, y se borra a los 90 días. No mandamos mensajes de texto.
[ Dejar sin efecto la compra ]
[ No me arrepentí: tuve un problema ] → Tuve un problema
[ Ya tengo un código ]

(si falta algo o hay un error, uno por vez)
Poné el nombre del comercio.
Contá qué compraste.
Poné qué día compraste.
Poné tu correo.
Revisá el código. Es como AR-4F7K9Q2M.

(al mandarlo)
[ Mercado ] → Mercado
Botón de arrepentimiento
Para dejar sin efecto una compra hecha a distancia. No hace falta tener cuenta ni explicar por qué.
Listo. Este es tu código
AR-4F7K9Q2M
Copialo o anotalo: con él ves en qué quedó. Por ahora no te lo mandamos por correo.
[ Copiar el código ]
Cómo sigue
- ✓ Lo pediste · Listo · 14 dic
- ● Contesta el comercio · Ahora · te dice cómo devolverlo
- ○ Te devuelve la plata · Falta
La plata te la devuelve el comercio, porque la tiene él. Los gastos de devolver lo que compraste también son suyos.
Si todavía no salió del local, se cancela y no hay nada que devolver.
[ Acordar cómo lo devuelvo ] → La vuelta de una compra
[ ¿Y si no me contesta? ]
[ Volver al mercado ] → Mercado

(al tocar «Ya tengo un código»)
[ Mercado ] → Mercado
Botón de arrepentimiento
Para dejar sin efecto una compra hecha a distancia. No hace falta tener cuenta ni explicar por qué.
Ver cómo va un pedido
Tu código
(campo)
Empieza con AR.
[ Ver ]
[ Volver ]

(al tocar «Copiar el código»)
[ ✓ Copiado ]

(al tocar «¿Y si no me contesta?»)
[ Mercado ] → Mercado
Botón de arrepentimiento
Para dejar sin efecto una compra hecha a distancia. No hace falta tener cuenta ni explicar por qué.
Si el comercio no contesta
El código prueba que lo pediste y qué día. Con eso podés reclamar.
[ Ver dónde reclamar ] → Cómo funciona el mercado
[ Volver a mi código ]

(con un código, cuando el comercio contestó)
[ Mercado ] → Mercado
Botón de arrepentimiento
Para dejar sin efecto una compra hecha a distancia. No hace falta tener cuenta ni explicar por qué.
El comercio contestó
AR-4F7K9Q2M
- ✓ Lo pediste · Listo · 14 dic
- ✓ Contestó el comercio · Listo · 15 dic
- ● Te devuelve la plata · Ahora · a la misma cuenta
«Traelo cualquier día de esta semana y te devuelvo la plata en el momento.»
[ Ya me la devolvió ]
[ No me la devuelve ]

(al tocar «Ya me la devolvió»)
✓ Terminado. La compra quedó sin efecto.
[ Volver al mercado ] → Mercado

(si es algo que se echa a perder)
[ Mercado ] → Mercado
Botón de arrepentimiento
Para dejar sin efecto una compra hecha a distancia. No hace falta tener cuenta ni explicar por qué.
Puede que no corresponda
Lo que se come y se echa a perder no tiene arrepentimiento.
Lo podés mandar igual: contesta el comercio. Si algo salió mal, conviene contarlo como un problema.
[ Mandarlo igual ]
[ Contar un problema ] → Tuve un problema
[ Volver ]

(si pasaron más de 10 días)
Puede que no corresponda
Pasaron más de 10 días desde esa fecha. Si lo recibiste después, todavía puede valer.
Lo podés mandar igual: contesta el comercio. Si algo salió mal, conviene contarlo como un problema.
[ Mandarlo igual ]
[ Contar un problema ] → Tuve un problema
[ Volver ]

(si entrás desde tu encargo)
Desde tu encargo
Pedido | 11409
Comercio | Cerámica de ejemplo
Qué | 1 taza de cerámica
Te podés arrepentir hasta el 24 de diciembre.
No te pedimos correo: el código queda en tu encargo.
[ Dejar sin efecto la compra ]
[ Volver a mi encargo ] → Mi encargo
```

### Datos de quien vende

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-quienvende)

**Para qué:** saber a quién se le compra y dónde reclamar, antes de comprar.

**Cómo se comporta:**

- Se llega con un toque desde el comercio, cada oferta, cada promoción y el resumen del pedido.
- Muestra nombre o razón social, CUIT, domicilio, correo de atención y horario para consultas.
- Separa lo que está comprobado, con su fecha, de lo que declara el comercio.
- Quien vende desde su casa puede declarar otro domicilio para recibir reclamos.
- «Ver su Data Fiscal» aparece solo si el comercio cargó el enlace.

**Aceptación:**

- Sin nombre, CUIT, domicilio y correo, el comercio no publica ofertas ni recibe pedidos. La pantalla lo dice.
- Estos datos no aparecen en los listados, los datos abiertos ni los sellos. Se pide a los buscadores que no los indexen.
- Se ven sin cuenta.
- Cada vez que alguien del equipo los mira desde adentro queda anotado.

**Textos, en orden:**

```text
[ Al comercio ] → La vidriera de un comercio
Datos de quien vende
Los tenés antes de comprar, para saber a quién le comprás y dónde reclamar.
Quién es
Comercio | Panadería de ejemplo
Nombre o razón social | [nombre completo]
CUIT | [CUIT]
Domicilio | [domicilio]
Correo de atención | [correo]
[ Copiar los datos ]
Cuándo atiende consultas
Lunes a sábado, de 8 a 13 y de 17 a 21.
Qué comprobamos
Titular | comprobado el 12 dic
Domicilio y correo | los declara el comercio
[ Ver su Data Fiscal ]
[ Dónde reclamar ] → Cómo funciona el mercado
[ Bloquear a este comercio ] → Bloquear
[ Avisar que un dato está mal ] → Avisar que algo está mal
Usalos solo para tu compra o para reclamar. No aparecen en los listados ni en los buscadores.

(al tocar «Copiar los datos»)
[ ✓ Copiados ]

(al tocar «Ver su Data Fiscal»)
Se abre la página de ARCA, afuera de la plataforma.

(si vende desde su casa)
Comercio | Tejidos de ejemplo
Domicilio para reclamos | [domicilio]
Vende desde su casa. Declaró este domicilio para recibir reclamos.

(si le faltan datos)
[ Al comercio ] → La vidriera de un comercio
Datos de quien vende
Los tenés antes de comprar, para saber a quién le comprás y dónde reclamar.
Todavía no puede vender por acá
Le falta cargar quién es, su CUIT, un domicilio o un correo.
Podés ver la ficha y pasar por el local. Los pedidos se habilitan cuando complete los datos.
[ Buscar en otro lado ] → La vidriera
```

### Revisá tu pedido

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-revisar)

**Para qué:** ver el pedido entero y corregirlo antes de confirmar.

**Cómo se comporta:**

- Junta qué se compra, el envío, el total, el día y la franja, cómo se paga, quién vende, la garantía y cómo arrepentirse.
- Cada parte tiene su «Cambiar», que vuelve a la pantalla donde se eligió. Lo demás queda como estaba.
- La garantía va primero. El arrepentimiento va abajo, destacado, con letra del tamaño del total y pegado al botón de confirmar (especificación del 5.12, §15, firmada por la DH el 25-dic-2026). Si algo no tiene arrepentimiento, lo dice con el motivo.
- Si el pedido junta cosas distintas, dice el arrepentimiento y la garantía de cada una. Un trabajo tiene arrepentimiento hasta que se termina, y 30 días para corregirlo sin costo.
- Siempre agrega que si falta algo, viene mal o está vencido, se puede reclamar igual.
- Arriba del botón dice que al confirmar se aceptan las condiciones para comprar, con su versión. **Texto en preparación:** lo revisa un abogado antes de abrir las compras.
- Si hay cuotas, muestra el precio de contado, la cantidad, el monto de cada una y el costo financiero total.
- Se confirma con un solo botón. Después queda la copia.

**Aceptación:**

- Nada se manda antes de tocar «Confirmar el pedido». No hay casillas marcadas ni extras agregados.
- Confirmar pide cuenta. Al volver de ingresar, el pedido sigue armado.
- El total es el final, en pesos, con el envío. Al lado va el precio sin impuestos nacionales.
- Si mientras tanto cambió un precio, se avisa y hay que confirmar otra vez.
- Tocar dos veces manda un solo pedido.
- La garantía es de 6 meses para lo nuevo y de 3 para lo usado. Lo que se consume no lleva.

**Textos, en orden:**

```text
[ Cómo lo recibís ] → Quien compra · cómo lo recibís
Revisá tu pedido
Si algo no está bien, cambialo. Todavía no pediste nada.
Qué comprás
[ Cambiar ] → Mi lista
2 kilos de pan casero | $ 5.600
1 docena de semitas | $ 1.500
Envío a Centro | $ 800
Total a pagar | $ 7.900
Precio sin impuestos nacionales: $ [monto]
Cómo te llega
[ Cambiar ] → Quien compra · cómo lo recibís
Día y franja | hoy, de 18 a 21
Adónde | Barrio [nombre], manzana [letra], casa [número]
Lo lleva | el comercio
Si no llega en esa franja, elegís vos: que lo cumplan, otro producto o la plata.
Cómo pagás
[ Cambiar ] → Quien compra · cómo lo recibís
Al recibir, en efectivo. Pagás con $ 10.000 y te dan $ 2.100.
Le pagás directo al comercio. La plataforma no recibe la plata.
Quién te vende
Comercio | Panadería de ejemplo
Nombre o razón social | [nombre completo]
CUIT | [CUIT]
[ Ver domicilio y correo ] → Datos de quien vende
Garantía
No lleva, porque se consume.
Si te arrepentís
Esto no tiene arrepentimiento, porque se echa a perder.
Si falta algo, viene mal o está vencido, podés reclamar igual.
Total | $ 7.900
Al confirmar aceptás las condiciones para comprar, versión 1. Texto en preparación.
[ condiciones para comprar ] → Privacidad y condiciones
[ Confirmar el pedido ]
Recién se cierra cuando el comercio acepta. Hasta entonces no pagues.

(al confirmar)
[ Cómo lo recibís ] → Quien compra · cómo lo recibís
Tu pedido
Falta que el comercio conteste.
✓ Pedido enviado.
Te avisamos cuando el comercio conteste.
Guardamos una copia con todo lo que acabás de leer. No cambia.
[ Ver mi copia ] → Tu copia del pedido
[ Ver mi encargo ] → Mi encargo

(si es algo que no es comida)
1 × Taza de cerámica | $ 6.500
Total a pagar | $ 7.300
Por transferencia o QR, cuando el comercio acepte.
Comercio | Cerámica de ejemplo
Tenés 10 días desde que lo recibís.
No tenés que explicar por qué. La vuelta la paga el comercio.
6 meses, porque es nueva.
Total | $ 7.300

(si son cosas distintas)
1 kilo de pan casero | $ 2.800
1 × Taza de cerámica | $ 6.500
Envío a Centro | $ 800
Total a pagar | $ 10.100
Comercio | Almacén de ejemplo
El pan no lleva, porque se consume.
La taza, 6 meses, porque es nueva.
El pan casero no tiene, porque se echa a perder.
La taza: tenés 10 días desde que la recibís.
No tenés que explicar por qué. La vuelta la paga el comercio.

(si es un trabajo)
Poner dos enchufes en una cocina | $ 18.000
Total a pagar | $ 18.000
Comercio | Electricista de ejemplo
30 días para que lo corrijan sin costo.
Tenés 10 días, hasta que el trabajo se termina.
Después no, porque ya se usó.
```

### Tu copia del pedido

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-copia)

**Para qué:** quedarse con lo que se aceptó, tal como estaba.

**Cómo se comporta:**

- Tiene la fecha, la hora, lo comprado, los precios, quién vende, la entrega, el pago, el arrepentimiento y la garantía.
- Se guarda en el teléfono o se comparte. Nunca lleva la dirección de entrega, solo la zona (especificación del 5.12, §15, firmada por la DH el 25-dic-2026). Por eso se comparte tal cual.
- Dice qué versión de las condiciones para comprar se aceptó. **Texto en preparación:** lo revisa un abogado antes de abrir las compras.
- El número de pedido tiene 5 cifras.
- Si quien compró acepta un cambio, la copia lo suma con su hora. Lo anterior no se borra.

**Aceptación:**

- No cambia aunque el comercio cambie el precio, sus datos o cierre.
- La ven solo quien compró y el comercio. Al comercio no le muestra el nombre ni el teléfono.
- La copia no guarda la dirección. Se guarda 3 años.
- Dice que no es una factura.

**Textos, en orden:**

```text
[ Mi encargo ] → Mi encargo
Tu copia del pedido
Dice lo que aceptaste. No cambia, aunque el comercio cambie el precio.
Pedido 11402 | 14 dic, 11:05
Qué compraste
2 kilos de pan casero · $ 5.600
1 docena de semitas · $ 1.500
Envío a Centro · $ 800
Total · $ 7.900
Precio sin impuestos nacionales: $ [monto]
Quién vende
Comercio · Panadería de ejemplo
Nombre o razón social · [nombre completo]
CUIT · [CUIT]
Domicilio · [domicilio]
Correo · [correo]
Entrega y pago
Franja · 14 dic, de 18 a 21
Pago · al recibir, en efectivo
Entrega · en Centro
Condiciones · para comprar, versión 1 (en preparación)
Arrepentimiento y garantía
No tiene arrepentimiento, porque se echa a perder. No lleva garantía, porque se consume. Si falta algo o viene mal, podés reclamar.
[ Guardar en el teléfono ]
[ Compartir ]
La copia nunca lleva tu dirección: la podés compartir tranquilo. Se guarda 3 años.
No es una factura. La factura te la da el comercio.
[ Tuve un problema con este pedido ] → Tuve un problema

(al guardarla)
✓ Guardada en las descargas.

(al compartirla)
✓ Lista para compartir.
```

### Bloquear

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-bloquear)

**Para qué:** cortar los pedidos y los mensajes con la otra parte.

**Cómo se comporta:**

- Lo pueden usar quien compra y el comercio, desde un pedido o desde la ficha.
- Corta lo nuevo: pedidos y mensajes. Lo que está en marcha se termina.
- No le avisa a nadie. Se puede deshacer en el momento o más tarde, desde «Mi cuenta».
- Si es algo grave, lleva a avisarle al equipo.

**Aceptación:**

- El comercio bloquea por el número de pedido. No ve el nombre.
- La lista la ve solo quien bloqueó.
- Quien está bloqueado no recibe un mensaje que lo diga: el comercio aparece sin tomar pedidos.
- No cambia «Salió como decía» ni borra un reclamo.

**Textos, en orden:**

```text
[ Mi encargo ] → Mi encargo
¿Bloqueás a Panadería de ejemplo?
Vale para sus ofertas, sus mensajes y sus pedidos.
Qué cambia
- No va a poder recibir pedidos tuyos ni escribirte.
- Tampoco se pueden mandar mensajes.
- No le avisamos que lo hiciste.
Qué sigue igual
Lo que ya está en marcha se termina: la entrega, la devolución o el reclamo.
[ Bloquear ]
[ Ver a quiénes bloqueé ]
Lo podés sacar cuando quieras. Si te amenazó o te estafó, además avisanos.
[ Avisar algo grave ] → Avisar que algo está mal

(al bloquear)
[ Mi encargo ] → Mi encargo
¿Bloqueás a Panadería de ejemplo?
Vale para sus ofertas, sus mensajes y sus pedidos.
✓ Quedó bloqueado.
No le avisamos.
[ Deshacer ]
[ Ver a quiénes bloqueé ]
[ Volver al mercado ] → Mercado

(al tocar «Ver a quiénes bloqueé»)
[ Mi encargo ] → Mi encargo
A quiénes bloqueé
No pueden pedirte, venderte ni escribirte.
Kiosco de ejemplo · Bloqueado el 3 dic
[ Desbloquear ]
[ Volver a Mi cuenta ] → Mi cuenta
Esta lista la ves solo vos.

(al tocar «Desbloquear»)
No tenés a nadie bloqueado
Podés bloquear desde un pedido o desde la ficha de un comercio.
✓ Desbloqueado.

(si bloquea el comercio)
¿Bloqueás a quien hizo el pedido 118?
No ves su nombre: lo reconocemos por el pedido.
- No va a poder pedirte nada nuevo.

(la lista del comercio)
A quiénes bloqueé
No pueden pedirte, venderte ni escribirte.
Quien hizo el pedido 108 · Bloqueado el 3 dic
[ Desbloquear ]
[ Volver a Mi cuenta ] → Mi cuenta
Esta lista la ves solo vos.
```

## 3. Qué falta antes de programarlas

- **El teléfono de quien ofrece.** Hoy el servidor no lo guarda. Falta un lugar donde guardarlo fuera de la ficha pública, una ruta que lo entregue solo a quien tiene el pedido aceptado, y borrarlo cuando la persona deja de ser titular o borra la cuenta. Hasta entonces no se programan WhatsApp a la vista, «Que me lo lleven», los presupuestos, los cambios por horas ni la elección de una propuesta.
- Las rutas del servidor para encargos, presupuestos, turnos, clases y alquileres, con sus respuestas. Hoy no existen: solo hay mensajes del vecino al comercio.
- Las rutas del servidor para contar cómo salió, para los problemas y para el origen de cada parte de un producto. Tampoco existen.
- La cuenta de los días hábiles, con los feriados nacionales y los de San Juan, en el servidor.
- Que las compras entre varios tengan los dos lados. Las rutas de las compras y de los pedidos de instituciones existen (`/api/mercado/ciclos`, `/api/mercado/anclas`) y aceptan los 19 departamentos. Falta que el vecino pueda anotarse en una compra: hoy el pedido lo declara quien produce.
- Los motivos: el servidor pide 5 letras para cancelar una compra o un pedido de institución. Esta ficha pide 10, como en el resto de la plataforma.
- D-AR-12 (sumar comercios en los 19 departamentos) y D-AR-13 (mostrar la oferta del lugar junto a un reporte o una propuesta): las decide la DH.
- El orden por cercanía, el escalón donde empieza y las cantidades de cada uno, calculados en el servidor.
- Los horarios guardados como datos, para saber qué está abierto. Hoy son un texto. Ver `FICHAS_PANTALLAS_COMERCIO_ABIERTO.md` §3.
- Las promociones, las zonas de entrega y el historial de precios en el servidor. El precio anterior sale de ahí.
- El paso «la plata entró» de cada pedido, con la cuenta que valía en ese momento.
- El arrepentimiento sin cuenta: el código, el aviso al comercio y la consulta por código.
- El precio sin impuestos nacionales y el precio por kilo, litro o metro, guardados con cada oferta. El contador define quién calcula el primero.
- Los datos de quien vende en campos propios, con el acceso anotado, fuera de los sellos y de los datos abiertos.
- La copia del pedido: guardarla sin que se pueda cambiar, sumarle lo que se acepte después y sacarle la dirección a los 15 días.
- El bloqueo entre una cuenta y un comercio, con el servidor frenando pedidos y mensajes.
- Al abogado: si alcanza un domicilio comercial o electrónico para quien vende desde su casa. Al contador: si la ficha tiene que llevar el Data Fiscal, y para quiénes.
- Que el abogado confirme que mostrar el CUIT antes de confirmar la compra (D-MA-8 y D-MA-15) cumple la resolución Mercosur 37/19 (ADR-095 §11).
- Las cantidades del dibujo son de ejemplo y difieren entre la portada y la vidriera. En la plataforma tienen que coincidir.
- El aviso que saca de la lista de «confirmados» una oferta a los 15 días, calculado en el servidor.
- Los teléfonos y direcciones de Defensa del Consumidor, del municipio y de las asociaciones: hay que comprobarlos antes de publicarlos.
- Las rutas del servidor para «A mí también me hace falta», para ofrecerse a resolver algo y para decir si sirvió. Lo que hace falta ya se puede publicar y leer (`/api/oportunidades`).
- Marcar que un pedido, un turno, una clase o un alquiler terminó, para que el teléfono deje de verse.
- Guardar fotos y sacarles la ubicación (D-MA-7).
