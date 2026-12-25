# Especificación de los paquetes 5.2 a 5.5 — El comercio dentro de cada lugar

| | |
|---|---|
| Estado | PROPUESTO. Queda RATIFICADO cuando la DH pone `r9-ratificado` en el pedido de fusión que suma este documento |
| Fecha | 25-dic-2026 |
| Base | `main @ 4218f02`, con todas las demás especificaciones del mercado para abrir adentro |
| Autor | Claude (diseño y auditoría). Implementa agent-vibe, un pedido de fusión por parte; la DH ratifica cada uno |
| Reglas que aplica | ADR-094: D-AR-12 y D-AR-13. ADR-095: D-MA-5, 34, 35 y 37. ADR-069: mínimo de 5 personas |
| Pantallas | «Qué circula» en `../pantallas/FICHAS_PANTALLAS_EXPEDIENTE_DEL_LUGAR.md`; «De dónde viene», «Lo que hace falta» y «Lo que hace falta: una ficha» en `FICHAS_PANTALLAS_MERCADO.md`. «Quién del lugar puede ayudar» está dibujada y va en el #1149 |
| Ventana | Después del 5.10. Cada parte dice qué más necesita |

Van juntos porque son chicos y usan los mismos datos. El 5.1, los 19 departamentos, ya queda hecho con el 5.7 §5.

## 1. Qué cambia para la persona

- **Quien mira su lugar** ve qué se vende, se hace y se cambia ahí, y cuánto dice hacerse acá.
- **Quien cuenta un problema o propone una obra** ve qué comercios y oficios del lugar dicen hacer ese trabajo.
- **Quien no consigue algo** lo anota, y alguien del lugar se puede ofrecer.

Tres ideas ordenan todo: se cuenta lo que hay y no se compara a nadie; lo que no se sabe se dice; y donde hay un riesgo no se manda a un vecino a arreglarlo.

## 2. Cómo está hoy

| Hoy | Problema |
|---|---|
| El expediente del lugar todavía no existe: es de la ola 3 (3.1 y 3.2) | «Qué circula» es una pestaña de ahí |
| Ninguna oferta guarda dónde se hace | Lo suma el 5.8, en `se_hace_en`. Falta fijar qué valores lleva (§3) |
| `GET /api/oportunidades` y `GET /api/oportunidades/:id` muestran todo menos lo descartado | **Lo que alguien anota se lee entero antes de que lo mire una persona.** La pantalla promete lo contrario |
| Esa lista va por fecha | La ficha pide orden alfabético |
| No hay forma de sumarse, ofrecerse ni decir si sirvió | Las pantallas están aprobadas y no tienen a quién llamar |
| Nada une la categoría de un reporte con un rubro | No se puede saber quién hace ese trabajo |

## 3. 5.2 · De dónde viene

**Qué se declara.** Una sola cosa por oferta: dónde se hace. Es la pregunta que ya está en «Cargar una oferta», opcional y con un toque. El origen de cada parte (la harina, el aceite) queda para después de abrir.

Lo eligió la DH el 25-dic-2026: «Solo dónde se hace». Con esto queda cerrada la D-AR-12.

| Lo que toca el comercio | Lo que se guarda en `se_hace_en` |
|---|---|
| En Centro | La clave de ese lugar, `sj_capital_centro` |
| En Capital | La clave del departamento, `capital` |
| En otro lugar de San Juan | `san_juan` |
| Fuera de San Juan | `fuera` |
| Prefiero no decirlo | `null` |

- Se guarda el lugar y no «acá»: si el comercio se muda, lo que ya dijo sigue siendo cierto.
- Un trabajo no lo lleva: se hace donde está quien lo pide.
- **Siempre dice quién lo dice:** «Se hace en Centro, Capital. Lo dice el comercio». Nunca hay un sello, un porcentaje ni la palabra «comprobado».
- `null` se lee «No dice dónde se hace». No se cuenta como de afuera.
- No cambia el orden de ninguna lista. Se puede filtrar, como ya dice el 5.10.
- **«Avisar que no es así»** entra en `avisos_de_contenido` (5.13) y lo mira una persona en 5 días hábiles. El aviso no cambia nada solo. Si no era cierto, se le pide al comercio que lo corrija, y mientras tanto el dato no se ve. La oferta sigue a la vista.

**«De dónde viene», al abrir,** muestra «Quién lo hace» y «Quién lo dice». «Con qué está hecho» y «El recorrido» no aparecen: no hay una pantalla para cargarlos.

