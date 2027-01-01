# Fichas de pantallas: tres vidrieras especiales (ropa, inmuebles y turismo)

Estado: APROBADAS por la DH en el hilo el 1-ene-2027 («Doy visto bueno y firmo en las propuestas»). Las diez reglas quedaron ratificadas por la DH el 1-ene-2027 a las 06:45 («Sí, las diez»). Paquetes 5.27, 5.28 y 5.29.

Lienzo: https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP (versión 1798789861-78ea). Cada dibujo se abre con `#artboard-<nombre>`. Propuesta, con la norma y sus fuentes: https://claude.ai/artifact/1Ny2VdwhXMuZcmWv5K9NCj

## 1. De dónde sale

- 1-ene-2027, 02:07: la DH pidió una vidriera de ropa, calzado y deporte con muchos atributos; una inmobiliaria que no sea mediadora «sino una cartelera en donde oferente y demandante se ponen de acuerdo», por nodos, subnodos, barrios y corredores; y una turística, con alojamientos y circuitos.
- 02:17: preguntó por las fotos y los videos. La propuesta recomendó más fotos ahora y el video después, y así quedó dibujado.
- 04:41: visto bueno y firma de las propuestas.

## 2. Reglas

Ratificadas el 1-ene-2027. La D-VI-3 amplía la D-MA-7 solo en estas vidrieras.

1. **D-VI-1.** «Mis medidas», la lista para la visita y «Mi viaje» quedan solo en el teléfono. Ni el comercio ni la plataforma los reciben. El enlace de «Pasárselo a alguien» lleva las paradas adentro y se arma solo cuando la persona lo pide.
2. **D-VI-2.** «Tu talle acá» sale de los centímetros de esa prenda. Si no los tiene, se publica igual y no se sugiere ningún talle. Cómo rinde, «nuevo» y «hecho en San Juan» los declara quien vende, y se dice.
3. **D-VI-3.** Hasta 6 fotos por prenda y hasta 12 por inmueble, alojamiento o circuito. En el resto del mercado siguen siendo 3 (D-MA-7). Propias o con permiso, sin personas que no lo hayan autorizado, patentes ni numeración. Se les borra la ubicación. El video espera otra decisión, porque necesita gasto.
4. **D-VI-4.** La cartelera de inmuebles no intermedia: no muestra la propiedad, no negocia, no cobra comisión, no recibe señas y no guarda el contrato ni el precio acordado. Lo dice en la portada y en cada aviso.
5. **D-VI-5.** Publica el dueño, con identidad comprobada, o una inmobiliaria con matrícula comprobada. Un tercero sin matrícula no puede. Nunca se afirma que se comprobó la propiedad.
6. **D-VI-6.** Los teléfonos se ven cuando las dos partes dicen que sí. En el aviso se ve la zona, nunca la dirección. Cada aviso dura 30 días y se renueva.
7. **D-VI-7.** No se cuelga una condición que discrimine (ley 23.592), y se explica por qué.
8. **D-VI-8.** En turismo, los alojamientos son solo los habilitados, y guías y salidas de aventura van con su inscripción y su seguro comprobados. Cada circuito dice quién lo armó y cuándo se revisó.
9. **D-VI-9.** En las tres, nadie paga para aparecer antes y no hay estrellas ni puntajes.
10. **D-VI-10.** La cartelera de inmuebles y las partes de turismo con alojamientos, guías y salidas no se programan hasta que conteste el abogado (preguntas 26 a 32 de la [consulta](https://claude.ai/artifact/1aLQ1g1i2jY6KWFCB5ctv7)).

## 3. Lo que piden al servidor

- **Ropa (5.27):** variantes de una oferta por color y talle, con cuántas quedan de cada una; medidas por talle; atributos según el tipo; aviso de «cuando haya». El 5.8 no tiene variantes (ADR-085), así que pide una decisión de diseño y una migración: están en `../mercado/ESPECIFICACION_5_27_ROPA_TALLES_Y_COLORES.md`, que en su §11 corrige estas pantallas.
- **Inmuebles (5.28):** el aviso de ofrecer y de buscar con su vencimiento; la comprobación de la matrícula; el contacto entre dos personas con el doble sí; cuántos escribieron, sin decir quiénes; la búsqueda por barrio y por corredor.
- **Turismo (5.29):** circuitos con sus paradas, quién los armó y fecha de revisión; salidas con cupo; la comprobación de la inscripción y del seguro. Los alojamientos usan lo del 5.16.
- **Las tres:** el límite de fotos por tipo, sobre el guardado del 7.10 y la parte B del 5.9.
- **Nunca:** las medidas de una persona, su viaje, ni el contrato de un inmueble.

## 4. Pantallas nuevas

### Ropa, calzado y deporte (paquete 5.27)

#### 276 · Ropa, calzado y deporte

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-ropa) · `ola5-ropa`

**Para qué:** encontrar ropa, calzado y accesorios que te queden.

**Se entra desde:** Mercado («Vidrieras especiales») y las otras dos vidrieras.

**Cómo se comporta:**

- Tres filas que se deslizan de costado: «Colgado en el perchero», «En el estante» y «Accesorios». Cada prenda muestra precio, comercio, colores que tiene y de qué talle a qué talle.
- «Mis medidas»: pecho, cintura y largo del pie, en centímetros. Con una alcanza. Se guardan en el teléfono y cada prenda pasa a decir «Tu talle acá».
- El talle sale de las medidas de esa prenda, nunca de una tabla general. Una prenda sin medidas no dice «Tu talle acá».
- Filtros: uso, color, edad, precio, dónde se hizo, estado y cómo se consigue.
- Vacía: «No hay nada con eso», con «Sacar los filtros» y «Avisar que hace falta».

**Aceptación:** las medidas no salen del teléfono (D-VI-1) y nadie paga para aparecer antes (D-MA-2).

**Textos, en orden:**

```text
[ ‹ Mercado ] → ola5-mercado
Ropa, calzado y deporte
Poné tus medidas una vez y cada prenda te dice si te queda.
[ Poner mis medidas El mismo «M» cambia de una marca a otra. Los centímetros, no. ]
¿Para qué la querés?
[ Todo | Todos los días | Correr | Fútbol | Cerro y bici | Gimnasio y danza | Escuela | Trabajo ] (se elige)
Color: cualquiera
[ Negro | Blanco | Rojo | Azul | Verde | Amarillo | Violeta | Natural ] (se elige)
[ Más filtros ]
12 cosas
Colgado en el perchero
6 prendas
[ Campera rompeviento $ 48.000 Textil de ejemplo Del S al XXL ] → ola5-prenda
[ Remera que seca rápido $ 16.500 Deportes de ejemplo Del S al XL ] → ola5-prenda
[ Guardapolvo $ 27.000 Taller de costura de ejemplo Del S al XXL ] → ola5-prenda
[ Calza larga $ 24.000 Deportes de ejemplo Del 38 al 44 ] → ola5-prenda
[ Short de fútbol $ 14.000 Deportes de ejemplo Del 40 al 46 ] → ola5-prenda
[ Pantalón de trabajo $ 39.000 Ropa de trabajo de ejemplo Del 38 al 46 ] → ola5-prenda
En el estante
3 pares
[ Zapatillas para correr $ 89.000 Calzados de ejemplo Del 37 al 43 ] → ola5-prenda
[ Botines $ 76.000 Calzados de ejemplo Del 36 al 42 ] → ola5-prenda
[ Zapatillas de tela $ 42.000 Calzados de ejemplo Del 36 al 41 ] → ola5-prenda
Accesorios
3 cosas
[ Mochila 20 litros $ 36.000 Textil de ejemplo ] → ola5-prenda
[ Gorra con visera $ 12.000 Deportes de ejemplo ] → ola5-prenda
[ Chalina de telar $ 31.000 Tejedoras de ejemplo ] → ola5-prenda
Primero lo de tu lugar. Nadie paga para aparecer antes.
¿Vendés o hacés ropa?
Cargás cada talle y color una sola vez. También si cosés a medida.
[ Cargar una prenda ] → ola5-cargarprenda
Las otras vidrieras
[ Cartelera de inmuebles Comprar, alquilar o por unos meses ] → ola5-inmuebles
[ Turismo Dónde quedarse y circuitos ] → ola5-turismo

(con las medidas puestas)
[ Mis medidas están puestas pecho 98 · cintura 84 · pie 25,6 cm ]
12 cosas · 9 en tu talle, de las que ves
[ Campera rompeviento $ 48.000 Textil de ejemplo Tu talle acá: M ] → ola5-prenda
[ Remera que seca rápido $ 16.500 Deportes de ejemplo Tu talle acá: L ] → ola5-prenda
[ Guardapolvo $ 27.000 Taller de costura de ejemplo Tu talle acá: M ] → ola5-prenda
[ Calza larga $ 24.000 Deportes de ejemplo Tu talle acá: 42 ] → ola5-prenda
[ Short de fútbol $ 14.000 Deportes de ejemplo Tu talle acá: 42 ] → ola5-prenda
[ Pantalón de trabajo $ 39.000 Ropa de trabajo de ejemplo Tu talle acá: 40 ] → ola5-prenda
[ Zapatillas para correr $ 89.000 Calzados de ejemplo Tu talle acá: 41 ] → ola5-prenda
[ Botines $ 76.000 Calzados de ejemplo Tu talle acá: 40 ] → ola5-prenda
[ Zapatillas de tela $ 42.000 Calzados de ejemplo Tu talle acá: 39 ] → ola5-prenda

(cuando no hay nada)
Color: violeta
0 cosas
No hay nada con eso
Puede que nadie lo haya cargado todavía.
[ Sacar los filtros ]
[ Avisar que hace falta ] → ola5-oportunidades

(al tocar «Poner mis medidas»)
Mis medidas
Con un centímetro de costura. Con una sola alcanza para empezar.
Contorno de pecho, cm
(campo: 98)
Contorno de cintura, cm
(campo: 84)
Largo del pie, cm
(campo: 25,6)
Quedan solo en este teléfono. Ni el comercio ni nosotros las vemos.
[ Guardar y buscar mi talle ]

(al tocar «Más filtros»)
[ Cerrar los filtros ]
¿Para quién?
[ Todas las edades | Adultos | Niñez ] (se elige)
Precio
[ Cualquiera | Hasta $ 20.000 | De $ 20.000 a 50.000 | Más de $ 50.000 ] (se elige)
¿Dónde se hizo?
[ Me da igual | Hecho en San Juan ] (se elige)
Estado
[ Nuevo | Usado ] (se elige)
¿Cómo lo conseguís?
[ Me da igual | Me lo llevan | Me lo pruebo en el local ] (se elige)
«Nuevo», «usado» y «hecho en San Juan» los declara cada comercio.
```

#### 277 · Una prenda

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-prenda) · `ola5-prenda`

