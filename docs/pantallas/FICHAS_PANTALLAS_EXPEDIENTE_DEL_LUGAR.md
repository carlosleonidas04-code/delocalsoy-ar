# Fichas de las pantallas del expediente del lugar

Estado: pantallas aprobadas por la DH el 23-dic-2026. La ratificación es la etiqueta `r9-ratificado` del pedido de fusión que suma esta ficha. Nada de esto está programado. Los sellos, la lista, comparar y Más se construyen en la Ola 2; el resumen, «Qué hay», «Qué pasa» y «Quién lo cuida», en la Ola 3; «Qué se hace», en la Ola 4; «Qué circula», en la Ola 5; las cifras y las descargas, en la Ola 6.

Dibujo que manda: [lienzo de la plataforma](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP). Son 15 pantallas. Parten de `../rediseno/ESPECIFICACION_OLA3_EXPEDIENTE.md` (F-2 y F-3) y de `../rediseno/FICHAS_PANTALLAS_OLA2_DESTRABADAS.md` §8.2, §8.4, §11 y §15, que conservan las decisiones de origen y las rutas del servidor. Donde los textos difieren, vale esta ficha. No es la de `FICHAS_PANTALLAS_LUGAR_Y_OTROS_TEMAS.md`, que trata la planificación de una localidad, un barrio o una cuadra.

## 1. Reglas

Valen las medidas de `../rediseno/FICHAS_PANTALLAS_OLA2_DESTRABADAS.md` §1 y los textos de espera, de falla y sin conexión de su §2. Además:

- «Sin dato» no es cero. Nunca se muestra un cero donde nadie cargó.
- Una cifra que cuenta personas se muestra desde 5. Si el lugar no llega, se muestra la del departamento, aparte y con su nombre.
- Los lugares no se comparan ni se ordenan por sus cifras.
- Las pestañas del expediente son seis y van siempre en este orden: Resumen, Qué hay, Qué pasa, Qué se hace, Qué circula, Quién lo cuida.
- Una pestaña cuya ola no llegó no se muestra. No se deja una pestaña en construcción.
- Lo protegido muestra la zona, no el punto. El servidor no manda el punto exacto.
- Los códigos con G, P y Q (G5, P7, Q5) son pantallas de `FICHAS_PANTALLAS_PLANIFICACION_COMUNES.md`, `FICHAS_PANTALLAS_PARADAS.md` y `FICHAS_PANTALLAS_LUGAR_Y_OTROS_TEMAS.md`.

## 2. Pantallas

En los textos:

- `[ … ]` es un botón o un enlace y `→` dice qué pantalla abre. `( )` es una opción única y `[ ]`, una que se suma a otras. «(viene elegida)» y «(viene marcada)» dicen cómo se abre la pantalla.
- `|` separa lo que va en la misma línea. «(acá)» es la pestaña abierta.
- Primero va la pantalla como se abre. Después de cada línea en blanco va lo que cambia, y entre paréntesis, cuándo. Lo que no se nombra queda igual.
- `{…}` se completa con el dato. `{…}` solo en una línea quiere decir que la lista sigue con los demás datos.

Nombres, lugares, fechas, precios y cantidades son de ejemplo: en la plataforma salen de los datos. No se copian los avisos de «diseño propuesto» ni los «atajos del prototipo».

### Un departamento con datos · resumen

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola3-capital)

**Para qué:** entender un lugar con datos en una sola mirada y elegir por dónde seguir.

**Cómo se comporta:**

- Es el resumen del expediente (F-2) cuando el lugar tiene datos. Cada tarjeta abre su pestaña.
- Las pestañas son seis y siempre van en el mismo orden.
- Los lugares de adentro van por orden alfabético, de a 5, con su estado de activación.

**Aceptación:**

- Cada cifra dice de cuántos es, por ejemplo «12 de 148 con datos».
- La misma cifra da lo mismo en el resumen, en su pestaña y en «Cifras y descargas».

**Textos, en orden:**

```text
Capital
San Juan | Capital (acá)
● Activo
Tiene vecinos que participan todas las semanas desde hace dos meses, y una persona referente o mediadora.
Resumen (acá) | Qué hay | Qué pasa | Qué se hace | Qué circula | Quién lo cuida
[ Qué hay · 48 lugares públicos · 4 fuentes · Último dato: 30 nov 2026 ] → Qué hay
[ Qué pasa · 38 reportes abiertos · En este lugar hay reportes abiertos de Arbolado, Luminaria y Vereda. ] → Qué pasa
[ Qué se hace · 4 propuestas · 3 pedidos a organismos · Hay 1 pedido sin respuesta fuera de plazo. ] → Qué se hace
[ Qué circula · 11 comercios y oficios · 15 ofertas · 8 de 15 ofertas dicen que se hacen en San Juan. ] → Qué circula
[ Quién lo cuida · 2 referentes · 1 mediación · Los reportes los revisa la moderación de Capital. ] → Quién lo cuida
Lugares dentro de Capital
12 de 148 con datos. Mapeado 131 · Con fuente 12 · En activación 4 · Activo 1
En orden alfabético. No comparamos lugares.
[ Barrio 25 de Mayo · Barrio · Mapeado ] → Mi lugar
[ Barrio Mitre · Barrio · Mapeado ] → Mi lugar
[ Centro · Distrito · En activación ] → Mi lugar
[ Concepción · Distrito · Con fuente ] → Mi lugar
[ Desamparados · Distrito · Con fuente ] → Mi lugar
[ Ver más ]
[ Planificación de este lugar ] → Planificación del lugar

(al tocar «Ver más»)
[ Trinidad · Distrito · Con fuente ] → Mi lugar
[ Villa Santo Tomás · Barrio · Mapeado ] → Mi lugar
Mostrando 7 de 148.
[ Buscar otro lugar ] → Dónde está la plataforma
```