## 4. 5.3 y 5.5 · «Qué circula» y sus cuentas

`GET /api/territorio/:clave/circula`, con la misma forma que las demás pestañas de la ola 3: devuelve datos, no frases, y dice cuándo no sabe.

| Bloque | De dónde sale |
|---|---|
| Comercios, oficios y ofertas | La misma consulta que la portada (5.10 §3), con el lugar y los de adentro |
| Dónde se hacen | `se_hace_en` de esas ofertas |
| Qué se mueve ahora | Solo lo que ya existe. Al abrir: el mercado y los oficios |
| Lo que hace falta | §6, lo publicado |

**Las cuentas.**

- **Por oferta:** «8 de 15 ofertas dicen que se hacen en San Juan. 6 dicen que se hacen acá». Lo que se hace en un barrio cuenta también para su departamento y para San Juan. Al revés no: algo hecho «en Capital» no cuenta como hecho en Centro.
- **Por comercio, al lado:** «Son de 5 de los 11 comercios». Sin esto, uno solo con 200 ofertas parece un lugar entero.
- **Lo que no dice** va siempre en la misma frase: «Las otras 7 no dicen dónde se hacen».
- **Nunca un porcentaje,** una flecha, un color de bien o mal ni otro lugar al lado. No hay ruta que devuelva dos lugares juntos ni un listado ordenado por estas cuentas.
- Las promociones, los trabajos y las ofertas vencidas no cambian la cuenta: se cuentan productos y comidas a la vista.
- Un total que cuenta **personas** sale desde 5 (ADR-069). Los comercios y las ofertas son públicos y se cuentan desde 1.

**Cuando hay poco.** Sin ningún comercio: «Todavía nadie cargó un comercio en {lugar}», con el botón para sumarlo y lo que hay en el escalón siguiente, dicho como tal. No dice que en el lugar no haya comercios.

**Lo que todavía no existe no se nombra.** Ferias, compras entre varios, instituciones, horas, alojamiento, dar y reusar y voluntariado aparecen con su paquete. No hay renglones apagados ni «próximamente».

## 5. 5.4 · Quién del lugar puede ayudar

Se entra desde un reporte (3.5) o una propuesta (4.2).

**Quiénes salen.** Comercios y oficios a la vista, de un rubro que hace ese trabajo, que están en ese lugar o que dicen trabajar en él. Por orden alfabético y sin límite: 20 por página. Un comercio frenado (5.13) no sale.

**Qué trabajo es cada cosa.** `packages/contracts/src/quienPuedeAyudar.ts` une cada categoría de reporte con sus rubros. Es una lista cerrada, y cambiarla pide `r9-ratificado`.

| Categoría del reporte | Rubros que se muestran |
|---|---|
| Vereda dañada; Falta rampa de accesibilidad | Albañilería y pintura; Materiales de construcción |
| Mobiliario público dañado | Carpintería y herrería |
| Luminaria averiada; Iluminación insuficiente | Ninguno |
| Cloacas o drenaje; Agua potable; Acequia o canal obstruido | Ninguno |
| Calle urbana deteriorada; Camino rural dañado; Cruce peatonal inseguro | Ninguno |
| Árbol en riesgo | Ninguno |
| Microbasural; Vereda obstruida; Otro problema | Ninguno |

- **Donde dice «Ninguno» el bloque no aparece.** Son trabajos de un organismo, y en varios hay riesgo eléctrico, de caída o sanitario. Mostrar un electricista al lado de una luminaria rota invita a que alguien la toque.
- En los otros se lee primero: «Lo que es de la calle o de la plaza lo decide el municipio: un arreglo por tu cuenta puede no estar permitido».
- **En una propuesta,** cada componente del catálogo de la ola 4 trae sus rubros. Los define la especificación de cada vertical. Sin definir, el bloque no aparece.
- **No hay contacto desde acá.** Lleva a la ficha del comercio, y de ahí sigue como siempre. Al comercio no se le avisa que salió ni en qué reporte.
- El reporte no guarda qué comercios se mostraron, ni quién los abrió.
- **Sin nadie en el lugar:** lo dice y ofrece anotarlo en «Lo que hace falta».

## 6. 5.4 · Lo que hace falta

Usa la tabla `oportunidades`, que ya existe.

| Lo que elige la persona | `tipo` |
|---|---|
| No se consigue acá | `market_gap` |
| Lo necesita mucha gente | `detected_demand` |
| Se podría hacer acá | `productive_capacity` |

