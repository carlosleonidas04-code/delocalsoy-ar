# Fichas de pantallas: el almacén digital, las vidrieras por rubro y la gestión del comercio

Estado: RATIFICADAS por la DH el 1-ene-2027 (PR #1230). Dibujadas ese mismo día a su pedido, con su visto bueno a las 19:32. Nada de esto está programado. Paquetes 5.30, 5.31 y 5.32.

Lienzo: https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP (versión 1798841201-61e3). Cada dibujo se abre con `#artboard-<nombre>`. Los precios, comercios y productos de los dibujos son de ejemplo. El precio sin impuestos nacionales está calculado con IVA del 21 % para todos: al programarlo sale de lo que cargó cada comercio.

## 1. De dónde sale

Cuatro mensajes de la DH del 1-ene-2027, entre las 13:41 y las 13:49:

- «Un grupo de pantallas tipo almacén, en donde uno ingrese y entre al polirubro de ese establecimiento digital», con su vidriera, la elección optimizada entre oferente y demandante, seguridad, stock, precios y transparencia, ligado a «Mi compra».
- «Vidriedras específicas como ferretería, panadería, carnicería, verdulera, heladería, cafeterías, florería, vinoteca, libreria, kiosko, etc», con «las cargas específicas» de su rubro y facilitando precio y cantidad.
- «Facilitar al comerciante la administración logística y stock» para hacer más eficientes sus ventas.
- «Si organicemos de la manera que mejor queda en la arquitectura de la plataforma.» Se leyó como el orden de los paquetes. No se leyó como permiso para sumar rubros nuevos.

**Cómo se leyó «que pueda regularse con seguridad»:** como reglas claras y a la vista para las dos partes (qué se puede vender, qué precio se cobra, qué pasa si falta algo). La plataforma no fija ni controla precios.

### Lo que ya estaba dibujado y no se repite

El [tablero del negocio y el stock](FICHAS_PANTALLAS_COMERCIO_ABIERTO.md) ya tienen: Mi día y la caja, Mi stock, Stock de un producto, Contar todo de nuevo, Qué reponer, Movimientos, No alcanza, zonas y horarios de entrega, Armar la salida, Rendir el reparto y Mi equipo. Estas fichas suman solo lo que faltaba alrededor de eso: preparar varios pedidos juntos, calcular lo de mañana, anotar la mercadería que entra con su costo y mover lo que se pasa.

## 2. Reglas propuestas por el diseño

Se ratifican con este PR. Ninguna cambia una regla firmada. Si alguna se lee distinto que el ADR-095, manda el ADR-095.

1. **D-AL-1.** El almacén es la misma ficha del comercio con otra forma, no otro negocio. Se usa cuando el comercio vende cosas de varios rubros. Las góndolas son sus secciones (hasta 8), ordenadas por él. Ese orden vale solo adentro de su almacén: en el mercado nadie aparece antes por pagar.
2. **D-AL-2.** La lista escrita se lee en el teléfono de quien compra. El comercio no la ve ni se guarda lo que no se encontró, salvo que la persona toque «Avisar que hace falta».
3. **D-AL-3.** Un cambio por falta se hace solo si quien compra eligió antes ese reemplazo, con el producto y el precio a la vista. Si no eligió, o eligió «Preguntarme», le preguntan y el pedido espera su respuesta: sin respuesta no se cambia ni se saca nada (D-MA-29). Lo que paga nunca sube respecto de lo que confirmó. Un reemplazo más caro va solo si el comercio cobra lo mismo; si no, le preguntan.
4. **D-AL-4.** Lo que se vende por peso se pesa al preparar. Si da menos, se paga menos. Si da más, se cobra lo confirmado.
5. **D-AL-5.** «Precios a la vista» muestra qué precio cambió, cuándo y cuánto, de los últimos 90 días. Se anota solo. No compara comercios ni dice si un precio es justo.
6. **D-AL-6.** La plataforma hace la cuenta por kilo, litro, metro o unidad con lo que cargó el comercio. Puede decir que un tamaño sale menos por kilo. No dice cuál conviene ni recomienda un comercio.
7. **D-AL-7.** Cambiar precios de a muchos: hasta 50 % por vez, con cada precio a la vista antes de confirmar. Los que están en promoción no cambian y los pedidos aceptados conservan su precio.
8. **D-AL-8.** La lista común de productos trae nombre, tamaño y góndola. No trae precios ni marcas sugeridas. Del código de barras se lee el número y no se guarda ninguna imagen.
9. **D-AL-9.** Lo que el comercio pagó y lo que gana lo ven solo el titular y quien él elija. El porcentaje de ganancia es suyo: la plataforma no lo sugiere.
10. **D-AL-10.** «Por personas» y «por metros a pintar» son guías, se redondean para arriba y se pueden cambiar. Las cantidades por persona de cada rubro se acuerdan antes de programarlas: las del dibujo son de ejemplo.
11. **D-AL-11.** Lo vencido no se vende ni se regala. Para dar va solo la comida cerrada en su envase y sin vencer, igual que en «Dar y reusar».
12. **D-AL-12.** Donde se puede agregar a la lista, pedir o sacar turno, se ven el precio final y, debajo, el precio sin impuestos nacionales; y el precio por kilo, litro o metro cuando se vende por peso o medida o viene envasado (D-MA-16).

## 3. Qué rubros ya decidió la DH y cuál espera

| Qué | Cómo está | Qué sigue |
|---|---|---|
| Florería | Entra. La DH contestó «Los seis» el 1-ene-2027 (D-MA-37, escrita en el PR #1228) | Su código en la taxonomía y en `mercadoApertura.ts` |
| Kiosco | Entra, sin alcohol ni tabaco (la misma respuesta y D-MA-31) | Lo mismo. La comida que venda pide la habilitación comprobada, como en cualquier comercio |
| Vinoteca | El alcohol espera (D-MA-37) | Que siga esperando la respuesta del abogado. Mientras tanto figura en la guía, sin precios ni pedidos |

El dibujo 306 queda como propuesta. **No se programa hasta que conteste el abogado y la DH decida.** Sumar un rubro no da por aprobadas sus pantallas: se aprueban con este PR.

## 4. Lo que piden al servidor

- **Almacén (5.30):** ofertas de un comercio agrupadas por sección, con tamaño y unidad para la cuenta por kilo o litro; historial público de precios por oferta, sin decir quién lo cambió; carga y cambio de precios en tanda, cada uno con el mismo control que una oferta suelta (5.13 y `lib/comidaHabilitada.ts`); una lista común de productos; el reemplazo elegido por renglón de pedido.
- **Rubros (5.31):** preguntas propias de cada rubro dentro de `detalle`, con un esquema por rubro, como en la ropa (5.27). Cantidad mínima y salto («de a 100 gramos», «de a un cuarto»). Opciones que quien compra elige (corte, sabores, hora), que viajan con el renglón del pedido. Cada rubro sale solo si `mercadoApertura.ts` lo tiene abierto. **Falta antes:** ferretería, florería y kiosco están en la D-MA-37 pero no tienen código en la taxonomía (`packages/contracts/src/directoryTaxonomy.ts`) ni en `mercadoApertura.ts`. Panadería, carnicería, verdulería y heladería tampoco tienen código propio: hoy entran en «Almacén y despensa» o en comida en general.
- **Precio (5.30 y 5.31):** cada oferta que se puede pedir devuelve el precio final, el precio sin impuestos nacionales y, si corresponde, el precio por kilo, litro o metro. Si falta alguno, no se publica (D-MA-16).
- **Lo escrito en una tarjeta (304):** viaja con el pedido, lo ve solo el comercio y se borra a los 15 días de la entrega, junto con la dirección (D-MA-12 y D-MA-23).
- **Gestión (5.32):** peso real por renglón; entrada de mercadería con costo, aparte de lo público; fecha de vencimiento por entrada; ventas del mismo día en las últimas 4 semanas.
- **Nunca:** la lista escrita de quien compra, el costo o la ganancia de un comercio en una respuesta pública, ni cuántos quedan: quien compra lee «Hay», «Quedan pocos», «A pedido» u «Hoy no hay» (D-MA-14).

## 5. En qué orden se programa

Acordado con el hilo que programa el mercado. No mueve nada de lo que está en curso.

| Cuándo | Qué | Pantallas |
|---|---|---|
| Con el 5.8 terminado | Cargar según el rubro, cargar de a muchos, cambiar precios y mis góndolas | 293, 294, 295, 307 |
| Con el 5.10 | El almacén, comparar, traer la lista, precios a la vista y las vidrieras por rubro | 288 a 290, 292, 296 a 305 |
| Con el 5.11 y el 5.17 | Si falta algo y preparar los pedidos | 291, 308 |
| Con el 5.18 | Para mañana, entró mercadería y lo que se pasa | 309 a 311 |
| Cuando conteste el abogado y la DH decida | Vinoteca | 306 |

El 5.18 queda donde está, después de abrir. Hasta entonces «La pasada del día» mantiene al día lo que hay sin contar unidades. Si la DH quiere el stock antes, se adelanta sin rehacer nada de esto.

## 6. Pantallas nuevas

### El almacén, para quien compra (paquete 5.30)

#### 288 · Un almacén

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-almacen) · `ola5-almacen`

**Para qué:** entrar a un negocio que vende de todo y encontrar lo que hace falta sin dar vueltas.

**Se entra desde:** Mercado, Las vidrieras y la ficha del comercio.

**Cómo se comporta:**

- Arriba, la vidriera del comercio: nombre, lugar, si está abierto y lo que cuenta.
- Góndolas con el precio y, debajo, cuánto sale por kilo, litro o unidad y el precio sin impuestos nacionales (D-AL-12). «Agregar» pasa a − y + sin salir de la góndola.
- Buscar adentro: si no hay, ofrece buscarlo en otros comercios o «Avisar que hace falta». Si no se puede vender por acá, lo dice.
- Cerrado: se puede armar la lista y dice cuándo la preparan.
- La suma queda siempre a la vista, con «Si falta algo» y «Ver mi lista».

**Aceptación:** nunca se ve cuántos quedan. Agregar no es pedir: el pedido se hace desde Mi lista.

**Textos, en orden:**

```text
Almacén de ejemplo
Centro, Capital · de todo un poco
Abierto hasta las 13:30 · Pedí o pasá
Dice el comercio: llegó yerba y hay dulce de membrillo casero.
[ Datos de quien vende ] → ola5-quienvende
[ Precios a la vista ] → ola5-preciosclaros
[ Traer mi lista escrita ] → ola5-almacenlista
Buscar en este almacén
(campo: Ej.: yerba, foco, cuaderno)
Las góndolas
[ Almacén | Fresco | Limpieza | Ferretería | Librería | Costura ] (se elige)
Almacén
[ Comparar ] → ola5-gondola
(producto) $ 2.900 · $ 5.800 el kilo · $ 2.397 sin impuestos nacionales · Yerba · 500 gramos · Hay · [ Agregar ]
(producto) $ 5.400 · $ 5.400 el kilo · $ 4.463 sin impuestos nacionales · Yerba · 1 kilo · Hay · [ − ] · 1 · [ + ]
(producto) $ 1.400 · $ 1.400 el kilo · $ 1.157 sin impuestos nacionales · Azúcar · 1 kilo · Hay · [ Agregar ]
(siguen los demás productos, con el mismo formato)
Fresco
[ Comparar ] → ola5-gondola
Limpieza
[ Comparar ] → ola5-gondola
Ferretería
[ Comparar ] → ola5-gondola
Librería
[ Comparar ] → ola5-gondola
Costura
[ Comparar ] → ola5-gondola
Mi lista en este almacén: 3 cosas
$ 9.200
[ Seguir con mi lista ] → ola5-sifalta
Lo que no vas a encontrar
Bebidas con alcohol, cigarrillos y medicamentos no se venden por acá, aunque estén en el local.
[ Qué no se vende y por qué ] → ola5-comofunciona
[ Cómo atiende y quién vende Horarios, envío, preguntas y cómo salió ] → ola5-comercio
[ Seguir este almacén Te avisa de sus promociones ] → ola5-sigo
El orden de las góndolas lo elige el comercio. Nadie le paga por poner algo adelante.

(Cerrado)
El almacén está cerrado
Podés mirar y armar tu lista. Si pedís ahora, lo preparan desde mañana a las 9.

(Buscar yerba)
2 cosas con «yerba»

(Buscar pilas)
Acá no hay «pilas»
[ Buscarlo en otros comercios ] → ola5-comercios
[ Avisar que hace falta ] → ola5-oportunidades

(Buscar vino)
No se vende por acá
Eso no se vende por la plataforma: ni alcohol, ni tabaco, ni medicamentos.
```

#### 289 · Comparar en una góndola

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-gondola) · `ola5-gondola`

