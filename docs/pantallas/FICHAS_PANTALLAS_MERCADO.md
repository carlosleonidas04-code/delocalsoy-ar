# Fichas de las pantallas del mercado

Estado: pantallas aprobadas por la DH el 23-dic-2026. La ratificación es la etiqueta `r9-ratificado` del pedido de fusión que suma esta ficha. Nada de esto está programado. Se construye en la Ola 5.

Dibujo que manda: [lienzo de la plataforma](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP). Son 28 pantallas. Es lo que ve quien busca y compra. Lo que ve el comercio está en `FICHAS_PANTALLAS_MI_COMERCIO.md`. Parten de `../mercado/MERCADO-DISENO-ROBUSTO-v1.md`, que conserva las decisiones de origen. Donde los textos difieren, vale esta ficha.

## 1. Reglas

Valen las medidas de `../rediseno/FICHAS_PANTALLAS_OLA2_DESTRABADAS.md` §1 y los textos de espera, de falla y sin conexión de su §2. Además:

- La plataforma no vende, no cobra, no pide comisión y no hace envíos. Muestra qué hay y junta a las partes.
- No hay estrellas, puntajes, comentarios, «más vendidos», avisos pagos ni comparación de precios.
- **Decisión de la DH del 23-dic-2026: se valora «con hechos, sin estrellas».** Al terminar un pedido se contesta si se dio lo pedido, a ese precio y ese día. Se muestra la suma, por ejemplo «11 de 12», desde 5 respuestas y de los últimos 12 meses. Ajusta `../mv/MV-CONFIANZA-AUTORREGULACION.md` §3, que no admite contadores: este se admite porque cuenta respuestas a preguntas cerradas de pedidos que se hicieron, no opiniones. Sigue en pie «v1 sin estrellas» (#243).
- Un problema se le cuenta al comercio, que tiene 5 días hábiles y contesta una vez. No se publica. La plataforma no decide quién tiene razón.
- El orden es alfabético. En los pedidos de instituciones y en las compras entre varios, primero va lo que vence antes. Nadie sube por pagar, por tener el sello ni por armar su vidriera.
- El precio lo pone el comercio o quien produce. La plataforma no lo sugiere ni lo compara.
- Cada dato dice de quién viene: «Comprobado», con fuente y fecha; «Lo dice el comercio»; o «Sin dato».
- La plataforma no le muestra al comercio quién compra: ni nombre, ni alias, ni correo, ni teléfono. En una compra entre varios la organización ve el alias.
- **Decisión de la DH del 23-dic-2026: con el pedido aceptado se ve el teléfono de quien ofrece.** Lo cargan el comercio, el oficio y quien ofrece algo por horas. Lo ve solo quien tiene el pedido aceptado, y deja de verse cuando termina o se cancela. La plataforma no muestra nunca el teléfono de quien pide. Si llama, su número lo va a ver quien atiende, y la pantalla se lo dice antes. Responde lo que `../nodes/capital/MARKET-CAP-DISENO-MK0.md` dejó para MK-4, el contacto directo con consentimiento. No cambia ADR-041: el teléfono no es público.
- El comercio contesta un encargo con respuestas cerradas. Los mensajes van en un solo sentido, del vecino al comercio. No hay chat.
- Las cantidades que cuentan personas se muestran desde 5.
- Los rubros son los 11 de la doctrina del mercado. Los 15 de barrio van adentro de esos 11.
- Una hora vale una hora. No se cambia por plata en ninguna pantalla.
- Mientras no haya dónde guardar fotos, se ve un dibujo del rubro.

## 2. Pantallas

En los textos:

- `[ … ]` es un botón o un enlace y `→` dice qué pantalla abre. `( )` es una opción única y `[ ]`, una que se suma a otras. «(viene elegida)» y «(viene marcada)» dicen cómo se abre la pantalla.
- `|` separa lo que va en la misma línea. «(acá)» es la pestaña abierta.
- Primero va la pantalla como se abre. Después de cada línea en blanco va lo que cambia, y entre paréntesis, cuándo. Lo que no se nombra queda igual.
- `{…}` se completa con el dato. `{…}` solo en una línea quiere decir que la lista sigue con los demás datos.

Nombres, lugares, fechas, precios y cantidades son de ejemplo: en la plataforma salen de los datos. No se copian los avisos de «diseño propuesto» ni los «atajos del prototipo».

### Mercado · portada

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-mercado)

**Para qué:** entrar al mercado del lugar y elegir cómo conseguir algo.

**Cómo se comporta:**

- El lugar es el del selector. La portada muestra 6 ofertas y el enlace al resto.
- Las formas de conseguir algo llevan cada una a su pantalla. Se suman «Dónde quedarse» y «Ferias».
- «Mis pedidos» dice cuántos hay en marcha.
- «Mi lista» dice cuántas cosas hay guardadas en el teléfono. Con la lista vacía no lleva número.
- Si el lugar no tiene nada cargado, se muestra el dato del departamento, aparte y con su nombre.
- El número de «Mis pedidos» cuenta todo lo que está en marcha.