**Se corrige primero:** la lista y el detalle públicos muestran solo desde `validated`. Lo que está en `detected`, `under_review` o `archived` lo ven quien lo anotó, en su cuenta, y quien modera: hoy algo descartado y después archivado vuelve a verse. Lo mismo vale para las conexiones de cada una. La bandeja de gestión no cambia: ya tiene su ruta, `GET /api/gestion/pendientes`. El resumen de cantidades también deja de contarlo. Esto no espera al mercado: es la parte A y puede ir antes.

**Para que se pueda publicar.** Validar algo exige una prueba revisada, y hoy ese paso existe en la API (`PATCH /api/oportunidades/:id/evidencia`) y no en Gestión. Con el filtro nuevo, nada llegaría a verse. La parte A lo suma: quien modera ve la prueba y la marca como revisada antes de validar.

**Qué deja de verse ese día.** Las 10 oportunidades ya cargadas de Iglesia (VIG-008 y VIG-009) están en `detected`. Salen de la lista pública hasta que alguien las valide. No se validan solas.

- **La lista** va por orden alfabético del título. Las tres clases del mercado; las demás del Banco de Potencialidades no se mezclan.
- **«A mí también me hace falta»** pide cuenta y suma una vez. Se puede sacar. La cantidad se ve desde 5; antes dice «Todavía son pocas personas». No cambia el orden ni el estado.
- **«Ofrecerme»** pide un comercio, un oficio o una organización de la que se es titular. Pasa el control de datos del 5.13 y lo mira una persona. El nombre se publica solo con la casilla marcada, que viene vacía; sin ella no se puede enviar, porque nadie lo podría encontrar.
- **«Conozco a alguien»** no pide ni guarda el nombre de nadie: ofrece copiar el enlace para pasárselo.
- **60 días sin novedades** y vuelve a quedar abierto. Diez días antes se le avisa a quien se ofreció.
- **«¿Te sirvió?»** lo contestan quienes marcaron que les hacía falta, una vez cada uno. Con 5 respuestas o más y mayoría de «Todavía no», se abre de nuevo. Los números no se publican.
- Con menos de 5 comercios comprobados en el lugar esto anda igual: no es una compra.

## 7. Datos

| Tabla | Qué guarda | Hasta cuándo |
|---|---|---|
| `oportunidad_sumados` | Oportunidad, seudónimo, cuándo y si le sirvió. Única por persona | Hasta 90 días después de resuelta |
| `oportunidad_ofrecimientos` | Oportunidad, comercio, cómo lo resolvería, estado, última novedad | Un año después de cerrada |

`oportunidades` no cambia. Si alguien borra su cuenta, sus filas en `oportunidad_sumados` se borran y la cantidad baja. Lo anotado y publicado queda, sin decir de quién era.

**Sellos.** `oportunidad.estado_cambiado` como hoy. Nuevo: `oportunidad.ofrecimiento`, con la oportunidad y el estado, sin el comercio ni el texto. Sumarse no deja sello. Necesita su frase en `sellosEnPalabras.ts` y su fila en `docs/MATRIZ_SELLOS.md`.

**Avisos (5.19), adentro y sin teléfono:** «Se decidió sobre lo que anotaste», «Contestaron tu ofrecimiento» y «Quedan 10 días para contar cómo va».

## 8. Rutas

| Ruta | Quién | Reglas |
|---|---|---|
| `GET /api/territorio/:clave/circula` | Cualquiera | §4. Se guarda en memoria hasta un minuto |
| `GET /api/productos/:id/origen` | Cualquiera | §3 |
| `GET /api/reportes/:id/quien-puede-ayudar` | Cualquiera | §5. Una categoría sin rubros contesta `{ aplica: false }` |
| `GET /api/oportunidades` y `/:id` | Cualquiera | Solo publicadas. `?orden=titulo` |
| `GET /api/me/oportunidades` | Con sesión | Las propias, en cualquier estado |
| `PUT` y `DELETE /api/oportunidades/:id/sumarme` | Con sesión | Una vez por persona |
| `PUT /api/oportunidades/:id/sirvio` | Quien se sumó | Una vez, se puede cambiar 7 días |
| `POST /api/oportunidades/:id/ofrecimientos`, `PATCH` para contar novedades y `DELETE` para retirarlo | El titular | 5 abiertos por comercio |
| `POST /api/gestion/ofrecimientos/:id/decision` | Moderación | Con motivo y el control de cambio simultáneo del #1150 |

