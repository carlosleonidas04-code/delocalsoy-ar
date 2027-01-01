# Fichas de pantallas: la vidriera de libros

Estado: PROPUESTAS, dibujadas el 1-ene-2027 a pedido de la DH. Todavía no tienen su visto bueno. Paquete 5.33 (propuesto).

Lienzo: https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP (versión 1798840886-919c). Cada dibujo se abre con `#artboard-<nombre>`. Las obras y sus autores son reales y conocidos, salvo los que dicen «de ejemplo»; las editoriales, ediciones, precios, comercios e ISBN son de ejemplo.

## 1. De dónde sale

El 1-ene-2027, a las 14:13, la DH pidió una vidriera «para la venta de libros físicos», para que cada persona encuentre el suyo «según título autor año obra genero editorial etc» y «así fomentar la distribución y venta de libros entre interesados».

La librería que ya estaba dibujada (303, `ola5-vid-libreria`) vende útiles y papelería, sin libros. Queda así y las dos se enlazan.

## 2. Reglas propuestas por el diseño

Esperan la firma de la DH.

1. **D-LI-1.** Se venden libros impresos y originales. No se publican fotocopias, copias impresas ni archivos. Quien publica lo declara.
2. **D-LI-2.** Un libro nuevo lleva el precio de tapa que fijó su editorial o importador, y no entra en promociones. El usado, el antiguo y el agotado llevan el precio que pone quien vende. Sale de la [ley 25.542](https://www.argentina.gob.ar/normativa/nacional/71549/texto), artículos 1 y 6.
3. **D-LI-3.** La plataforma no fija ni corrige el precio. Si dos librerías cargan el mismo ISBN nuevo a precios distintos, le avisa a cada una para que revise. No lo muestra en público.
4. **D-LI-4.** Un libro usado, antiguo o agotado muestra su estado, lo que hay que saber y al menos dos fotos de ese ejemplar. El tope es el de siempre: 3 por aviso (D-MA-7).
5. **D-LI-5.** La tapa que se ve en la vidriera la dibuja la plataforma con el título y el autor. No se copian tapas ni contratapas de otros sitios.
6. **D-LI-6.** Lo que una persona busca no se guarda con su cuenta: lo que alguien lee dice mucho de esa persona. «Busco un libro» se guarda solo si lo pide, dura 60 días, hasta 20, y se borra con la cuenta.
7. **D-LI-7.** Quienes venden libros ven qué títulos se buscan solo si la persona lo permite. Ven el título y si lo acepta nuevo o usado. No ven quién es, de qué lugar, cuánto pagaría ni cuántas personas lo buscan.
8. **D-LI-8.** Todo va en orden alfabético. No hay más vendidos, recomendados ni lugares pagos.
9. **D-LI-9.** Donde se puede agregar a la lista, pedir o sacar turno, se ven el precio final y, debajo, el precio sin impuestos nacionales; y el precio por kilo, litro o metro cuando se vende por peso o medida o viene envasado (D-MA-16).

**Lo que no se decidió:** vender un libro usado propio sin ser comercio. Hoy vende solo un titular comprobado con CUIT (ADR-095). Una persona puede darlo en «Dar y reusar», sin plata.

## 3. La ley del precio de los libros

- La 25.542 pide que cada editor o importador fije un precio de venta al público, y deja afuera los usados, los antiguos y los agotados (art. 6). Hay descuentos de hasta 10 % en ferias del libro declaradas de interés público y para bibliotecas (art. 4). Las librerías pueden saldar a los 18 meses de haber comprado el ejemplar, sin publicidad fuera del local (art. 8).
- El Gobierno quiso derogarla y en agosto de 2026 [dijo que no la trataba por ahora](https://www.nueva-ciudad.com.ar/notas/202608/58149-el-gobierno-descarta-tratar-la-derogacion-de-la-ley-del-libro-tras-una-nueva-derrota-de-sturzenegger.html). No encontré una derogación posterior. Hay que volver a mirarlo antes de programar.
- Los saldos no se dibujaron: la ley no deja anunciarlos fuera del local, y falta que el abogado diga si mostrarlos en la plataforma es anunciarlos.

## 4. Lo que piden al servidor

- Lo propio del libro va en `detalle`, con un esquema, como en la ropa (5.27): título, autores, editorial, año de la obra, año de la edición, ISBN, género, idioma, si es traducción, páginas, tapa, si es de San Juan y estado.
- **Las ediciones de una obra se juntan** por título y autor, sin mirar mayúsculas ni acentos. El ISBN separa las ediciones, no las obras.
- **Buscar** por título, autor, editorial e ISBN. Encuentra aunque falte un acento y, si no hay nada, propone un nombre parecido.
- **El ISBN** se comprueba con su dígito de control, en 10 y en 13 cifras. Lo que se completa solo sale de lo que ya cargaron otras librerías acá. No hay un servicio externo elegido: queda como mejora, si aparece uno gratis y permitido.
- `retail.books` ya está abierto en `mercadoApertura.ts` y «librería» ya está en la D-MA-37: no hace falta sumar un rubro.
- Una tabla de búsquedas guardadas, con las reglas de D-LI-6 y 7.
- **Nunca:** quién busca un libro, ni cuántas personas, en una respuesta pública, en los sellos o en los registros.

**Cuándo:** cargar un libro, después del 5.8. La vidriera y «Un libro», con el 5.10. «Busco un libro», después.

## 5. Las pantallas

#### 312 · Libros

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-libros) · `ola5-libros`

**Para qué:** encontrar un libro por lo que uno sepa de él.

**Se entra desde:** Mercado, Las vidrieras y Librería.

**Cómo se comporta:**

- Los libros se ven de lomo, en estantes por género. Tocar uno lo saca del estante y muestra la tapa, el precio y cuántos avisos hay. Nunca dice cuántos tiene un comercio. Los géneros con pocos libros comparten estante.
- «Ver en lista» muestra lo mismo sin estantes.
- Una sola caja busca por título, autor, editorial o ISBN.
- «Mirar por» cambia entre género, autor (de la A a la Z, por apellido), editorial y año de la obra.
- «Más filtros»: nuevo o usado, precio, año de la obra o de la edición, idioma original, si es de San Juan, dónde está y si hoy lo tienen.
- Lo que se está mirando queda a la vista y se saca de a uno.

**Aceptación:** orden alfabético; los estantes se usan con teclado y cada lomo dice título y autor; sin resultados, ofrece avisar que se busca.

**Textos, en orden:**

```text
[ ‹ Mercado ] → ola5-mercado
Libros
Nuevos, usados y antiguos, de librerías y autores de San Juan.
Buscá tu libro
(campo: Ej.: Sarmiento)
Título, autor, editorial o ISBN. Si escribís algo mal, igual lo busca.
Mirar por
[ Género | Autor | Editorial | Año ] (se elige)
Género
[ Todos | Novela | Cuento | Poesía | Historia y memorias | Ensayo | Infantil | Escuela | Oficios y técnica ] (se elige)
[ Más filtros ]
13 libros
[ Ver en lista ]
Novela · Cuento
5 libros
[ Don Quijote de la Mancha | Don Segundo Sombra | Juvenilia | Los miserables | Cuentos de amor de locura y de muerte ] (se elige)
Poesía · Historia y memorias
4 libros
[ La cautiva | Martín Fierro | Historias de Calingasta | Recuerdos de provincia ] (se elige)
Ensayo · Infantil
2 libros
[ Facundo | Cuentos de la selva ] (se elige)
Escuela · Oficios y técnica
2 libros
[ Matemática 4 | Manual de riego ] (se elige)
Van por orden alfabético. Nadie paga para aparecer antes. Lo que buscás no se guarda con tu cuenta.
¿No está el que querés?
Dejalo dicho y te avisamos cuando alguien lo cargue.
[ Busco un libro ] → ola5-buscolibro
¿Vendés libros o escribiste uno?
Con el ISBN se completa casi todo.
[ Cargar un libro ] → ola5-cargarlibro
También
[ Útiles y papelería Cuadernos, lápices y la lista de la escuela ] → ola5-vid-libreria
[ Dar y reusar Libros que alguien regala ] → ola5-dar
[ Las otras vidrieras Cada rubro, a su manera ] → ola5-vidrieras

(los estantes)
Facundo Domingo F. Sarmiento
Facundo
Domingo F. Sarmiento
Ensayo · la obra es de 1845
De $ 7.000 a $ 18.900
3 avisos · nuevo, usado
[ Abrir este libro ] → ola5-libro

(mirando por autor)
Autores, de la A a la Z
[ Autor de ejemplo 1 libro | Autora de ejemplo 1 libro | Cané, Miguel 1 libro | Cervantes, Miguel de 1 libro | Echeverría, Esteban 1 libro | Equipo de ejemplo 1 libro | Güiraldes, Ricardo 1 libro | Hernández, José 1 libro | Hugo, Victor 1 libro | Quiroga, Horacio 2 libros | Sarmiento, Domingo F. 2 libros ] (se elige)
Estás mirando
[ Domingo F. Sarmiento ✕ ]
Encontrados

(con un error al escribir)
¿Quisiste decir?
[ Domingo F. Sarmiento ]
[ «sarmineto» ✕ ]
0 libros

(usados, con los filtros abiertos)
[ Cerrar los filtros ]
¿Nuevo o usado?
[ Todo | Nuevo | Usado | Antiguo o agotado ] (se elige)
Precio
[ Cualquiera | Hasta $ 10.000 | De $ 10.000 a 20.000 | Más de $ 20.000 ] (se elige)
Año
[ De la obra | De la edición ] (se elige)
Desde
(campo: 1800)
Hasta
(campo: 2027)
Idioma original
[ Cualquiera | Castellano | Traducidos ] (se elige)
De San Juan
[ Me da igual | Sí ] (se elige)
¿Dónde está?
[ Todo San Juan | Centro, Capital | Trinidad, Capital | Caucete | Calingasta ] (se elige)
¿Cuándo lo tengo?
[ Me da igual | Hoy lo tienen | Lo traen a pedido ] (se elige)
«De San Juan» es que su autor nació o vive acá, o que habla de la provincia.
[ Usado ✕ ]
[ Hasta $ 10.000 ✕ ]
[ Ver en el estante ]
En lista
[ Cuentos de amor de locura y de muerte Horacio Quiroga · Cuento · la obra es de 1917 $ 4.500 ] → ola5-libro
[ Facundo Domingo F. Sarmiento · Ensayo · la obra es de 1845 $ 7.000 ] → ola5-libro
[ Juvenilia Miguel Cané · Novela · la obra es de 1884 $ 3.800 ] → ola5-libro
[ La cautiva Esteban Echeverría · Poesía · la obra es de 1837 $ 3.500 ] → ola5-libro
[ Martín Fierro José Hernández · Poesía · la obra es de 1872 $ 5.000 ] → ola5-libro

(cuando no hay nada)
[ «astronomía» ✕ ]
Nadie lo cargó todavía
Puede que una librería lo tenga y no lo haya subido, o que lo pueda traer.
[ Avisar que lo busco ] → ola5-buscolibro
[ Sacar los filtros ]

(al tocar «Editorial»)
Editoriales
[ Editorial de ejemplo A 5 libros | Editorial de ejemplo B 7 libros | Editorial de ejemplo C 4 libros | Edición de autor, de ejemplo 2 libros ] (se elige)

(al tocar «Año»)
¿De cuándo es la obra?
[ Antes de 1800 1 libro | De 1800 a 1899 6 libros | De 1900 a 1999 3 libros | Desde 2000 3 libros ] (se elige)
Es el año en que se escribió o salió por primera vez. El de cada edición está en «Más filtros».

(al tocar «Novela»)
[ Novela ✕ ]

(al tocar «Cuento»)
[ Cuento ✕ ]
1 libro
1 libro

(al tocar «Poesía»)
[ Poesía ✕ ]

(al tocar «Historia y memorias»)
[ Historia y memorias ✕ ]

(al tocar «Ensayo»)
[ Ensayo ✕ ]

(al tocar «Infantil»)
[ Infantil ✕ ]

(al tocar «Escuela»)
[ Escuela ✕ ]

(al tocar «Oficios y técnica»)
[ Oficios y técnica ✕ ]

(al tocar «Ver en lista»)
[ Cuentos de amor de locura y de muerte Horacio Quiroga · Cuento · la obra es de 1917 De $ 4.500 a $ 13.900 ] → ola5-libro
[ Cuentos de la selva Horacio Quiroga · Infantil · la obra es de 1918 $ 12.600 ] → ola5-libro
[ Don Quijote de la Mancha Miguel de Cervantes · Novela · la obra es de 1605 De $ 16.000 a $ 39.000 ] → ola5-libro
[ Don Segundo Sombra Ricardo Güiraldes · Novela · la obra es de 1926 $ 15.800 ] → ola5-libro
[ Facundo Domingo F. Sarmiento · Ensayo · la obra es de 1845 De $ 7.000 a $ 18.900 ] → ola5-libro
[ Historias de Calingasta Autora de ejemplo · Historia y memorias · la obra es de 2024 $ 16.000 ] → ola5-libro
[ Los miserables Victor Hugo · Novela · la obra es de 1862 $ 34.000 ] → ola5-libro
[ Manual de riego Autor de ejemplo · Oficios y técnica · la obra es de 2019 $ 9.800 ] → ola5-libro
[ Martín Fierro José Hernández · Poesía · la obra es de 1872 De $ 5.000 a $ 42.000 ] → ola5-libro
[ Matemática 4 Equipo de ejemplo · Escuela · la obra es de 2026 De $ 11.000 a $ 28.500 ] → ola5-libro
[ Recuerdos de provincia Domingo F. Sarmiento · Historia y memorias · la obra es de 1850 $ 17.200 ] → ola5-libro

(al tocar «Don Quijote de la Mancha»)
Don Quijote de la Mancha Miguel de Cervantes
Don Quijote de la Mancha
Miguel de Cervantes
Novela · la obra es de 1605
De $ 16.000 a $ 39.000
2 avisos · nuevo, usado

(al tocar «Don Segundo Sombra»)
Don Segundo Sombra Ricardo Güiraldes
Don Segundo Sombra
Ricardo Güiraldes
Novela · la obra es de 1926
$ 15.800
1 aviso · nuevo

(al tocar «Juvenilia»)
Juvenilia Miguel Cané
Juvenilia
Miguel Cané
Novela · la obra es de 1884
$ 3.800
1 aviso · usado

(al tocar «Los miserables»)
Los miserables Victor Hugo
Los miserables
Victor Hugo
Novela · la obra es de 1862
$ 34.000

(al tocar «Cuentos de amor de locura y de muerte»)
Cuentos de amor de locura y de muerte Horacio Quiroga
Cuentos de amor de locura y de muerte
Horacio Quiroga
Cuento · la obra es de 1917
De $ 4.500 a $ 13.900

(al tocar «La cautiva»)
La cautiva Esteban Echeverría
La cautiva
Esteban Echeverría
Poesía · la obra es de 1837
$ 3.500

(al tocar «Martín Fierro»)
Martín Fierro José Hernández
Martín Fierro
José Hernández
Poesía · la obra es de 1872
De $ 5.000 a $ 42.000
3 avisos · nuevo, usado, antiguo o agotado

(al tocar «Historias de Calingasta»)
Historias de Calingasta Autora de ejemplo
Historias de Calingasta
Autora de ejemplo
Historia y memorias · la obra es de 2024
$ 16.000

(al tocar «Recuerdos de provincia»)
Recuerdos de provincia Domingo F. Sarmiento
Recuerdos de provincia
Historia y memorias · la obra es de 1850
$ 17.200

(al tocar «Cuentos de la selva»)
Cuentos de la selva Horacio Quiroga
Cuentos de la selva
Infantil · la obra es de 1918
$ 12.600
2 avisos · nuevo

(al tocar «Matemática 4»)
Matemática 4 Equipo de ejemplo
Matemática 4
Equipo de ejemplo
Escuela · la obra es de 2026
De $ 11.000 a $ 28.500

(al tocar «Manual de riego»)
Manual de riego Autor de ejemplo
Manual de riego
Autor de ejemplo
Oficios y técnica · la obra es de 2019
$ 9.800
```

#### 313 · Un libro

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-libro) · `ola5-libro`