**Aceptación:**

- El orden es alfabético y no cambia por pago, por fecha ni por visitas.
- Las cantidades coinciden con las de la vidriera y las de «Qué circula».

**Textos, en orden:**

```text
Mercado de Centro
Lo que se vende, se hace y se consigue cerca.
[ Mi lista · 3 ] → Mi lista
[ Mis pedidos · 11 ] → Mis pedidos
¿Qué buscás?
(campo: «Pan, arreglos, plantines…»)
[ Buscar ] → La vidriera
La vidriera
[ Ver todo ] → La vidriera
[ Arreglo de cámaras · $ 3.000 cada una · Taller de bicicletas de ejemplo · Disponible ] → Un oficio
[ Budín de naranja · A consultar · Panadería de ejemplo · A pedido ] → Un producto
[ Cajón de tomate · $ 9.000 por cajón · Verdulería de ejemplo · Sin confirmar hace 15 días ] → Un producto
[ Facturas surtidas · $ 3.200 la docena · Panadería de ejemplo · Sin confirmar hace 15 días ] → Un producto
[ Instalación de enchufes · A convenir · Electricista de ejemplo · Disponible ] → Un oficio
[ Pan casero · $ 2.800 por kilo · Panadería de ejemplo · Disponible ] → Un producto
[ Ver las 7 ofertas ] → La vidriera
En orden alfabético. Nadie paga para aparecer primero.
Por rubro
[ Los 11 rubros ] → Los rubros
[ Alimentación y bebidas ] → La vidriera
[ Comercio ] → La vidriera
[ Hogar y servicios técnicos ] → La vidriera
[ Producción y emprendimientos ] → La vidriera
[ Economía social y solidaria ] → La vidriera
[ Salud y bienestar ] → La vidriera
Formas de conseguirlo
[ Ir al comercio · Ves qué hay y lo comprás allá ] → La vidriera
[ Encargar · Lo pedís antes y pasás a buscarlo ] → Mi lista
[ Comprar entre varios · Se juntan los pedidos y se retira en un solo lugar ] → Comprar entre varios
[ Pedidos de instituciones · Escuelas, hospitales y municipios dicen qué necesitan ] → Pedidos de instituciones
[ Oficios y servicios · Arreglos, clases, turnos y alquileres ] → Oficios y servicios
[ Dónde quedarse · Cabañas, hosterías, habitaciones y campings comprobados ] → Dónde quedarse
[ Ferias · Qué día, dónde y quiénes van ] → Ferias
[ Cambiar por horas · Con las horas que diste, sin plata ] → Cambiar por horas
Hecho en San Juan
5 de 7 ofertas de Centro dicen que se hacen en San Juan.
Lo declara cada comercio.
[ Qué circula en este lugar ] → Qué circula
¿Vendés o hacés algo?
Sumalo gratis. La plataforma no cobra comisión.
[ Mi comercio ] → Mi comercio
[ Sumar un comercio ] → Sumar un comercio o un oficio
[ Cómo funciona el mercado ] → Cómo funciona el mercado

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
[ Ver qué necesitan las instituciones ] → Pedidos de instituciones
[ Cómo funciona el mercado ] → Cómo funciona el mercado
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
- Los filtros se aplican al tocarlos y el botón dice cuántos hay puestos.
- Una oferta que lleva 15 días sin confirmarse sigue a la vista y lo dice.
- La búsqueda no distingue acentos ni mayúsculas.

**Aceptación:**

- No existe ordenar por precio, por cercanía ni por cantidad de ventas.
- Una búsqueda sin resultados ofrece anotar que hace falta.
- La lista de compras no se pierde si la vidriera no carga.

**Textos, en orden:**

```text
[ Mercado ] → Mercado
La vidriera
[ Mi lista · 3 ] → Mi lista
Lugar: Centro
[ Ver todo Capital ]
[ Productos y servicios ]
[ Comercios ]
Buscá por nombre
(campo)
[ Filtrar ]
7 ofertas en Centro
5 de 7 dicen que se hacen en San Juan. Lo declara cada comercio.
[ Arreglo de cámaras · $ 3.000 cada una · Taller de bicicletas de ejemplo · Disponible ] → Un oficio
[ Budín de naranja · A consultar · Panadería de ejemplo · A pedido ] → Un producto
[ Cajón de tomate · $ 9.000 por cajón · Verdulería de ejemplo · Sin confirmar hace 15 días ] → Un producto
[ Facturas surtidas · $ 3.200 la docena · Panadería de ejemplo · Sin confirmar hace 15 días ] → Un producto
[ Instalación de enchufes · A convenir · Electricista de ejemplo · Disponible ] → Un oficio
[ Pan casero · $ 2.800 por kilo · Panadería de ejemplo · Disponible ] → Un producto
[ Semitas · $ 1.500 la docena · Panadería de ejemplo · Disponible ] → Un producto
En orden alfabético. No ordenamos por precio, ni comparamos, ni recomendamos.
[ Sumar un comercio ] → Sumar un comercio o un oficio