**Para qué:** ver el mismo producto en todos sus tamaños y cuánto sale cada uno por kilo o litro.

**Se entra desde:** Un almacén («Comparar»).

**Cómo se comporta:**

- Cada producto junta sus tamaños y dice la diferencia en pesos: «El de 1 kilo sale $ 400 menos por kilo».
- Cada tamaño muestra los dos precios, porque desde acá se agrega a la lista (D-AL-12).
- Filtros: hoy hay, en promoción, hecho en San Juan.
- Sin resultados ofrece sacar los filtros.

**Aceptación:** compara tamaños de un mismo comercio, nunca comercios entre sí (D-AL-6).

**Textos, en orden:**

```text
[ ‹ Al almacén ] → ola5-almacen
Comparar
Almacén de ejemplo. El mismo producto, en todos sus tamaños.
¿Qué góndola?
[ Almacén | Fresco | Limpieza | Ferretería | Librería | Costura ] (se elige)
Mostrar solo
[ Hoy hay | En promoción | Hecho en San Juan ] (se elige)
Yerba
El de 1 kilo sale $ 400 menos por kilo.
500 gramos
(producto) $ 2.900 · $ 5.800 el kilo · Hay · $ 2.397 sin impuestos nacionales · [ Agregar ]
1 kilo
(producto) $ 5.400 · $ 5.400 el kilo · Hay · $ 4.463 sin impuestos nacionales · [ − ] · 1 · [ + ]
Azúcar
Un solo tamaño.
1 kilo
(producto) $ 1.400 · $ 1.400 el kilo · Hay · $ 1.157 sin impuestos nacionales · [ Agregar ]
Harina común
Un solo tamaño.
1 kilo
(siguen los demás productos, con el mismo formato)
Arroz
El de 1 kilo sale $ 300 menos por kilo.
500 gramos
1 kilo
Aceite de girasol
El de 1,5 litros sale $ 300 menos por litro.
900 mililitros
1,5 litros
Tomate triturado
Un solo tamaño. Hecho en San Juan, según el comercio.
500 gramos
Dulce de membrillo
Un solo tamaño. Hecho en San Juan, según el comercio.
500 gramos
La cuenta por kilo, litro, metro o unidad la hace la plataforma con lo que cargó el comercio.
Mi lista en este almacén: 3 cosas
$ 9.200
[ Seguir con mi lista ] → ola5-sifalta

(Limpieza)
Lavandina
El de 2 litros sale $ 150 menos por litro.
1 litro
$ 1.300 el litro
2 litros
$ 1.150 el litro
Detergente
750 mililitros
$ 2.100
$ 2.800 el litro
$ 1.736 sin impuestos nacionales
Jabón blanco
1 pan
$ 900
cada uno
$ 744 sin impuestos nacionales
Papel higiénico
El de 12 rollos sale $ 75 menos por rollo.
4 rollos
$ 2.600
$ 650 el rollo
$ 2.149 sin impuestos nacionales
12 rollos
$ 6.900
$ 575 el rollo
$ 5.702 sin impuestos nacionales

(Sin resultados)
No hay nada con eso en esta góndola
[ Sacar los filtros ]
```

#### 290 · Traer mi lista

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-almacenlista) · `ola5-almacenlista`

**Para qué:** escribir la compra como en un papel y ver qué hay, a qué precio.

**Se entra desde:** Un almacén («Traer mi lista escrita») y Librería («Traer la lista de la escuela»).

**Cómo se comporta:**

- Una cosa por renglón. Entiende la cantidad adelante («2 leche», «1 docena de huevos»).
- Si hay varios tamaños, se elige ahí mismo. Lo que no hay y lo que no se vende por acá queda separado, con su motivo.
- La suma se ve también sin impuestos nacionales.
- Nada se agrega hasta que la persona lo confirma.

**Aceptación:** la lista no sale del teléfono (D-AL-2).

**Textos, en orden:**

```text
[ ‹ Al almacén ] → ola5-almacen
Traer mi lista
Escribila como la escribirías en un papel. Te decimos qué hay y a qué precio.
Una cosa por renglón
(campo: yerba / 2 leche / azúcar / 1 docena de huevos / lavandina / foco / pan / pilas / vino)
Podés poner la cantidad adelante: «2 leche». La lista se lee en tu teléfono. El almacén no la ve.
[ Ver qué hay ]

(Con respuesta)
Hay 6 de 9
Pusiste «yerba»
Yerba, 500 gramos
Hay
$ 2.900
[ 500 gramos · $ 2.900 | 1 kilo · $ 5.400 ] (se elige)
Pusiste «2 leche»
2 × Leche, 1 litro
Hay
$ 3.800
Pusiste «azúcar»
Azúcar, 1 kilo
Hay
$ 1.400
Pusiste «1 docena de huevos»
Huevos, 12 unidades
Hay
$ 3.900
Pusiste «lavandina»
Lavandina, 1 litro
Hay
$ 1.300
[ 1 litro · $ 1.300 | 2 litros · $ 2.300 ] (se elige)
Pusiste «foco»
Foco LED, 9 watts
Hay
$ 2.200
Suma
$ 15.500
$ 12.810 sin impuestos nacionales
Lo que acá no hay
pan
Hoy no hay.
pilas
Este almacén no lo tiene cargado.
vino
No se vende por la plataforma.
[ Buscarlo en otros comercios ] → ola5-comercios
[ Avisar que hace falta ] → ola5-oportunidades
[ Pasar todo a mi lista ]
[ Corregir lo que escribí ]

(Una lista que no entiende)
De esto no hay nada acá
$ 0
$ 0 sin impuestos nacionales
lo de siempre
```

#### 291 · Si falta algo

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-sifalta) · `ola5-sifalta`

**Para qué:** decidir de antemano qué pasa si algo se terminó.

**Se entra desde:** Un almacén y Mi lista.

**Cómo se comporta:**

- Tres opciones para todo el pedido o para cada cosa: uno parecido, sacarlo, preguntarme. Arranca en «Preguntarme».
- «Uno parecido» pide marcar cuál se acepta, con su precio. Sin marcarlo no deja guardar.
- «Preguntarme» quiere decir que el pedido espera la respuesta. Si no contesta, nadie cambia ni saca nada.
- Si el parecido cuesta más y el comercio no cobra lo mismo, también se pregunta.
- Muestra lo máximo que se va a pagar, sin el envío.

**Aceptación:** el total nunca pasa de lo confirmado, y sin respuesta el pedido queda como estaba (D-AL-3, D-MA-29 y «Falta algo al preparar» del 5.17).

**Textos, en orden:**

```text
[ ‹ Al almacén ] → ola5-almacen
Si falta algo
Puede terminarse antes de que preparen tu pedido. Si decís ahora qué preferís, no te tienen que preguntar y el pedido no espera.
Para todo mi pedido
[ Uno parecido | Sacarlo | Preguntarme ] (se elige)
Después podés cambiarlo en cada cosa.
1 × Yerba, 1 kilo
Hay
$ 5.400
[ Uno parecido | Sacarlo | Preguntarme ] (se elige)
Te avisan y elegís. Hasta que contestes, tu pedido espera.
2 × Leche, 1 litro
Hay
$ 3.800
[ Sacarlo | Preguntarme ] (se elige)
No hay otro parecido en este almacén. Te avisan y elegís. Hasta que contestes, tu pedido espera.
Lo máximo que vas a pagar
$ 9.200
Sin el envío, que elegís en el paso que sigue. Si falta algo, baja. Nunca sube.
[ Guardar y ver mi lista ]
Cómo funciona
Un cambio se hace solo si lo elegiste acá, con el producto a la vista.
Si el cambio cuesta menos, pagás menos. Si cuesta más, te lo cambian solo si el almacén te cobra lo mismo; si no, te preguntan.
Lo que se vende por peso se pesa al preparar. Nunca pagás más que lo que confirmaste.
Si no elegiste nada, te preguntan. El pedido espera tu respuesta y nadie lo cambia.

(Con cosas)
2 × Queso cremoso, un cuarto kilo
$ 4.900
$ 14.100

(Sin nada)
Todavía no agregaste nada de este almacén
[ Ir a las góndolas ] → ola5-almacen

(al tocar «Uno parecido»)
¿Cuál aceptás?
Te lo cambian solo por el que marques.

(al tocar «Sacarlo»)
Lo sacan del pedido y pagás menos.
Lo sacan del pedido y pagás menos.

(al tocar «Guardar y ver mi lista»)
✓ Guardado. El almacén lo lee cuando prepara tu pedido.
[ Ir a mi lista ] → ola5-lista
[ Seguir: cómo lo recibo ] → ola5-recibir
```

#### 292 · Precios a la vista

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-preciosclaros) · `ola5-preciosclaros`

**Para qué:** ver qué precios cambiaron en ese comercio, cuándo y cuánto.

**Se entra desde:** Un almacén («Precios a la vista»).

**Cómo se comporta:**

- Resumen: cuántos subieron y cuántos bajaron este mes. Se filtra y se busca.
- Explica qué es el precio final, el precio sin impuestos nacionales y el tachado. Acá no se agrega nada a la lista: los dos precios juntos están donde se agrega.

**Aceptación:** un comercio sin cambios dice «igual», no queda vacío. No hay puntajes.

**Textos, en orden:**

```text
[ ‹ Al almacén ] → ola5-almacen
Precios a la vista
Qué cambió de precio en Almacén de ejemplo, cuándo y cuánto.
5 subieron y 2 bajaron
Este mes. Los otros 5 siguen igual.
De 12 productos de ejemplo. Los precios los pone el comercio. Se anota solo, cuando los cambia.
Mostrar
[ Todo | Subió | Bajó | Igual ] (se elige)
Buscar un producto
(campo: Ej.: aceite)
Yerba, 500 gramos
Costaba $ 2.700 hasta el 22 dic
$ 2.900
subió $ 200
Yerba, 1 kilo
Costaba $ 5.100 hasta el 22 dic
$ 5.400
subió $ 300
Azúcar, 1 kilo
Costaba $ 1.450 hasta el 15 dic
$ 1.400
bajó $ 50
Harina común, 1 kilo
Igual desde hace más de 30 días
$ 1.200
igual
Aceite de girasol, 900 mililitros
Costaba $ 2.990 hasta el 28 dic
$ 3.150
subió $ 160
Aceite de girasol, 1,5 litros
Igual desde hace más de 30 días
$ 4.800
igual
Leche, 1 litro
Costaba $ 1.800 hasta el 28 dic
$ 1.900
subió $ 100
Huevos, 12 unidades
Costaba $ 4.100 hasta el 18 dic
$ 3.900
bajó $ 200
Queso cremoso, un cuarto kilo
Igual desde hace más de 30 días
$ 2.450
igual
Lavandina, 1 litro
Igual desde hace más de 30 días
$ 1.300
igual
Papel higiénico, 4 rollos
Costaba $ 2.450 hasta el 10 dic
$ 2.600
subió $ 150
Foco LED, 9 watts
Igual desde hace más de 30 días
$ 2.200
igual
Qué dice cada precio
Es el final, en pesos, con impuestos. Donde lo agregás a tu lista, abajo va el precio sin impuestos nacionales.
Un precio tachado tiene que haber estado de verdad, y la promoción dice hasta cuándo.
El que vale es el que ves cuando confirmás. Si cambia después, a vos no te cambia.
[ Ver un producto ] → ola5-producto
¿Te cobraron otro precio?
Contalo desde tu pedido. Si todavía no compraste y el precio del local es otro, avisalo.
[ Tuve un problema ] → ola5-problema
[ Algo de esto no es así ] → ola5-producto
La plataforma no fija precios ni recomienda. Muestra los últimos 90 días.

(Sin resultados)
No hay ninguno con eso.
```