### Expediente · departamento sin activar

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola3-expediente)

**Para qué:** ver un departamento que todavía no tiene datos, sin que parezca roto.

**Cómo se comporta:**

- Reemplaza el dibujo anterior de F-2: ahora las seis pestañas funcionan y cada una tiene su texto cuando está vacía.
- Ofrece lo que sí se puede hacer: reportar, proponer, sumar un comercio o preguntar.

**Aceptación:**

- En ningún lado aparece un cero donde nadie cargó datos.
- Las pestañas cambian con el teclado y dicen cuál está abierta.

**Textos, en orden:**

```text
Rawson
San Juan | Rawson (acá)
○ Mapeado
Está en el mapa, todavía sin datos publicados.
[ Resumen ]
[ Qué hay ]
[ Qué pasa ]
[ Qué se hace ]
[ Qué circula ]
[ Quién lo cuida ]
Qué hay
Sin dato todavía.
Nadie publicó datos de este lugar todavía.
Qué pasa
Todavía no hay reportes de este lugar.
[ Reportar algo de acá ] → Reportar, paso 1
Qué se hace
Todavía no hay propuestas ni pedidos de este lugar.
Qué circula
Sin dato todavía.
Nadie cargó comercios ni oficios de este lugar.
Quién lo cuida
Todavía no hay referentes ni mediadores en este lugar.
Los reportes de acá los revisa la moderación de Rawson.
Lugares dentro de Rawson
0 de 207 con datos. Mapeado 207
[ Colonia Médano de Oro · Mapeado ] → Un paraje
[ Colonia Pan de Azúcar · Mapeado ] → Un paraje
[ Ver más ]
[ Planificación de este lugar ] → Planificación del lugar

(en la pestaña «Qué hay», además)
No quiere decir que no haya nada.

(en la pestaña «Qué se hace», además)
Una propuesta puede arrancar con tres vecinos.
[ Ver qué se puede proponer ] → Planificación del lugar

(en la pestaña «Qué circula»)
Nadie cargó comercios ni oficios de este lugar. No quiere decir que no haya.
[ Sumar el primero ] → Sumar un comercio o un oficio
[ Ir al mercado ] → Mercado

(en la pestaña «Quién lo cuida», además)
Cómo llegar a estas personas
No publicamos teléfonos ni correos. Si algo está mal en el lugar, reportalo: lo ven quienes lo cuidan.
[ Preguntar ] → Preguntar

(al tocar «Ver más»)
[ El Medanito · Mapeado ] → Un paraje
[ Villa Krause · Mapeado ] → Un paraje
```

### Un paraje

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola3-paraje)

**Para qué:** ver un lugar chico, que casi siempre tiene pocos datos.

**Cómo se comporta:**

- Cuando el lugar no llega a 5, se muestra el dato del departamento en un recuadro aparte que dice de dónde es.
- Los reportes se pueden leer aunque no se dé la cifra.

**Aceptación:**

- El dato del departamento nunca se ve como si fuera del paraje.
- Con 4 reportes propios no aparece ningún número del paraje.

**Textos, en orden:**

```text
Malimán
San Juan | Iglesia | Angualasto | Malimán (acá)
○ Mapeado
Paraje. Está en el mapa, todavía sin datos publicados.
[ Resumen ]
[ Qué hay ]
[ Qué pasa ]
[ Qué se hace ]
[ Qué circula ]
[ Quién lo cuida ]
Qué hay
Sin dato todavía.
Nadie publicó datos de este lugar todavía.
Qué pasa
Pocos reportes todavía.
Dato de Iglesia
11 abiertos
Este lugar todavía tiene pocos datos para mostrar una cifra propia.
Qué se hace
Todavía no hay propuestas ni pedidos de este lugar.
Qué circula
Sin dato todavía.
Nadie cargó comercios ni oficios de este lugar.
Quién lo cuida
Todavía no hay referentes ni mediadores en este lugar.
Los reportes de acá los revisa la moderación de Iglesia.
Este lugar no tiene otros adentro.
[ Planificación de este lugar ] → Planificación del lugar

(en la pestaña «Qué hay», además)
No quiere decir que no haya nada.

(en la pestaña «Qué pasa», además)
Pocos reportes todavía para mostrar una cifra.
[ Camino cortado · 5 dic · En evaluación · Pocas corroboraciones ] → Detalle del reporte
[ Agua para tomar · 22 nov · Recibido · Pocas corroboraciones ] → Detalle del reporte
[ Reportar algo de acá ] → Reportar, paso 1

(en la pestaña «Qué se hace», además)
Una propuesta puede arrancar con tres vecinos.
[ Ver qué se puede proponer ] → Planificación del lugar

(en la pestaña «Qué circula»)
Nadie cargó comercios ni oficios de este lugar. No quiere decir que no haya.
[ Sumar el primero ] → Sumar un comercio o un oficio
[ Ir al mercado ] → Mercado

(en la pestaña «Quién lo cuida», además)
1 referente · 1 mediación
Cuidan todo el departamento.
Cómo llegar a estas personas
No publicamos teléfonos ni correos. Si algo está mal en el lugar, reportalo: lo ven quienes lo cuidan.
[ Reportar algo de acá ] → Reportar, paso 1
[ Preguntar ] → Preguntar
```

### Qué hay

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola3-quehay)

**Para qué:** ver qué lugares públicos y servicios hay, por tipo y con su fuente.

**Cómo se comporta:**

- Los tipos van por orden alfabético y se abren de a uno. Adentro se ven hasta 3 y un enlace a la lista completa.
- Un lugar protegido muestra la zona, no el punto.

**Aceptación:**

- Cada tipo dice su fuente y su fecha.
- Un lugar protegido no trae su ubicación exacta ni en los datos que recibe el teléfono.