(si la búsqueda no encuentra nada)
No hay nada con esa búsqueda.
Si es algo que hace falta acá, lo podés dejar anotado.
[ Sacar los filtros ]
[ Anotar que hace falta ] → Lo que hace falta

(al tocar «Ver todo Capital»)
Lugar: Todo Capital
[ Ver solo Centro ]
15 ofertas en Capital
8 de 15 dicen que se hacen en San Juan. Lo declara cada comercio.
[ Aceite de oliva · $ 8.500 por litro · Cooperativa de ejemplo · Disponible ] → Un producto
[ Clase de guitarra · $ 4.000 por clase · Taller de música de ejemplo · Disponible ] → Una clase
[ Corte de pelo · $ 6.000 · Peluquería de ejemplo · Disponible ] → Pedir un turno
[ Dulce de membrillo · $ 4.200 por frasco · Dulces caseros de ejemplo · Disponible ] → Un producto
[ Hormigonera · $ 9.000 por día · Centro vecinal de ejemplo · Disponible ] → Alquilar algo
[ Plantines de aromáticas · Sin cargo · Huerta comunitaria de ejemplo · Disponible ] → Un producto
[ Ruedos y cierres · A consultar · Taller de costura de ejemplo · Hoy no hay ] → Un oficio
[ Salón para reuniones · $ 3.000 por hora · Centro vecinal de ejemplo · Disponible ] → Alquilar algo

(al tocar «Comercios»)
4 comercios en Centro
[ Electricista de ejemplo · Hogar y servicios técnicos · Centro · Sin dato de habilitación ] → Un oficio
[ Panadería de ejemplo · Alimentación y bebidas · Centro · Habilitación comprobada ] → La vidriera de un comercio
[ Taller de bicicletas de ejemplo · Hogar y servicios técnicos · Centro · Sin dato de habilitación ] → Un oficio
[ Verdulería de ejemplo · Alimentación y bebidas · Centro · Habilitación en trámite ] → La vidriera de un comercio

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
[ Ver los resultados ]
[ Sacar todos los filtros ]

(con un filtro puesto)
[ Cerrar los filtros · 1 puesto ]
6 ofertas en Centro
5 de 6 dicen que se hacen en San Juan. Lo declara cada comercio.

(al tocar «Ver los resultados»)
[ Filtrar · 1 puesto ]

(al tocar «Comercios», con todo Capital)
[ Filtrar ]
11 comercios en Capital
[ Centro vecinal de ejemplo · Espacios y alquileres · Concepción · Sin dato de habilitación ] → Alquilar algo
[ Cooperativa de ejemplo · Economía social y solidaria · Concepción · Sello de economía social · Habilitación comprobada ] → La vidriera de un comercio
[ Dulces caseros de ejemplo · Producción y emprendimientos · Concepción · Habilitación en trámite ] → La vidriera de un comercio
[ Electricista de ejemplo · Hogar y servicios técnicos · Centro · Sin dato de habilitación ] → Un oficio
[ Huerta comunitaria de ejemplo · Economía social y solidaria · Desamparados · Sello de economía social · Sin dato de habilitación ] → La vidriera de un comercio
[ Panadería de ejemplo · Alimentación y bebidas · Centro · Habilitación comprobada ] → La vidriera de un comercio
[ Peluquería de ejemplo · Salud y bienestar · Trinidad · Habilitación comprobada ] → Pedir un turno
[ Taller de bicicletas de ejemplo · Hogar y servicios técnicos · Centro · Sin dato de habilitación ] → Un oficio
[ Taller de costura de ejemplo · Producción y emprendimientos · Desamparados · Habilitada: el municipio no contestó en plazo ] → Un oficio
[ Taller de música de ejemplo · Cultura, arte y recreación · Trinidad · Sin dato de habilitación ] → Una clase
[ Verdulería de ejemplo · Alimentación y bebidas · Centro · Habilitación en trámite ] → La vidriera de un comercio

(al tocar «Filtrar», en «Comercios»)
[ Cerrar los filtros ]
Rubro
(lista: Todos los rubros / Alimentación y bebidas / Comercio / Cultura, arte y recreación / Economía social y solidaria / Educación y formación / Espacios y alquileres / Hogar y servicios técnicos / Instituciones y organizaciones / Producción y emprendimientos / Salud y bienestar / Servicios profesionales)
[ ] Solo economía social con sello
[ Ver los resultados ]
[ Sacar todos los filtros ]