### El almacén, para quien vende (paquete 5.30)

#### 293 · Mis góndolas

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-misgondolas) · `ola5-misgondolas`

**Para qué:** tener el almacén al día en pocos minutos.

**Se entra desde:** Mis ofertas («Mis góndolas») y Mi negocio hoy.

**Cómo se comporta:**

- «La pasada del día» muestra de a uno lo que falta confirmar: Hay, Quedan pocos, Hoy no hay, Cambió el precio.
- Lo que no se confirma en 15 días sale como «Sin confirmar».
- Cada góndola dice cuántos productos tiene y cuántos están sin existencias. Se ordenan con flechas.

**Aceptación:** se puede cortar la pasada y seguir otro día sin perder lo hecho.

**Textos, en orden:**

```text
[ ‹ Mis ofertas ] → ola5-misofertas
Mis góndolas
Almacén de ejemplo · 29 productos a la vista
La pasada del día
6 productos sin confirmar. Los ves de a uno y tocás cómo está.
Lo que no confirmás en 15 días sale como «Sin confirmar».
[ Empezar la pasada ]
Lo que tengo en cada una
Almacén
10 productos · quedan pocos en 2
[ ↑ ]
[ ↓ ]
Fresco
4 productos · 1 sin existencias
[ ↑ ]
[ ↓ ]
Limpieza
6 productos · quedan pocos en 1
[ ↑ ]
[ ↓ ]
Ferretería
4 productos · 1 sin existencias
[ ↑ ]
[ ↓ ]
Librería
3 productos · quedan pocos en 1
[ ↑ ]
[ ↓ ]
Costura
2 productos
[ ↑ ]
[ ↓ ]
Este orden vale solo adentro de tu almacén.
Trabajar con muchos a la vez
[ Cargar de a muchos ] → ola5-cargarmuchos
[ Cambiar precios de a muchos ] → ola5-cambiarprecios
[ Sumar o cambiar góndolas ] → ola5-secciones
Lo que te ayuda a elegir
[ Qué piden los vecinos Lo que buscaron en Centro y no encontraron ] → ola5-piden
[ Mi stock Cuántos quedan, si querés contarlos ] → ola5-stock
[ Qué reponer Lo que se está terminando ] → ola5-reponer
[ Ver el almacén como lo ven los vecinos ] → ola5-almacen
Quien compra lee «Hay», «Quedan pocos» u «Hoy no hay». Nunca ve cuántos tenés.

(En la pasada)
2 de 6
$ 1.200
$ 1.200 el kilo
Harina común, 1 kilo
¿Cómo está hoy?
[ Hay ]
[ Quedan pocos ]
[ Hoy no hay ]
[ Cambió el precio ] → ola5-oferta
[ Seguir otro día ]

(Terminada)
✓ Listo por hoy. 6 productos confirmados, 1 sin existencias.
```

#### 294 · Cargar de a muchos

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-cargarmuchos) · `ola5-cargarmuchos`

**Para qué:** armar el almacén sin escribir producto por producto.

**Se entra desde:** Mis góndolas.

**Cómo se comporta:**

- Tres maneras: elegir de la lista común, leer códigos de barras o pegar una lista de precios.
- Una planilla de libros también entra: un renglón por libro con el ISBN, el precio y cuántos hay. El título se completa solo. Si un ISBN está mal escrito, ese renglón no entra y pide revisarlo. Cuántos hay lo ve solo el comercio.
- Después se ponen los precios. Uno muy distinto al de otros comercios lo mira una persona antes de salir.
- Al final dice cuáles salieron y cuáles no, con el motivo.

**Aceptación:** cada producto pasa los mismos controles que una oferta suelta. Un producto frenado no frena a los demás.

**Textos, en orden:**

```text
[ ‹ Mis góndolas ] → ola5-misgondolas
Cargar de a muchos
Armá tu almacén sin escribir producto por producto.
1 de 2 · Elegir
¿Cómo los cargás?
[ De la lista común | Con el código de barras | Pegar mi lista ] (se elige)
¿De qué góndola?
[ Almacén | Fresco | Limpieza | Ferretería | Librería | Costura ] (se elige)
Tocá los que vendés. El precio lo ponés en el paso que sigue.
[ Yerba 500 gramos | Yerba 1 kilo | Azúcar 1 kilo | Harina común 1 kilo | Arroz 500 gramos | Arroz 1 kilo | Aceite de girasol 900 mililitros | Aceite de girasol 1,5 litros | Tomate triturado 500 gramos | Dulce de membrillo 500 gramos ] (se elige)
[ Seguir ]
Lo que no se puede cargar
Bebidas con alcohol, tabaco, medicamentos, garrafas, agroquímicos y réplicas de marcas. Si vienen en tu lista, quedan afuera y te decimos cuáles.
La lista común trae nombre, tamaño y góndola. No trae precios: los ponés vos.

(Elegir de la lista)
[ Seguir con 2 productos ]

(Con códigos)
Apuntá al código de barras. Suena cuando lo lee y seguís con el otro.
La cámara lee solo el número. No se guarda ninguna imagen.
[ Leer un código (prototipo) ]
✓ Harina común, 1 kilo. Van 2.

(Pegar mi lista)
Pegá tu lista de precios: un producto por renglón, con el precio al final.
Tu lista
(campo: Yerba 1 kilo 5400 / Azúcar 1 kilo 1400 / Vino tinto 4200 / Foco LED 2200)
Sirve copiada de una planilla o de un mensaje.
Si son libros
Un renglón por libro: el ISBN, el precio y cuántos tenés.
El título y la editorial se completan solos. Cuántos tenés lo ves solo vos.
[ Seguir con 3 productos ]

(Poner precios)
2 de 2 · Precios
Poné los precios
El precio final, con impuestos.
Yerba
1 kilo
(campo: $)
Azúcar
1 kilo
(campo: $)
Es muy distinto al de otros comercios. Si lo dejás así, lo mira una persona antes de que salga.
Harina común
1 kilo
(campo: $)
Leche
1 litro
(campo: $)
Para todos
¿Cómo facturás el IVA?
[ Soy monotributista | IVA 21 % | IVA 10,5 % ] (se elige)
Con eso se calcula el precio sin impuestos nacionales, que va al lado del final. Lo podés corregir en cada uno.
[ Publicar 4 productos ]
[ Volver a elegir ]

(Publicados)
Listo
✓ 3 productos publicados. Ya se ven.
Lo que no salió
Vino tinto 4200: no se vende por la plataforma.
[ Ver en mis ofertas ] → ola5-misofertas
[ Ir a mis góndolas ] → ola5-misgondolas
[ Cargar más ]

(Una planilla de libros)
(campo: 9780000000002 18500 2 / 9780000000019 12900 1 / 9780000000011 9800 1)

(al tocar un producto)
[ Seguir con 1 producto ]

(al tocar «Seguir»)
Elegí al menos un producto.
```

#### 295 · Cambiar precios de a muchos

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-cambiarprecios) · `ola5-cambiarprecios`

**Para qué:** cambiar muchos precios de una vez sin equivocarse.

**Se entra desde:** Mis góndolas.

**Cómo se comporta:**

- Se elige góndola, subir o bajar, el porcentaje y el redondeo. Cada precio se ve antes y después, y se puede destildar.
- Más de 50 % no deja seguir.
- Pide confirmar y dice qué pasa con los pedidos ya aceptados.

**Aceptación:** lo que está en promoción no cambia (D-AL-7 y especificación del 5.8 §15).

**Textos, en orden:**

```text
[ ‹ Mis góndolas ] → ola5-misgondolas
Cambiar precios de a muchos
Elegís cuáles, decís cuánto y mirás cada precio antes de que salga.
¿Qué góndola?
[ Almacén | Fresco | Limpieza | Ferretería | Librería | Costura ] (se elige)
¿Qué hacés?
[ Subir | Bajar ] (se elige)
¿Cuánto por ciento?
(campo: 8)
Redondear a
[ $ 10 | $ 50 | $ 100 ] (se elige)
Así quedan
Destildá lo que no querés cambiar.
[ Yerba, 500 gramos sube $ 250 hoy $ 2.900 $ 3.150 | Yerba, 1 kilo sube $ 450 hoy $ 5.400 $ 5.850 | Azúcar, 1 kilo sube $ 100 hoy $ 1.400 $ 1.500 | Harina común, 1 kilo sube $ 100 hoy $ 1.200 $ 1.300 | Arroz, 500 gramos sube $ 100 hoy $ 1.300 $ 1.400 | Arroz, 1 kilo sube $ 200 hoy $ 2.300 $ 2.500 | Aceite de girasol, 900 mililitros sube $ 250 hoy $ 3.150 $ 3.400 | Aceite de girasol, 1,5 litros sube $ 400 hoy $ 4.800 $ 5.200 | Tomate triturado, 500 gramos En promoción: no cambia $ 1.100 | Dulce de membrillo, 500 gramos sube $ 200 hoy $ 2.800 $ 3.000 ] (se elige)
[ Cambiar 9 precios ]
Lo que no se toca desde acá
Un producto en promoción guarda su precio hasta que termina. Para cambiarlo, apagá antes la promoción.
[ Mis promociones ] → ola5-promocion

(Subir 8 %)
[ Azúcar, 1 kilo Queda igual $ 1.400 ] (se elige)
[ Cambiar 8 precios ]

(Bajar 10 %)
(campo: 10)
[ Lavandina, 1 litro baja $ 150 hoy $ 1.300 $ 1.150 | Lavandina, 2 litros baja $ 250 hoy $ 2.300 $ 2.050 | Detergente, 750 mililitros baja $ 200 hoy $ 2.100 $ 1.900 | Jabón blanco, 1 pan baja $ 100 hoy $ 900 $ 800 | Papel higiénico, 4 rollos baja $ 250 hoy $ 2.600 $ 2.350 | Papel higiénico, 12 rollos baja $ 700 hoy $ 6.900 $ 6.200 ] (se elige)
[ Cambiar 6 precios ]

(Un número raro)
(campo: 80)
[ Yerba, 500 gramos sube $ 2.300 hoy $ 2.900 $ 5.200 | Yerba, 1 kilo sube $ 4.300 hoy $ 5.400 $ 9.700 | Azúcar, 1 kilo sube $ 1.100 hoy $ 1.400 $ 2.500 | Harina común, 1 kilo sube $ 950 hoy $ 1.200 $ 2.150 | Arroz, 500 gramos sube $ 1.050 hoy $ 1.300 $ 2.350 | Arroz, 1 kilo sube $ 1.850 hoy $ 2.300 $ 4.150 | Aceite de girasol, 900 mililitros sube $ 2.500 hoy $ 3.150 $ 5.650 | Aceite de girasol, 1,5 litros sube $ 3.850 hoy $ 4.800 $ 8.650 | Dulce de membrillo, 500 gramos sube $ 2.250 hoy $ 2.800 $ 5.050 ] (se elige)
Con más de 50 % de una vez, cambialos de a uno. Así no sale un precio mal escrito.

(Confirmar)
¿Los cambiamos?
9 precios de Almacén suben cerca de 8 %, redondeados a $ 50.
Salen en el momento.
Los pedidos que ya aceptaste quedan con el precio de antes.
Quien lo tenga en su lista ve que cambió, antes de pedir.
Queda anotado en «Precios a la vista».
[ Sí, cambiar los precios ]
[ Volver ]

(al tocar «Fresco»)
[ Cambiar 4 precios ]

(al tocar «Librería»)
[ Cambiar 3 precios ]

(al tocar «Costura»)
[ Cambiar 2 precios ]

(al tocar un producto)
Tomate triturado está en promoción hasta el 10 de enero.
```