**Para qué:** saber cuánto mide, cómo rinde y qué hay de cada talle y color antes de ir o encargar.

**Se entra desde:** Ropa, calzado y deporte, y la ficha del comercio.

**Cómo se comporta:**

- Al tocar un color cambian el dibujo y lo que queda de cada talle. Cada talle dice «hay», «quedan pocos» (1 o 2) o «no hay», nunca el número (D-MA-14). Uno que no hay ofrece «Avisarme cuando haya».
- «Ver cuánto mide» dibuja las medidas sobre la prenda. Debajo va la misma información en tabla, en centímetros y con la prenda apoyada.
- «Cómo rinde» va de 1 a 5, con sus números en texto. Lo declara quien vende.
- La ficha técnica cambia según sea ropa, calzado o accesorio. Lo que no se cargó no se muestra.
- Hasta 6 fotos. El recuadro del video no se muestra hasta que haya una regla y dónde guardarlo.

**Aceptación:** «Agregar a mi lista» pide elegir el talle. Lo hecho a medida avisa que no tiene arrepentimiento.

**Textos, en orden:**

```text
[ ‹ Ropa, calzado y deporte ] → ola5-ropa
[ Ver cuánto mide ] (se elige)
Campera rompeviento
$ 48.000
Textil de ejemplo · Centro
Color: azul
[ Azul | Rojo | Negro ] (se elige)
Talle
[ Poner mis medidas ] → ola5-ropa
[ S · hay | M · quedan pocos | L · quedan pocos | XL · no hay | XXL · quedan pocos ] (se elige)
[ Agregar a mi lista ]
Fotos
hasta 6
Foto 1
De frente, sobre una mesa.
Foto 2
De espalda.
Foto 3
La etiqueta, con la tela y el talle.
Foto 4
Un detalle de cerca.
Video, más adelante
Cómo se mueve la tela, en 30 segundos.
Cómo rinde
Abrigo
2 de 5
Frena el viento
5 de 5
Frena el agua
3 de 5
Deja respirar
3 de 5
De 1 a 5. Lo declara quien vende; no es un ensayo nuestro.
Medidas de la prenda
En centímetros, con la prenda apoyada, de costado a costado.
Talle
Pecho
Largo
Manga
(tabla o grilla: S · 50 · 64 · 60 · M …)
Medida en el M. Las demás son calculadas.
Ficha técnica
Para
correr, cerro y bici
Tela
100 % poliamida
Forro
red, 100 % poliéster
Peso
210 g en talle M
Corte
recto
Cierre
entero, con tapa
Bolsillos
2, con cierre
Capucha
se guarda en el cuello
Reflectivo
en la espalda y las mangas
Hecho en
San Juan
Condición
nueva
Cómo se cuida
Lavar a máquina con agua fría.
No usar secadora ni plancha.
No usar suavizante: tapa la tela.
Qué hay de cada uno
Color
(grilla: S · M · L · XL · XXL, con «hay», «pocos» o «no» en cada color)
Lo actualiza el comercio. «Pocos» es que quedan 1 o 2.
Si no te queda
Cambio de talle: 15 días, sin uso y con su etiqueta.
Si la compraste por acá, tenés 10 días para arrepentirte y te devuelven la plata.
Lo hecho a tu medida no tiene arrepentimiento.
[ Hacer una pregunta ] → ola5-preguntar

(en unas zapatillas)
Zapatillas para correr
$ 89.000
Calzados de ejemplo · Centro
[ 36 · no hay | 37 · quedan pocos | 38 · quedan pocos | 39 · quedan pocos | 40 · no hay | 41 · quedan pocos | 42 · quedan pocos | 43 · quedan pocos ] (se elige)
Amortigua
4 de 5
Agarre
Sujeta el pie
Livianas
4 de 5
Plantilla
Ancho
Taco
(tabla o grilla: 36 · 23,1 · 8,6 · 3 · 37 …)
Medida en el 40. Las demás son calculadas.
correr en calle
Capellada
tejido sintético
Suela
goma
Diferencia taco y punta
8 mm
270 g cada una, en 40
Horma
común
Cordones
sí
Plantilla
se saca
no lo dice
nuevas
Limpiar con un trapo húmedo.
Secar a la sombra.
No meter en el lavarropas.

(en un accesorio)
Mochila 20 litros
$ 36.000
Color: verde
[ Verde | Amarillo ] (se elige)
Un solo tamaño
[ Único · hay ] (se elige)
Aguanta peso
Liviana
Alto
Fondo
(tabla o grilla: Único · 30 · 46 · 16)
escuela, cerro y bici
Entran
20 litros
poliéster con base reforzada
Lugar para computadora
hasta 15 pulgadas
Correas
acolchadas, se regulan
620 g
Lavar a mano.
No planchar.

(con las medidas puestas)
[ Mis medidas ] → ola5-ropa
Con tus medidas, acá tu talle es el M. La prenda va suelta: mide unos 10 cm más que tu cuerpo.

(al tocar «Ver cuánto mide»)
[ Sacar las medidas ] (se elige)

(al tocar «un talle que no hay»)
[ Avisarme cuando haya ]

(al tocar «Agregar a mi lista»)
Elegí un talle.
```