(si la vidriera no carga)
No pudimos traer la vidriera. Tu lista sigue guardada en este teléfono. · [ Probar de nuevo ]
```

### Un producto

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-producto)

**Para qué:** decidir si conviene ir a buscar algo y sumarlo a la lista.

**Cómo se comporta:**

- Cada dato dice de quién viene: el precio y el origen los declara el comercio, y la disponibilidad lleva la fecha en que la confirmó.
- Las formas de conseguirlo son las que cargó el comercio. Las que no ofrece no aparecen.
- Agregar a la lista no reserva ni avisa al comercio.
- Mientras no haya fotos se ve un dibujo del rubro.
- Un aviso de «Algo de esto no es así» le llega al comercio. No cambia el dato solo.
- «De dónde viene» abre el origen parte por parte.

**Aceptación:**

- La suma es precio por cantidad y se anuncia al cambiar.
- Con el precio a consultar no hay suma.
- No hay botón de pago.

**Textos, en orden:**

```text
[ La vidriera ] → La vidriera
Pan casero
$ 2.800 por kilo
Precio puesto por el comercio el 12 dic.
Disponible | Hecho en Capital
El comercio lo confirmó hace 2 días. El origen lo declara el comercio.
[ De dónde viene ] → De dónde viene
Pan de harina común, horneado a la mañana. Entero o en rodajas.
Cómo lo querés
Forma de conseguirlo
( ) Paso por el local (viene elegida)
( ) Que me lo lleven
( ) Lo encargo para otro día
Pasás por el local cuando está abierto y pagás ahí.
Kilos
[ Uno menos ]
1
[ Uno más ]
Suma | $ 2.800
[ Agregar a mi lista ]
No se paga acá. Pagás en el comercio: efectivo, QR o débito.
Cuándo hay
E · F · M · A · M · J · J · A · S · O · N · D
Todo el año, de lunes a sábado. Encargos con un día de anticipación.
Quién lo hace
[ Panadería de ejemplo · Centro, Capital · ✓ Habilitación comprobada ] → La vidriera de un comercio
Del mismo comercio
[ Budín de naranja · A consultar · A pedido ] → Un producto
[ Semitas · $ 1.500 la docena · Disponible ] → Un producto
[ Algo de esto no es así ]

(si falta algo o hay un error, uno por vez)
Elegí qué cambió.

(al tocar «Agregar a mi lista»)
✓ Está en tu lista
[ Ver mi lista ] → Mi lista

(al elegir «Que me lo lleven»)
Lo lleva el comercio dentro de Centro. El costo del envío lo arreglás con el comercio.

(al elegir «Lo encargo para otro día»)
Lo dejás pedido y el comercio te confirma. Avisá con un día de anticipación.

(al tocar «Uno más»)
2
Suma | $ 5.600

(al abrir «Algo de esto no es así»)
¿Qué cambió?
( ) El precio es otro
( ) Ya no lo tienen
( ) No se hace donde dice
( ) Otra cosa
[ Avisarle al comercio ]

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

- Separa lo comprobado de lo que cuenta el comercio.
- El mensaje pasa por el filtro de datos personales antes de salir. Si no pasa, no se manda.
- Los mensajes van en un solo sentido: el comercio los lee y no contesta por acá.
- Si no hay titular, no se puede escribir ni encargar.
- Hasta 3 productos elegidos por el comercio van primero en su propia ficha. En la vidriera del lugar no cambia nada.
- «Salió como decía» se muestra desde 5 respuestas de los últimos 12 meses. Antes de eso dice que hay pocas.
- «Avisar que algo está mal publicado» llega con el comercio ya puesto.

**Aceptación:**

- El comercio no recibe el nombre, el alias ni el correo de quien escribe.
- No hay estrellas, comentarios públicos ni cantidad de ventas. Tampoco dice cuántos problemas tuvo.
- La habilitación dice su fuente y su fecha, o «Sin dato de habilitación».

**Textos, en orden:**