### Las vidrieras por rubro (paquete 5.31)

#### 296 · Las vidrieras

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-vidrieras) · `ola5-vidrieras`

**Para qué:** elegir por dónde entrar.

**Se entra desde:** Mercado («Vidrieras especiales»).

**Cómo se comporta:**

- Un dibujo por rubro y, debajo, dos listas: «Alguien que lo haga» y «También». Los libros, los oficios, la belleza y las demás que se sumaron después (desde la 312) tienen sus fichas en el PR #1228.
- Un rubro que no está abierto no se muestra. El dibujo los tiene todos para poder revisarlos.

**Aceptación:** adentro de cada rubro se ve primero lo del lugar. Nadie paga por estar antes.

**Textos, en orden:**

```text
[ ‹ Mercado ] → ola5-mercado
Las vidrieras
Cada rubro se elige a su manera: por peso, por medida, por sabor o por persona.
[ Panadería ] → ola5-vid-panaderia
[ Carnicería ] → ola5-vid-carniceria
[ Verdulería ] → ola5-vid-verduleria
[ Heladería ] → ola5-vid-heladeria
[ Cafetería ] → ola5-vid-cafeteria
[ Ferretería ] → ola5-vid-ferreteria
[ Librería ] → ola5-vid-libreria
[ Florería ] → ola5-vid-floreria
[ Kiosco ] → ola5-vid-kiosco
[ Almacén, de todo ] → ola5-almacen
Alguien que lo haga
[ Oficios de la casa Tocá dónde está el problema ] → ola5-vid-oficios
[ Arreglos y repuestos Celulares, heladeras y más ] → ola5-vid-arreglos
[ Belleza y bienestar Pelo, uñas, maquillaje, piel y masajes ] → ola5-vid-belleza
[ Artesanías y costura Listo para llevar o a tu medida ] → ola5-vid-artesanias
[ Muebles a medida Poné tus medidas y miralo dibujado ] → ola5-vid-muebles
También
[ Bicicletería Tocá la parte de la bici ] → ola5-vid-bici
[ Mascotas Cuánto le dura cada bolsa ] → ola5-vid-mascotas
[ Ropa, calzado y deporte Por talle, medida y color ] → ola5-ropa
[ Libros Por título, autor, editorial o año ] → ola5-libros
[ Cartelera de inmuebles Comprar, alquilar o por unos meses ] → ola5-inmuebles
[ Turismo Dónde quedarse y circuitos ] → ola5-turismo
[ Vinoteca Espera una decisión: el alcohol no se vende por acá ] → ola5-vid-vinoteca
Adentro de cada rubro ves primero lo de tu lugar. Nadie paga por estar antes.
¿Tenés un negocio?
Tu carga ya viene armada para tu rubro.
[ Cargar lo que vendo ] → ola5-cargarubro
```

#### 297 · Panadería

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-vid-panaderia) · `ola5-vid-panaderia`

**Para qué:** comprar pan y dulces por kilo, por docena, por plata o por personas.

**Se entra desde:** Las vidrieras y Mercado («Vidrieras especiales»).

**Cómo se comporta:**

- «Sale del horno a las 8 y a las 17» lo escribe el comercio.
- Se elige entero, en rodajas o bien tostado.
- Lo que se hornea a pedido dice con cuánto tiempo.
- Lo que sobró de la mañana sale en promoción solo si el comercio la pone (D-MA-4).

**Aceptación:** «Por plata» redondea para abajo: nunca se pasa de lo que la persona puso.

**Textos, en orden:**

```text
Panadería de ejemplo
Centro, Capital
Abierto hasta las 13
[ ‹ Las vidrieras ] → ola5-vidrieras
Sale del horno a las 8 y a las 17.
¿Qué querés?
[ Todo | Pan | Dulce | Para encargar ] (se elige)
6 productos. Tocá uno para elegir cuánto.
[ $ 2.800 el kilo $ 2.314 sin impuestos nacionales Pan casero Horneado hoy a las 8 Hay | $ 4.600 el kilo $ 3.802 sin impuestos nacionales Pan de miga Cortado en planchas Hay | $ 1.500 la docena $ 1.240 sin impuestos nacionales Semitas Con chicharrón Hay | $ 4.200 la docena $ 3.471 sin impuestos nacionales Medialunas De manteca Quedan pocos | $ 12.500 cada uno $ 10.331 sin impuestos nacionales Torta de ricota Para 8 porciones Hay | $ 7.000 cada uno · $ 14.000 el kilo $ 5.785 sin impuestos nacionales Pan dulce 500 gramos Hoy no hay ] (se elige)
Pan casero
$ 2.800 el kilo · Horneado hoy a las 8
¿Cómo lo pedís?
[ Por cantidad | Por plata | Por personas ] (se elige)
[ − ]
1 kilo
[ + ]
¿Cómo lo querés?
[ Entero | En rodajas | Bien tostado ] (se elige)
1 kilo
$ 2.800
$ 2.314 sin impuestos nacionales
[ Agregar a mi lista ]
Lo que se hornea se encarga con un día. Después de las 17, el comercio puede poner en promoción lo que sobró de la mañana.
[ ¿Lo querés con café? Cafeterías de Centro ] → ola5-vid-cafeteria
[ Cómo atiende y quién vende Horarios, envío, preguntas y cómo salió ] → ola5-comercio
[ Datos de quien vende Nombre, CUIT, domicilio y correo ] → ola5-quienvende

(Hoy no hay)
Pan dulce
$ 7.000 cada uno ($ 14.000 el kilo) · 500 gramos
Hoy no hay.
[ Avisarme cuando haya ]
[ Buscarlo en otros comercios ] → ola5-comercios

(Por plata)
Semitas
$ 1.500 la docena · Con chicharrón
¿Cuánto querés gastar?
(campo: 10000)
Te alcanza para 6 docenas
$ 9.000
$ 7.438 sin impuestos nacionales
Te sobran $ 1.000. Podés cambiar la cantidad.

(Para cuántos)
¿Para cuántas personas?
4
Calculamos tres cuartos de kilo
$ 2.100
$ 1.736 sin impuestos nacionales
Es una guía, redondeada para arriba. Podés cambiar la cantidad.

(al tocar «Dulce»)
Medialunas
$ 4.200 la docena · De manteca
$ 3.471 sin impuestos nacionales

(al tocar «Para encargar»)
Torta de ricota
$ 12.500 cada uno · Para 8 porciones
$ 10.331 sin impuestos nacionales

(al tocar un producto)
Pan de miga
$ 4.600 el kilo · Cortado en planchas
$ 3.802 sin impuestos nacionales

(al tocar un producto)
$ 1.240 sin impuestos nacionales

(al tocar «Por plata»)
$ 8.215 sin impuestos nacionales

(al tocar «+»)
$ 2.893 sin impuestos nacionales

(al tocar «Agregar a mi lista»)
✓ Agregado. Todavía no pediste nada.
[ Ver mi lista ] → ola5-lista
```

#### 298 · Carnicería

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-vid-carniceria) · `ola5-vid-carniceria`

**Para qué:** pedir el corte justo para lo que se va a cocinar.

**Se entra desde:** Las vidrieras y Mercado («Vidrieras especiales»).

**Cómo se comporta:**

- Filtra por uso: asado, milanesas, guiso, horno.
- Se elige el corte y con o sin grasa.
- «Por personas» calcula los kilos como guía.

**Aceptación:** se pesa al preparar y nunca se paga más que lo confirmado (D-AL-4).

**Textos, en orden:**

```text
Carnicería de ejemplo
Centro, Capital
Abierto hasta las 13:30
[ ‹ Las vidrieras ] → ola5-vidrieras
En heladera. Se corta cuando preparan tu pedido.
¿Para qué lo querés?
[ Todo | Asado | Milanesas | Guiso | Horno ] (se elige)
6 productos. Tocá uno para elegir cuánto.
[ $ 13.500 el kilo $ 11.157 sin impuestos nacionales Asado de tira Con hueso Hay | $ 15.800 el kilo $ 13.058 sin impuestos nacionales Nalga Sin hueso Hay | $ 9.800 el kilo $ 8.099 sin impuestos nacionales Carne molida Común Hay | $ 4.900 el kilo $ 4.050 sin impuestos nacionales Pollo entero Pesa cerca de 2 kilos y medio Quedan pocos | $ 9.200 el kilo $ 7.603 sin impuestos nacionales Chorizo De cerdo Hay | $ 8.900 el kilo $ 7.355 sin impuestos nacionales Osobuco Con hueso Hoy no hay ] (se elige)
Asado de tira
$ 13.500 el kilo · Con hueso
¿Cómo lo pedís?
[ Por cantidad | Por plata | Por personas ] (se elige)
[ − ]
1 kilo
[ + ]
¿Cómo te lo cortan?
[ Como viene | Fino | Grueso | En cubos ] (se elige)
¿Con grasa o sin?
[ Con grasa | Sin grasa ] (se elige)
1 kilo
$ 13.500
$ 11.157 sin impuestos nacionales
[ Agregar a mi lista ]
Se pesa al preparar. Puede dar un poco menos y pagás menos. Nunca pagás más de lo que confirmaste.
[ Cómo atiende y quién vende Horarios, envío, preguntas y cómo salió ] → ola5-comercio
[ Datos de quien vende Nombre, CUIT, domicilio y correo ] → ola5-quienvende

(Hoy no hay)
Osobuco
$ 8.900 el kilo · Con hueso
Hoy no hay.
[ Avisarme cuando haya ]
[ Buscarlo en otros comercios ] → ola5-comercios

(Por plata)
Carne molida
$ 9.800 el kilo · Común
¿Cuánto querés gastar?
(campo: 10000)
Te alcanza para 1 kilo
$ 9.800
$ 8.099 sin impuestos nacionales
Te sobran $ 200. Podés cambiar la cantidad.

(Para cuántos)
¿Para cuántas personas?
4
Calculamos 2 kilos
$ 27.000
$ 22.314 sin impuestos nacionales
Es una guía, redondeada para arriba. Podés cambiar la cantidad.

(al tocar «Milanesas»)
Nalga
$ 15.800 el kilo · Sin hueso
$ 13.058 sin impuestos nacionales

(al tocar «Horno»)
Pollo entero
$ 4.900 el kilo · Pesa cerca de 2 kilos y medio
$ 4.050 sin impuestos nacionales

(al tocar un producto)
Chorizo
$ 9.200 el kilo · De cerdo
$ 7.603 sin impuestos nacionales

(al tocar «Por plata»)
$ 7.810 sin impuestos nacionales

(al tocar «−»)
$ 8.368 sin impuestos nacionales

(al tocar «+»)
$ 13.946 sin impuestos nacionales

(al tocar «Agregar a mi lista»)
✓ Agregado. Todavía no pediste nada.
[ Ver mi lista ] → ola5-lista
```

#### 299 · Verdulería

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-vid-verduleria) · `ola5-vid-verduleria`

**Para qué:** comprar fruta y verdura según cuándo se va a comer.

**Se entra desde:** Las vidrieras y Mercado («Vidrieras especiales»).

**Cómo se comporta:**

- «De estación» y «De la finca» los declara el comercio.
- «¿Para cuándo lo querés comer?» le dice al comercio qué madurez elegir.
- Kilo, unidad o atado, según el producto.

**Aceptación:** lo que llega golpeado se reclama como en cualquier pedido.

**Textos, en orden:**