**Textos, en orden:**

```text
Capital
San Juan | Capital (acá)
Resumen | Qué hay (acá) | Qué pasa | Qué se hace | Qué circula | Quién lo cuida
48 lugares públicos, de 4 fuentes.
Hay datos de 12 de 148 lugares de adentro. En los demás no quiere decir que no haya nada: nadie lo cargó todavía.
[ Corredores · 2 · + ]
[ Edificios y equipamiento · 18 · + ]
[ Espacios verdes · 9 · + ]
[ Infraestructura · 6 · + ]
[ Patrimonio · 5 · + ]
[ Servicios · 8 · + ]
Los tipos van en orden alfabético. Decimos qué hay, no si alcanza.
[ Ver en el mapa ] → Mapa
[ Ver los lugares, en lista ] → Los lugares, en lista
[ Cifras y descargas · Lo que se sabe, para mirar o bajar ] → Cifras y descargas
[ Sumar un lugar que falta · Lo puede hacer cualquiera ] → Sumar un lugar que falta
[ De dónde salen los datos · Fuentes y licencias ] → Datos abiertos

(al tocar «Corredores»)
[ Corredores · 2 · – ]
Son trazados provisionales: todavía no los confirmó el territorio.
[ Corredor de ejemplo A · Centro ] → Un lugar público
[ Corredor de ejemplo B · Desamparados ] → Un lugar público
Fuente: [fuente] · al 30 nov 2026
[ Verlos en la lista ] → Los lugares, en lista

(al tocar «Edificios y equipamiento»)
[ Edificios y equipamiento · 18 · – ]
[ Biblioteca de ejemplo · Centro ] → Un lugar público
[ Centro vecinal de ejemplo · Trinidad ] → Un lugar público
[ Escuela de ejemplo · Concepción ] → Un lugar público
Fuente: [fuente] · al 30 nov 2026
[ Ver los 18 en la lista ] → Los lugares, en lista

(al tocar «Patrimonio»)
[ Patrimonio · 5 · – ]
[ Casa histórica de ejemplo · Centro ] → Un lugar público
[ Lugar protegido de ejemplo · Concepción · Lugar protegido: mostramos la zona, no el punto exacto. ] → Un lugar público
[ Templo de ejemplo · Trinidad ] → Un lugar público
Fuente: [fuente] · al 2 sep 2026
[ Ver los 5 en la lista ] → Los lugares, en lista

(en un lugar sin datos)
Rawson
San Juan | Rawson (acá)
Resumen | Qué hay (acá) | Qué pasa | Qué se hace | Qué circula | Quién lo cuida
Sin dato todavía.
Nadie publicó datos de este lugar todavía. No quiere decir que no haya nada.
[ Sumar un lugar público ] → Sumar un lugar que falta
[ Reportar algo de acá ] → Reportar, paso 1
[ Ver dónde hay datos ] → Dónde está la plataforma
```

### Qué pasa

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola3-quepasa)

**Para qué:** ver qué se reportó en el lugar y en qué quedó.

**Cómo se comporta:**

- Es F-3 con los tres filtros funcionando. Las reglas de contenido son las de `ESPECIFICACION_OLA3_EXPEDIENTE.md`.
- De a 20, del cambio más nuevo al más viejo. Con más de 20 aparecen «Anterior» y «Siguiente».

**Aceptación:**

- Las corroboraciones se cuentan desde 5. Antes dice «Pocas corroboraciones».
- Al cambiar de filtro, se anuncia cuántos hay.

**Textos, en orden:**

```text
Capital
San Juan | Capital (acá)
Resumen | Qué hay | Qué pasa (acá) | Qué se hace | Qué circula | Quién lo cuida
[ Abiertos ]
[ Resueltos ]
[ Todos ]
En este lugar hay reportes abiertos de Arbolado, Luminaria y Vereda.
[ Luminaria · 9 dic · ●●●○ · En gestión · Centro · 7 personas lo corroboran ] → Detalle del reporte
[ Vereda · 7 dic · ●●○○ · En evaluación · Observado · Trinidad · Pocas corroboraciones ] → Detalle del reporte
[ Arbolado · 2 dic · ●○○○ · Recibido · Desamparados · Pocas corroboraciones ] → Detalle del reporte
[ Vereda · 28 nov · ●●●○ · En gestión · Concepción · 5 personas lo corroboran ] → Detalle del reporte
Mostrando 1 a 4 de 38
Del cambio más reciente al más viejo. Nunca por cantidad de corroboraciones.
[ Reportar algo de acá ] → Reportar, paso 1
[ Ver en el mapa ] → Mapa

(al tocar «Resueltos»)
[ Luminaria · 21 nov · ●●●● · Resuelto · Centro · Pocas corroboraciones ] → Detalle del reporte
[ Agua en la calle · 15 nov · ●●●● · Resuelto · Trinidad · 6 personas lo corroboran ] → Detalle del reporte
Mostrando 1 a 2 de 12

(al tocar «Todos»)
[ Luminaria · 21 nov · ●●●● · Resuelto · Centro · Pocas corroboraciones ] → Detalle del reporte
[ Agua en la calle · 15 nov · ●●●● · Resuelto · Trinidad · 6 personas lo corroboran ] → Detalle del reporte
[ Vereda · 11 nov · No corresponde · Centro · Pocas corroboraciones ] → Detalle del reporte
Mostrando 1 a 7 de 53
```

### Qué se hace

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola4-sehace)

**Para qué:** ver en un solo lugar las propuestas, los pedidos a organismos y lo que hace falta.

**Cómo se comporta:**

- Muestra hasta 3 propuestas y 3 pedidos, con el enlace al resto.
- «Sin respuesta», «En plazo» y «Contestó en plazo» salen de las fechas. Nadie los elige.
- Una propuesta en marcha abre su seguimiento.
- Muestra un tema en discusión del lugar y lleva a todos.