```text
[ La vidriera ] → La vidriera
Panadería de ejemplo
Panadería y elaborados · Centro, Capital
✓ Habilitación comprobada
Dice el comercio: esta semana hay facturas de membrillo.
En la vidriera | 4 ofertas
[ Budín de naranja · A consultar · A pedido ] → Un producto
[ Facturas surtidas · $ 3.200 la docena · Sin confirmar hace 15 días ] → Un producto
[ Pan casero · $ 2.800 por kilo · Disponible ] → Un producto
[ Semitas · $ 1.500 la docena · Disponible ] → Un producto
El precio lo pone el comercio. 4 de 4 dicen que se hacen en Capital.
Cómo atiende
Lo cuenta el comercio. La plataforma no lo comprueba.
Horario | Lun a sáb, 8 a 13 y 17 a 21
En el local | Sí
Envíos | Sí, en Centro
Encargos | Con un día
Se paga con | Efectivo, QR y débito
Entrada accesible | Dice que sí
Salió como decía
11 de 12 compras de los últimos 12 meses.
Dieron lo pedido | 12 de 12
Al precio que decía | 12 de 12
El día acordado | 11 de 12
Lo contestan quienes compraron. No cambia el lugar del comercio en ninguna lista.
[ Cómo se cuenta ] → Cómo funciona el mercado
Para saber con quién tratás
- Titular: confirmado el 12 dic.
- Habilitación: municipal. Fuente: [fuente] · al 2 dic 2026.
- Precios: los pone el comercio y dicen de cuándo son.
- Si hay un problema: primero en el local; después, por acá; si no contesta, los lugares de reclamo.
No hay estrellas ni comentarios: mirá los hechos.
[ Dónde reclamar ] → Cómo funciona el mercado
Escribirle al comercio
Para preguntar algo. Si querés pedir, agregá las cosas a tu lista y mandá el encargo.
Tu mensaje
No escribas teléfonos ni direcciones: el mensaje no sale.
(campo)
[ Enviar mensaje ]
Hace falta una cuenta. El comercio no ve tu nombre ni tu correo, y todavía no puede contestarte por acá.
[ Historial de esta ficha · Qué cambió y por qué ] → Historial de una ficha
[ ¿Es tu comercio? Reclamalo para armar tu vidriera ] → Es mi comercio
[ Avisar que algo está mal publicado ] → Avisar que algo está mal

(si falta algo o hay un error, uno por vez)
Escribí al menos 10 letras.
Parece que hay un teléfono o un correo. Sacalo y probá de nuevo.

(si el comercio no tiene titular, en lugar de «Tu mensaje»)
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

- El orden es alfabético y no se destaca a nadie.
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
7 ofertas en Capital
[ Arreglo de cámaras · Taller de bicicletas de ejemplo · Centro · $ 3.000 cada una ] → Un oficio
[ Clase de guitarra · Taller de música de ejemplo · Trinidad · $ 4.000 por clase ] → Una clase
[ Corte de pelo · Peluquería de ejemplo · Trinidad · $ 6.000 ] → Pedir un turno
[ Hormigonera · Centro vecinal de ejemplo · Concepción · $ 9.000 por día ] → Alquilar algo
[ Instalación de enchufes · Electricista de ejemplo · Centro · A convenir ] → Un oficio
[ Ruedos y cierres · Taller de costura de ejemplo · Desamparados · A consultar ] → Un oficio
[ Salón para reuniones · Centro vecinal de ejemplo · Concepción · $ 3.000 por hora ] → Alquilar algo
En orden alfabético. No recomendamos a nadie.
¿Buscás algo que no está?
Contá qué hace falta. Si alguien del lugar lo hace, lo puede ofrecer.
[ Anotar que hace falta ] → Lo que hace falta
¿Sabés hacer algo?
[ Sumar mi oficio ] → Sumar un comercio o un oficio
[ Ofrecerlo por horas, sin plata ] → Lo que sé hacer
```

### Un oficio

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-oficio)

**Para qué:** pedir un presupuesto sin dar datos de más.

**Cómo se comporta:**

- El pedido lleva qué se necesita, para cuándo y en qué zona. No pide dirección ni teléfono.
- La respuesta llega a «Mi encargo» con el precio y hasta cuándo vale.
- El pedido no lleva la dirección. Se da por teléfono, después de aceptar el presupuesto.
- «Salió como decía» se muestra desde 5 respuestas de los últimos 12 meses. Antes de eso dice que hay pocas.

**Aceptación:**

- Un texto con un teléfono o un correo no se envía.
- Sin habilitación cargada dice «Sin dato de habilitación», nunca «sin habilitación».

**Textos, en orden:**

```text
[ Oficios y servicios ] → Oficios y servicios
Electricista de ejemplo
Electricidad · trabaja en Centro y Trinidad
Sin dato de habilitación
No quiere decir que no la tenga. Si te importa, pedile que te muestre la matrícula.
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
- La plataforma no contrata, no cobra y no responde por el trabajo.
[ Historial de esta ficha ] → Historial de una ficha

(si falta algo o hay un error, uno por vez)
Contá qué necesitás, con al menos 10 letras.
Elegí para cuándo y en qué zona.
Parece que hay un teléfono o un correo. Sacalo y probá de nuevo.

(al enviar)
✓ Pedido enviado
Cuando conteste, lo vas a ver en «Mis pedidos».
[ Ver mis pedidos ] → Mis pedidos
```

### Mi lista

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-lista)

**Para qué:** juntar lo que se quiere comprar, comercio por comercio.

**Cómo se comporta:**

- Se guarda en el teléfono y sirve sin cuenta y sin conexión.
- Cada comercio tiene su suma y su encargo. No hay un total general.
- Mandar un encargo pide cuenta. Si el comercio no recibe encargos, la lista sirve para llevarla.
- Con «Que me lo lleven», la dirección se da por teléfono cuando el comercio acepta. No se escribe en el encargo.
- Lo que ya no se ofrece queda marcado y no suma.

**Aceptación:**

- Poner cero saca la cosa de la lista.
- «Mostrar la lista en grande» se lee sin conexión.
- La lista no se manda a ningún lado hasta tocar «Mandar el encargo».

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
( ) Que me lo lleven
¿Para cuándo?
[ Mañana ]
[ El sábado ]
[ Cuando se pueda ]
[ Mandar el encargo ] → Mi encargo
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
No se paga acá. Las sumas usan los precios que puso cada comercio: pueden cambiar. El total final lo dice el comercio.
[ Vaciar la lista ]