```text
Verdulería de ejemplo
Centro, Capital
Abierto hasta las 13:30
[ ‹ Las vidrieras ] → ola5-vidrieras
De estación esta semana: tomate, uva y zapallo.
Mostrar
[ Todo | Verdura | Fruta | De estación | De la finca ] (se elige)
6 productos. Tocá uno para elegir cuánto.
[ $ 2.200 el kilo $ 1.818 sin impuestos nacionales Tomate Redondo Hay | $ 1.100 el kilo $ 909 sin impuestos nacionales Papa Blanca Hay | $ 1.300 el atado $ 1.074 sin impuestos nacionales Acelga El atado Quedan pocos | $ 2.900 el kilo $ 2.397 sin impuestos nacionales Uva Negra Hay | $ 2.400 el kilo $ 1.983 sin impuestos nacionales Banana Hay | $ 900 el kilo $ 744 sin impuestos nacionales Zapallo Entero, de 3 a 4 kilos Hay ] (se elige)
Tomate
$ 2.200 el kilo · Redondo
¿Cómo lo pedís?
[ Por cantidad | Por plata | Por personas ] (se elige)
[ − ]
1 kilo
[ + ]
¿Para cuándo lo querés comer?
[ Para hoy | Para unos días | Me da igual ] (se elige)
1 kilo
$ 2.200
$ 1.818 sin impuestos nacionales
[ Agregar a mi lista ]
Si algo viene golpeado, lo reclamás igual que en cualquier pedido.
[ Cómo atiende y quién vende Horarios, envío, preguntas y cómo salió ] → ola5-comercio
[ Datos de quien vende Nombre, CUIT, domicilio y correo ] → ola5-quienvende

(Por plata)
Acelga
$ 1.300 el atado · El atado
¿Cuánto querés gastar?
(campo: 10000)
Te alcanza para 7 atados
$ 9.100
$ 7.521 sin impuestos nacionales
Te sobran $ 900. Podés cambiar la cantidad.

(Para cuántos)
¿Para cuántas personas?
4
Calculamos 1 kilo
Es una guía, redondeada para arriba. Podés cambiar la cantidad.

(al tocar «Fruta»)
Uva
$ 2.900 el kilo · Negra
$ 2.397 sin impuestos nacionales

(al tocar un producto)
Papa
$ 1.100 el kilo · Blanca
$ 909 sin impuestos nacionales

(al tocar un producto)
$ 1.074 sin impuestos nacionales

(al tocar un producto)
Banana
$ 1.983 sin impuestos nacionales

(al tocar un producto)
Zapallo
$ 900 el kilo · Entero, de 3 a 4 kilos
$ 744 sin impuestos nacionales

(al tocar «Por plata»)
$ 8.182 sin impuestos nacionales

(al tocar «−»)
$ 1.364 sin impuestos nacionales

(al tocar «+»)
$ 2.273 sin impuestos nacionales

(al tocar «Agregar a mi lista»)
✓ Agregado. Todavía no pediste nada.
[ Ver mi lista ] → ola5-lista
```

#### 300 · Heladería

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-vid-heladeria) · `ola5-vid-heladeria`

**Para qué:** elegir el pote y los sabores.

**Se entra desde:** Las vidrieras y Mercado («Vidrieras especiales»).

**Cómo se comporta:**

- Cada tamaño tiene su tope de sabores. Al pasarse, avisa y no cambia lo elegido.
- Cada pote dice también cuánto sale el kilo.
- Un sabor que hoy no hay se ve y no se puede elegir.

**Aceptación:** sin elegir al menos un sabor no se agrega.

**Textos, en orden:**

```text
Heladería de ejemplo
Centro, Capital
Abierto hasta las 24
[ ‹ Las vidrieras ] → ola5-vidrieras
Hoy hay 9 de 10 sabores.
¿Para llevar o para ahora?
[ Todo | Para llevar | Para ahora ] (se elige)
4 productos. Tocá uno para elegir cuánto.
[ $ 4.500 el pote · $ 18.000 el kilo $ 3.719 sin impuestos nacionales Un cuarto Hasta 3 sabores Hay | $ 8.400 el pote · $ 16.800 el kilo $ 6.942 sin impuestos nacionales Medio kilo Hasta 4 sabores Hay | $ 15.500 el pote · $ 15.500 el kilo $ 12.810 sin impuestos nacionales Un kilo Hasta 4 sabores Hay | $ 3.200 cada uno $ 2.645 sin impuestos nacionales Cucurucho 2 sabores Hay ] (se elige)
Un cuarto
$ 4.500 el pote ($ 18.000 el kilo) · Hasta 3 sabores
¿Cómo lo pedís?
[ Por cantidad | Por personas ] (se elige)
[ − ]
1 pote
[ + ]
¿Qué sabores? Elegí hasta 3
[ Dulce de leche | Chocolate | Frutilla | Limón | Crema | Menta | Uva | Granizado | Sambayón · hoy no hay | Banana ] (se elige)
1 pote
$ 4.500
$ 3.719 sin impuestos nacionales
[ Agregar a mi lista ]
Viaja en envase térmico. Conviene recibirlo dentro de los 30 minutos.
[ Cómo atiende y quién vende Horarios, envío, preguntas y cómo salió ] → ola5-comercio
[ Datos de quien vende Nombre, CUIT, domicilio y correo ] → ola5-quienvende

(Para cuántos)
¿Para cuántas personas?
4
Calculamos 3 potes
$ 13.500
$ 11.157 sin impuestos nacionales
Es una guía, redondeada para arriba. Podés cambiar la cantidad.

(al tocar «Para ahora»)
Cucurucho
$ 3.200 cada uno · 2 sabores
¿Qué sabores? Elegí hasta 2
$ 2.645 sin impuestos nacionales

(al tocar un producto)
Medio kilo
$ 8.400 el pote ($ 16.800 el kilo) · Hasta 4 sabores
¿Qué sabores? Elegí hasta 4
$ 6.942 sin impuestos nacionales

(al tocar un producto)
Un kilo
$ 15.500 el pote ($ 15.500 el kilo) · Hasta 4 sabores
$ 12.810 sin impuestos nacionales

(al tocar «+»)
$ 7.438 sin impuestos nacionales

(al tocar «Dulce de leche»)
¿Qué sabores? Elegí hasta 3. Van 1

(al tocar «Sambayón · hoy no hay»)
Sambayón hoy no hay.

(al tocar «Agregar a mi lista»)
Elegí al menos un sabor.
```

#### 301 · Cafetería

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-vid-cafeteria) · `ola5-vid-cafeteria`

**Para qué:** pedir algo para buscar ya o más tarde.

**Se entra desde:** Las vidrieras y Mercado («Vidrieras especiales»).

**Cómo se comporta:**

- Se elige la leche y cuándo se busca.
- Recuerda mirar los alérgenos. Si no se cargaron, dice «Sin dato».

**Aceptación:** «Sin TACC» se muestra solo cuando está comprobado, igual que en el resto del mercado.

**Textos, en orden:**

```text
Cafetería de ejemplo
Centro, Capital
Abierto hasta las 21
[ ‹ Las vidrieras ] → ola5-vidrieras
Listo en unos 10 minutos, según el comercio.
Mostrar
[ Todo | Para tomar | Para comer | Combos ] (se elige)
6 productos. Tocá uno para elegir cuánto.
[ $ 2.900 cada uno $ 2.397 sin impuestos nacionales Café con leche Taza grande Hay | $ 2.200 cada uno $ 1.818 sin impuestos nacionales Cortado Pocillo Hay | $ 5.800 cada uno $ 4.793 sin impuestos nacionales Tostado Jamón y queso Hay | $ 700 cada uno $ 579 sin impuestos nacionales Medialuna De manteca Quedan pocos | $ 3.900 cada uno $ 3.223 sin impuestos nacionales Desayuno Café con leche y 2 medialunas Hay | $ 4.300 cada uno $ 3.554 sin impuestos nacionales Porción de torta La del día Hay ] (se elige)
Café con leche
$ 2.900 cada uno · Taza grande
¿Cómo lo pedís?
[ Por cantidad | Por personas ] (se elige)
[ − ]
1 unidad
[ + ]
¿La leche?
[ Común | Descremada | Sin leche ] (se elige)
¿Cuándo lo buscás?
[ Ya | En 20 minutos | A otra hora ] (se elige)
1 unidad
$ 2.900
$ 2.397 sin impuestos nacionales
[ Agregar a mi lista ]
Si tenés una alergia, mirá qué tiene cada cosa antes de pedir. Si no lo cargaron, dice «Sin dato».
[ Cómo atiende y quién vende Horarios, envío, preguntas y cómo salió ] → ola5-comercio
[ Datos de quien vende Nombre, CUIT, domicilio y correo ] → ola5-quienvende

(Para cuántos)
¿Para cuántas personas?
4
Calculamos 4 unidades
$ 11.600
$ 9.587 sin impuestos nacionales
Es una guía, redondeada para arriba. Podés cambiar la cantidad.

(al tocar «Para comer»)
Tostado
$ 5.800 cada uno · Jamón y queso
$ 4.793 sin impuestos nacionales

(al tocar «Combos»)
Desayuno
$ 3.900 cada uno · Café con leche y 2 medialunas
$ 3.223 sin impuestos nacionales

(al tocar un producto)
Cortado
$ 2.200 cada uno · Pocillo
$ 1.818 sin impuestos nacionales

(al tocar un producto)
Medialuna
$ 700 cada uno · De manteca
$ 579 sin impuestos nacionales

(al tocar un producto)
Porción de torta
$ 4.300 cada uno · La del día
$ 3.554 sin impuestos nacionales

(al tocar «Agregar a mi lista»)
✓ Agregado. Todavía no pediste nada.
[ Ver mi lista ] → ola5-lista
```

#### 302 · Ferretería

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-vid-ferreteria) · `ola5-vid-ferreteria`

**Para qué:** llevar la medida y la cantidad justas.

**Se entra desde:** Las vidrieras y Mercado («Vidrieras especiales»).

**Cómo se comporta:**

- «Por metros a pintar» calcula los envases para dos manos con el rinde que dice el envase.
- Cable y caño se venden por metro.
- Cada producto pregunta lo suyo: color, tamaño, medida o luz.
- Lo que viene en lata o botella dice cuánto sale el litro.

**Aceptación:** el rinde lo carga el comercio desde el envase. Sin ese dato no se ofrece la cuenta. No se programa hasta que el rubro tenga su código (§4).

**Textos, en orden:**

```text
Ferretería de ejemplo
Centro, Capital
Abierto hasta las 13
[ ‹ Las vidrieras ] → ola5-vidrieras
Si no sabés la medida, llevá la pieza vieja o preguntá.
¿Qué vas a hacer?
[ Todo | Pintar | Colgar o fijar | Luz | Agua ] (se elige)
6 productos. Tocá uno para elegir cuánto.
[ $ 28.500 cada uno · $ 7.125 el litro $ 23.554 sin impuestos nacionales Látex interior 4 litros. Rinde 40 m² por mano Hay | $ 90 cada uno $ 74 sin impuestos nacionales Tornillo Con su tarugo Hay | $ 14.200 cada uno $ 11.736 sin impuestos nacionales Martillo Mango de madera Hay | $ 1.150 el metro $ 950 sin impuestos nacionales Cable Se corta por metro Hay | $ 2.600 el metro $ 2.149 sin impuestos nacionales Caño de agua Se corta por metro Quedan pocos | $ 2.200 cada uno $ 1.818 sin impuestos nacionales Foco LED 9 watts Hay ] (se elige)
Látex interior
$ 28.500 cada uno ($ 7.125 el litro) · 4 litros. Rinde 40 m² por mano
¿Cómo lo pedís?
[ Por cantidad | Por plata | Por metros a pintar ] (se elige)
[ − ]
1 unidad
[ + ]
¿Qué color?
[ Blanco | Marfil | Gris ] (se elige)
1 unidad
$ 28.500
$ 23.554 sin impuestos nacionales
[ Agregar a mi lista ]
La cuenta de pintura es para dos manos y sale de lo que dice el envase. Una pared nueva o muy oscura puede llevar más.
[ Cómo atiende y quién vende Horarios, envío, preguntas y cómo salió ] → ola5-comercio
[ Datos de quien vende Nombre, CUIT, domicilio y correo ] → ola5-quienvende

(Por plata)
Martillo
$ 14.200 cada uno · Mango de madera
¿Cuánto querés gastar?
(campo: 10000)
¿Qué tamaño?
[ Chico | Mediano ] (se elige)
No alcanza
$ 0

(Para cuántos)
¿Cuántos metros cuadrados vas a pintar?
30 m²
Calculamos 2 unidades
$ 57.000
$ 47.107 sin impuestos nacionales
Para dos manos, redondeado para arriba.

(al tocar «Colgar o fijar»)
Tornillo
$ 90 cada uno · Con su tarugo
¿Qué medida?
$ 74 sin impuestos nacionales

(al tocar «Luz»)
Cable
$ 1.150 el metro · Se corta por metro
$ 950 sin impuestos nacionales

(al tocar «Agua»)
Caño de agua
$ 2.600 el metro · Se corta por metro
$ 2.149 sin impuestos nacionales

(al tocar un producto)
$ 11.736 sin impuestos nacionales

(al tocar un producto)
Foco LED
$ 2.200 cada uno · 9 watts
¿Qué luz?
$ 1.818 sin impuestos nacionales

(al tocar «Agregar a mi lista»)
✓ Agregado. Todavía no pediste nada.
[ Ver mi lista ] → ola5-lista
```