**Aceptación:**

- Un pedido vencido y sin contestar lo dice el día siguiente al vencimiento.
- Siempre se lee «Son propuestas, no compromisos de obra.».

**Textos, en orden:**

```text
Capital
San Juan | Capital (acá)
Resumen | Qué hay | Qué pasa | Qué se hace (acá) | Qué circula | Quién lo cuida
Propuestas
[ Cartel y refugio en la parada · Paradas · Presentada ] → P7
[ Señal y recorridos · Paradas · Juntando apoyo ] → G6
[ Varios arreglos en la misma cuadra · Vereda, luz y sombra · Juntando apoyo ] → Q5
[ Ver las 4 propuestas ] → G5
Son propuestas, no compromisos de obra.
Decidir juntos
Se conversa por acá y se decide en asamblea.
[ Qué arreglar primero en el barrio · En discusión · asamblea el 16 ene ] → Un tema
[ Ver todos los temas ] → Decidir juntos
Pedidos a organismos
Lo que ya se presentó, con su plazo. Si no contestan, lo decimos.
Reparar luces de la avenida
A [organismo] · presentado el 2 nov
Sin respuesta
El plazo venció el 2 dic
Rampas en cuatro esquinas
A [organismo] · presentado el 20 nov
En plazo
Tiene hasta el 20 dic para contestar
Limpiar la acequia
A [organismo] · presentado el 1 oct
Contestó en plazo
18 oct · «Se programó para noviembre»
Lo que hace falta
2 cosas que no se consiguen acá.
[ Ver y anotar ] → Lo que hace falta
¿Querés que cambie algo?
Una propuesta arranca con un problema reportado y tres vecinos.
[ Armar una propuesta ] → Planificación del lugar
[ Reportar algo de acá ] → Reportar, paso 1
```

### Qué circula

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-circula)

**Para qué:** ver qué se vende, se hace y se cambia en el lugar.

**Cómo se comporta:**

- Las cifras son declaradas por cada comercio y la pantalla lo dice.
- Lo que no dice dónde se hace se cuenta aparte, no como «de afuera».
- Un total que cuenta personas se muestra desde 5. Los comercios y las ofertas se cuentan desde 1.
- Al lado de la cuenta por oferta va la cuenta por comercio, para que uno solo con muchas ofertas no parezca un lugar entero (especificación del 5.2 a 5.5, §11, firmada por la DH el 25-dic-2026).
- Algo hecho en un barrio cuenta también para su departamento y para San Juan. Algo hecho «en Capital» no cuenta como hecho en Centro.
- Al abrir muestra solo lo que ya existe: el mercado, los oficios y «Lo que hace falta». Ferias, compras entre varios, instituciones, horas, alojamiento, dar y reusar y voluntariado aparecen con su paquete, sin renglones apagados ni «próximamente».
- Sin ningún comercio dice «Todavía nadie cargó un comercio en {lugar}», no que no haya, y muestra lo del escalón siguiente, dicho como tal.

**Aceptación:**

- «8 de 15» coincide con lo que da la vidriera con el mismo lugar.
- Nunca un porcentaje, una flecha, un color de bien o mal ni otro lugar al lado.
- No hay ningún orden por precio, por cantidad ni por comercio.

**Textos, en orden:**

```text
Capital
San Juan | Capital (acá)
Resumen | Qué hay | Qué pasa | Qué se hace | Qué circula (acá) | Quién lo cuida
11 comercios y oficios, con 15 ofertas.
Hay datos de 4 de 148 lugares de adentro. En los demás nadie cargó nada todavía.
Hecho en San Juan
8 de 15 ofertas dicen que se hacen en San Juan. 6 dicen que se hacen acá, en Capital.
Son de 5 de los 11 comercios. Uno solo no puede llenar la cuenta.
Lo declara cada comercio. Las otras 7 no dicen dónde se hacen.
[ Ver la vidriera ] → La vidriera
Qué se mueve ahora
[ Mercado · 11 rubros, en orden alfabético ] → Mercado
[ Oficios y servicios · Arreglos, clases, turnos y alquileres ] → Oficios y servicios
Lo que hace falta
2 cosas que no se consiguen acá.
[ Ver y anotar ] → Lo que hace falta
Decimos qué hay y de dónde sale. No comparamos comercios ni lugares.

(si nadie cargó un comercio)
Todavía nadie cargó un comercio en Capital
No quiere decir que no haya: nadie lo sumó todavía.
[ Sumar un comercio o un oficio ] → Sumar un comercio o un oficio
En el escalón siguiente
En San Juan hay 40 comercios y oficios, con 120 ofertas.
Son de toda la provincia, no de Capital.
[ Ver la vidriera de San Juan ] → La vidriera
Lo que hace falta
Si algo no se consigue acá, anotalo: alguien del lugar se puede ofrecer.
[ Ver y anotar ] → Lo que hace falta
```

### Quién lo cuida

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola3-quiencuida)

**Para qué:** saber quién acompaña y modera el lugar, sin exponer a nadie.

**Cómo se comporta:**

- Las personas aparecen con su alias. No hay teléfonos ni correos.
- Cada cosa pública dice «A confirmar» hasta que haya una fuente que diga quién la mantiene.
- Si el lugar no tiene a nadie propio, se muestra quién cuida el departamento, aparte y con su nombre.
- Lleva a las organizaciones del lugar.
- Lleva a «Cómo recibe este lugar».

**Aceptación:**

- Ninguna respuesta del servidor trae el nombre ni el correo de esas personas.
- No se nombra a un organismo como responsable sin fuente y fecha.

**Textos, en orden:**