(al tocar «Uno menos»)
Pan casero | $ 2.800
Suma | $ 4.300
1

(al elegir «Que me lo lleven»)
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
- Hasta que el comercio acepta, no está reservado. Se puede cancelar hasta que esté listo.
- Un oficio contesta con un precio, si incluye materiales y hasta cuándo vale.
- Con el encargo o el presupuesto aceptado se ve el teléfono de quien lo hace. «Llamar» abre la llamada del celular.
- La plataforma no cobra, no guarda el pago y no decide quién tiene razón si hay un problema.
- Si salió mal, «Contarle qué pasó» se lo dice al comercio por escrito. Al terminar, se puede contar cómo salió.

**Aceptación:**

- Solo lo ven quien encargó y el comercio.
- Cancelar pide confirmación y le avisa al comercio.
- El teléfono no llega al navegador antes de que acepten ni después de que termina o se cancela.
- El paso actual se entiende sin el color: lleva signo y palabra.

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
- ○ Listo para retirar · Falta
- ○ Retirado · Falta
Qué pediste
2 × Pan casero | $ 5.600
1 × Semitas | $ 1.500
Suma | $ 7.100
Se paga al retirar.
[ Cancelar el encargo ]

(al tocar «Cancelar el encargo»)
¿Cancelamos el encargo? El comercio se entera.
[ Sí, cancelar ]
[ Volver ]

(al confirmar)
Cancelado
Se canceló. No hay nada para pagar.
- ○ Aceptado por el comercio · No sigue
- ○ Listo para retirar · No sigue
- ○ Retirado · No sigue
Tu encargo no aparece en ningún lado público.
[ Volver al mercado ] → Mercado

(cuando el comercio acepta)
Aceptado
Lo tiene para el sábado, desde las 9.
- ✓ Aceptado por el comercio · Listo · 14 dic
- ● Listo para retirar · Ahora
Para arreglar la entrega
Teléfono de la panadería | 264 [número]
[ Llamar ]
[ Copiar ]
Lo ves porque el pedido está aceptado. Cuando termina, deja de mostrarse. Tu número no lo damos: lo ve solo si llamás.

(al tocar «Llamar»)
Se abre la llamada en tu teléfono.

(al tocar «Copiar»)
✓ Número copiado.

(cuando está listo)
Listo para retirar
Ya podés pasar a buscarlo.
- ✓ Aceptado por el comercio · Listo · 14 dic
- ✓ Listo para retirar · Listo · sábado
- ● Retirado · Ahora
Para arreglar la entrega
Teléfono de la panadería | 264 [número]
[ Llamar ]
[ Copiar ]
Lo ves porque el pedido está aceptado. Cuando termina, deja de mostrarse. Tu número no lo damos: lo ve solo si llamás.
[ Ya lo retiré ]
[ Hubo un problema ]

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

(si el comercio no puede)
No puede
Motivo: el sábado cierran al mediodía. Podés pedirlo para otro día.
- ○ Aceptado por el comercio · No sigue
- ○ Listo para retirar · No sigue
- ○ Retirado · No sigue
[ Escribirle al comercio ] → La vidriera de un comercio
[ Buscar en otro lado ] → La vidriera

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

(al tocar «El trabajo ya está hecho»)
[ Mis pedidos ] → Mis pedidos
Mi encargo
Electricista de ejemplo
Terminado
Dijiste que el trabajo está hecho.
Cómo va
- ✓ Pediste el presupuesto · Listo · 14 dic
- ✓ Lo aceptaste · Listo
- ✓ Trabajo hecho · Listo
✓ Listo. Gracias por comprar cerca.
[ Contar cómo salió ] → Cómo salió
Tu encargo no aparece en ningún lado público.
[ Volver al mercado ] → Mercado
```

### Cómo funciona el mercado

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-comofunciona)

**Para qué:** entender en una página cómo funciona cada forma de comprar y dónde reclamar.

**Cómo se comporta:**

- Es texto fijo. Cada forma contesta las mismas tres preguntas: quién pone el precio, dónde se paga y cuándo queda firme.
- Los teléfonos y direcciones para reclamar no se publican hasta comprobarlos.
- Explica cómo se valora sin estrellas y qué hacer si algo sale mal.

**Aceptación:**

- Lo que dice que no se hace no existe en ninguna pantalla: ni cobros, ni comisiones, ni estrellas, ni comparación de precios.

**Textos, en orden:**

```text
[ Mercado ] → Mercado
Cómo funciona el mercado
La plataforma muestra qué hay y junta a las partes. No vende, no cobra y no reparte.
Ir al comercio
El precio | lo pone el comercio
Se paga | en el local
Sirve para | ver antes de ir
Encargar
El precio | lo pone el comercio
Se paga | al retirar o al recibir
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
Cómo se valora
Sin estrellas ni comentarios. Cuando termina un pedido, quien compró contesta tres cosas: si le dieron lo pedido, a ese precio y ese día.
- Se muestra la suma, desde 5 respuestas.
- El comercio no ve quién contestó.
- No cambia el orden de ninguna lista.
Cómo se ponen en contacto
Cuando aceptan tu pedido, ves el teléfono de quien lo hace o lo lleva. Cuando termina, deja de mostrarse.
El tuyo no lo damos: lo ve solo si llamás.
Lo que no hacemos
- Cobrar, ni guardar tarjetas.
- Pedir comisión.
- Poner a alguien primero porque paga.
- Poner estrellas o puntajes.
- Comparar precios.
- Hacer envíos.
Cómo leer cada dato
✓ Comprobado
Lo vimos en una fuente, y decimos cuál.
Lo dice el comercio
No lo comprobamos.
Sin dato
Nadie lo cargó. No quiere decir que no.
Si algo sale mal
- Hablalo con el comercio · Guardá el ticket. También podés contarle por acá qué pasó: tiene 5 días hábiles para contestar.
- Andá a la oficina de consumidores del municipio
- Pedí ayuda a una asociación de consumidores
- Hacé el reclamo en Defensa del Consumidor
Los teléfonos y direcciones se publican cuando estén comprobados, con su fuente.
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
- Las horas de ayuda se anotan aparte. No se convierten en plata ni bajan el precio.
- El pedido se puede cambiar hasta el cierre.
- Pasa por abierta, cerrada, para retirar y terminada, o se cancela con motivo.
- Quien no puede ir avisa, y otra persona lo retira con el número.