#### 303 · Librería

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-vid-libreria) · `ola5-vid-libreria`

**Para qué:** comprar los útiles, también para varios chicos.

**Se entra desde:** Las vidrieras y Mercado («Vidrieras especiales»).

**Cómo se comporta:**

- «Por chicos» multiplica la cantidad.
- «Traer la lista de la escuela» usa la misma lectura que el almacén.

**Aceptación:** la lista no sale del teléfono.

**Textos, en orden:**

```text
Librería de ejemplo
Centro, Capital
Abierto hasta las 13
[ ‹ Las vidrieras ] → ola5-vidrieras
En febrero y marzo se puede encargar la lista de la escuela.
¿Para qué?
[ Todo | Escuela | Oficina | Dibujo ] (se elige)
6 productos. Tocá uno para elegir cuánto.
[ $ 3.800 cada uno $ 3.140 sin impuestos nacionales Cuaderno rayado Tapa dura, 84 hojas Hay | $ 1.800 cada uno $ 1.488 sin impuestos nacionales Biromes Paquete de 3 Hay | $ 8.900 cada uno $ 7.355 sin impuestos nacionales Resma A4 500 hojas Quedan pocos | $ 2.400 cada uno $ 1.983 sin impuestos nacionales Tijera Punta redonda Hay | $ 1.400 cada uno · $ 5.600 el kilo $ 1.157 sin impuestos nacionales Cola vinílica 250 gramos Hay | $ 5.200 cada uno $ 4.298 sin impuestos nacionales Lápices de color Caja de 12 Hay ] (se elige)
Cuaderno rayado
$ 3.800 cada uno · Tapa dura, 84 hojas
¿Cómo lo pedís?
[ Por cantidad | Por plata | Por chicos ] (se elige)
[ − ]
1 unidad
[ + ]
¿De qué color?
[ El que haya | Azul | Rojo | Verde ] (se elige)
1 unidad
$ 3.800
$ 3.140 sin impuestos nacionales
[ Agregar a mi lista ]
Para una lista larga conviene escribirla de una vez.
[ Traer la lista de la escuela ] → ola5-almacenlista
[ ¿Buscás un libro? Por título, autor, editorial o año ] → ola5-libros
[ Cómo atiende y quién vende Horarios, envío, preguntas y cómo salió ] → ola5-comercio
[ Datos de quien vende Nombre, CUIT, domicilio y correo ] → ola5-quienvende

(Por plata)
Resma A4
$ 8.900 cada uno · 500 hojas
¿Cuánto querés gastar?
(campo: 10000)
Te alcanza para 1 unidad
$ 8.900
$ 7.355 sin impuestos nacionales
Te sobran $ 1.100. Podés cambiar la cantidad.

(Para cuántos)
¿Para cuántos chicos?
4
Calculamos 8 unidades
$ 30.400
$ 25.124 sin impuestos nacionales
Es una guía, redondeada para arriba. Podés cambiar la cantidad.

(al tocar «Oficina»)
Biromes
$ 1.800 cada uno · Paquete de 3
$ 1.488 sin impuestos nacionales

(al tocar «Dibujo»)
Tijera
$ 2.400 cada uno · Punta redonda
$ 1.983 sin impuestos nacionales

(al tocar un producto)
Cola vinílica
$ 1.400 cada uno ($ 5.600 el kilo) · 250 gramos
$ 1.157 sin impuestos nacionales

(al tocar un producto)
Lápices de color
$ 5.200 cada uno · Caja de 12
$ 4.298 sin impuestos nacionales

(al tocar «Por plata»)
$ 6.281 sin impuestos nacionales

(al tocar «Agregar a mi lista»)
✓ Agregado. Todavía no pediste nada.
[ Ver mi lista ] → ola5-lista
```

#### 304 · Florería

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-vid-floreria) · `ola5-vid-floreria`

**Para qué:** encargar un ramo o una planta.

**Se entra desde:** Las vidrieras y Mercado («Vidrieras especiales»).

**Cómo se comporta:**

- Para hoy, mañana u otro día, con o sin tarjeta.
- Lo escrito en la tarjeta lo lee el comercio y se borra 15 días después de la entrega (D-MA-12 y D-MA-23).
- Aclara que la foto es de un ramo parecido.

**Aceptación:** la tarjeta la ve solo el comercio. No se programa hasta que el rubro tenga su código (§4).

**Textos, en orden:**

```text
Florería de ejemplo
Centro, Capital
Abierto hasta las 20
[ ‹ Las vidrieras ] → ola5-vidrieras
Las flores entran los martes y los viernes.
¿Para qué es?
[ Todo | Regalar | Mi casa | Una despedida ] (se elige)
6 productos. Tocá uno para elegir cuánto.
[ $ 9.000 cada uno $ 7.438 sin impuestos nacionales Ramo chico Flores de estación Hay | $ 18.500 cada uno $ 15.289 sin impuestos nacionales Ramo grande Flores de estación Hay | $ 2.800 cada uno $ 2.314 sin impuestos nacionales Rosa Por unidad Quedan pocos | $ 11.000 cada uno $ 9.091 sin impuestos nacionales Planta en maceta Con flor, de interior Hay | $ 1.500 cada uno $ 1.240 sin impuestos nacionales Plantín Para el jardín Hay | $ 45.000 cada uno $ 37.190 sin impuestos nacionales Corona Se encarga con un día Hay ] (se elige)
Ramo chico
$ 9.000 cada uno · Flores de estación
¿Cómo lo pedís?
[ Por cantidad | Por plata ] (se elige)
[ − ]
1 unidad
[ + ]
¿Para cuándo?
[ Hoy | Mañana | Otro día ] (se elige)
¿Con tarjeta?
[ Sin tarjeta | Con tarjeta ] (se elige)
1 unidad
$ 9.000
$ 7.438 sin impuestos nacionales
[ Agregar a mi lista ]
La foto es de un ramo parecido. Las flores cambian según lo que entra, y el comercio te avisa antes si algo cambia mucho.
[ Cómo atiende y quién vende Horarios, envío, preguntas y cómo salió ] → ola5-comercio
[ Datos de quien vende Nombre, CUIT, domicilio y correo ] → ola5-quienvende

(Por plata)
Rosa
$ 2.800 cada uno · Por unidad
¿Cuánto querés gastar?
(campo: 10000)
Te alcanza para 3 unidades
$ 8.400
$ 6.942 sin impuestos nacionales
Te sobran $ 1.600. Podés cambiar la cantidad.

(al tocar «Una despedida»)
Ramo grande
$ 18.500 cada uno · Flores de estación
$ 15.289 sin impuestos nacionales

(al tocar un producto)
$ 2.314 sin impuestos nacionales

(al tocar un producto)
Planta en maceta
$ 11.000 cada uno · Con flor, de interior
$ 9.091 sin impuestos nacionales

(al tocar un producto)
Plantín
$ 1.500 cada uno · Para el jardín
$ 1.240 sin impuestos nacionales

(al tocar un producto)
Corona
$ 45.000 cada uno · Se encarga con un día
$ 37.190 sin impuestos nacionales

(al tocar «+»)
$ 14.876 sin impuestos nacionales

(al tocar «Con tarjeta»)
¿Qué dice la tarjeta?
(campo: Hasta 80 letras)
La lee el comercio para copiarla y se borra 15 días después de la entrega. No pongas teléfonos.

(al tocar «Agregar a mi lista»)
✓ Agregado. Todavía no pediste nada.
[ Ver mi lista ] → ola5-lista
```

#### 305 · Kiosco

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-vid-kiosco) · `ola5-vid-kiosco`

**Para qué:** comprar algo rápido.

**Se entra desde:** Las vidrieras y Mercado («Vidrieras especiales»).

**Cómo se comporta:**

- Por cantidad, por plata o por personas.
- Lo envasado dice cuánto sale el kilo o el litro.
- Dice que cigarrillos y alcohol no se venden por acá.

**Aceptación:** nunca se publica alcohol ni tabaco. No se programa hasta que el rubro tenga su código (§4).

**Textos, en orden:**

```text
Kiosco de ejemplo
Centro, Capital
Abierto las 24 horas
[ ‹ Las vidrieras ] → ola5-vidrieras
De 23 a 7 atiende por la ventana.
Mostrar
[ Todo | Dulce | Salado | Bebidas | Para salir del paso ] (se elige)
6 productos. Tocá uno para elegir cuánto.
[ $ 1.400 cada uno $ 1.157 sin impuestos nacionales Alfajor Triple Hay | $ 2.600 cada uno · $ 28.889 el kilo $ 2.149 sin impuestos nacionales Papas fritas 90 gramos Hay | $ 1.300 cada uno · $ 2.600 el litro $ 1.074 sin impuestos nacionales Agua 500 mililitros Hay | $ 3.400 cada uno · $ 2.267 el litro $ 2.810 sin impuestos nacionales Gaseosa 1,5 litros Quedan pocos | $ 2.900 cada uno $ 2.397 sin impuestos nacionales Pilas AA 2 unidades Hay | $ 4.100 cada uno · $ 41.000 el kilo $ 3.388 sin impuestos nacionales Chocolate 100 gramos Hay ] (se elige)
Alfajor
$ 1.400 cada uno · Triple
¿Cómo lo pedís?
[ Por cantidad | Por plata | Por personas ] (se elige)
[ − ]
1 unidad
[ + ]
1 unidad
$ 1.400
$ 1.157 sin impuestos nacionales
[ Agregar a mi lista ]
Cigarrillos y bebidas con alcohol no se venden por acá, aunque estén en el local.
[ Cómo atiende y quién vende Horarios, envío, preguntas y cómo salió ] → ola5-comercio
[ Datos de quien vende Nombre, CUIT, domicilio y correo ] → ola5-quienvende

(Por plata)
Agua
$ 1.300 cada uno ($ 2.600 el litro) · 500 mililitros
¿Cuánto querés gastar?
(campo: 10000)
Te alcanza para 7 unidades
$ 9.100
$ 7.521 sin impuestos nacionales
Te sobran $ 900. Podés cambiar la cantidad.

(Para cuántos)
¿Para cuántas personas?
4
Calculamos 4 unidades
$ 5.600
$ 4.628 sin impuestos nacionales
Es una guía, redondeada para arriba. Podés cambiar la cantidad.

(al tocar «Salado»)
Papas fritas
$ 2.600 cada uno ($ 28.889 el kilo) · 90 gramos
$ 2.149 sin impuestos nacionales

(al tocar «Bebidas»)
$ 1.074 sin impuestos nacionales

(al tocar «Para salir del paso»)
Pilas AA
$ 2.900 cada uno · 2 unidades
$ 2.397 sin impuestos nacionales

(al tocar un producto)
Gaseosa
$ 3.400 cada uno ($ 2.267 el litro) · 1,5 litros
$ 2.810 sin impuestos nacionales

(al tocar un producto)
Chocolate
$ 4.100 cada uno ($ 41.000 el kilo) · 100 gramos
$ 3.388 sin impuestos nacionales

(al tocar «Por plata»)
$ 8.099 sin impuestos nacionales

(al tocar «+»)
$ 2.314 sin impuestos nacionales

(al tocar «Agregar a mi lista»)
✓ Agregado. Todavía no pediste nada.
[ Ver mi lista ] → ola5-lista
```