**Para qué:** elegir la edición y el ejemplar.

**Se entra desde:** Libros.

**Cómo se comporta:**

- Junta todas las ediciones y los ejemplares de la obra: nuevos, usados y antiguos.
- Cada uno dice precio, editorial, año de la edición, páginas, estado, quién lo vende, dónde y si está hoy o lo traen.
- Si los nuevos tienen el mismo precio, lo dice y se elige por cercanía. Si dos librerías lo cargaron distinto, no lo dice (D-LI-3).
- Las fotos son del ejemplar usado que se eligió.
- «Del mismo autor» abre sus otros libros.

**Aceptación:** el año de la obra y el de la edición nunca se confunden; el estado de un usado se lee antes de agregarlo a la lista.

**Textos, en orden:**

```text
[ ‹ Libros ] → ola5-libros
Facundo
Domingo F. Sarmiento
Facundo
Domingo F. Sarmiento
Ensayo · la obra es de 1845 · de San Juan
La tapa la dibujamos nosotros. Las fotos reales están en cada ejemplar.
¿Cuál querés?
[ Todos | Nuevo | Usado | Nuevo $ 18.900 $ 18.900 sin impuestos nacionales Editorial de ejemplo A, 2022 320 páginas · tapa blanda Librería de ejemplo · Centro, Capital Hoy hay | Nuevo $ 18.900 $ 18.900 sin impuestos nacionales Editorial de ejemplo A, 2022 320 páginas · tapa blanda Librería del este, de ejemplo · Caucete Lo traen en 7 días | Usado $ 7.000 $ 7.000 sin impuestos nacionales Editorial de ejemplo B, 2005 304 páginas · tapa blanda Subrayado con lápiz en 12 páginas Usados de ejemplo · Trinidad, Capital Hay uno ] (se elige)
El nuevo sale lo mismo en estas librerías: el precio lo fija la editorial. Elegí la que te quede más cerca.
[ Agregar a mi lista ]
Ficha del libro
Título
Facundo
Autor
Domingo F. Sarmiento
Año de la obra
(tabla o grilla: 1845)
Género
Ensayo
Editorial
Editorial de ejemplo A
Año de esta edición
(tabla o grilla: 2022)
ISBN
978-0-00-000000-2
Idioma
castellano
Páginas
(tabla o grilla: 320)
Tapa
blanda
Estado
nuevo
Los datos de la edición los carga quien vende.
Del mismo autor
[ Recuerdos de provincia 1850 ]
Si no es lo que esperabas
Si lo compraste por acá, tenés 10 días para arrepentirte.
Si al usado le falta algo que no decía el aviso, podés reclamar.
[ Hacer una pregunta ] → ola5-preguntar
[ Busco otra edición Te avisamos cuando aparezca ] → ola5-buscolibro
[ ¿Ya lo leíste? Pasalo En «Dar y reusar», sin plata ] → ola5-dar
[ Avisar que algo está mal Una copia, un dato equivocado ] → ola2-denunciar

(con Martín Fierro)
Martín Fierro
José Hernández
Martín Fierro
José Hernández
Poesía · la obra es de 1872
[ Antiguo o agotado | Nuevo $ 14.500 $ 14.500 sin impuestos nacionales Editorial de ejemplo A, 2023 224 páginas · tapa blanda Librería de ejemplo · Centro, Capital Hoy hay | Usado $ 5.000 $ 5.000 sin impuestos nacionales Editorial de ejemplo B, 1998 208 páginas · tapa blanda Buen estado, con el nombre de un dueño anterior Usados de ejemplo · Trinidad, Capital Hay uno | Antiguo o agotado $ 42.000 $ 42.000 sin impuestos nacionales Editorial de ejemplo C, 1962 256 páginas · tapa dura Tapa gastada, hojas completas Usados de ejemplo · Trinidad, Capital Hay uno ] (se elige)
El precio de un libro nuevo lo fija la editorial.
Martín Fierro
José Hernández
(tabla o grilla: 1872)
Poesía
(tabla o grilla: 2023 · 224)

(de un autor de San Juan)
Historias de Calingasta
Autora de ejemplo
Historias de Calingasta
Autora de ejemplo
Historia y memorias · la obra es de 2024 · de San Juan
[ Nuevo $ 16.000 $ 16.000 sin impuestos nacionales Edición de autor, de ejemplo, 2024 144 páginas · tapa blanda Autores de ejemplo · Calingasta Hoy hay ] (se elige)
Historias de Calingasta
Autora de ejemplo
(tabla o grilla: 2024)
Historia y memorias
Edición de autor, de ejemplo
(tabla o grilla: 2024 · 144)

(solo usados)
Fotos de este ejemplar
hasta 3
Foto 1
La tapa.
Foto 2
La página con la editorial y el año.
Foto 3
Lo que está gastado.
Editorial de ejemplo B
(tabla o grilla: 2005)
0-00-000000-0
(tabla o grilla: 304)
usado

(al tocar «Agregar a mi lista»)
✓ Está en tu lista
[ Ver mi lista ] → ola5-lista

(al tocar «Recuerdos de provincia1850»)
Recuerdos de provincia
Recuerdos de provincia
Historia y memorias · la obra es de 1850 · de San Juan
[ Nuevo $ 17.200 $ 17.200 sin impuestos nacionales Editorial de ejemplo B, 2021 288 páginas · tapa blanda Librería del este, de ejemplo · Caucete Lo traen en 7 días ] (se elige)
Recuerdos de provincia
(tabla o grilla: 1850 · 2021 · 288)
[ Facundo 1845 ]
```