#### 278 · Cargar una prenda

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-cargarprenda) · `ola5-cargarprenda`

**Para qué:** que quien vende cargue una vez la prenda con todos sus talles y colores.

**Se entra desde:** Mis ofertas y Qué querés ofrecer, en los rubros de ropa y calzado.

**Cómo se comporta:**

- Arriba, Abajo, Calzado o Accesorio: cada uno pide sus medidas y sus datos.
- «¿Qué tenés?» es una grilla de color por talle. Se suma de a una, o se marca solo si hay. El número lo ve solo el comercio.
- Un solo precio para todos los talles y colores. Lo que sale otra cosa se carga aparte.
- «Niñez» cambia la lista de talles. «A medida» saca la grilla y las medidas, y pide los días de anticipación.
- «Más datos» abre lo opcional: para qué sirve, cómo rinde, peso, cuidado, cambio de talle y dónde se hizo.
- Se mide una sola prenda y las demás se calculan. Quien vende las puede corregir.
- Las fotos van con su lugar: de frente, de espalda, la etiqueta, un detalle. Sin fotos se ve un dibujo del color elegido.

**Aceptación:** sale en el momento, como el resto de las ofertas (D-MA-1), y pasa por el control automático. Las réplicas de marcas no se publican.

**Textos, en orden:**