#### 306 · Vinoteca (espera decisión)

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-vid-vinoteca) · `ola5-vid-vinoteca`

**Para qué:** mostrar cómo sería, si el alcohol se habilita.

**Se entra desde:** Las vidrieras y Mercado («Vidrieras especiales»).

**Cómo se comporta:**

- Filtra por valle.
- Dice arriba que hoy el alcohol espera.

**Aceptación:** **no se programa**: espera la decisión de la DH y la respuesta del abogado (§3).

**Textos, en orden:**

```text
Vinoteca de ejemplo
Centro, Capital
Abierto hasta las 21
[ ‹ Las vidrieras ] → ola5-vidrieras
Así sería, si se habilita. Hoy las bebidas con alcohol no se venden por la plataforma.
Dice de qué valle es cada vino.
¿De qué valle?
[ Todo | Pedernal | Tulum | Zonda ] (se elige)
4 productos. Tocá uno para elegir cuánto.
[ $ 12.800 cada uno · $ 17.067 el litro $ 10.579 sin impuestos nacionales Syrah Pedernal, 750 ml Hay | $ 10.500 cada uno · $ 14.000 el litro $ 8.678 sin impuestos nacionales Malbec Tulum, 750 ml Hay | $ 8.900 cada uno · $ 11.867 el litro $ 7.355 sin impuestos nacionales Torrontés Zonda, 750 ml Hay | $ 5.200 cada uno · $ 5.200 el litro $ 4.298 sin impuestos nacionales Jugo de uva Sin alcohol, 1 litro Hay ] (se elige)
Syrah
$ 12.800 cada uno ($ 17.067 el litro) · Pedernal, 750 ml
¿Cómo lo pedís?
[ Por cantidad | Por plata | Por personas ] (se elige)
[ − ]
1 unidad
[ + ]
1 unidad
$ 12.800
$ 10.579 sin impuestos nacionales
[ Agregar a mi lista ]
Hoy la regla es que el alcohol espera. Mientras tanto, la vinoteca aparece en la guía, sin precios ni pedidos.
[ Cómo atiende y quién vende Horarios, envío, preguntas y cómo salió ] → ola5-comercio
[ Datos de quien vende Nombre, CUIT, domicilio y correo ] → ola5-quienvende

(Por plata)
Torrontés
$ 8.900 cada uno ($ 11.867 el litro) · Zonda, 750 ml
¿Cuánto querés gastar?
(campo: 10000)
Te alcanza para 1 unidad
$ 8.900
$ 7.355 sin impuestos nacionales
Te sobran $ 1.100. Podés cambiar la cantidad.

(Para cuántos)
¿Para cuántas personas?
4
Calculamos 2 unidades
$ 25.600
$ 21.157 sin impuestos nacionales
Es una guía, redondeada para arriba. Podés cambiar la cantidad.

(Hasta que se habilite)
Podés ver dónde queda y cómo atiende. Los vinos se compran en el local.
[ Cómo llegar ] → ola2-mapa
Para vender por acá hace falta una decisión sobre bebidas con alcohol.

(al tocar «Tulum»)
Malbec
$ 10.500 cada uno ($ 14.000 el litro) · Tulum, 750 ml
$ 8.678 sin impuestos nacionales

(al tocar un producto)
Jugo de uva
$ 5.200 cada uno ($ 5.200 el litro) · Sin alcohol, 1 litro
$ 4.298 sin impuestos nacionales

(al tocar «Agregar a mi lista»)
✓ Agregado. Todavía no pediste nada.
[ Ver mi lista ] → ola5-lista
```

#### 307 · Cargar según mi rubro

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-cargarubro) · `ola5-cargarubro`

**Para qué:** que cada comercio cargue solo lo que su rubro necesita.

**Se entra desde:** Mis ofertas («Cargar según mi rubro») y Las vidrieras.

**Cómo se comporta:**

- Es una sola carga que cambia de preguntas según el rubro del comercio. No son diez formularios.
- El comercio pone el precio por kilo y ve cuánto sale un cuarto y medio. Elige de a cuánto le pueden pedir.
- «¿Querés que llevemos la cuenta?» viene en «No, lo marco yo».
- No pone promociones: se hacen en su pantalla y las confirma el comercio (D-MA-4).
- Antes de publicar se ve como lo van a ver.

**Aceptación:** la comida no se publica sin la habilitación comprobada. Si dice que tiene alcohol, no publica y explica por qué.

**Textos, en orden:**

```text
[ ‹ Mis ofertas ] → ola5-misofertas
Cargar en mi carnicería
Te pedimos solo lo que hace falta en tu rubro.
¿Qué es?
[ Asado de tira | Nalga | Carne molida | Pollo entero | Chorizo | Osobuco ] (se elige)
[ Otra cosa ]
¿Cómo lo vendés?
[ El kilo | Cada uno ] (se elige)
Precio final por kilo
(campo: $)
Un cuarto
$ 3.375
Medio kilo
$ 6.750
Un kilo
$ 13.500
La cuenta se hace sola. Quien compra elige cuánto.
¿De a cuánto te pueden pedir?
[ 100 gramos | Un cuarto | Medio kilo ] (se elige)
Lo propio de tu rubro
¿Qué cortes hacés?
[ Como viene | Fino | Grueso | En cubos ] (se elige)
¿Para qué sirve?
[ Asado | Milanesas | Guiso | Horno ] (se elige)
Para vender comida hace falta la habilitación municipal comprobada.
¿Cómo está hoy?
[ Hay | Quedan pocos | Hoy no hay | A pedido ] (se elige)
¿Querés que llevemos la cuenta?
[ Sí, contarlo | No, lo marco yo ] (se elige)
Así lo van a ver
Asado de tira
$ 13.500 el kilo
Hay
[ Publicar ]
[ ¿Vendés libros? Se cargan aparte, con el ISBN ] → ola5-cargarlibro

(Panadería)
Cargar en mi panadería
[ Pan casero | Pan de miga | Semitas | Medialunas | Torta de ricota | Pan dulce | La docena ] (se elige)
$ 700
$ 1.400
$ 2.800
¿Cuándo sale del horno?
[ A la mañana | A la tarde | Por encargo ] (se elige)
¿Qué tiene?
[ Trigo | Leche | Huevo | Frutos secos | No estoy seguro ] (se elige)
Pan casero
$ 2.800 el kilo

(Verdulería)
Cargar en mi verdulería
[ Tomate | Papa | Acelga | Uva | Banana | Zapallo | El atado | El cajón ] (se elige)
$ 550
$ 1.100
$ 2.200
¿De dónde viene?
[ De mi finca | De una finca de acá | Del mercado | No sé ] (se elige)
¿En qué meses hay?
[ Verano | Otoño | Invierno | Primavera ] (se elige)
Tomate
$ 2.200 el kilo

(Heladería)
Cargar en mi heladería
[ Un kilo | Cucurucho | Por pote ] (se elige)
Precio final de cada uno
El precio de cada tamaño
(campo: 4500)
(campo: 8400)
(campo: 15500)
Los sabores de hoy
[ Dulce de leche | Chocolate | Frutilla | Limón | Crema | Menta | Granizado ] (se elige)
¿Cuántos sabores entran en medio kilo?
[ 3 | 4 | 5 ] (se elige)
Desde $ 4.500

(Cafetería)
Cargar en mi cafetería
[ Café con leche | Cortado | Tostado | Medialuna | Desayuno | Porción de torta | El combo ] (se elige)
¿Cuánto tarda?
[ 5 minutos | 10 minutos | 20 minutos ] (se elige)
Café con leche
$ 2.900 cada uno

(Ferretería)
Cargar en mi ferretería
[ Látex interior | Tornillo | Martillo | Cable | Caño de agua | Foco LED | El metro | La caja ] (se elige)
¿Qué medidas tenés?
[ 6 mm | 8 mm | 10 mm | 12 mm ] (se elige)
¿Se puede cambiar?
[ Sí, sin usar | No, se corta a medida ] (se elige)
Látex interior
$ 28.500 cada uno

(Librería)
Cargar en mi librería
[ Cuaderno rayado | Biromes | Resma A4 | Tijera | Cola vinílica | Lápices de color | El paquete ] (se elige)
¿Qué colores tenés?
[ Azul | Rojo | Verde | Negro | Surtido ] (se elige)
¿Va en la lista de la escuela?
[ Primaria | Secundaria | No ] (se elige)
Cuaderno rayado
$ 3.800 cada uno

(Florería)
Cargar en mi florería
[ Ramo chico | Ramo grande | Rosa | Planta en maceta | Plantín | Corona | El ramo ] (se elige)
¿Con cuánto tiempo se pide?
[ En el día | Un día antes | Dos días antes ] (se elige)
¿Ponés tarjeta?
[ Sí ] (se elige)
Ramo chico
$ 9.000 cada uno

(Kiosco)
Cargar en mi kiosco
[ Alfajor | Papas fritas | Agua | Gaseosa | Pilas AA | El pack ] (se elige)
¿Hay también de noche?
¿Necesita frío?
Alfajor
$ 1.400 cada uno

(Vinoteca)
Cargar en mi vinoteca
[ Syrah | Malbec | Torrontés | Jugo de uva | La botella ] (se elige)
Precio final por botella
¿De qué valle es?
[ Pedernal | Tulum | Zonda | Ullum | Otro ] (se elige)
¿Tiene alcohol?
Syrah
$ 12.800 la botella
Las bebidas con alcohol todavía no se pueden publicar. Lo sin alcohol, sí.

(al tocar «Otra cosa»)
¿Cómo se llama?
(campo: Al menos 3 letras)
Elegí qué es

(al tocar «Sí, contarlo»)
¿Cuánto tenés ahora?
(campo: Ej.: 20)
Lo ves solo vos. Cada venta que anotes lo descuenta.

(al tocar «Publicar»)
✓ Asado de tira ya se ve en tu vidriera.
[ Ir a mis góndolas ] → ola5-misgondolas
```

### Gestión del comercio (paquete 5.32)

#### 308 · Preparar los pedidos

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-prepararpedidos) · `ola5-prepararpedidos`

**Para qué:** juntar lo de varios pedidos de una sola vuelta.

**Se entra desde:** Mi negocio hoy.

**Cómo se comporta:**

- Por góndola, para juntar. Por pedido, para armar cada bolsa.
- Lo que se pesa pide los gramos y recalcula. Lo que falta muestra qué eligió quien compró. Si eligió «Preguntarme», ese pedido espera hasta que conteste.
- No deja terminar si queda algo sin marcar, y dice cuánto falta.

**Aceptación:** no se ve quién compró: cada bolsa lleva el número del pedido.

**Textos, en orden:**