#### 314 · Busco un libro

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-buscolibro) · `ola5-buscolibro`

**Para qué:** dejar dicho qué libro se busca.

**Se entra desde:** Libros, Un libro y una búsqueda sin resultados.

**Cómo se comporta:**

- Alcanza con el título o con el autor.
- La persona decide si quienes venden libros saben que alguien lo busca. Viene sin marcar.
- Avisa una vez, cuando aparece.
- También lleva a «Dar y reusar» y a las organizaciones, donde están las bibliotecas populares.

**Aceptación:** se cumplen D-LI-6 y D-LI-7. No acepta teléfonos ni correos.

**Textos, en orden:**

```text
[ ‹ Libros ] → ola5-libros
Busco un libro
Te avisamos cuando una librería o un autor lo cargue.
Título
(campo: Ej.: Recuerdos de provincia)
Si no te acordás, poné lo que sepas.
Autor
(campo: Ej.: Sarmiento)
¿Cómo lo aceptás?
[ Me da igual | Nuevo | Usado ] (se elige)
Editorial o edición, si te importa
(campo: Cualquiera)
¿Hasta cuánto?, en pesos
(campo: Sin tope)
¿Dónde lo podés buscar?
[ En mi departamento | En todo San Juan | Que me lo traigan ] (se elige)
( ) (casilla)
Que quienes venden libros sepan que alguien lo busca
Ven el título y cómo lo aceptás. No ven quién sos, de dónde sos ni cuánto pagarías.
[ Avisarme cuando aparezca ]
Lo que estás buscando
Cuentos de la selva Nuevo o usado · quedan 41 días
[ Sacar ]
Hasta 20. Lo ves solo vos y se borra si cerrás tu cuenta.
Mientras tanto
[ Dar y reusar Puede que alguien lo regale ] → ola5-dar
[ Organizaciones del lugar Las bibliotecas populares prestan ] → org-lista

(vacío)
Nada por ahora.

(anotado)
✓ Anotado
Buscás «Recuerdos de provincia». Te avisamos una vez, apenas aparezca. Dura 60 días.
[ Buscar otro ]
[ Volver a los libros ] → ola5-libros
Recuerdos de provincia Usado · quedan 60 días

(al tocar «Avisarme cuando aparezca»)
Poné el título o el autor.
```