**Aceptación:**

- La organización ve el alias y el pedido. No ve el nombre ni el correo.
- Después del cierre no se puede cambiar el pedido ni salir.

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
¿Cómo lo pagás?
( ) Todo con plata (viene elegida)
( ) Una parte con horas de ayuda
[ Anotarme ]
Hace falta una cuenta. La organización ve tu alias, no tu nombre.
Cuántos se sumaron
Pocos pedidos todavía.
Mostramos la cantidad desde 5, para que no se sepa quién pidió qué.
Si no se llega
La organización puede cancelarla y tiene que decir por qué. Como no se paga antes, no hay nada que devolver.
[ Qué es el sello de economía social ] → Sello de economía social

(si falta algo o hay un error, uno por vez)
Decí cuántas horas ponés.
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

(al elegir «Una parte con horas de ayuda»)
¿Cuántas horas ponés?
(lista: Elegí / 1 hora / 2 horas / … / 24 horas)
Por ejemplo, ayudar a armar los bolsones. Las horas van aparte: no se convierten en plata ni bajan el precio solas; lo acordás con la organización.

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

(al elegir las horas)
Suma | $ 6.000 y 2 horas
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
Para arreglar la entrega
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
[ Mercado ] → Mercado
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

- Lo que se anota pasa por revisión y no dice quién lo anotó.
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
En revisión
Entró el 8 dic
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
Si se publica, cualquiera del lugar puede ofrecer una solución.
[ Anotar otra ]
```

### Mis pedidos

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-mispedidos)

**Para qué:** seguir en un solo lugar todo lo que uno encargó, reservó o cambió.

**Cómo se comporta:**

- Junta encargos, presupuestos, precios por cantidad, turnos, clases, alquileres, compras entre varios, puestos de feria, entregas, estadías y cambios por horas.
- Lo que espera una respuesta de la persona va primero. El resto va por fecha, la más cercana arriba.
- Cada renglón abre la pantalla de ese pedido.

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
[ Encargo · 2 × Pan casero, 1 × Semitas · Panadería de ejemplo · Listo para retirar · Ya podés pasar a buscarlo. ] → Mi encargo
[ Precio por cantidad · 50 kilos de harina · Para tu comercio · Te toca elegir · Dos te pasaron su precio. ] → Precios que me pasaron
En marcha
[ Dar y reusar · Cuna de madera · De alguien del lugar · Entrega arreglada · Viernes 18 dic, a las 18, en la plaza. ] → Una entrega
[ Turno · Corte de pelo · Peluquería de ejemplo · Confirmado · Jueves 17 dic, a las 10:30. ] → Pedir un turno
[ Compra entre varios · Verdura de la semana · Cooperativa de ejemplo · Anotado · Se retira el sábado 19 dic. ] → Una compra entre varios
[ Feria · Un puesto de comida · Unión vecinal de ejemplo · Falta que te acepten · Sábado 19 dic, desde las 17. ] → Una feria
[ Clase · Clase de guitarra · Taller de música de ejemplo · Te aceptaron · Martes 5 ene, a las 18. ] → Una clase
[ Alquiler · Salón para reuniones · Centro vecinal de ejemplo · Falta que acepten · Sábado 26 dic, de 16 a 19. ] → Alquilar algo
[ Alojamiento · Cabaña en Rodeo · Cabañas de ejemplo · Aceptada · Del 8 al 11 ene. Ya podés llamar. ] → Mi estadía
[ Cambio por horas · Arreglo de ropa · Taller de costura de ejemplo · Falta que acepten · 2 horas. ] → Cambiar por horas
Primero lo que tiene la fecha más cerca.
[ Mi lista · 3 cosas sin mandar ] → Mi lista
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
- El comercio ve la suma, no quién contestó.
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

**Aceptación:**

- Un texto con un teléfono o un correo no se manda.
- Los días hábiles los calcula el servidor, y la fecha límite está siempre a la vista.
- Al retirarlo, el comercio deja de verlo en el momento.

**Textos, en orden:**

```text
[ Mis pedidos ] → Mis pedidos
Tuve un problema
Encargo 118 · Panadería de ejemplo
¿Qué pasó?
( ) No me dieron lo que pedí
( ) No era lo que decía
( ) Estaba en mal estado
( ) Me cobraron otro precio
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
Lo leen vos y el comercio. No se publica.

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
Titular | confirmado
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
Para arreglar la entrega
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
Para arreglar la entrega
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
Titular | confirmado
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
Titular | confirmado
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
Titular | confirmado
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
Titular | confirmado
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
Titular | confirmado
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
Titular | confirmado
Habilitación | comprobada
Salió como decía | 23 de 24
[ Ver la ficha ] → La vidriera de un comercio
```

### De dónde viene

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-origen)

**Para qué:** saber de dónde viene un producto y quién lo dice.

**Cómo se comporta:**

- Lo declara el comercio, parte por parte. La pantalla dice que no se comprobó.
- Lo que no se sabe dice «Sin dato» y se cuenta aparte, no como «de afuera».
- «San Juan» en una parte habla de esa parte, no del producto entero.

**Aceptación:**

- La cuenta de las partes suma el total de renglones.
- No se muestra un porcentaje ni un sello de «hecho acá».
- Un aviso no cambia el dato solo: lo mira una persona en 5 días hábiles.

**Textos, en orden:**

```text
[ El producto ] → Un producto
De dónde viene
Pan casero · Panadería de ejemplo
Quién lo hace
Se hace en | Centro, Capital
Lo hace | el mismo comercio
Desde | sin dato
Con qué está hecho
Harina | de otra provincia
Aceite de oliva | San Juan · Pocito
Levadura | sin dato
Sal | sin dato
De 4 partes, 1 es de San Juan, 1 viene de afuera y 2 no se saben.
«San Juan» es que esa parte se produjo en la provincia. No quiere decir que todo sea de acá.
El recorrido
- Otra provincia · Se muele la harina
- Centro · Se amasa y se hornea
- Centro · Se vende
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
- Si pasan 60 días sin novedades, vuelve a quedar abierto.
- Cuando ya se consigue, se pregunta si sirvió. Si a la mayoría no le sirve, se abre de nuevo.