```text
[ ‹ Mis ofertas ] → ola5-misofertas
Cargar una prenda
Textil de ejemplo
¿Qué es?
[ Arriba | Abajo | Calzado | Accesorio ] (se elige)
Nombre
(campo: Ej.: campera rompeviento)
Precio final
(campo: Ej.: 48000)
En pesos y con impuestos. Es el mismo para todos los colores y talles. Si un talle sale otra cosa, cargalo aparte.
Precio sin impuestos nacionales
(campo: Ej.: 39669)
Lo pide la ley. Lo ves en tu factura o te lo dice tu contador.
¿Para quién es?
[ Adultos | Niñez ] (se elige)
¿Cómo está?
[ Nueva | Usada ] (se elige)
Colores
[ Negro | Blanco | Rojo | Azul | Verde | Amarillo | Violeta | Natural ] (se elige)
Elegí los que tenés. Si tiene estampa, elegí el color que más se ve.
Talles
[ S al XXL | XS al 5XL | A medida ] (se elige)
¿Cómo se consigue?
[ En el local | Lo llevo | Por encargo ] (se elige)
Medidas de la prenda
Medí el talle M, apoyado en la mesa. Con esa calculamos las demás y las corregís si hace falta.
Pecho
(campo: cm)
Largo
(campo: cm)
Manga
(campo: cm)
Sin medidas se publica igual, pero nadie la ve como «tu talle».
Cómo es
Corte
[ Recto | Entallado | Amplio ] (se elige)
Abrigo
[ Liviano | Medio | Mucho ] (se elige)
Tiene
[ Capucha | Bolsillos | Cierre | Reflectivo | Frena el agua ] (se elige)
¿De qué está hecha?
(campo: Ej.: 80 % algodón, 20 % poliéster)
Lo dice la etiqueta.
[ Más datos ]
Fotos
Hasta 6. Con una alcanza. Sin fotos se ve un dibujo del color que elegiste.
[ De frente | De espalda | La etiqueta | Un detalle | Puesta | Otra ] (se elige)
Que no se vean personas sin su permiso, patentes ni la numeración. Les sacamos la ubicación solas. Tienen que ser tuyas o con permiso.
[ Publicar ]
Sale en el momento. Si vendés una marca, tiene que ser original: las réplicas no se publican.

(con los datos cargados)
Azul, Rojo
¿Qué tenés?
[ Cuento cuántas tengo | Solo marco si hay ] (se elige)
Tocá para sumar de a una. En cero quiere decir «no hay». El número lo ves solo vos.
Color
(tabla o grilla: S · M · L · XL · XXL …)
En total: 13
[ Poner todo en cero ]
Pecho por talle: S 50 · M 54 · L 58 · XL 62 · XXL 66. Medida en el M; las demás son calculadas.

(publicada)
Listo
✓ Publicada.
Campera rompeviento: 2 colores, 7 en total.
[ Ver cómo la ven ] → ola5-prenda
[ Cargar otra parecida ]
Cuando vendés una
Si la vendés en el mostrador, la restás con un toque en «Mis ofertas». Si te la piden por acá, se aparta sola cuando aceptás el pedido.
Quien compra lee «hay», «quedan pocos» o «no hay». El número lo ves solo vos.
[ Ir a mis ofertas ] → ola5-misofertas

(a medida)
Violeta
A medida
Se hace por encargo. Las medidas de la persona se las tomás vos: no se mandan por acá. No tiene arrepentimiento, y se lo decimos antes de que te encargue.
¿Con cuántos días de anticipación?
(campo: Ej.: 7)

(al tocar «Abajo»)
[ 38 al 46 | 36 al 60 ] (se elige)
Medí el talle 40, apoyado en la mesa. Con esa calculamos las demás y las corregís si hace falta.
Cintura
Cadera
[ Corto | Al tobillo | Largo ] (se elige)
Cintura
[ Elástico | Botón | Cordón | Se estira | Refuerzo en rodillas ] (se elige)

(al tocar «Calzado»)
[ 36 al 43 | 36 al 48 ] (se elige)
Medí el talle 37, apoyado en la mesa. Con esa calculamos las demás y las corregís si hace falta.
Plantilla
Ancho
Taco
Cordones
[ Sí | No ] (se elige)
Horma
[ Angosta | Común | Ancha | Puntera de seguridad | Plantilla que se saca ] (se elige)

(al tocar «Accesorio»)
Medilo apoyado en la mesa.
Alto
Fondo
Qué es
[ Mochila | Gorra | Cinturón | Bufanda o chalina | Medias | Bolso ] (se elige)
Se regula

(al tocar «Niñez»)
[ 2 al 8 | 10 al 16 ] (se elige)
Medí el talle 4, apoyado en la mesa. Con esa calculamos las demás y las corregís si hace falta.

(al tocar «Más datos»)
[ Cerrar más datos ]
Nada de esto es obligatorio. Lo que no cargás no se muestra.
¿Para qué sirve? Hasta 3
[ Todos los días | Correr | Fútbol | Cerro y bici | Gimnasio y danza | Escuela | Trabajo ] (se elige)
Cómo rinde, de 1 a 5
Abrigo
[ 1 | 2 | 3 | 4 | 5 ] (se elige)
Frena el viento
[ 1 | 2 | 3 | 4 | 5 ] (se elige)
Frena el agua
[ 1 | 2 | 3 | 4 | 5 ] (se elige)
Deja respirar
[ 1 | 2 | 3 | 4 | 5 ] (se elige)
Peso, en gramos
(campo: Ej.: 210)
Cómo se cuida
[ Lavar a máquina | Lavar a mano | Agua fría | Sin secadora | Sin plancha ] (se elige)
Cambio de talle
[ Sin cambio | 7 días | 15 días | 30 días ] (se elige)
¿Dónde se hizo?
[ En mi lugar | En San Juan | En otro lado | No lo digo ] (se elige)
Cómo rinde y dónde se hizo los declarás vos, y así se dice.

(al tocar «Publicar»)
Escribí el nombre.
```

### Cartelera de inmuebles (paquete 5.28)

#### 279 · Cartelera de inmuebles

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-inmuebles) · `ola5-inmuebles`

**Para qué:** ver y colgar avisos para alquilar, comprar o alquilar por unos meses.

**Se entra desde:** Mercado («Vidrieras especiales») y las otras dos vidrieras.

**Cómo se comporta:**

- «Ofrecen» y «Buscan» son dos listas. En «Buscan» escribe quien tiene algo para ofrecer.
- Dónde, por lugar: departamento, distrito o localidad, y barrio. O por corredor: avisos a unas 5 cuadras de cada parada, aclarando que el trazado es una propuesta.
- Cada aviso es un papel con su croquis, el precio, la zona y quién publica. Cada tira que falta es alguien que ya escribió.
- Filtros: tipo, dormitorios, quién publica, qué tiene que tener y hasta cuánto.
- El recuadro «Esto es una cartelera» está siempre a la vista.

**Aceptación:** se ordena por fecha, nadie paga para aparecer antes y cada aviso se descuelga a los 30 días si no lo renuevan.

**Textos, en orden:**