Todas las escrituras usan `registrar()` y tienen límite de intentos.

## 9. En cuántas partes se hace

| Parte | Paquete | Qué entra | Necesita |
|---|---|---|---|
| A | 5.4 | Que lo anotado no se lea antes de revisarlo, marcar la prueba como revisada en Gestión, `GET /api/me/oportunidades` y el orden por título | Nada. Puede ir ya |
| B | 5.2 | Los valores de `se_hace_en`, «De dónde viene» y avisar que no es así | 5.8, parte A, y 5.13, parte B |
| C | 5.4 | «Lo que hace falta»: la lista, anotar, sumarse y ofrecerse | A y 5.7, parte A |
| D | 5.3 y 5.5 | «Qué circula» y sus cuentas | B, 5.10, parte A, y la ola 3 (3.1 y 3.2) |
| E | 5.4 | «Quién del lugar puede ayudar» en un reporte | C y 3.5 |
| F | 5.4 | Lo mismo en una propuesta | E y 4.2 |

## 10. Listo cuando

Quien no lo programó intenta cada uno de estos casos. Cada uno queda además como prueba automática.

| # | Intento | Tiene que pasar |
|---|---|---|
| 1 | Leer sin cuenta algo recién anotado, por la lista, por su código o en el resumen | 404 o ausente, y no se cuenta. Tampoco si se descartó y archivó |
| 2 | Cargar 200 ofertas «hechas acá» desde un solo comercio | La cuenta por comercio sigue diciendo 1 |
| 3 | Comparar la cuenta de «Qué circula» con la vidriera del mismo lugar | Son iguales |
| 4 | Mudar un comercio de Centro a Trinidad | Sus ofertas siguen diciendo dónde se hacen |
| 5 | Contar algo hecho «en Capital» como hecho en Centro | No se cuenta |
| 6 | Pedir una lista de lugares ordenada por lo que se hace ahí | No hay ruta |
| 7 | Abrir un reporte de luminaria, cloaca o árbol en riesgo | No aparece ningún oficio |
| 8 | Aparecer primero en «Quién puede ayudar» con más ventas, sello o promoción | Sigue el orden alfabético |
| 9 | Sumarse dos veces, o con 4 personas ver la cantidad | Cuenta una. Dice que son pocas |
| 10 | Ofrecerse sin comercio, o con el de otra persona | 403 |
| 11 | Escribir un teléfono en un ofrecimiento | 400, y el texto no queda guardado |
| 12 | Reabrir algo resuelto con cuentas que no se habían sumado | No pueden contestar |
| 13 | Abrir un lugar sin ningún comercio | Dice que nadie cargó, no que no haya |
| 14 | Buscar en los sellos quién anotó, se sumó o se ofreció | No está |

Además: accesibilidad AA de las cinco pantallas a 390 y 360 px, en claro y oscuro, y la primera carga sigue debajo de 170 KB.

## 11. Lo que hay que corregir en las pantallas

1. **«Qué circula»:** falta la cuenta por comercio y el caso de un lugar sin comercios. Los renglones de lo que no existe al abrir no van todavía.
2. **«De dónde viene»:** al abrir quedan solo «Quién lo hace» y «Quién lo dice».
3. **«Lo que hace falta»:** la lista muestra algo «En revisión». Eso lo ve solo quien lo anotó.
4. **«Lo que hace falta: una ficha»:** «Conozco a alguien» pasa a copiar el enlace. Falta decir que son pocas personas cuando no llegan a 5.
5. **«Quién del lugar puede ayudar»:** falta decir que en algunos reportes no aparece, en la ficha.

## 12. Lo que decide la DH al firmar

1. **En luminarias, agua, cloacas, calles, cruces y árboles no se muestra a nadie** (§5). La D-MA-35 decía «junto a un reporte», sin distinguir.
2. **Lo anotado se publica recién cuando lo mira una persona** (§6). Hoy se lee antes. Las 10 de Iglesia ya cargadas dejan de verse hasta que alguien las valide.
3. **Al lado de la cuenta por oferta va la cuenta por comercio** (§4).
4. **Al comercio no se le avisa** que salió junto a un reporte (§5).
5. **Un ofrecimiento sin novedades en 60 días** deja de figurar y la necesidad se abre de nuevo (§6).
6. **Con 5 respuestas y mayoría de «Todavía no»,** se abre de nuevo (§6).

Con esto quedan escritas todas las especificaciones que el mercado necesita para abrir.