```text
Capital
San Juan | Capital (acá)
Resumen | Qué hay | Qué pasa | Qué se hace | Qué circula | Quién lo cuida (acá)
Se muestran con un alias, nunca con su nombre.
Referentes
Conocen el lugar y ayudan a que la plataforma sirva acá. No representan al municipio.
biblio_centro
Educación · Centro
huerta_trinidad
Hábitat · Trinidad
Mediación
Cargan reportes de vecinos que no usan la plataforma.
Mediación de asamblea
Capital
✓ Aval vigente de la asamblea
Quién revisa los reportes
La moderación de Capital.
Cada decisión lleva un motivo que puede leer cualquiera.
[ Ver los reportes ] → Qué pasa
Organizaciones
Uniones vecinales, clubes, cooperativas y escuelas de acá.
[ Ver las organizaciones ] → Organizaciones
[ Cómo recibe este lugar ] → Cómo recibe este lugar
Quién mantiene cada cosa
Acequias y desagües | A confirmar
Árboles de la vereda | A confirmar
Luces de la calle | A confirmar
Plazas y parques | A confirmar
Veredas | A confirmar
Se completa cuando haya una fuente que lo diga, con su fecha. Mientras tanto no nombramos a ningún organismo.
Cómo llegar a estas personas
No publicamos teléfonos ni correos. Si algo está mal en el lugar, reportalo: lo ven quienes lo cuidan.
[ Reportar algo de acá ] → Reportar, paso 1
[ Preguntar ] → Preguntar
[ Cómo se elige a cada persona ]

(al abrir «Cómo se elige a cada persona»)
- Referente: lo propone la administración y lo ratifica la dirección de la plataforma.
- Mediación: le da su aval la asamblea o la comisión vecinal, que también se lo puede retirar.

(en un lugar sin nadie todavía)
Malimán
San Juan | Iglesia | Malimán (acá)
Resumen | Qué hay | Qué pasa | Qué se hace | Qué circula | Quién lo cuida (acá)
Todavía no hay referentes ni mediadores en este lugar.
Los reportes de acá los revisa la moderación de Iglesia.
Dato de Iglesia
1 referente · 1 mediación
Cuidan todo el departamento. Este lugar todavía no tiene a nadie propio.
Cómo llegar a estas personas
No publicamos teléfonos ni correos. Si algo está mal en el lugar, reportalo: lo ven quienes lo cuidan.
[ Reportar algo de acá ] → Reportar, paso 1
[ Preguntar ] → Preguntar
[ Cómo se elige a cada persona ]
```

### Un lugar público

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-lugar-publico)

**Para qué:** ver la ficha de una biblioteca, una plaza o una escuela y sumar lo que uno sabe.

**Cómo se comporta:**

- Lo que nadie cargó dice «Sin dato».
- Lo que cuenta un vecino pasa por revisión antes de verse.
- Reúne los reportes abiertos y las propuestas de ese lugar.
- «Lo que viene acá» se suma con el 5.29 (1-ene-2027, espera la firma). Sin eventos ni circuitos no aparece.

**Aceptación:**

- Un aporte sin revisar no lo ve nadie más.
- La ficha dice su fuente y su fecha, y abre su historial.

**Textos, en orden:**

```text
[ Qué hay en Capital ] → Qué hay
Con fuente | Cultura
Biblioteca de ejemplo
Centro, Capital
Para ir
Horario | Sin dato
Entrada accesible | Sin dato
Baño accesible | Sin dato
Nadie cargó estos datos todavía. No quiere decir que no tenga.
[ Contar algo que sé ]
Qué pasa acá
1 reporte abierto.
[ Vereda rota en la entrada · En evaluación · 7 dic ] → Detalle del reporte
Lo que viene acá
[ Taller de lectura de ejemplo · Sábado 9 de enero, de 10 a 12 · Confirmado ] → Qué pasa estos días
[ Patrimonio a pie por el centro · Un circuito que pasa por acá ] → Un circuito
Qué se hace
Todavía no hay propuestas para este lugar.
[ Ver qué se puede proponer ] → Planificación del lugar
[ Reportar algo de acá ] → Reportar, paso 1
[ Ver en el mapa ] → Mapa
Fuente: [fuente] · al 30 nov 2026
[ Historial de esta ficha · Qué cambió y por qué ] → Historial de una ficha

(si falta algo o hay un error, uno por vez)
Elegí de qué se trata.
Contá un poco más.
Parece que hay un teléfono, un DNI o un correo. Sacalo y probá de nuevo.

(al tocar «Contar algo que sé»)
[ Cerrar ]
¿Qué sabés?
( ) El horario
( ) Si se puede entrar sin escalones
( ) Ya no está o se mudó
( ) Otra cosa
Contalo
No escribas nombres de personas, teléfonos, correos ni documentos.
(campo)
[ Enviar ]

(al enviar)
[ Contar algo que sé ]
✓ Gracias. Alguien lo revisa antes de mostrarlo.
```

### Sumar un lugar que falta

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-lugar-proponer)

**Para qué:** sumar un lugar público que no está en el mapa.

**Cómo se comporta:**

- Es otra cosa que sumar un comercio: acá solo entran lugares abiertos a la comunidad.
- Mientras se escribe el nombre se avisa si hay uno parecido. No impide seguir.
- Si no se aprueba, quien lo propuso lee el motivo.

**Aceptación:**

- Una dirección de una casa particular no se publica.
- Hasta que se aprueba, no aparece en «Qué hay» ni en el mapa.

**Textos, en orden:**