**Aceptación:**

- La cantidad de personas se muestra desde 5 y sin decir quiénes.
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
```

## 3. Qué falta antes de programarlas

- **El teléfono de quien ofrece.** Hoy el servidor no lo guarda. Falta un lugar donde guardarlo fuera de la ficha pública, una ruta que lo entregue solo a quien tiene el pedido aceptado, y borrarlo cuando la persona deja de ser titular o borra la cuenta. Hasta entonces no se programan «Que me lo lleven», los presupuestos, los cambios por horas ni la elección de una propuesta.
- Las rutas del servidor para encargos, presupuestos, turnos, clases y alquileres, con sus respuestas. Hoy no existen: solo hay mensajes del vecino al comercio.
- Las rutas del servidor para contar cómo salió, para los problemas y para el origen de cada parte de un producto. Tampoco existen.
- La cuenta de los días hábiles, con los feriados nacionales y los de San Juan, en el servidor.
- Que las compras entre varios tengan los dos lados. Las rutas de las compras y de los pedidos de instituciones existen (`/api/mercado/ciclos`, `/api/mercado/anclas`) y aceptan los 19 departamentos. Falta que el vecino pueda anotarse en una compra: hoy el pedido lo declara quien produce.
- Los motivos: el servidor pide 5 letras para cancelar una compra o un pedido de institución. Esta ficha pide 10, como en el resto de la plataforma.
- D-AR-12 (sumar comercios en los 19 departamentos) y D-AR-13 (mostrar la oferta del lugar junto a un reporte o una propuesta): las decide la DH.
- El aviso que saca de la lista de «confirmados» una oferta a los 15 días, calculado en el servidor.
- Los teléfonos y direcciones de Defensa del Consumidor, del municipio y de las asociaciones: hay que comprobarlos antes de publicarlos.
- Las rutas del servidor para «A mí también me hace falta», para ofrecerse a resolver algo y para decir si sirvió. Lo que hace falta ya se puede publicar y leer (`/api/oportunidades`).
- Marcar que un pedido, un turno, una clase o un alquiler terminó, para que el teléfono deje de verse.
- Guardar fotos y sacarles la ubicación (D-MK-7).