```text
[ ‹ Mercado ] → ola5-mercado
Cartelera de inmuebles
De vecino a vecino, o con inmobiliaria. Vos elegís.
[ Ofrecen | Buscan ] (se elige)
¿Qué querés hacer?
[ Alquilar | Comprar | Por unos meses ] (se elige)
¿Dónde?
[ Por lugar | Por corredor ] (se elige)
Departamento
[ Todo San Juan | Capital | Iglesia | Pocito | Rawson ] (se elige)
[ Más filtros ]
Esto es una cartelera
Acá se cuelgan avisos. El trato lo hacen ustedes: no mostramos la casa, no negociamos, no cobramos comisión ni recibimos señas.
3 avisos colgados
[ Se alquila colgado hoy Departamento de dos dormitorios $ 420.000 por mes Barrio Colón, Desamparados, Capital 68 m² 2 dorm. 1 baño Su dueño · identidad comprobada ] → ola5-inmueble
[ Se alquila colgado ayer Casa con patio $ 510.000 por mes Villa Las Rosas, Rawson (Villa Krause), Rawson 95 m² 2 dorm. 1 baño Inmobiliaria · matrícula comprobada ] → ola5-inmueble
[ Se alquila colgado hace 3 días Local a la calle $ 600.000 por mes Centro, Capital 48 m² 1 baño Inmobiliaria · matrícula comprobada ] → ola5-inmueble
Cada tira que falta es alguien que ya escribió. Primero los últimos que se colgaron. Nadie paga para aparecer antes. Cada aviso se descuelga solo a los 30 días si no lo renuevan.
Colgá el tuyo
Gratis. Si es tuyo, o si sos inmobiliaria con matrícula.
[ Colgar un aviso ] → ola5-publicarinmueble
Las otras vidrieras
[ Ropa, calzado y deporte Por talle, medida y color ] → ola5-ropa
[ Turismo Dónde quedarse y circuitos ] → ola5-turismo

(por corredor)
Corredor de Capital
[ Libertador Oeste | Centro Cívico | Centro a Desamparados | Parque de Mayo ninguno | Facultad de Ingeniería ninguno | Plaza de Desamparados 1 aviso ] (se elige)
Avisos a unas 5 cuadras de cada parada. El trazado de los corredores es una propuesta, todavía no es oficial.
1 aviso colgado

(en «Buscan»)
¿Qué buscan?
2 avisos colgados
[ Busca colgado hoy Busco casa de dos dormitorios hasta $ 450.000 por mes Rawson o Capital. Somos cuatro y un perro. Vecino o vecina, con cuenta comprobada ] → ola5-contactoinmueble
[ Busca colgado ayer Busco local chico hasta $ 350.000 por mes Centro o Desamparados. Para un taller de costura. Vecino o vecina, con cuenta comprobada ] → ola5-contactoinmueble

(sin avisos)
[ Más filtros · 1 puestos ]
Ningún aviso
No hay avisos con eso
Probá con otro lugar o dejá dicho qué buscás: lo lee quien tiene algo para ofrecer.
[ Sacar los filtros ]
[ Colgar «Busco…» ] → ola5-publicarinmueble

(al tocar «Comprar»)
[ Se vende colgado hoy Casa de dos dormitorios USD 78.000 Concepción, Capital 110 m² 2 dorm. 1 baño Inmobiliaria · matrícula comprobada ] → ola5-inmueble
[ Se vende colgado ayer Terreno en loteo USD 21.000 Villa Aberastain - La Rinconada, Pocito 360 m² Su dueño · identidad comprobada ] → ola5-inmueble
[ Se vende colgado hace 3 días Departamento con balcón USD 69.000 Centro, Capital 60 m² 2 dorm. 1 baño Inmobiliaria · matrícula comprobada ] → ola5-inmueble

(al tocar «Por unos meses»)
[ Por unos meses colgado hoy Un ambiente amoblado $ 380.000 por mes Desamparados, Capital 34 m² 1 dorm. 1 baño Su dueño · identidad comprobada ] → ola5-inmueble
[ Por unos meses colgado ayer Casa amoblada para trabajar $ 650.000 por mes Rodeo (incl. Colola), Iglesia 80 m² 2 dorm. 1 baño Su dueño · identidad comprobada ] → ola5-inmueble

(al tocar «Capital»)
Distrito o localidad
[ Todos | Centro | Concepción | Desamparados ] (se elige)
[ Se alquila colgado ayer Local a la calle $ 600.000 por mes Centro, Capital 48 m² 1 baño Inmobiliaria · matrícula comprobada ] → ola5-inmueble

(al tocar «Iglesia»)
[ Rodeo (incl. Colola) ] (se elige)

(al tocar «Pocito»)
[ Villa Aberastain - La Rinconada ] (se elige)

(al tocar «Rawson»)
[ Rawson (Villa Krause) ] (se elige)
[ Se alquila colgado hoy Casa con patio $ 510.000 por mes Villa Las Rosas, Rawson (Villa Krause), Rawson 95 m² 2 dorm. 1 baño Inmobiliaria · matrícula comprobada ] → ola5-inmueble

(al tocar «Más filtros»)
[ Cerrar los filtros ]
¿Qué tipo?
[ Casa | Departamento | Terreno | Local | Finca ] (se elige)
Dormitorios
[ Cualquiera | 1 o más | 2 o más | 3 o más ] (se elige)
Quién lo publica
[ Su dueño | Inmobiliaria ] (se elige)
Tiene que tener
[ Acepta mascotas | Con cochera | Cerca del colectivo | Entrada sin escalones | Escritura lista | Amoblado ] (se elige)
Hasta cuánto por mes
(campo: Ej.: 450000)
```

#### 280 · Un aviso

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-inmueble) · `ola5-inmueble`

**Para qué:** leer todo lo del inmueble y cómo cuidarse antes de dar plata.

**Se entra desde:** Cartelera de inmuebles.

**Cómo se comporta:**

- Cambia según sea alquiler, venta o por unos meses: costos, plazo, garantía, papeles y honorarios.
- «Cómo es el lugar» lleva a lo que contaron los vecinos y lo relevado. No lo escribe quien publica.
- «Quién lo publica» dice qué se comprobó y qué no: se comprueba la identidad, no que sea el dueño.
- «Por unos meses» aclara que una casa para vacaciones va en «Dónde quedarse», con su habilitación.
- Hasta 12 fotos. Una imagen hecha en computadora lo tiene que decir.

**Aceptación:** se ve la zona, nunca la calle y el número. Lo que declara quien publica se lee como «dice que».

**Textos, en orden:**

```text
[ ‹ Cartelera de inmuebles ] → ola5-inmuebles
Se alquila colgado hoy
Departamento de dos dormitorios
$ 420.000 por mes
Barrio Colón, Desamparados, Capital
Su dueño · identidad comprobada
El croquis lo arma quien publica y no está a escala. La dirección exacta se la pedís vos.
[ Escribirle al dueño ] → ola5-contactoinmueble
[ Guardar el aviso ]
Fotos
hasta 12
Foto 1
El frente, sin la numeración.
Foto 2
El estar y la cocina.
Foto 3
Un dormitorio.
Foto 4
El baño.
Foto 5
La vista o el patio.
Video, más adelante
Un recorrido de la puerta al fondo, en 30 segundos.
Las fotos son de quien publica, tal como está hoy. Lo que se armó en computadora tiene que decirlo.
Cómo es
Cubiertos
68 m²
Dormitorios
(tabla o grilla: 2)
Baños
(tabla o grilla: 1)
Piso
2.º, por escalera
Cochera
no
Antigüedad
unos 20 años
Mascotas
sí
Desde cuándo
1 de febrero
Qué tiene
Agua de red
Cloacas
Luz
Gas natural
Internet en la zona
Calefacción
Cuánto sale vivir ahí
Alquiler
$ 420.000 por mes
Expensas
$ 48.000 por mes
Cada cuánto cambia
cada 4 meses, por el índice que acuerden
Plazo que ofrece
2 años
Depósito que pide
un mes
Qué garantía acepta
recibo de sueldo o seguro de caución
Precio, plazo, moneda y ajuste los acuerdan ustedes: la ley hoy los deja libres. Si no escriben un plazo para vivienda, son 2 años.
Cómo es el lugar
Lo que contaron los vecinos y lo que se relevó. No lo escribe quien publica.
[ Veredas, luz y paradas Qué funciona y qué falta en la zona ] → ola3-milugar
[ Qué hay cerca Comercios y oficios ] → ola5-comercios
[ Escuelas, salud y plazas Lo que está cargado, con su fuente ] → ola3-quehay
Antes de dar plata
Visitá el lugar. Nunca señes algo que no viste.
Pedí el informe del Registro de la Propiedad: dice quién es el dueño y si tiene deudas o embargos.
Que el nombre del informe sea el de quien firma.
Poné todo por escrito. Para comprar, buscá una escribanía vos.
Si trata una inmobiliaria, pedile su matrícula y sus honorarios por escrito.
Quién lo publica
Nombre
Persona de ejemplo
Identidad
comprobada
Es suyo
lo declaró y mostró una boleta
Comprobamos quién es, no que sea el dueño. Eso lo dice el informe del Registro.
Esto es una cartelera
Acá se cuelgan avisos. El trato lo hacen ustedes: no mostramos la casa, no negociamos, no cobramos comisión ni recibimos señas.
[ Avisar que algo está mal No existe, ya se alquiló, es de otra persona o discrimina ] → ola2-denunciar

(en una venta)
Se vende colgado hoy
Casa de dos dormitorios
USD 78.000
Concepción, Capital
Inmobiliaria · matrícula comprobada
[ Escribirle a la inmobiliaria ] → ola5-contactoinmueble
110 m²
Terreno
220 m²
sí, una
unos 35 años
Construcción
dice que es sismorresistente
Calle pavimentada
Cuánto es
Precio
USD 78.000
Papeles
dice que tiene escritura
Apta para crédito
sí, según quien publica
Honorarios de la inmobiliaria
pedíselos por escrito
Otros gastos
escribanía e impuestos
Inmobiliaria
Inmobiliaria de ejemplo
Responde
Corredora de ejemplo
Matrícula
[número], comprobada
La matrícula la da el Colegio de Corredores Inmobiliarios de San Juan. Comprobamos que exista y que esté al día.

(por unos meses)
Por unos meses colgado hoy
Un ambiente amoblado
$ 380.000 por mes
Cerca de la Facultad de Ingeniería, Capital
34 m²
Entran
2 personas
Amoblado
sí, con cocina equipada
Ropa de cama
Desde y hasta
de marzo a julio
Internet incluida
Aire acondicionado
$ 380.000 por mes
incluidas
Para qué
estudio o trabajo
Mínimo
medio mes
¿Es para vacaciones?
Las casas para turismo van en otra sección: antes de ofrecerse tienen que estar inscriptas y habilitadas.
[ Ver dónde quedarse ] → ola5-alojamientos

(al tocar «Guardar el aviso»)
✓ Guardado. Te avisamos si cambia el precio o lo descuelgan.
```

