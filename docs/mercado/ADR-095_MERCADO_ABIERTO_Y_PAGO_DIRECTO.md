# ADR-095 — Mercado abierto: publicar al instante, con titular comprobado y pago directo

| | |
|---|---|
| Estado | Rumbo aprobado por la Dirección Humana (DH) el 23-dic-2026 («Sí, este rumbo»). Queda RATIFICADO cuando la DH pone `r9-ratificado` en el pedido de fusión que suma este documento |
| Fecha | 23-dic-2026 |
| Pedido | DH, 23-dic-2026: dar libertad para vender y comerciar con dinero, hacerlo más dinámico, y un plan «dinámico, óptimo, legal y seguro para un marketplace y vidriera de primer nivel» |
| Plan completo | [Plan del comercio como marketplace territorial](https://claude.ai/artifact/1nmjZBkVucvzRz5V8e77EZ) |
| Alcance | Solo documentos: 0 rutas, 0 contratos, 0 migraciones, 0 pantallas |
| Ajusta | ADR-064 y ADR-085 en parte; `../mv/MV-MARKETPLACE-CANALES.md` §4; D-MK-7; reglas de `../pantallas/FICHAS_PANTALLAS_MERCADO.md` §1 y `../pantallas/FICHAS_PANTALLAS_MI_COMERCIO.md` |

## 1. Contexto

Las pantallas del mercado se dibujaron con un modelo cuidado: cada oferta espera que la aprueben, no hay promociones ni fotos y la plataforma no dice cómo pagar. La DH lo revisó y pidió lo contrario: que un comercio pueda vender y cobrar todos los días sin pedir permiso por cada cosa.

La libertad se apoya en saber quién vende. Cuanto más comprobado está un comercio, más puede hacer solo.

| Nivel | Qué se comprobó | Qué puede hacer |
|---|---|---|
| Sumado | Nada. Lo cargó cualquiera | Aparecer con nombre, rubro y zona, después de la revisión de hoy |
| Comprobado | Quién es el titular y su CUIT (se guarda completo) | Publicar al instante, poner precios y promociones, mostrar su WhatsApp, recibir encargos |
| Cobra por acá | Que la cuenta de cobro está a nombre de ese CUIT | Mostrar alias, QR o enlace de cobro en cada pedido |

## 2. Las siete reglas que cambian y una que no

| # | Regla de hoy | Pasa a ser |
|---|---|---|
| D-MA-1 | Cada oferta espera que la moderación la apruebe, y cada cambio lleva un motivo escrito (ADR-085) | El comercio comprobado publica y cambia al instante, sin escribir un motivo. El historial anota solo qué cambió y cuándo |
| D-MA-2 | Sin precio promocional tachado (ADR-085) | Se permite, con fecha de fin y el precio anterior que de verdad tuvo la oferta |
| D-MA-3 | Sin pagos en la primera versión (ADR-064) | Pago directo de quien compra al comercio: alias, QR, enlace de cobro o efectivo. La plataforma no recibe la plata |
| D-MA-4 | Las promociones no son contenido de la plataforma (`MV-MARKETPLACE-CANALES` §4) | Las pone el comercio, con su nombre, desde cuándo y hasta cuándo, y el límite de stock si lo hay |
| D-MA-5 | Solo orden alfabético, sin ordenar por precio (ficha del mercado, §1) | El orden lo elige quien busca: más cerca, más nuevo o precio. Si no elige, primero su barrio, después su distrito, su departamento y el resto; dentro de cada escalón, primero lo que está abierto y confirmado hoy (ajuste de la sección 9). La portada rota. La regla está escrita a la vista |
| D-MA-6 | El teléfono de quien ofrece se ve con el pedido aceptado (DH, 23-dic-2026) | El comercio puede elegir mostrar su WhatsApp siempre. Si no lo elige, queda como hoy |
| D-MA-7 | Un dibujo en lugar de fotos (D-MK-7) | Hasta 3 fotos por oferta. Se les borra la ubicación antes de guardarlas. En las vidrieras de ropa, inmuebles y turismo el límite es otro: D-VI-3 (`../pantallas/FICHAS_PANTALLAS_VIDRIERAS.md`) |
| D-MA-8 | No guardar el CUIT, solo su huella | **Cambio de veredicto (DH, 23-dic-2026, noche): se guarda el número completo y se muestra a quien compró, tras aceptarse el pedido, siempre. Mayor seguridad para quien compra**. La sección 11 (D-MA-15) adelanta el momento: se ve antes de confirmar |

### Precisiones de cada una

- **D-MA-1.** Vale solo para el titular comprobado. Lo que carga otra persona sigue esperando revisión. Al publicar corre un control automático: lista de lo que no se vende, datos personales en el texto y precio fuera de lo común. Lo que no pasa espera revisión; lo demás sale en el momento. Sigue habiendo un solo catálogo, `productos`, y no se construye `/api/merchant-products`. Los botones pasan a ser «Publicar», «Hoy no hay» y «Retirar». Cuando la moderación pausa o retira algo, el motivo sigue siendo obligatorio.
- **D-MA-2 y D-MA-4.** Una promoción sin fecha de fin no se publica, y se apaga sola. No hay sorteos atados a una compra. La plataforma no crea promociones propias ni las sugiere.
- **D-MA-3.** El pedido muestra a nombre de quién está la cuenta. Avanza cuando el comercio dice que la plata entró en su cuenta: no se suben capturas de comprobantes. Cambiar la cuenta de cobro pide un segundo paso, avisa al teléfono anterior y tarda 24 horas en mostrarse. Se aceptan solo enlaces de una lista de medios de cobro conocidos.
- **D-MA-5.** Nadie paga por aparecer primero. La cantidad de ventas, el sello y cómo salieron los pedidos no cambian el orden. Para «más cerca» se pide la ubicación en el momento y no se guarda (ADR-036).
- **D-MA-6.** Cierra la consulta de `../MARKETPLACE_Y_PRODUCTOS_SLICE.md` §3. El permiso nunca viene marcado, se saca cuando el comercio quiere y el número deja de verse en ese momento. Para los comercios y oficios que lo eligen, ajusta «sin datos de contacto públicos» (ADR-041). El resto de los actores sociales sigue igual.
- **D-MA-8.** Cambio de veredicto de la DH (23-dic-2026, noche, «Se muestra CUIT para mayor seguridad»): del CUIT se guarda el número completo y se muestra a quien compró, tras aceptarse el pedido, siempre, sin opción de ocultarlo. El teléfono y la cuenta de cobro van en campos propios, fuera de los sellos (ADR-045). El control de datos personales del texto libre no cambia (ADR-027). Cómo se muestra el domicilio de quien vende desde su casa lo define el abogado.

## 3. Lo que no cambia

- Nadie paga por aparecer primero. No hay avisos ni comisión.
- Se valora con hechos y sin estrellas, desde 5 respuestas (DH, 23-dic-2026).
- El teléfono de quien compra no se muestra nunca.
- La plataforma no recibe plata ajena, no la reparte, no tiene billetera y no da crédito.
- La plataforma no hace envíos. Quien entrega es el comercio.
- Un problema se contesta en 5 días hábiles y no se publica.
- Siguen fuera de alcance las variantes y el envío por producto (ADR-085). Para ropa, calzado y accesorios, `ESPECIFICACION_5_27_ROPA_TALLES_Y_COLORES.md` §12 propone sumarlas. El inventario numérico también, hasta que se firme la D-MA-14 (sección 10). El límite de stock de una promoción es un texto del comercio, no un inventario.

## 4. Pago integrado: después, con otra decisión

Pagar sin salir de la plataforma, con la cuenta de Mercado Pago de cada comercio, queda para la etapa 2. No se programa con este documento. Antes hace falta una persona jurídica que responda, el visto de un abogado y de un contador, tres meses de uso real y una decisión nueva de la DH.

## 5. Normas que se tienen en cuenta

Es una lectura para diseñar, no un dictamen. Un abogado y un contador la revisan antes de la segunda beta.

| Tema | Norma | Qué exige al diseño |
|---|---|---|
| Arrepentirse | [Disposición 954/2025](https://www.argentina.gob.ar/normativa/nacional/norma-417152/texto) | Botón a la vista, sin registrarse, y código de respuesta. Reemplaza a la resolución 424/2020 |
| Precio | [Resolución 4/2025](https://www.argentina.gob.ar/normativa/nacional/resoluci%C3%B3n-4-2025-408455/texto) | Total final en pesos, precio por unidad de medida y precio sin impuestos nacionales |
| Promociones | [Resolución 446/2025](https://www.argentina.gob.ar/noticias/publicidad-apuestas-y-reventa-de-entradas-que-cambia-con-la-nueva-resolucion-0) y [decreto 274/2019](https://www.boletinoficial.gob.ar/detalleAviso/primera/205888/20190422), artículo 14 | Vigencia, límite de stock y datos de quien ofrece. Sin sorteos atados a una compra |
| Productos dañados | Ley 24.240, artículo 40, y [el fallo Almirón, de 2026](https://www.diariojudicial.com/news-102984-mercado-libre-no-fue-solo-intermediario) | No cobrar, no enviar, no ganar comisión, y decir qué se comprobó y qué no |
| Cobros de terceros | [Texto ordenado del Banco Central](https://www.bcra.gob.ar/archivos/Pdfs/Texord/t-snp-psp.pdf), puntos 1.4.8 y 2.1 | No recibir fondos de los comercios |
| Impuestos | [Resolución general 5319/2023](https://www.argentina.gob.ar/normativa/nacional/norma-378622/texto) | Sin comisión no encaja en la definición de agente. Revisar antes de cobrar una |

## 6. Alcance de la ola 5 para abrir

La ola 5 se da por completa con la etapa 1 del plan: vidriera con fotos, publicar al instante, promociones, WhatsApp, encargos, pago directo, arrepentimiento, cómo salió y frenos. Son los paquetes 5.1 a 5.5 y 5.7 a 5.13. Los módulos sociales (5.6), el pago integrado, las compras entre varios, los turnos, las instituciones, los alquileres y el alojamiento van después de la apertura.

Esto precisa la decisión de la DH del 22-dic-2026 de abrir con las diez olas completas.

## 7. Condiciones antes de abrir

- La bandeja de mensajes se lee solo con el titular comprobado. Hoy alcanza con haber reclamado el comercio.
- El servidor distingue quién carga una oferta: la del titular comprobado sale al instante y la de cualquier otra persona espera revisión. Hoy no lo distingue, alcanza con tener una cuenta.
- Una persona que no programó el mercado intenta romperlo: entrar a otra cuenta, cambiar un alias ajeno, leer pedidos de otros. No queda ningún hallazgo grave abierto.
- El abogado y el contador revisaron la sección 5.
- El lugar tiene 5 comercios comprobados, de 2 rubros o más, y 3 de ellos con la cuenta de cobro comprobada. Hasta el 24-dic-2026 eran 15, de 5 rubros, y 8: ver la sección 14.

## 8. Lo que este documento no decide

- D-AR-12 (comercios en los 19 departamentos) y D-AR-13 (la oferta del lugar junto a un reporte o una propuesta). Las decidió la DH el 24-dic-2026: ver la sección 14.
- Cuándo se muestra el CUIT lo resuelve la sección 11 (D-MA-15). Lo que falta confirmar con el abogado está al final de esa sección.
- Quién comprueba titulares en cada lugar y con qué rubros se empieza. También lo resuelve la sección 14.
- Las pantallas. Las fichas aprobadas valen hasta que se actualicen; donde contradigan la sección 2, vale este documento.

## 9. Ajuste: el territorio ordena, no limita

Pedido de la DH del 23-dic-2026: unir las ventajas de una plataforma de comercio libre con los nodos y subnodos («sumalo al plan»). Queda RATIFICADO cuando la DH pone `r9-ratificado` en el pedido de fusión que suma esta sección.

- **Escalera (ajusta D-MA-5).** Sin otro orden elegido, el mercado muestra barrio o paraje, distrito o localidad, departamento y el resto, según el lugar que la persona eligió (ADR-088). No se pide la ubicación.
- **Dónde empieza.** En el escalón más chico que tenga al menos 5 comercios. La pantalla dice cuál es y permite cambiarlo. Una búsqueda sin resultados sigue en el escalón siguiente.
- **Vender no tiene frontera.** La escalera ordena y no esconde: cualquier comercio se encuentra desde cualquier lugar.
- **Zonas de entrega (regla nueva, D-MA-9).** El comercio marca en qué lugares entrega y cuánto cuesta en cada uno. Se ve antes de pedir. Entrega el comercio, no la plataforma.
- **Lo que se buscó y no había** se cuenta por lugar, sin guardar quién buscó, y se muestra desde 5 búsquedas.

## 10. Ajuste: comercio abierto y tablero del negocio

Pedido de la DH del 23-dic-2026: «un comercio abierto online/offline, un tablero de control, administración y gestión del negocio virtual, horarios, 24 horas, con entrega, sin entrega», con cobro, logística y distribución segura. Queda RATIFICADO cuando la DH pone `r9-ratificado` en el pedido de fusión que suma esta sección.

| # | Regla nueva | Qué dice |
|---|---|---|
| D-MA-10 | Dos llaves: local y en línea | El comercio abre o cierra el local y, aparte, recibe pedidos o los pone en pausa. Hasta tres turnos por día, feriados, cierres y la opción de 24 horas. El local, los pedidos y la entrega tienen cada uno su horario |
| D-MA-11 | Formas de entrega y cobro al entregar | Retiro en el local, entrega propia, punto de encuentro público o sin entrega. El comercio elige si se paga antes o al recibir, por zona y por horario, y pone un tope de efectivo |
| D-MA-12 | La dirección de entrega, protegida | Se pide solo si hay entrega. La ve el comercio al aceptar y quien reparte solo en camino. Se borra a los 15 días de la entrega o al cerrarse un problema, lo que pase último |
| D-MA-13 | Tablero del negocio, equipo y permisos | Pedidos, cobros, entregas del día, ventas del mostrador y cierre de caja. Titular, encargado, mostrador y quien reparte ven solo lo que necesitan. Los números los ve solo el comercio |
| D-MA-14 | Stock con cantidades, si el comercio quiere | Cada venta descuenta unidades en los productos que el comercio elige contar. **Cambia una regla firmada:** el ADR-085 excluía el stock numérico. Elegido por la DH el 23-dic-2026: «Con cantidades» |

### Precisiones de cada una

- **D-MA-10.** Dos pedidos seguidos sin contestar en horario ponen los pedidos en pausa y avisan al comercio. Un pedido hecho con el local cerrado dice desde cuándo se prepara. Quien no tiene local a la calle lo marca y su domicilio no aparece en los listados (la sección 11 dice dónde se ve).
- **D-MA-11.** La entrega se cierra con el código que dice quien recibe. Si nadie recibe, se vuelve a llevar, se retira o se cancela. La plataforma ordena la entrega y no la hace: no contrata repartidores ni cobra el envío (sección 3).
- **D-MA-12.** La dirección va en un campo propio, fuera de los sellos, del historial y de los datos abiertos. Los 15 días cubren los 10 para arrepentirse ([ley 24.240](https://www.argentina.gob.ar/normativa/nacional/638/actualizacion), artículo 34). El teléfono de quien compra sigue sin mostrarse: los avisos son botones cerrados y, si hace falta hablar, llama quien compró. No se rastrea a quien reparte. Los avisos del pedido se borran junto con la dirección. Si algo salió mal en la entrega y el comercio no contesta en el día, el reclamo pasa a «Tuve un problema».
- **D-MA-13.** Solo el titular cambia la cuenta de cobro y los permisos. Las ventas del mostrador se pueden anotar sin conexión. No se anotan fiados y no reemplaza la factura.
- **D-MA-14.** Contar es opcional y se elige por producto; los demás siguen con «Hay», «A pedido» u «Hoy no hay». Aceptar un pedido aparta las unidades, y cancelarlo o que vuelva las devuelve. Un pedido sin contestar no aparta nada. Las ventas del mostrador anotadas con producto también descuentan. En cero, el producto pasa solo a «Hoy no hay» y no se acepta más de lo que queda, salvo que también se haga a pedido. Si una venta anotada sin conexión deja menos unidades que las ya apartadas, se avisa al comercio y no se cancela ningún pedido solo. Lo que se hace todos los días puede empezar cada mañana con una cantidad fija. Quien compra nunca ve el número: ve «Quedan pocos», y solo si es cierto. Siguen afuera variantes, SKU, insumos y costos.

### Alcance

D-MA-10, 11 y 12 van en el paquete 5.17, que se suma a los que hacen falta para abrir (sección 6). D-MA-13 y D-MA-14 van en el 5.18, después de abrir: el stock necesita que se anoten las ventas del mostrador, que llegan con ese tablero. Hasta entonces se marca «Hoy hay» u «Hoy no hay» a mano.

### Lo que falta consultar

- Al abogado: si este modelo queda fuera de las reglas de la ley 27.802 para plataformas de reparto, y qué le toca al comercio por quien reparte.
- A cada municipio: qué pide para repartir comida y para abrir 24 horas.

## 11. Ajuste: cumplir la norma desde el primer día

Pedido de la DH del 23-dic-2026: «Entonces nos adecuemos a las medidas y normativas legales desde ya». Queda RATIFICADO cuando la DH pone `r9-ratificado` en el pedido de fusión que suma esta sección. Es una lectura para diseñar, no un dictamen: el abogado y el contador la revisan igual (sección 7).

| # | Regla nueva | Qué dice | De dónde sale |
|---|---|---|---|
| D-MA-15 | Datos de quien vende, antes de comprar | Nombre y razón social, CUIT, domicilio y correo de atención, a un toque desde el comercio, cada oferta y cada promoción, y otra vez en el resumen del pedido. **Cambia el momento de la D-MA-8:** antes de confirmar, no después de aceptado | [Mercosur 37/19](https://www.argentina.gob.ar/normativa/nacional/norma-341934/texto), artículo 2; [resolución 446/2025](https://www.boletinoficial.gob.ar/detalleAviso/primera/333879/20251103), artículo 1; ley 24.240, artículo 8 |
| D-MA-16 | Precio completo | Total final en pesos, precio sin impuestos nacionales y precio por kilo, litro o metro. El envío se suma antes de confirmar. Si hay cuotas: precio de contado, cantidad y monto de cada una y costo financiero total. Lo que falta se pide al cargar y sin eso no se publica | [Resolución 4/2025](https://www.argentina.gob.ar/normativa/nacional/resoluci%C3%B3n-4-2025-408455/texto), artículo 2; [Mercosur 37/19](https://www.argentina.gob.ar/normativa/nacional/norma-341934/texto), artículo 2 |
| D-MA-17 | Resumen antes de confirmar, y copia después | Quién vende, qué, cuánto, entrega, garantía y cómo arrepentirse, en una pantalla que deja corregir. Se confirma con un botón y nunca por silencio. Quien compra se lleva una copia que no cambia | [Mercosur 37/19](https://www.argentina.gob.ar/normativa/nacional/norma-341934/texto), artículos 3 a 5; [ley 24.240](https://www.argentina.gob.ar/normativa/nacional/638/actualizacion), artículos 10 y 11 |
| D-MA-18 | Arrepentirse, darse de baja y reclamar | Botón de arrepentimiento en la portada y en cada pedido, sin registrarse, con código dentro de las 24 horas y 10 días para usarlo. Si algo no tiene arrepentimiento, como un perecedero, se dice antes de comprar. Cada comercio muestra su canal y su horario de atención | [Disposición 954/2025](https://www.argentina.gob.ar/normativa/nacional/norma-417152/texto), artículos 1 a 6; ley 24.240, artículo 34 |
| D-MA-19 | Datos personales | Antes de pedir un dato se dice para qué es, quién lo ve y cuánto se guarda. Acceso en 10 días corridos y corrección o borrado en 5 días hábiles | [Ley 25.326](https://www.argentina.gob.ar/normativa/nacional/ley-25326-2000-64790/actualizacion), artículos 5, 6, 9, 14, 16 y 21 |

### Precisiones de cada una

- **D-MA-15.** Se le explica al comercio antes de comprobarse, y sin esos datos no publica ofertas ni recibe pedidos. No se muestran en los listados, no van a los datos abiertos ni a los sellos y se pide a los buscadores que no los indexen. Ajusta la D-MA-10: quien vende desde su casa puede declarar un domicilio comercial distinto, pero alguno tiene que figurar. Las promociones llevan la frase que manda la 446/2025 y el enlace a estos datos.
- **D-MA-15, Data Fiscal.** La ficha tiene un lugar para el enlace al [formulario 960](https://www.arca.gob.ar/960/formulario-960/obligados.asp), que se exige en los sitios de quienes venden. El contador confirma si la ficha cuenta como sitio del comercio y qué corresponde a un monotributista.
- **D-MA-17.** La garantía legal es de 6 meses para lo nuevo y de 3 para lo usado, en cosas no consumibles. La copia no reemplaza la factura, que da el comercio.
- **D-MA-18.** La devolución la paga el comercio. El botón de baja se suma si algún día hay servicios que se renuevan solos.
- **D-MA-19.** El CUIT y el domicilio van en campos propios, con acceso registrado. La inscripción de la base ante la AAIP sigue en la ola 8.

### Alcance

D-MA-15 a 18 van en el paquete 5.12, y D-MA-19 en el 5.12 y la ola 8. El 5.12 pasa a empezar el 1-feb-2027, junto con el 5.7, porque define qué datos se piden desde la primera carga.

### Lo que confirman el abogado y el contador

- Si basta con un domicilio comercial o electrónico para quien vende desde su casa.
- Qué deberes de estas normas alcanzan también a la plataforma, y no solo al comercio.
- Si la ficha exige el Data Fiscal, y para quiénes.
- Los cambios de la ley provincial de Defensa al Consumidor, que [en marzo de 2026 estaba en preparación](https://www.diariodecuyo.com.ar/san-juan/san-juan-modificara-este-ano-la-ley-defensa-al-consumidor-los-ejes-del-cambio-n6568417).

## 12. Ajuste: entrega cumplida, datos cuidados y plataforma segura

Pedido de la DH del 23-dic-2026: «Ahora analizamos lo concerniente a entregar satisfactoria, seguridad de datos y de plataforma y normativas que se tengan que adecuar». Queda RATIFICADO cuando la DH pone `r9-ratificado` en el pedido de fusión que suma esta sección. Es una lectura para diseñar, no un dictamen.

| # | Regla nueva | Qué dice | De dónde sale |
|---|---|---|---|
| D-MA-20 | La entrega tiene fecha, y si no se cumple elige quien compró | Antes de confirmar se ven el día, la franja y el costo. Si la franja pasa sin entrega, quien compró elige: que cumplan, otro producto equivalente o que le devuelvan la plata | [Ley 24.240](https://www.argentina.gob.ar/normativa/nacional/638/actualizacion), artículo 10 bis |
| D-MA-21 | El código dice que llegó, no que está bien | Después del código sigue abierto «Tuve un problema»: falta algo, vino roto, no es lo que pedí o está vencido. Dar el código no hace perder la garantía ni el arrepentimiento | Ley 24.240, artículos 11, 34 y 40 |
| D-MA-22 | Reparto cuidado, para la comida y para quien reparte | La comida viaja en un envase que la protege y en un contenedor cerrado, solo para alimentos. Quien reparte puede no entregar si no se siente seguro, sin que le cuente en contra | Código Alimentario, artículo 149, según la [resolución conjunta 19/2023](https://e-legis-ar.msal.gov.ar/legisalud/migration/pdf/scsresc19_2023.pdf) |
| D-MA-23 | Cada dato tiene fecha de borrado | La tabla de plazos de abajo se publica y se cumple sola | [Ley 25.326](https://www.argentina.gob.ar/normativa/nacional/ley-25326-2000-64790/actualizacion), artículos 4, 9 y 16 |
| D-MA-24 | Dónde se guardan los datos y quién más los toca | Con cada proveedor hay un contrato que le prohíbe usarlos para otra cosa. Si el servidor está en un país que la AAIP no considera adecuado, como Estados Unidos, antes van las cláusulas modelo o el permiso expreso de cada persona | Ley 25.326, artículos 12 y 25; [transferencias internacionales](https://www.argentina.gob.ar/transferencias-internacionales); [resolución 188/2026](https://www.argentina.gob.ar/normativa/nacional/norma-432523/texto) |
| D-MA-25 | Si algo sale mal, se avisa en 72 horas | A las personas afectadas y a la AAIP: qué pasó, qué datos, qué se hizo y qué conviene hacer. Hay un responsable con nombre y un registro de incidentes | [Resolución AAIP 47/2018](https://www.argentina.gob.ar/normativa/nacional/resoluci%C3%B3n-47-2018-312662/texto), anexo I, G. Recomienda avisar a la AAIP; las 72 horas y el aviso a las personas los elegimos nosotros |
| D-MA-26 | Cuentas y servidor cerrados por defecto | Segundo paso obligatorio para quien vende, modera o administra. Toda escritura pide sesión, permiso sobre esa cosa y un límite de intentos. Los sellos los escribe solo el servidor | Resolución AAIP 47/2018, anexo I, B y E; [guías de OWASP](https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html) |

D-MA-23 a 26 rigen para todas las cuentas de la plataforma, no solo para el mercado.

### Precisiones de cada una

- **D-MA-20.** El pedido pasa solo a «Atrasado» y muestra las tres opciones. La plata la devuelve el comercio por el mismo medio, y quien compró confirma que le llegó. Si en 5 días hábiles no está, cuenta como problema sin resolver. Con tres devoluciones sin hacer pasados los 7 días, el comercio deja de recibir pedidos hasta que devuelva (decisión de la DH, 24-dic-2026). El comercio puede proponer otra franja antes de que venza; vale solo si quien compró la acepta.
- **D-MA-20, reclamos.** El lugar de cumplimiento es donde se recibió la compra, y ahí se reclama ([Código Civil y Comercial, artículo 1109](https://www.conceptosjuridicos.com/?p=201205)). Los términos no pueden mandar el reclamo a otra ciudad.
- **D-MA-21.** El código aparece recién cuando el pedido sale, sirve una vez y para un solo pedido, y se bloquea a los 5 intentos. Se ve sin conexión y se puede leer en voz alta o pasar a quien reciba. Nadie de la plataforma lo pide nunca por teléfono, y la pantalla lo dice. Las fotos de un problema las ven solo las dos partes y quien media.
- **D-MA-22.** El comercio que reparte comida declara cómo la lleva y que quien reparte tiene el carnet de manipulación. Se muestra como «declarado». Quien reparte no entra a la casa. Quien compró ve solo su nombre de pila.
- **D-MA-22, la plataforma no pone repartidores.** La [ley 27.802](https://veredicta.com.ar/leyes/ley-de-modernizacion-laboral/articulo-120), artículo 120, llama plataforma a la persona jurídica que, a título oneroso, conecta con usuarios a prestadores independientes de reparto (leído en un sitio que reproduce la ley, no en el texto oficial). Acá reparte el comercio y no se cobra. Los cadetes del lugar previstos para noviembre de 2027 (paquete 5.14) sí pueden entrar en esa definición: no se programan sin respuesta del abogado.
- **D-MA-26.** El segundo paso es una aplicación de códigos, no un mensaje de texto. Se vuelve a pedir para cambiar la cuenta de cobro, el WhatsApp, el equipo o para bajar datos. Se avisa cada entrada desde un teléfono nuevo. La sesión va en una cookie que la página no puede leer. Las contraseñas se guardan con los parámetros que [recomienda OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html). El rol se lee de la base, no del pase de entrada. Cada ruta que toca algo de alguien tiene una prueba con la cuenta de otra persona.
- **D-MA-26, equipo y código.** Queda anotado cada vez que alguien del equipo mira un dato personal. Las pruebas usan datos inventados. No se abre con una falla crítica o alta conocida en lo que corre en producción. Hay un correo público para avisar fallas.

### Plazos de borrado (D-MA-23)

| Dato | Hasta cuándo |
|---|---|
| Dirección de entrega y avisos del pedido | 15 días después de la entrega o de cerrarse un problema (D-MA-12) |
| Fotos de un problema | 15 días después de cerrarse |
| Mensajes con el comercio | 90 días después del último |
| Pedido, sin dirección | 3 años; después queda solo la cantidad, sin decir de quién |
| CUIT, domicilio y cuenta de cobro del comercio | Mientras vende y 3 años más, fuera de la vista. La cuenta de cobro se borra al darse de baja |
| Registro de quién miró qué | 1 año |
| Copias de respaldo | 35 días, cifradas y fuera del servidor. Lo borrado desaparece de ellas al vencer ese plazo, y se dice |

Los plazos son una propuesta. Los 3 años siguen el artículo 50 de la ley 24.240; el abogado y el contador los confirman. Un reclamo abierto o una orden judicial frena el borrado de ese pedido.

### Alcance

No se suman paquetes: cambia cuándo se da por listo cada uno.

| Regla | Paquetes |
|---|---|
| D-MA-20 a 22 | 5.11, 5.12 y 5.17 |
| D-MA-23 | 5.17, 7.5, 8.4 y 8.5 |
| D-MA-24 | 7.2 y 8.6. El país del servidor se elige con esto a la vista, antes del 11-ene-2027 |
| D-MA-25 | 7.6 y 8.6 |
| D-MA-26 | 5.13, 7.3, 8.1, 8.8 y 8.9 |

La D-MA-26 se cumple antes de que entre gente de afuera a un servidor con datos reales, no recién al abrir el mercado.

### Lo que confirman el abogado y el contador

- Si con este modelo la plataforma queda fuera de la ley 27.802, y qué cambia con los cadetes de noviembre.
- Si el reparto propio de un comercio tiene que inscribirse en el registro de la [ley provincial 2799-A](https://www.mundolaboralsanjuan.com/2026/07/17/la-provincia-reglamento-la-nueva-ley-de-transporte-y-endurece-los-requisitos-para-operar/), que alcanza al transporte de cargas dentro de San Juan. Las notas leídas no nombran el reparto.
- Con qué cláusulas se contrata el servidor.
- Los plazos de borrado y los proyectos que reemplazan la ley 25.326, que en 2026 seguían en el Congreso.
- Si un día se venden bebidas con alcohol: la [ley provincial 687-P](https://minio.legsanjuan.gob.ar/normasconsolidaciones/753/LP-687-P.PDF), artículo 15, prohíbe venderlas de 23 a 8:30, y hubo un proyecto para cambiarla. Al abrir no se venden.

## 13. Ajuste: último repaso de logística, distribución y seguridad

Pedido de la DH del 23-dic-2026: «hagamos un último repaso por si nos queda algo en el tintero en logística, distribución y seguridad». Queda RATIFICADO cuando la DH pone `r9-ratificado` en el pedido de fusión que suma esta sección.

| # | Regla nueva | Qué dice |
|---|---|---|
| D-MA-27 | Direcciones como las de acá | La dirección de entrega acepta barrio, manzana y casa, o paraje y una referencia. Calle y número no son obligatorios |
| D-MA-28 | La vuelta también se organiza | Si alguien se arrepiente o hay un problema, el comercio lo pasa a buscar, o se lleva al local o al punto de encuentro. La vuelta la paga el comercio y se cierra con un código, igual que la ida |
| D-MA-29 | No prometer de más | Tope de entregas por franja. «Hoy no reparto» con un toque. Si falta algo al preparar, no se cambia nada sin que quien compró acepte, y el total nunca sube solo |
| D-MA-30 | Entregar sin señal | Quien reparte anota el código igual y se comprueba cuando vuelve la conexión |
| D-MA-31 | Lo que no se vende al abrir | Armas, pirotecnia, garrafas y combustibles, agroquímicos, medicamentos, animales, tabaco y vapeadores, bebidas con alcohol, réplicas de marcas y comida casera sin habilitación. La lista es pública y la cambia la DH |
| D-MA-32 | Bloquear, cerrar y cambiar de dueño | Cualquiera de las dos partes puede bloquear a la otra. Un comercio no se cierra con pedidos pendientes. Si cambia el titular, se comprueba de nuevo |
| D-MA-33 | Seguir andando si algo se cae | Se pierde como mucho una hora de pedidos y se vuelve en 4 horas. Hay un freno que corta los pedidos nuevos de un lugar sin apagar la vidriera |

### Precisiones de cada una

- **D-MA-27.** Se puede marcar un punto en el mapa, si la persona quiere. El punto y la referencia se cuidan y se borran igual que la dirección (D-MA-12).
- **D-MA-28.** El costo de la vuelta sale de la [ley 24.240](https://www.argentina.gob.ar/normativa/nacional/638/actualizacion), artículo 34. La plata se devuelve dentro de los 5 días hábiles de recibido el producto. Si el pedido todavía no salió, arrepentirse lo cancela y no hay vuelta.
- **D-MA-29.** Una franja completa no se ofrece más. «Hoy no reparto» avisa a cada persona, que elige otra franja, retirar o cancelar. No le cuenta en contra al comercio si el Servicio Meteorológico tiene un alerta naranja o rojo en ese departamento, por Zonda u otra causa. Lo grande se marca «No entra en una moto» y el envío se arregla antes de confirmar.
- **D-MA-30.** Mientras tanto la entrega queda «A confirmar». Si el código no coincide, se le pregunta a quien compró si lo recibió. El código correcto nunca se guarda en el teléfono de quien reparte.
- **D-MA-32.** Bloquear corta pedidos y mensajes nuevos, y no avisa. Con el titular nuevo, «cómo salió» empieza de cero y el historial dice desde cuándo. «Cómo salió» cuenta una vez por persona, y los pedidos del propio equipo no cuentan.
- **D-MA-32, los números del comercio.** Ventas, cajas y movimientos se guardan mientras el comercio sigue. Al darse de baja puede llevárselos en un archivo, y se borran a los 90 días.
- **D-MA-33, servidor.** La hora se cumple con recuperación continua de la base, además de la copia diaria. Render [la incluye en los planes pagos](https://render.com/docs/postgresql-backups): 3 o 7 días hacia atrás, según el plan. Cada comercio tiene los pedidos del día guardados en su teléfono.
- **D-MA-33, quién puede tocar producción.** Dos personas tienen cómo entrar si una falta. El visto bueno para publicar lo da una cuenta que los agentes no usan: hoy comparten la de la DH, y `compuerta-r9` ya lo declara como límite.
- **D-MA-33, fotos.** El servidor vuelve a armar cada foto y le saca la ubicación, aunque el teléfono ya lo haya hecho.
- **D-MA-33, pedidos de un juez.** Los datos de una persona se entregan solo con una orden escrita. Se entrega lo que pide la orden, y queda anotado.

### Alcance

No se suman paquetes. D-MA-27 a 30 van en el 5.11 y el 5.17; D-MA-31 en el 5.13; D-MA-32 en el 5.7 y el 5.13; D-MA-33 en el 5.9, 7.4, 7.5, 7.6 y 8.6. Los números de ventas y cajas van con el 5.18, después de abrir.

Quedan para después de abrir, con otra decisión: el punto de retiro común en un comercio, el envío por encomienda y los cadetes del lugar (paquetes 5.14 y 5.15).

## 14. Ajuste: dónde, con quién y con qué se empieza

Decisión de la DH del 24-dic-2026: «Sí, las cuatro», con un cambio pedido en el momento: «Juntar 5 comprobados», en lugar de 15. Cierra lo que la sección 8 dejaba abierto.

| # | Regla nueva | Qué resuelve |
|---|---|---|
| D-MA-34 | Se suman comercios de los 19 departamentos. En cada lugar se puede comprar recién cuando se cumplen las condiciones de la sección 7, que piden 5 comercios comprobados | D-AR-12 |
| D-MA-35 | Junto a un reporte o una propuesta se ve qué comercios y oficios del mismo lugar podrían ayudar, por orden alfabético y sin recomendar a nadie. Si no hay ninguno, se ofrece anotarlo como oportunidad | D-AR-13 |
| D-MA-36 | Quien visita el comercio mira el documento y la constancia de CUIT. Alguien de moderación lo confirma en la plataforma | Quién comprueba titulares |
| D-MA-37 | Se empieza con comida de todos los días, oficios de la casa sin matrícula, costura y artesanías, ferretería, librería y bicicletería. Desde el 1-ene-2027 se suman florería, kiosco, belleza y bienestar, arreglos y repuestos, muebles a medida, y mascotas. Esperan farmacia, gas, alcohol y alojamiento | Con qué rubros |

### Precisiones

- **D-MA-34, el número.** La DH fijó los 5 comercios. Con 5 no se podían sostener los 5 rubros ni las 8 cuentas comprobadas que pedía la sección 7: bajan en la misma proporción, a 2 rubros y 3 cuentas. Esos dos números son una propuesta que se ratifica con esta sección.
- **D-MA-34.** Antes de que el lugar abra, el comercio ya puede aparecer, comprobarse y cargar su cuenta. Lo que espera es la compra.
- **D-MA-34, lo que falta.** D-AR-12 también habla de los atributos de valor local declarados (paquete 5.2). Lo decidió la DH el 25-dic-2026: «Solo dónde se hace», una declaración por oferta y siempre como dicha por el comercio. El detalle por partes queda para después de abrir (`ESPECIFICACION_5_2_A_5_5_COMERCIO_EN_EL_LUGAR.md` §3).
- **D-MA-36.** Quien visita mira y no se lleva nada: ni fotos ni copias del documento o de la constancia. No necesita ver los datos en la plataforma.
- **D-MA-37.** Los rubros que esperan pueden aparecer en la guía de comercios, sin publicar ofertas ni recibir pedidos. La comida elaborada cumple además lo que pida cada municipio.
- **D-MA-37, los seis rubros que se suman.** La DH contestó «Los seis» el 1-ene-2027 a la pregunta «¿Qué rubros nuevos sumo a los que pueden vender al abrir?». La respuesta decía además:
  - En belleza y bienestar, el cuidado de la piel, la depilación y los masajes esperan al abogado.
  - El kiosco va sin alcohol ni tabaco.
  - Sumar el rubro no da por aprobadas sus pantallas ni sus reglas, que se firman aparte. Cada rubro se abre en el programa cuando tiene su código en la taxonomía y en `apps/api/src/lib/mercadoApertura.ts`.

## 15. Ajuste: enterarse a tiempo y contestar a la vista

Decisiones de la DH del 24-dic-2026. Avisos en el teléfono desde la apertura: «Sí, también para quien compra». Preguntas al comercio: «Sí, pregunta y respuesta a la vista». Los detalles de abajo son una propuesta que se ratifica con esta sección.

| # | Regla nueva | Qué dice |
|---|---|---|
| D-MA-38 | Avisos en el teléfono, solo del mercado | Quien vende y quien compra pueden recibir avisos en el teléfono, si los prenden. Nunca muestran un dato: ni nombre, ni dirección, ni monto, ni producto, ni código |
| D-MA-39 | Preguntas y respuestas a la vista | El comercio contesta y las dos cosas quedan en la oferta. No se muestra quién preguntó, tampoco al comercio. Reemplaza al mensaje que hoy va en un solo sentido |

### Precisiones

- **D-MA-38, cuándo se pide.** Nunca al entrar. Al comercio, cuando empieza a recibir pedidos; a quien compra, después de confirmar el suyo. Viene apagado, vale para ese teléfono y se apaga en «Qué avisos veo». Cerrar todas las sesiones los corta.
- **D-MA-38, cuáles.** A quien vende: pedido nuevo, dice que pagó, un problema, un arrepentimiento, un cambio de la cuenta para cobrar y una pregunta. A quien compra: aceptado o no puede, salió, está en la puerta y cuando le toca elegir algo. Ninguno es publicidad.
- **D-MA-38, adentro sigue todo.** El aviso adentro de la plataforma está siempre, con permiso o sin él. Los plazos del pedido no dependen de que el aviso haya llegado al teléfono.
- **D-MA-38, qué ve un tercero.** El aviso pasa por el servicio de Apple, Google o Mozilla. El texto va cifrado y ese servicio no lo puede leer, pero ve cuándo y a qué teléfono ([RFC 8291](https://datatracker.ietf.org/doc/html/rfc8291), sección 7). Se dice en «Privacidad» y entra en la lista de proveedores de la D-MA-24.
- **D-MA-38, iPhone.** Hace falta iOS 16.4 o más y agregar antes la plataforma a la pantalla de inicio ([WebKit](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/)). La pantalla muestra los pasos.
- **D-MA-38, lo que cambia.** La regla «no manda avisos al teléfono» de `../pantallas/FICHAS_PANTALLAS_LO_BASICO.md` sigue para todo lo que no es el mercado.
- **D-MA-39, cuándo se ve.** La pregunta aparece recién cuando el comercio la contesta. Así no quedan preguntas colgadas ni insultos a la vista. El comercio puede elegir «No la contesto» y quien preguntó se entera.
- **D-MA-39, quién.** Preguntar pide una cuenta. Contesta solo el titular comprobado. El vínculo con la cuenta se borra a los 90 días; hasta entonces quien preguntó la puede retirar.
- **D-MA-39, el control.** Pregunta y respuesta pasan por el mismo control que una oferta: sin teléfonos, correos, documentos, enlaces ni cuentas para cobrar (paquete 5.13).
- **D-MA-39, lo que no es.** No es una reseña: si es sobre un pedido propio, lleva a ese pedido. No tiene votos ni cambia el orden de ninguna lista. Lo que el comercio contesta lo obliga como lo que publica (ley 24.240, artículo 8), y se le dice antes de contestar.

### Alcance

Se suman dos paquetes, los dos para abrir:

| Paquete | Listo cuando |
|---|---|
| 5.19 · Avisos: adentro y en el teléfono | Un pedido nuevo le avisa al comercio con la pantalla apagada, y el aviso no muestra ningún dato |
| 5.20 · Preguntas a la vista | Una pregunta contestada se lee en la oferta sin decir quién la hizo |

La parte de adentro del 5.19 se programa con el 5.7: ese paquete y el 5.13 ya necesitan dejar avisos. El 5.14 queda para el pago integrado, los envíos y los turnos. Con esto, la sección 6 suma el 5.19 y el 5.20 a lo que hace falta para abrir.

Para el abogado: si los avisos por un servicio de afuera del país piden algo más que decirlo.