```text
[ Qué hay en Capital ] → Qué hay
Sumar un lugar que falta
Una canchita, una biblioteca, un centro vecinal. Cualquiera puede sumarlo.
¿Cómo se llama?
(campo)
¿Qué es?
(lista: Elegí / Biblioteca o cultura / Cancha o club / Centro de salud / Centro vecinal / Escuela o jardín / Plaza o parque / Otro)
¿Dónde queda?
(campo)
Una esquina o una referencia. Nunca tu casa.
Contá algo (opcional)
No escribas nombres de personas, teléfonos, correos ni documentos.
(campo)
[ ] Es un lugar público o abierto a la comunidad.
[ Mandar a revisión ]

(si falta algo o hay un error, uno por vez)
Decí cómo se llama.
Elegí qué es.
Decí dónde queda.
Marcá la casilla si es un lugar abierto a la comunidad.
Parece que hay un teléfono, un DNI o un correo. Sacalo y probá de nuevo.

(al tocar «Mandar a revisión», con todo completo)
[ Qué hay en Capital ] → Qué hay
✓ Quedó en revisión.
{nombre}
Cuando se apruebe, aparece en «Qué hay» y en el mapa. Si no, te contamos el motivo.
[ Volver a Qué hay ] → Qué hay
[ Sumar otro ]

(si el nombre se parece a uno que ya está)
Ya hay uno parecido: Biblioteca de ejemplo, en Centro.
[ Es ese, ver su ficha ] → Un lugar público
Si es otro, seguí.
```

### Cifras y descargas

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-lugar-cifras)

**Para qué:** leer las cifras de un lugar y bajarlas para usarlas.

**Cómo se comporta:**

- Las cifras son las mismas que se ven en el expediente.
- Se baja una planilla (CSV) o un archivo de mapa (GeoJSON), con fuente, fecha y licencia en cada fila.
- En un lugar con pocos datos no hay cifra propia: se muestra la del departamento, aparte.

**Aceptación:**

- El archivo no trae datos de personas, la ubicación exacta de los reportes ni la de lugares protegidos.
- Un grupo de menos de 5 personas tampoco aparece en el archivo.

**Textos, en orden:**

```text
[ Qué hay en Capital ] → Qué hay
Cifras de Capital
Cada cifra dice de cuántos se miraron.
Qué hay
Lugares públicos | 48
Lugares de adentro con datos | 12 de 148
Qué pasa
Reportes abiertos | 38
Resueltos | 12 de 53
Qué se hace
Propuestas | 4
Pedidos contestados | 1 de 3
Qué circula
Comercios y oficios | 11
Ofertas hechas en San Juan | 8 de 15
Lo declara cada comercio
Descargar los datos
¿Qué querés bajar?
[ ] Comercios y ofertas
[ ] Lugares públicos (viene marcada)
[ ] Propuestas y pedidos
[ ] Reportes, sin ubicación exacta
¿Para qué lo vas a usar?
( ) Para una planilla (CSV)
( ) Para un mapa (GeoJSON)
[ Preparar la descarga ]
No incluye datos de personas ni la ubicación de lugares protegidos.
[ De dónde salen los datos ] → Datos abiertos

(si falta algo o hay un error, uno por vez)
Elegí para qué lo vas a usar.
Elegí al menos una cosa.

(al tocar «Preparar la descarga», con todo elegido)
✓ Lista para bajar
1 archivo para planilla, al 19 dic 2026.
Trae la fuente, la fecha y la licencia de cada dato.
[ Descargar ]
[ Elegir otra cosa ]

(en un lugar con pocos datos)
Cifras de Barrio Mitre
Acá hay pocos datos todavía.
Pocos reportes todavía.
Con menos de 5 no mostramos la cifra, para que nadie quede expuesto.
Dato de Capital
38 reportes abiertos
```

### Los lugares, en lista

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola2-lista)

**Para qué:** recorrer los lugares sin usar el mapa.

**Cómo se comporta:**

- Es la ficha de `FICHAS_PANTALLAS_OLA2_DESTRABADAS.md` §8.2, con el lugar elegido y el paso de página funcionando.
- Muestra lo mismo que el mapa con las mismas capas. De a 20, por orden alfabético.

**Aceptación:**

- Todo lo que se ve en el mapa se puede encontrar acá con teclado y lector de pantalla.
- Lo que no tiene datos dice «sin dato» en la lista desplegable y no se puede confundir con cero.

**Textos, en orden:**

```text
[ Mapa ] → Mapa
Los lugares, en lista
Lo mismo que ves en el mapa, en texto.
Lugar: Centro
[ Ver todo Capital ]
Qué ver
(lista: Recursos del lugar (12) / Problemas reportados (4) / Espacio público y comunidad (sin dato) / Corredores (sin dato))
Recursos del lugar
Mostrando 1 a 12 de 12
[ Biblioteca de ejemplo 1 · Recurso del lugar · Centro · Capital ] → Qué hay
[ Centro de salud de ejemplo 1 · Recurso del lugar · Centro · Capital ] → Qué hay
[ Centro de salud de ejemplo 7 · Recurso del lugar · Centro · Capital ] → Qué hay
{…}
En orden alfabético.
[ Volver al mapa ] → Mapa

(al tocar «Ver todo Capital»)
[ Mapa ] → Mapa
Los lugares, en lista
Lo mismo que ves en el mapa, en texto.
Lugar: Todo Capital
[ Ver solo Centro ]
Qué ver
(lista: Recursos del lugar (77) / Problemas reportados (38) / Espacio público y comunidad (sin dato) / Corredores (sin dato))
Recursos del lugar
Mostrando 1 a 20 de 77 · Página 1 de 4
[ Biblioteca de ejemplo 1 · Recurso del lugar · Centro · Capital ] → Qué hay
[ Biblioteca de ejemplo 2 · Recurso del lugar · Concepción · Capital ] → Qué hay
[ Biblioteca de ejemplo 3 · Recurso del lugar · Desamparados · Capital ] → Qué hay
{…}
[ Anterior ]
[ Siguiente ]
En orden alfabético.
[ Volver al mapa ] → Mapa

(al elegir «Problemas reportados (4)»)
Problemas reportados
Mostrando 1 a 4 de 4
[ Arbolado · Problema reportado · Centro · Capital ] → Detalle del reporte
[ Arbolado · Problema reportado · Centro · Capital ] → Detalle del reporte
[ Luminaria · Problema reportado · Centro · Capital ] → Detalle del reporte
{…}
En orden alfabético.
[ Volver al mapa ] → Mapa

(al elegir algo sin dato)
Todavía no hay lugares cargados para esto.
Que no figure ninguno no quiere decir que no existan.
```