#### 281 · Ponerse de acuerdo

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-contactoinmueble) · `ola5-contactoinmueble`

**Para qué:** que las dos partes arreglen la visita y sigan por su cuenta.

**Se entra desde:** Un aviso y los avisos de «Buscan».

**Cómo se comporta:**

- Se escribe para ir a verlo, preguntar o hacer una propuesta. Sin teléfonos ni correos en el mensaje.
- Los teléfonos se ven recién cuando los dos dicen que sí.
- La lista para la visita queda en el teléfono.
- «Nos pusimos de acuerdo»: el aviso se descuelga cuando la otra parte también lo confirma.

**Aceptación:** no se guardan el contrato ni el precio acordado. La plataforma no interviene en el trato.

**Textos, en orden:**

```text
[ ‹ El aviso ] → ola5-inmueble
Escribirle
Departamento de dos dormitorios · Desamparados
¿Qué querés?
[ Ir a verlo | Preguntar algo | Hacer una propuesta ] (se elige)
¿Qué días podés? Elegí más de uno
[ Jueves | Viernes | Sábado | Domingo ] (se elige)
¿A qué hora?
[ A la mañana | A la siesta | A la tarde ] (se elige)
Tu mensaje
(campo: Ej.: somos tres y buscamos desde febrero)
Sin teléfonos ni correos: se pasan después, si los dos quieren.
No hace falta que cuentes
Nadie te puede pedir acá tu religión, tu origen, tu salud, tu orientación, si estás embarazada ni cuántos hijos tenés. Si pasa, avisanos.
[ Mandar ]

(mandado)
Mandado
✓ Mandado.
Querés ir a verlo: sábado.
Te avisamos cuando conteste. Tu teléfono todavía no lo ve.
[ Retirar el mensaje ]

(cuando contestó)
La visita
Te contestó
«Dale, el sábado a las 10 está bien. Te espero en la puerta.»
Día
sábado 9
Hora
(tabla o grilla: 10)
Dónde
te la pasa por teléfono
¿Se pasan los teléfonos?
Se ven recién cuando los dos dicen que sí. Desde ahí siguen por su cuenta.
[ Sí, pasarnos los teléfonos ]
[ Todavía no ]
Para llevar a la visita
Tu lista. Queda solo en este teléfono.
[ Abrir las canillas y la ducha | Mirar humedad y grietas | Probar luces y enchufes | Preguntar quién paga cada impuesto | Pedir el informe del Registro | Ir también de noche ] (se elige)
Esto es una cartelera
Acá se cuelgan avisos. El trato lo hacen ustedes: no mostramos la casa, no negociamos, no cobramos comisión ni recibimos señas.
[ Nos pusimos de acuerdo ]
[ No era para mí ]

(cuando hay acuerdo)
Listo
✓ Qué bueno.
El aviso se descuelga cuando quien lo publicó también lo confirma.
[ Volver a la cartelera ] → ola5-inmuebles
Para que quede firme
Hagan el contrato por escrito y lean todo antes de firmar.
Pidan recibo de cada pago.
En una compra, la escritura la hace una escribanía.
No guardamos el contrato ni el precio que acordaron.

(al tocar «Mandar»)
Elegí al menos un día.
```

#### 282 · Colgar un aviso

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-publicarinmueble) · `ola5-publicarinmueble`

**Para qué:** publicar lo que se ofrece o lo que se busca.

**Se entra desde:** Cartelera de inmuebles.

**Cómo se comporta:**

- Quién sos: «Es mío» (identidad comprobada y una boleta), «Soy inmobiliaria» (matrícula comprobada antes del primer aviso) o «Es de otra persona», que no puede seguir.
- Una condición que discrimina no se cuelga, y se explica por qué (ley 23.592).
- «Por unos meses» pregunta si es para turismo y lleva a «Sumar mi alojamiento».
- Las fotos van por ambiente, hasta 12.

**Aceptación:** es gratis, dura 30 días y se avisa antes de que venza. Quien publica declara que es suyo o que tiene el encargo por escrito.

**Textos, en orden:**