```text
[ ‹ Mi negocio hoy ] → ola5-tablero
Preparar los pedidos
Juntá lo de todos de una sola vuelta y después armá cada bolsa.
Ver
[ Por góndola | Por pedido ] (se elige)
1 de 9 listos
3 pedidos
Almacén
3 renglones
[ Aceite de girasol 1 × 900 mililitros · pedido 121 | Harina común 2 × 1 kilo · pedido 121 | Yerba 1 × 1 kilo · pedido 118 ] (se elige)
Fresco
5 renglones
[ Leche 2 × 1 litro · pedido 118 | Leche 3 × 1 litro · pedido 121 | Pan casero 1 × 1 kilo · pedido 122 ] (se elige)
No hay. Este pedido eligió: sacarlo y pagar menos.
[ Proponer otra cosa ] → ola5-faltapreparar
[ Queso cremoso medio kilo · pedido 118 ] (se elige)
¿Cuántos gramos dio?
(campo: gramos)
Pidió 500 gramos, $ 4.900.
[ Queso cremoso un cuarto kilo · pedido 122 ] (se elige)
¿Cuántos gramos dio?
(campo: gramos)
Pidió 250 gramos, $ 2.450.
Ferretería
1 renglón
[ Foco LED 2 × 9 watts · pedido 122 ] (se elige)
[ Ya están listos ]
Si alguien eligió «Preguntarme», su pedido espera hasta que conteste. No se ve quién compró: cada bolsa lleva el número del pedido.

(Por pedido)
3 de 9 listos
Pedido 118
Hoy, pasa a buscarlo a las 12
[ Yerba 1 × 1 kilo | Leche 2 × 1 litro | Queso cremoso medio kilo ] (se elige)
Se cobra $ 4.704. Le baja $ 196.
Pedido 121
Hoy, envío de 18 a 21
[ Leche 3 × 1 litro | Aceite de girasol 1 × 900 mililitros | Harina común 2 × 1 kilo ] (se elige)
Pedido 122
Hoy, envío de 18 a 21
[ Queso cremoso un cuarto kilo | Foco LED 2 × 9 watts | Pan casero 1 × 1 kilo ] (se elige)

(Casi listos)
9 de 9 listos
Dio de más. Se cobra $ 2.450, lo que confirmó.

(al tocar un producto)
Ese producto falta. Mirá qué eligió quien compró.

(al tocar un producto)
Poné cuántos gramos dio el queso del pedido 118.

(al tocar un producto)
Poné cuántos gramos dio el queso del pedido 122.

(al tocar «Ya están listos»)
Faltan 8. Marcalos o decí qué no hay.
```

#### 309 · Qué preparo para mañana

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-manana) · `ola5-manana`

**Para qué:** saber cuánto hornear, cortar o traer.

**Se entra desde:** Mi negocio hoy y Lo que se pasa.

**Cómo se comporta:**

- Suma lo ya pedido y lo que se suele vender ese día de la semana. El número final lo pone el comercio.
- Sin ventas anotadas dice «Sin dato».

**Aceptación:** la lista queda en el teléfono y no hace ningún pedido sola.

**Textos, en orden:**

```text
[ ‹ Mi negocio hoy ] → ola5-tablero
Para mañana
Cuánto hornear, para que no falte ni sobre.
Pan casero
Ya te pidieron 6 kilos. Solés vender 14 kilos.
[ − ]
20 kilos
[ + ]
Semitas
Ya te pidieron 2 docenas. Solés vender 7 docenas.
[ − ]
9 docenas
[ + ]
Medialunas
Ya te pidieron 3 docenas. Solés vender 5 docenas.
[ − ]
8 docenas
[ + ]
Torta de ricota
Ya te pidieron 1 unidad. Solo por encargo.
[ − ]
1 unidad
[ + ]
Ya te lo pidieron
Lo que solés vender
[ Guardar lo que voy a hornear ]
De dónde sale la cuenta
De los pedidos que ya aceptaste para mañana.
De lo que vendiste el mismo día en las últimas 4 semanas, si anotás las ventas del mostrador.
Si no anotás, dice «Sin dato» y el número lo ponés vos.
[ Qué reponer Lo que está por debajo de tu aviso ] → ola5-reponer

(Carnicería)
Cuánto pedirle al frigorífico, para que no falte ni sobre.
Asado de tira
Ya te pidieron 4 kilos. Solés vender 18 kilos.
22 kilos
Carne molida
Ya te pidieron 3 kilos. Solés vender 12 kilos.
15 kilos
Pollo entero
Ya te pidieron 2 unidades. Solés vender 9 unidades.
11 unidades
Chorizo
Nadie lo pidió todavía. Solés vender 6 kilos.
6 kilos
[ Guardar lo que voy a pedir ]

(Verdulería)
Cuánto traer del mercado, para que no falte ni sobre.
Tomate
Ya te pidieron 5 kilos. Solés vender 20 kilos.
25 kilos
Papa
Ya te pidieron 8 kilos. Solés vender 30 kilos.
38 kilos
Acelga
Ya te pidieron 2 atados. Solés vender 8 atados.
10 atados
Uva
Nadie lo pidió todavía. Solés vender 10 kilos.
10 kilos
[ Guardar lo que voy a traer ]

(Almacén)
Cuánto pedir de lo fresco, para que no falte ni sobre.
Leche
Ya te pidieron 4 litros. Solés vender 24 litros.
28 litros
Huevos
Ya te pidieron 1 docena. Solés vender 9 docenas.
10 docenas
Queso cremoso
Ya te pidieron 1 kilo. Solés vender 3 kilos.
4 kilos
Ya te pidieron 2 kilos. Lo que solés vender: sin dato.
2 kilos

(al tocar «Guardar lo que voy a hornear»)
✓ Lista guardada en este teléfono.
[ Comprarle a otro del lugar ] → ola5-entrecomercios
[ Cambiar la lista ]
```

#### 310 · Entró mercadería

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-entromercaderia) · `ola5-entromercaderia`

**Para qué:** sumar al stock lo que llegó y revisar el precio con el costo nuevo.

**Se entra desde:** Mi negocio hoy.

**Cómo se comporta:**

- Muestra cuánto deja cada producto. Si el costo pasó al precio, dice cuánto se pierde.
- El precio cambia solo si el comercio lo toca.
- Si algo vence, pide la fecha y avisa antes.

**Aceptación:** costo y ganancia no aparecen nunca en lo público (D-AL-9).

**Textos, en orden:**

```text
[ ‹ Mi negocio hoy ] → ola5-tablero
Entró mercadería
Anotás lo que llegó y cuánto pagaste. El stock se suma y te decimos a cuánto venderlo.
¿De quién? (opcional)
(campo: Ej.: el mayorista de siempre)
Yerba, 1 kilo
Entraron 10 · $ 40.500
¿Cuántos?
[ − ]
10
[ + ]
Pagaste cada uno
(campo: 4050)
Hoy lo vendés a
$ 5.400
Te deja
$ 1.350 cada uno
Con tu ganancia de siempre
(producto) $ 5.300 · [ Cambiar el precio a $ 5.300 ] (se elige) · Aceite de girasol, 900 mililitros · Entraron 12 · $ 28.320 · ¿Cuántos? · [ − ] · 12 · [ + ]
Pagaste cada uno
(campo: 2360)
Hoy lo vendés a
$ 3.150
Te deja
$ 790 cada uno
Con tu ganancia de siempre
(producto) $ 3.100 · [ Cambiar el precio a $ 3.100 ] (se elige) · Huevos, 12 unidades · Entraron 6 · $ 18.000 · ¿Cuántos? · [ − ] · 6 · [ + ]
Pagaste cada uno
(campo: 3000)
Hoy lo vendés a
$ 3.900
Te deja
$ 900 cada uno
¿Cuánto querés ganar sobre lo que pagás?
[ 20 % | 30 % | 40 % | 50 % ] (se elige)
Es tu número. La plataforma no lo sugiere ni se lo muestra a nadie.
¿Algo de esto vence?
[ No | Sí ] (se elige)
Pagaste en total
$ 86.820
[ Guardar ]
Lo que pagaste y lo que ganás lo ven solo el titular y quien él elija. Quien compra no lo ve nunca.

(Subió el costo)
Entraron 10 · $ 56.000
(campo: 5600)
Perdés $ 200
$ 7.300
[ Cambiar el precio a $ 7.300 ] (se elige)
$ 102.320

(Guardado)
✓ Sumamos 28 cosas a tu stock. 1 precio cambió.
[ Ver mi stock ] → ola5-stock
[ Anotar otra entrada ]

(al tocar «Sí»)
¿Cuándo vence lo primero?
Te avisamos unos días antes, en «Lo que se pasa».

(al tocar «Guardar»)
✓ Sumamos 28 cosas a tu stock.
```

#### 311 · Lo que se pasa

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-loquesepasa) · `ola5-loquesepasa`

**Para qué:** mover lo que se va a perder.

**Se entra desde:** Mi negocio hoy.

**Cómo se comporta:**

- Ponerlo en promoción, darlo, anotar que se perdió o dejarlo.
- «Darlo» aparece solo en lo que está cerrado en su envase y sin vencer (D-AL-11).
- Lo vencido solo se puede sacar y anotar.
- Muestra lo perdido y lo recuperado del mes.

**Aceptación:** la promoción se confirma en su pantalla: desde acá no sale ninguna sola, y la plataforma no la sugiere (D-MA-4): son cuatro opciones iguales.

**Textos, en orden:**

```text
[ ‹ Mi negocio hoy ] → ola5-tablero
Lo que se pasa
Lo que conviene mover antes de que se pierda.
Por mover: 3 productos
$ 44.800
Pan casero
3 kilos · $ 8.400 a tu precio
De esta mañana
¿Qué hacés?
[ Ponerlo en promoción ]
[ Se perdió ]
[ Dejarlo ]
Medialunas
2 docenas · $ 8.400 a tu precio
De esta mañana
¿Qué hacés?
[ Ponerlo en promoción ]
[ Se perdió ]
[ Dejarlo ]
Pan dulce
4 unidades · $ 28.000 a tu precio
Vence en 6 días
¿Qué hacés?
[ Ponerlo en promoción ]
[ Darlo ]
[ Se perdió ]
[ Dejarlo ]
Este mes
Se perdió
$ 18.400
Salió en promoción
$ 46.200
Lo diste
$ 9.800
Lo ves solo vos. Sirve para pedir u hornear la cantidad justa.
[ Ver qué preparo para mañana ] → ola5-manana
Lo vencido no se vende ni se regala: se saca de la vidriera y se anota. Para dar va solo lo que está cerrado en su envase y sin vencer.

(Carnicería)
$ 56.050
Carne molida
1 kilo y medio · $ 14.700 a tu precio
Es de hoy
Pollo entero
3 unidades · $ 36.750 a tu precio
Vence mañana
Chorizo
medio kilo · $ 4.600 a tu precio
Venció ayer

(Verdulería)
$ 29.700
Tomate
4 kilos · $ 8.800 a tu precio
Está muy maduro
Acelga
5 atados · $ 6.500 a tu precio
De hace 2 días
Banana
6 kilos · $ 14.400 a tu precio
Madura en 2 días

(Almacén)
$ 22.900
Leche
5 litros · $ 9.500 a tu precio
Vence en 2 días
Queso cremoso
1 kilo · $ 9.800 a tu precio
Harina común
3 kilos · $ 3.600 a tu precio
Vence en 12 días

(al tocar «Ponerlo en promoción»)
✓ Elegiste ponerlo en promoción.
[ Poner la promoción ] → ola5-promocion

(al tocar «Se perdió»)
✓ Anotado. Ya no se ve en tu vidriera.

(al tocar «Darlo»)
✓ Elegiste darlo.
[ Ofrecerlo en «Dar y reusar» ] → ola5-dar
```

## 7. Cambios en pantallas que ya existían

- **Mercado · portada** (`ola5-mercado`): en «Vidrieras especiales» se suman «Las vidrieras por rubro» y «Almacén».
- **Mis ofertas** (`ola5-misofertas`): botones «Cargar según mi rubro» y «Mis góndolas».
- **Mi negocio hoy** (`ola5-tablero`): tarjeta «Para trabajar menos», con cinco enlaces a lo nuevo.
- **Mi lista** (`ola5-lista`): un grupo por comercio con lo que se agregó en cada vidriera y «Si falta algo, qué preferís» en el del almacén. Un pedido sigue siendo de un solo comercio.

## 8. Comprobación

Las 24 pantallas se probaron en un navegador a 390 px de ancho, tocando cada botón desde cada estado: sin errores, sin texto que se salga y con todos los botones de 44 px o más. Contraste mínimo medido: 6,28 a 1. Se probó además el recorrido entero: traer una lista, elegir qué hacer si falta algo, sumar de tres vidrieras y ver todo en Mi lista. Son pruebas del dibujo, no del programa.

Una auditoría de este PR, el 1-ene-2027, encontró tres diferencias con reglas firmadas (D-MA-4, D-MA-16 y D-MA-29) y otras menores. Se corrigieron 19 dibujos y estas fichas. Después se volvieron a medir en esos 19 el ancho y el contraste, y se repitió el recorrido entero.