### Dos lugares, la misma lectura

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola2-comparar)

**Para qué:** leer dos lugares con las mismas preguntas, sin ponerles nota.

**Cómo se comporta:**

- Reemplaza el dibujo de `FICHAS_PANTALLAS_OLA2_DESTRABADAS.md` §8.4. Los siete temas y las dos listas de 19 departamentos funcionan.
- Cada lugar se muestra entero, uno debajo del otro. No hay una tabla que los enfrente.
- De a 10 registros, con «Ver más».

**Aceptación:**

- No aparece ninguna diferencia, porcentaje entre lugares ni ganador.
- Al elegir dos veces el mismo lugar, se avisa y no se repite la lista.

**Textos, en orden:**

```text
Dos lugares, la misma lectura
Elegí qué comparar y dos lugares. Cada lugar usa sus propios nombres: no hay puntajes ni se ordena a nadie.
Qué comparar
[ Activos y comercios ]
[ Espacio público ]
[ Problemáticas urbanas ]
[ Salud y resiliencia ]
[ Comunidad y educación ]
[ Producción local ]
[ Turismo y patrimonio ]
Primer lugar
(lista: 25 de Mayo / 9 de Julio / Albardón / Angaco / Calingasta / Capital / Caucete / Chimbas / Iglesia / Jáchal / Pocito / Rawson / Rivadavia / San Martín / Santa Lucía / Sarmiento / Ullum / Valle Fértil / Zonda)
[ Ficha ] → El lugar, resumen
14 registros en 3 capas
Luminaria | Centro
Vereda | Concepción
Arbolado | Desamparados
{…}
Mostrando 1 a 10 de 14
Fuente: [fuente] · Verificado
[ Ver más ]
Segundo lugar
(lista: 25 de Mayo / 9 de Julio / Albardón / Angaco / Calingasta / Capital / Caucete / Chimbas / Iglesia / Jáchal / Pocito / Rawson / Rivadavia / San Martín / Santa Lucía / Sarmiento / Ullum / Valle Fértil / Zonda)
[ Ficha ] → Un departamento sin activar
Este lugar todavía no tiene Problemáticas urbanas cargado.
No quiere decir que no haya: nadie lo cargó.

(al tocar «Activos y comercios»)
9 registros en 2 capas
Almacén | Centro
Panadería | Concepción
Taller de bicicletas | Desamparados
{…}
Mostrando 1 a 9 de 9
6 registros en 1 capa
Almacén | Caucete
Panadería | Caucete
Taller de bicicletas | Caucete
{…}
Mostrando 1 a 6 de 6
Fuente: [fuente] · Verificado

(al tocar «Ver más»)
Arbolado | Desamparados
Agua en la calle | Trinidad
Luminaria | Centro
{…}
Mostrando 1 a 14 de 14

(al elegir el mismo lugar dos veces)
Elegiste el mismo lugar dos veces. Cambiá uno de los dos.
```

### Libro de sellos

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola2-sellos)

**Para qué:** comprobar qué quedó registrado, sin poder saber de quién es.

**Cómo se comporta:**

- Reemplaza el dibujo de `FICHAS_PANTALLAS_OLA2_DESTRABADAS.md` §11. Cambia por la decisión de la DH del 23-dic-2026 de ocultar los datos de persona (PR #1126 y #1127).
- Las zonas declaradas, las cuentas nuevas y los ingresos aparecen solo en «Sellos por tipo». No están en la lista ni en el filtro.
- Cuando el servidor no manda la huella, la fila dice por qué. Nunca se deja el espacio vacío.
- Los filtros de lugar y de tipo se combinan.

**Aceptación:**

- Ninguna fila muestra un seudónimo, un código de cuenta ni quién hizo el cambio.
- La suma de «Sellos por tipo», sin los que solo se cuentan, es igual al total de la lista.

**Textos, en orden:**

```text
Libro de sellos
Un sello es un registro con fecha de algo que pasó en la plataforma. Los sellos solo se agregan: no se editan ni se borran. Cada uno lleva una huella que lo identifica.
Sellos por tipo
Se recibió un reporte | 128
Cambió el estado de un reporte | 61
Avanzó una carga de datos | 12
Se verificó quién es el titular de un comercio | 9
Alguien declaró en qué zona vive | 44
Las zonas declaradas, las cuentas nuevas y los ingresos solo se cuentan. No se listan, para que nadie pueda unir a una persona con lo que hizo.
Lugar
(lista: Todos / Capital / Caucete / Iglesia)
Tipo
(lista: Todos / Se recibió un reporte / Cambió el estado de un reporte / Avanzó una carga de datos / Se verificó quién es el titular de un comercio)
El filtro por lugar todavía solo cubre Capital, Caucete e Iglesia.
Últimos sellos
19 dic 2026, 14:02
Cambió el estado de un reporte.
Lugar: Capital
Su huella no se muestra: con ella se podría saber de quién es.
19 dic 2026, 13:40
Se recibió un reporte.
Lugar: Caucete
Su huella no se muestra: con ella se podría saber de quién es.
19 dic 2026, 11:15
Avanzó una carga de datos.
Lugar: Capital
[ Huella ]
18 dic 2026, 18:27
Se verificó quién es el titular de un comercio.
Lugar: Capital
Su huella no se muestra: con ella se podría saber de quién es.
18 dic 2026, 10:09
Se recibió un reporte.
Lugar: Iglesia
Su huella no se muestra: con ella se podría saber de quién es.
Mostrando 1 a 5 de 210
[ Comprobar una huella ] → Comprobar un registro
Cobertura
Documentamos 132 tipos de sellos. 30 ya tienen movimientos y 102 todavía no.

(con un filtro puesto)
Mostrando 1 a 3 con estos filtros

(al abrir «Huella», en los que la muestran)
5be1…c7d4
[ Copiar huella ]

(al tocar «Copiar huella»)
[ ✓ Huella copiada ]

(si no hay sellos con esos filtros)
No hay sellos con estos filtros.
[ Sacar los filtros ]
```

### Más, ordenado por planos

> PROPUESTO el 1-ene-2027, vale con la firma de la DH: el orden y los textos de esta pantalla pasan a ser los de `FICHA_BARRA_INFERIOR_Y_MAS.md` §5. El dibujo ya es el nuevo.

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola2-mas)