```text
[ ‹ Cartelera de inmuebles ] → ola5-inmuebles
Colgar un aviso
En la cartelera de inmuebles
[ Ofrezco | Busco ] (se elige)
¿Para qué?
[ Alquilarlo | Venderlo | Por unos meses ] (se elige)
¿Quién sos?
[ Es mío Comprobamos tu identidad y te pedimos una boleta | Soy inmobiliaria Con matrícula de San Juan | Es de otra persona Me pidió que lo publique ] (se elige)

(al elegir «Es mío»)
¿Qué es?
[ Casa | Departamento | Terreno | Local | Finca ] (se elige)
¿Dónde?
Departamento
[ Capital | Rawson | Rivadavia | Chimbas | Otro ] (se elige)
Distrito
[ Centro | Concepción | Desamparados | Trinidad ] (se elige)
En el aviso se ve la zona, nunca la calle y el número.
Cómo es
Metros cubiertos
(campo: 68)
Dormitorios
(campo: 2)
Tiene
[ Acepta mascotas | Con cochera | Cerca del colectivo | Entrada sin escalones | Patio | Balcón ] (se elige)
Servicios
[ Agua | Cloacas | Luz | Gas natural | Internet ] (se elige)
Moneda
[ $ | USD ] (se elige)
Precio por mes
(campo: 420000)
Contalo en pocas líneas
(campo: Ej.: luminoso, a una cuadra del colectivo)
Hasta 600 letras. Sin teléfonos ni direcciones.
Fotos
Hasta 12. Con fotos de cada ambiente te escriben menos personas por curiosidad.
[ El frente | Estar | Cocina | Dormitorio | Baño | Patio o vista ] (se elige)
Ordená antes: que no se vean cosas de valor, papeles, personas ni la numeración. Les sacamos la ubicación solas.
( ) (casilla)
Es mío, o soy uno de los dueños y los demás están de acuerdo
[ Colgar el aviso ]
Gratis, por 30 días. Te avisamos antes para renovarlo.

(al elegir «Soy inmobiliaria»)
Número de matrícula
(campo: )
La comprobamos antes de colgar el primer aviso.
Precio
(campo: 78000)
El dueño me lo encargó por escrito

(al elegir «Es de otra persona»)
Así no se puede colgar
En San Juan, acercar a dos partes y cobrar por eso lo hace quien tiene matrícula. Puede colgarlo el dueño o una inmobiliaria matriculada.

(en «Busco»)
Contá qué buscás y te escribe quien lo tiene.
[ Alquilar | Comprar ] (se elige)
Hasta cuánto por mes
(campo: Ej.: somos cuatro y un perro, desde febrero)
Lo que digo es cierto

(si el texto discrimina)
Esa condición discrimina y no la podemos colgar (ley 23.592). Contá cómo es el lugar, no quién puede vivir ahí.

(al tocar «Por unos meses»)
¿Es para turismo?
Una casa para vacaciones se carga en «Dónde quedarse», con su inscripción y su habilitación.
[ Sumar mi alojamiento ] → ola5-alojasumar
```

### Turismo (paquete 5.29)

#### 283 · Turismo

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-turismo) · `ola5-turismo`

**Para qué:** elegir dónde quedarse, un circuito o quién acompaña.

**Se entra desde:** Mercado («Vidrieras especiales») y las otras dos vidrieras.

**Cómo se comporta:**

- Cuatro puertas: Dónde quedarse (las pantallas de alojamiento ya aprobadas), Circuitos, Guías y salidas, y Mi viaje.
- Filtros: tiempo, qué te gusta, zona, cómo te movés, cuánto querés caminar y qué tenga.
- Cada circuito dice cuántos días lleva, con qué se llega, cuánto se camina, cuándo conviene y quién lo armó.
- «Antes de salir» manda a la fuente oficial: la plataforma no informa el estado de las rutas.

**Aceptación:** los alojamientos que aparecen son solo los habilitados, como en sus fichas.

**Textos, en orden:**

```text
San Juan para recorrer
Dónde quedarse, circuitos y quién te acompaña.
[ ‹ Mercado ] → ola5-mercado
[ Dónde quedarse Solo lo habilitado ] → ola5-alojamientos
[ Circuitos De un día o varios ] → #circuitos
[ Guías y salidas Con su registro ] → ola5-oficios
[ Mi viaje Armalo a tu gusto ] → ola5-miruta
Circuitos
¿Cuánto tiempo tenés?
[ Lo que sea | Un día | 2 o 3 días | Una semana ] (se elige)
¿Qué te gusta?
[ Montaña y agua | Cielo de noche | Bodegas y comida | Historia y artesanos ] (se elige)
[ Más filtros ]
3 circuitos
[ Agua y viento en Iglesia Rodeo, Las Flores y Pismanta 2 días Cualquier auto Casi sin caminar Con o sin guía · Mejor de octubre a marzo Lo armó: Municipio de ejemplo ] → ola5-circuito
[ Noches de Calingasta Barreal, El Leoncito y Tamberías 2 días Cualquier auto Con caminata corta Guía para la noche · Todo el año Lo armó: Guía de ejemplo ] → ola5-circuito
[ Viñas y olivos cerca de la ciudad Pocito, Rawson y Zonda Un día Auto o bici Casi sin caminar Sin guía · Mejor de febrero a mayo Lo armó: Cooperativa de ejemplo ] → ola5-circuito
Antes de salir
El estado de las rutas, el viento Zonda y los permisos cambian en el día. Miralo siempre en la fuente oficial.
[ Lo que avisaron los vecinos Cortes y problemas en el camino ] → ola2-mapa
¿Trabajás con el turismo?
Guías, alojamientos, comedores y municipios publican gratis. Con su inscripción en Turismo cuando la ley la pide.
[ Sumar mi alojamiento ] → ola5-alojasumar
[ Publicar una salida o un circuito ] → ola5-ofertatipo
Las otras vidrieras
[ Ropa, calzado y deporte Por talle, medida y color ] → ola5-ropa
[ Cartelera de inmuebles Comprar, alquilar o por unos meses ] → ola5-inmuebles

(con filtros)
1 circuito

(sin circuitos)
Ningún circuito
No hay circuitos con eso
[ Sacar los filtros ]
[ Armar el mío ] → ola5-miruta

(al tocar «Más filtros»)
[ Cerrar los filtros ]
Zona
[ Todo San Juan | Iglesia | Calingasta | Cerca de la ciudad ] (se elige)
¿Cómo te movés?
[ En auto | En camioneta 4x4 | En bici | En colectivo ] (se elige)
¿Cuánto querés caminar?
[ Me da igual | Casi nada | Un par de horas | Mucho ] (se elige)
Que tenga
[ Apto para silla de ruedas | Con chicos | Con mascotas | Baños en el camino ] (se elige)
Lo de la silla de ruedas lo declara quien arma el circuito y lo puede corregir cualquiera que haya ido.
```

#### 284 · Un circuito

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-circuito) · `ola5-circuito`

**Para qué:** recorrer un circuito parada por parada, con los tiempos y lo que hay que saber.

**Se entra desde:** Turismo.

**Cómo se comporta:**

- Por día: cada parada con cuánto lleva y el viaje hasta la siguiente. Se suma o se saca de «Mi viaje».
- «Cuándo ir» marca los meses, y lo dice también en texto.
- «Qué saber»: camino, combustible, señal, baños, silla de ruedas, chicos y entrada.
- «Con guía» muestra la inscripción comprobada, el cupo, el precio y qué incluye.
- «¿Lo hiciste?» sirve para avisar qué cambió. Sin estrellas ni puntajes.

**Aceptación:** dice quién lo armó y cuándo se revisó. Una salida de aventura se publica solo con inscripción, seguro y primeros auxilios al día.

**Textos, en orden:**