#### 315 · Cargar un libro

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-cargarlibro) · `ola5-cargarlibro`

**Para qué:** que una librería o un autor publique un libro en un minuto.

**Se entra desde:** Mis ofertas, Libros y la carga según el rubro.

**Cómo se comporta:**

- Arriba están los títulos que alguien busca: «Lo tengo» completa el formulario.
- Con el ISBN, leído con la cámara o escrito, se completan los datos. Si está mal escrito, lo dice.
- Si es usado o antiguo, pide el estado y dos fotos. El tope es 3.
- «Precio de tapa» para el nuevo; «Precio» para los demás.
- Después de publicar se puede cargar otro. Para muchos, la planilla de «Cargar de a muchos» (294), que tiene que aceptar ISBN, precio y cantidad: va en el #1227.

**Aceptación:** sale al instante si el titular está comprobado (D-MA); se declara que es un original; la edición no puede ser anterior a la obra.

**Textos, en orden:**

```text
[ ‹ Mis ofertas ] → ola5-misofertas
Cargar un libro
Con el ISBN se completa casi todo.
Lo están buscando
Alguien en San Juan espera estos libros. Si lo tenés, tocalo.
[ Recuerdos de provinciaDomingo F. Sarmiento · usado Lo tengo ]
[ Martín FierroJosé Hernández · nuevo o usado Lo tengo ]
El ISBN
Es el número del código de barras, atrás. Empieza con 978.
[ Leer el código con la cámara ]
O escribilo
(campo: 978-0-00-000000-2)
[ Completar los datos ]
Los libros de antes de 1970 no tienen. Cargalo a mano.
Título
(campo: )
Autor
(campo: )
Si son varios, separados por coma.
Editorial
(campo: O «edición de autor»)
Año de la obra
(campo: 1845)
De esta edición
(campo: 2022)
Género
[ Novela | Cuento | Poesía | Historia y memorias | Ensayo | Infantil | Escuela | Oficios y técnica ] (se elige)
¿Es de San Juan?
[ Su autor o su tema | No | No sé ] (se elige)
¿Cómo está?
[ Nuevo | Usado | Antiguo o agotado ] (se elige)
Precio de tapa, en pesos
(campo: 18900)
El que fijó la editorial. Un libro nuevo no lleva promociones.
Precio sin impuestos, en pesos
(campo: 18900)
Va más chico, al lado del precio. Si no sabés cuánto es, preguntale a tu contador.
¿Lo tenés?
[ Sí, hoy | Lo traigo a pedido ] (se elige)
¿Cómo lo consiguen?
[ Lo buscan en el local | Lo mando | Nos encontramos ] (se elige)
[ Más datos, si querés ]
Fotos
Hasta 3. Si no subís, mostramos una tapa dibujada.
[ La tapa | El lomo | La editorial | Lo gastado | Otra ] (se elige)
La foto es del libro que vendés. Sin gente ni datos personales. No subas páginas enteras: alcanza con la de la editorial.
( ) (casilla)
Es un libro original. No es una fotocopia ni una copia impresa
[ Publicar ]
Se ve al instante. Lo podés sacar cuando quieras.
¿Tenés muchos?
Podés pasar una planilla con el ISBN, el precio y cuántos hay.
[ Cargar de a muchos ] → ola5-cargarmuchos

(uno nuevo, con ISBN)
Listo. Revisá que sea tu libro antes de seguir.
(campo: Facundo)
(campo: Domingo F. Sarmiento)

(uno usado)
(campo: Recuerdos de provincia)
Contá cómo está este ejemplar
Estado
[ Como nuevo | Buen estado | Con marcas | Para restaurar ] (se elige)
Lo que hay que saber
(campo: Ej.: subrayado con lápiz en 12 páginas)
Hojas sueltas, subrayados, humedad, un nombre escrito.
Precio, en pesos
Lo ponés vos.
Hasta 3. De un usado van al menos dos: la tapa y lo que está gastado.
[ La tapa | Lo gastado ] (se elige)

(con un ISBN mal escrito)
Ese número no cierra: revisá que no falte ni sobre uno.

(publicado)
Publicado
✓ «Facundo» ya se ve
Si otra librería lo cargó a otro precio, te avisamos para que lo revises.
[ Cargar otro ]
[ Ver mis ofertas ] → ola5-misofertas

(al tocar «Martín FierroJosé Hernández · nuevo o usadoLo tengo»)
(campo: Martín Fierro)
(campo: José Hernández)

(al tocar «Completar los datos»)
Escribí el ISBN primero.

(al tocar «Lo traigo a pedido»)
¿En cuántos días lo traés?
(campo: 7)

(al tocar «Más datos, si querés»)
Páginas
(campo: 320)
Tapa
[ Blanda | Dura ] (se elige)
Idioma
[ Castellano | Otro | Bilingüe ] (se elige)
Quién lo tradujo
(campo: Si es una traducción)
De qué se trata
Con tus palabras. No copies la contratapa.

(al tocar «Publicar»)
Falta el título.
```

## 6. Cambios en pantallas que ya estaban

- `ola5-mercado`: «Libros», entre la ropa y los inmuebles.
- `ola5-vidrieras` (296): «Libros», en «También».
- `ola5-vid-libreria` (303): «¿Buscás un libro?».
- `ola5-cargarubro` (307): «¿Vendés libros? Se cargan aparte, con el ISBN».

Las fichas de la 296, la 303 y la 307 están en el #1227: esos tres renglones se suman ahí.

## 7. Cómo se probó

A 390 píxeles, tocando cada botón: nada se sale de costado ni da error. Se probó la búsqueda por autor, título, editorial, ISBN y con errores de tipeo; los años de obra y de edición; el control del ISBN en 10 y 13 cifras; y publicar uno nuevo y uno usado. Son 435 pantallas en el lienzo y ninguna se pisa. No se abrieron en el visor del lienzo.