**Para qué:** encontrar todo lo que no está en la barra de abajo.

**Cómo se comporta:**

- Es la pantalla del WP-2.15. En «Economía» se suman las del mercado, los cuidados y las horas, y en «Decisión», «Herramientas por rol».
- Los títulos y las preguntas son los mismos de las pestañas del lugar.
- Una fila aparece recién cuando su pantalla está programada.
- «Buscar», «Ayuda» y «Privacidad y condiciones» están en «Encontrar y entender».
- Suma «Organizaciones», «Mi organización» y «Trabajo y estudio».
- «Lo social en tu lugar» va antes de «Cuidados».
- «Repartir para un comercio» va después de «Mi comercio»: ahí pone su código quien reparte.

**Aceptación:**

- Ninguna fila lleva a una pantalla vacía o en construcción.
- Los objetivos táctiles miden 44 px o más.

**Textos, en orden:**

```text
Más
Territorio
¿Qué hay?
[ Recorrido por los nodos ] → Dónde está la plataforma
[ Información de Caucete ] → Mi lugar
[ Datos abiertos ] → Datos abiertos
[ Libro de sellos ] → Libro de sellos
Señal
¿Qué pasa?
[ Relevamiento ] → Planificación del lugar
[ Mis reportes ] → Mi cuenta
Decisión
¿Qué se hace?
[ Decidir juntos ] → Decidir juntos
[ Gestión (solo con rol) ] → Gestión, pendientes
[ Herramientas por rol ] → Herramientas por rol
Economía
¿Qué circula?
[ Mercado ] → Mercado
[ Qué circula en tu lugar ] → Qué circula
[ Mi lista ] → Mi lista
[ Mis pedidos ] → Mis pedidos
[ Mi comercio ] → Mi comercio
[ Repartir para un comercio ] → Quien reparte · entrar
[ Comprar entre varios ] → Comprar entre varios
[ Pedidos de instituciones ] → Pedidos de instituciones
[ Lo social en tu lugar ] → Lo social en tu lugar
[ Cuidados ] → Cuidados
[ Dónde quedarse ] → Dónde quedarse
[ Ferias ] → Ferias
[ Dar y reusar ] → Dar y reusar
[ Voluntariado ] → Voluntariado
[ Organizaciones ] → Organizaciones
[ Mi organización ] → Mi organización
[ Trabajo y estudio ] → Trabajo y estudio
[ Mis horas ] → Mis horas
Mi cuenta
[ Mi cuenta ] → Mi cuenta
[ Avisos para mí ] → Avisos para mí
[ Cómo se ve ] → Cómo se ve
Encontrar y entender
[ Buscar en toda la plataforma ] → Buscar
[ Ayuda ] → Ayuda
[ Privacidad y condiciones ] → Privacidad y condiciones
```

## 3. Qué falta antes de programarlas

- La lectura del lugar en el servidor (WP-3.1) y los reportes por lugar (WP-3.3), con el mínimo de 5 calculado en el servidor.
- Que la web acepte un sello sin huella. El servidor ya lo manda así cuando la huella permitiría saber de quién es (PR #1127).
- Las rutas del servidor para bajar las cifras de un lugar (WP-6.3).
- Quién mantiene cada cosa pública: lo averigua la DH. Hasta entonces dice «A confirmar».
- «Qué circula» usa lo que declaran los comercios y las ofertas: depende de `FICHAS_PANTALLAS_MERCADO.md` §3.

## 4. Qué cambió al programar «Un lugar público» y «Sumar un lugar que falta» (3.8, EV-346)

- **Un lugar público:** tiene dirección propia (`#/que-hay/…`). Se abre desde «Qué hay», que suma «Ver los N» para leer todos los de un tipo. Un comercio abre su ficha y un patrimonio, la suya. Un comercio sin ficha no abre nada.
- **«Contar algo que sé»** suma «Si el baño es accesible»: sin esa opción nadie podía completar el «Baño accesible» de la ficha.
- **Lo que cuenta un vecino** se ve recién cuando lo revisa otra persona, en Gestión, en «Datos de lugares». Se muestra el último publicado de cada cosa, con su día.
- **Reportes y propuestas de acá:** los reportes todavía no se enlazan con un lugar exacto. En su lugar va «Qué pasa en…», que lleva a los del barrio o la localidad. Las propuestas llegan con la ola 4.
- **Sumar un lugar que falta:** no pide el punto. Por eso el lugar aprobado aparece en «Qué hay» y no en el mapa, y el texto lo dice así. Si el nombre se parece a uno que ya está, se avisa y se puede seguir.
- **«Lo que propusiste»** es nuevo: el estado de cada propuesta y el motivo de quien la revisó.
- Si la ubicación está en «solo la zona», no se dice dónde queda. Si está en reserva, la ficha no se abre.