```text
[ ‹ Turismo ] → ola5-turismo
Agua y viento en Iglesia
Lo armó: Municipio de ejemplo · revisado en diciembre
2 días
Cualquier auto
Casi sin caminar
Con o sin guía
[ Día 1 | Día 2 ] (se elige)
Rodeo
Llegada y mate frente al agua.
Calculá 1 hora
[ En mi viaje ] (se elige)
25 min de viaje
Dique Cuesta del Viento
Para mirar o aprender a navegar con viento. El viento suele levantarse a la tarde.
Calculá 3 horas
[ En mi viaje ] (se elige)
15 min de viaje
Comedor de ejemplo
Cordero, empanadas y pan de horno. Abre de miércoles a domingo.
Calculá 1 hora y media
[ Ver el comercio ] → ola5-comercio
[ En mi viaje ] (se elige)
Dormir en Rodeo
Tres alojamientos habilitados en la plataforma.
Para pasar la noche
[ Ver dónde quedarse ] → ola5-alojamientos
[ En mi viaje ] (se elige)
Fotos
hasta 12
Foto 1
El dique desde el mirador.
Foto 2
El camino, para que sepas cómo es.
Foto 3
El comedor.
Foto 4
Un telar en Las Flores.
Video, más adelante
El viento en el agua, en 30 segundos.
[ Guardar el circuito entero ]
Cuándo ir
(tabla o grilla: E · F · M · A · M …)
En invierno hace mucho frío y puede haber nieve en los caminos altos.
Qué saber
Dónde empieza
Rodeo, Iglesia
Camino
asfalto, y ripio en partes
Combustible
en Rodeo
Señal de teléfono
en los pueblos
Baños
en 3 de las 6 paradas
Silla de ruedas
en 2 de las 6 paradas
Con chicos
sí
Entrada
no se paga
Qué llevar
Agua, abrigo aunque sea verano y protector solar.
Efectivo: no en todos lados hay señal para pagar.
El mapa guardado en el teléfono.
Con guía
Guía de ejemplo
Inscripción en el Registro de Guías: comprobada
Salida
medio día en el agua
Hasta
6 personas
Precio
$ 35.000 por persona
Incluye
equipo y seguro
Una salida de aventura se publica solo con inscripción, seguro y primeros auxilios al día: lo pide la ley provincial.
[ Pedirle una salida ] → ola5-turno
Cuidar el lugar
Volvé con tu basura.
No saques piedras, fósiles ni plantas.
Pedí permiso antes de entrar a un campo o sacar una foto a alguien.
¿Lo hiciste?
Contá si algo cambió: un camino cortado, un lugar cerrado. Sin estrellas ni puntajes.
[ Avisar qué cambió ] → ola2-denunciar

(en el día 2)
30 min de viaje
Las Flores
Telares y dulces, en los talleres de quienes los hacen.
Calculá 2 horas
10 min de viaje
Pismanta
Aguas termales. Consultá antes si está abierto.
Calculá 2 horas

(al tocar «En mi viaje»)
[ Sumar a mi viaje ] (se elige)
[ Guardar 5 paradas ]

(al tocar «Guardar el circuito entero»)
✓ Está en tu viaje. También lo ves sin señal.
[ Ver mi viaje ] → ola5-miruta
```

#### 285 · Mi viaje

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-miruta) · `ola5-miruta`

**Para qué:** armar el viaje día por día.

**Se entra desde:** Turismo y Un circuito.

**Cómo se comporta:**

- De 1 a 10 días. Las paradas se mueven con las flechas, también de un día a otro.
- Un día que no es el último y no tiene dónde dormir ofrece «Buscar dónde dormir».
- «Pasárselo a alguien» copia un enlace que muestra las paradas, sin decir quién es ni cuándo viaja.

**Aceptación:** queda en el teléfono y se ve sin señal.

**Textos, en orden:**

```text
[ ‹ Turismo ] → ola5-turismo
Mi viaje
6 paradas en 2 días
¿Cuántos días?
(tabla o grilla: [ – ] · 2)
[ + ]
Día 1
4 paradas
Rodeo
[ Sacar ]
[ ↑ ]
[ ↓ ]
Dique Cuesta del Viento
[ Sacar ]
[ ↑ ]
[ ↓ ]
Comedor de ejemplo
[ Sacar ]
[ ↑ ]
[ ↓ ]
Dormir en Rodeo
[ Sacar ]
[ ↑ ]
[ ↓ ]
Día 2
2 paradas
Las Flores
[ Sacar ]
[ ↑ ]
[ ↓ ]
Pismanta
[ Sacar ]
[ ↑ ]
[ ↓ ]
Sumar algo
[ + Mirador de ejemplo | + Museo de ejemplo | + Taller de telar de ejemplo ] (se elige)
Son lugares cerca de los que ya elegiste.
Mi lista antes de salir
[ Mirar el estado de la ruta | Cargar combustible | Guardar el mapa en el teléfono | Avisarle a alguien por dónde voy ] (se elige)
[ Pasárselo a alguien ]
Tu viaje queda en este teléfono y se ve sin señal. Nadie sabe cuándo te vas de tu casa.

(vacío)
Armalo a tu gusto
Todavía está vacío
Sumá paradas desde un circuito o empezá con uno armado.
[ Ver un circuito ] → ola5-circuito
[ Empezar con el de Iglesia ]

(al tocar «+»)
[ Buscar dónde dormir ] → ola5-alojamientos
Día 3
libre
Día libre. Pasá una parada con las flechas.

(al tocar «+ Mirador de ejemplo»)
Mirador de ejemplo

(al tocar «+ Museo de ejemplo»)
Museo de ejemplo

(al tocar «+ Taller de telar de ejemplo»)
Taller de telar de ejemplo

(al tocar «Pasárselo a alguien»)
✓ Copiamos el enlace. Muestra las paradas, no quién sos ni cuándo viajás.
```

## 5. Cambios en pantallas que ya estaban

- `ola5-mercado`: sección «Vidrieras especiales», con las tres. Cada una aparece cuando su paquete se fusiona.
- `ola5-ofertatipo` y `ola5-misofertas`: en los rubros de ropa y calzado llevan a «Cargar una prenda». No está dibujado: se suma al programar el 5.27.
- `ola5-comercio`: una oferta con talles abre «Una prenda». Tampoco está dibujado.

## 6. Comprobación

Las 10 pantallas nuevas y Mercado se revisaron a 390 píxeles de ancho, en su estado inicial y con cada atajo: nada se sale de costado, el texto tiene un contraste de 6,7 a 1 o más sobre fondo liso y los botones miden 44 píxeles o más. La casilla de «Colgar un aviso» es más chica, pero se toca todo su renglón. Ninguna se pisa en el lienzo (394 pantallas). El foco y el orden del teclado se comprueban al programar.
