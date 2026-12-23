# Mercado de Proximidad y «Mi comercio» — auditoría y diseño robustecido (v1)

> Documento de trabajo · agent-anthropic · solo propuesta para la DH (R15: nada queda acreditado hasta que existan sus Issues y PRs).
> Base leída: `main` @ `e2529b2` (12-dic-2026, 22:26 UTC), que ya incluye el squash de AI Studio #994 (vitrina verificada, chat MK-4a, panel de productos ofrecidos) y F1–F7. Verificado después contra `main` @ `644b27b`: los archivos auditados no cambiaron.
> Alcance: Mercado de Proximidad (vitrina de comercios y ofertas), «Mi comercio» (bandeja, reclamo, productos) y el dominio `mercado` del servidor.
> Método «Auditoría sobre digest»: cada hallazgo trae **verificable por** (comando o prueba que ejecuta la DH y registra como `[agent: anthropic]`).

**Actualización, 23-dic-2026:** la DH aprobó las pantallas del mercado y de «Mi comercio». Los textos exactos y el comportamiento están en `../pantallas/FICHAS_PANTALLAS_MERCADO.md` y `../pantallas/FICHAS_PANTALLAS_MI_COMERCIO.md`; donde difieren, valen esas fichas. Este documento conserva la auditoría y las decisiones de origen.

**Segunda actualización, 23-dic-2026:** `ADR-095_MERCADO_ABIERTO_Y_PAGO_DIRECTO.md` cambia siete reglas de este diseño: publicar al instante, promociones, pago directo, orden, WhatsApp y fotos. La regla del CUIT quedó sin cambio: se guarda solo su huella (DH, 23-dic-2026). Donde difieren, vale ese documento.

---

## 0. Resumen en diez líneas

1. **La vitrina y la bandeja están bien encaminadas** y respetan el límite de rol (documenta, no opera; sin ranking; sin pagos). El aporte de AI Studio que vale conservar está en §2.
2. **El panel «Productos ofrecidos» propone un servidor paralelo** (`/api/merchant-products`) cuando el servidor real ya tiene el catálogo de ofertas (`productos`, MK-3b). Construirlo duplica el dominio (MK-0 §1.3, lección #161).
3. **El editor promete lo que el servidor no hace**: stock numérico, variantes, SKU, precio promocional tachado, costo de envío por producto, «Publicar/Pausar». El servidor edita nombre, categoría, temporada, precio y vigencia, con motivo ≥10 caracteres, y **la publicación la decide moderación**.
4. **Bug de precio**: `1.500` se guarda como 1,5 pesos y `1.500,00` se rechaza (§3, H6).
5. **Multinodo roto en Mi comercio**: los comercios reclamados quedan fijos en «capital» (H7), y el selector ofrece **todos** los comercios públicos, no solo los propios (H8).
6. **El comerciante no ve por qué se rechazó una oferta**: la API no devuelve rechazadas ni archivadas, ni siquiera al dueño (H26).
7. **`mercado.ts` (ciclos, pedidos, anclas, sellos ESS) tiene tres huecos de robustez**: errores sin atrapar en Express 4, escrituras sin rollback si falla el sello, y gobernanza declarada pero no exigida (H18–H20). No encontré ninguna pantalla que lo consuma.
8. **Accesibilidad**: la base es buena (fieldsets, aria-pressed, objetivos de 44 px en campos), pero hay 8 fallas concretas (§3.C) y ~70 estilos en línea que se saltean los tokens.
9. **Diseño objetivo**: un solo «Mi comercio» (Resumen · Mensajes · Ofertas · Ficha y habilitación · Historial) con estados en palabras de vecino que coinciden uno a uno con los del servidor (§4).
10. **Orden de trabajo**: 4 arreglos chicos primero (precio, selector, almacenamiento local, accesibilidad base), después contrato y servidor de ofertas, después la pantalla unificada (§6). Diez decisiones para la DH (§7).

---

## 1. Estado verificado

| Pieza | Dónde | Estado real (leído, no ejecutado) |
|---|---|---|
| Vitrina «Mercado de Proximidad» | `ComerciosPanel.tsx` | Funciona contra `GET /api/comercios`; cascada Nodo › Subnodo, 15 rubros, búsqueda, historial F-3 por comercio, relay y reclamo dentro de cada ficha |
| Ofertas (lectura pública) | `OfertasPanel.tsx` + `GET /api/productos` | Funciona; filtros nodo, vigencia, búsqueda; orden A–Z; aviso de límite 100 |
| Bandeja «Mi comercio» | `MiComercioPanel.tsx` + `GET /api/comercios/relay/mios` | Solo lectura, canal de una vía declarado |
| Productos ofrecidos | `ProductosOfrecidosPanel.tsx`, `merchantProductsStore.ts` | **Todo queda en el navegador**: la ruta `/api/merchant-products` no existe en `apps/api/src/routes`. El panel lo declara con honestidad («En este dispositivo, no publicado») |
| Ofertas en servidor | `apps/api/src/routes/productos.ts` | Existe: alta propuesta, aprobación por moderación, `GET /productos`, `PATCH /productos/:id` (titular verificado o moderación, motivo ≥10, precio en centavos, vigencia) |
| Circuito corto | `apps/api/src/routes/mercado.ts` | Existe: ciclos, pedidos, anclas, respuestas, sellos ESS, consumo con k≥5. **No encontré consumidor en `apps/web`** |
| Doc rector de límites | `docs/mv/MV-MARKETPLACE-CANALES.md` | No cobra comisión, no redistribuye, no rankea, no publica promociones, no opera logística |

**Lo que no leí ni ejecuté**: `routes/comercios.ts`, `ComercioRelayForm`, `ReclamarTitularidad`, `IngresarCuenta`, `merchantProductImageUpload.ts`, `styles.css`, `contracts/*`, `schema.prisma`, `app.ts`, `lib/anti-pii.ts`, tests. No corrí CI, tests ni navegador.

---

## 2. Qué conservar del aporte de AI Studio

| Qué | Por qué |
|---|---|
| Banda permanente «En este dispositivo, no publicado» y la regla de que un borrador local nunca se muestra como publicado | R15 bien resuelta; patrón a copiar en todo el sistema |
| Retiro de `wa.me` y teléfonos hasta el veredicto de la DH (ADR-027) | Decisión correcta y bien documentada |
| Cascada Nodo › Subnodo y búsqueda sin tildes ni mayúsculas | Útil; se mantiene |
| Orden alfabético sin ranking | Cumple R5/ADR-036 |
| `aria-pressed` en filtros, `fieldset/legend`, campos de 44 px, `role=status/alert` | Base accesible sólida |
| Validación de datos personales en el cliente antes de enviar | Buena idea (con la salvedad de H10) |
| Eliminación del chat local simulado | Evita prometer una respuesta que no existe |

---

## 3. Hallazgos

Severidad: **Alta** = hace daño o miente al usuario · **Media** = degrada o bloquea el uso · **Baja** = mejora.

### A. Arquitectura y contrato

**H1 · Alta · Catálogo paralelo.** `docs/MARKETPLACE_Y_PRODUCTOS_SLICE.md` §5 pide `GET/POST/PATCH/DELETE /api/merchant-products` y rutas de fotos. El servidor ya tiene `productos` 1:N con `activos` y MK-0 §1.3 dice: «las ofertas del marketplace reutilizan `productos`; MK-3 agrega columnas opcionales, nunca tabla paralela».
- Consecuencia: dos fuentes de verdad para lo mismo, dos moderaciones, dos historiales.
- **Verificable por:** `rg -n "merchant-products" apps docs` y `rg -n "productos" packages/db/prisma/schema.prisma`.

**H2 · Alta · El editor excede al servidor y al límite de rol.**

| Campo del editor | Servidor hoy | Límite de rol (`MV-MARKETPLACE-CANALES` §4, §6) |
|---|---|---|
| Stock numérico, umbral, +/− | No existe | «Promesas de disponibilidad no declaradas» no se transfieren |
| Variantes, SKU, dimensiones, peso | No existe | Es gestión de inventario, no vitrina |
| Precio promocional tachado | No existe | «Las promociones no son contenido de la plataforma» |
| Costo de envío y demora por producto | No existe | La plataforma «no opera logística»; declarar entrega a nivel comercio sí cabe (`atributos.delivery`, MK-0) |
| Fotos | No existe (sin almacenamiento) | Sin objeción, pero hoy no se puede publicar |
| Nombre, categoría, temporada, precio, vigencia | **Existe** (`ProductoEdicionSchema`) | Compatible |

- **Verificable por:** comparar `MerchantProductDoc` (`marketplaceCatalog.ts`) con `ProductoAltaSchema`/`ProductoEdicionSchema` en `packages/contracts`.

**H3 · Alta · Estados que no coinciden.** El panel ofrece `borrador / listo para revisar / publicado / pausado`. El servidor tiene `propuesto → aprobado | rechazado | archivado`, y **solo moderación aprueba**. Un comerciante que toque «Publicar» esperaría verse publicado de inmediato; no pasaría nunca.

**H4 · Media · Rubros por palabras sueltas, no por código.** MK-0 §5.1 ratificó: rubro = join por **código**, canon de 11 categorías. `marketplaceCatalog.ts` define 15 rubros propios y los asigna con `RUBRO_KEYWORDS` y `includes()` sobre título y descripción.
- Choques verificados en el archivo: `'almacen'` está en «Almacén y alimentos» **y** en «Kiosco y despensa»; `'comida'` y `'food_drink'` están en «Almacén y alimentos» **y** en «Gastronomía regional».
- El servidor resuelve el rubro por código (`resolverRubro` en `productos.ts`): cliente y servidor hablan idiomas distintos.
- **Verificable por:** `rg -n "RUBRO_KEYWORDS" apps/web/src/lib/marketplaceCatalog.ts` y un test que busque el rubro de un comercio con `rubro.id` conocido en cada uno de los 15.

**H5 · Media · Tres «mercados» sin puente.** (a) Vitrina y ofertas (documental, funcionando). (b) Circuito corto por ciclos, pedidos y anclas (ADR-062/063/065, solo servidor). (c) Inventario del comerciante (solo navegador).
- Nota para documentos públicos: el anexo de CV de septiembre habla de «marketplace con logística». En `main` no hay logística operada. Redacción sugerida: «marketplace endógeno de proximidad con vitrina verificada; circuito corto por ciclos (servicio construido, interfaz pendiente)».

### B. Errores de datos

**H6 · Alta · Precio mal interpretado.** `parseOptionalPriceArs` hace `raw.trim().replace(',', '.')` y `Number(...)`.
- `"1.500"` → `1.5` → **se guarda como $ 1,5**. Silencioso.
- `"1.500,00"` → `"1.500.00"` → `NaN` → rechazado.
- `"$ 1500"` → `NaN`.
- El servidor espera **centavos enteros**.
- **Verificable por:** `parseOptionalPriceArs('1.500')` en un test de vitest (hoy devuelve `{ valid: true, value: 1.5 }`).

**H7 · Alta · Nodo fijo.** En `refreshManagedData`, cada comercio de la bandeja se arma con `nodoKey: 'capital'`.
- **Verificable por:** `rg -n "nodoKey: 'capital'" apps/web/src/components/ProductosOfrecidosPanel.tsx`.

**H8 · Alta · «Comercio administrado» ofrece todos los comercios públicos**, también sin sesión, marcados `origen: 'verificado'`. Lo correcto: solo los de `relay/mios`.

**H9 · Media · Almacenamiento local que miente o se cruza.**
- `writeLocalProducts` traga el error de cuota; `saveMerchantProduct` igual responde «Guardado en este dispositivo» y la recarga lo pierde.
- `slice(0, 150)` descarta sin avisar.
- La clave `delocalsoy_merchant_products_v1` es global: en un equipo compartido los borradores de una cuenta los ve otra; no se limpian al cerrar sesión.

**H10 · Baja · Dos detectores de datos personales.** El cliente tiene su propia expresión regular de teléfonos (`\d{3,4}[-\s]?\d{4}`); el servidor usa `lib/anti-pii.ts`. Un SKU como `A-1234-5678` se rechaza como teléfono. No comparé ambos archivos.

### C. Accesibilidad (WCAG 2.2 AA)

| # | Hallazgo | Criterio | Arreglo |
|---|---|---|---|
| H11 | Variantes y especificaciones: `aria-label` y `placeholder`, sin etiqueta visible | 3.3.2, 2.5.3 | Etiqueta visible sobre cada campo |
| H12 | Botones de ícono con nombre repetido («Mover foto a la izquierda», «Quitar fotografía» ×5) | 2.4.6, 4.1.2 | Incluir cuál: «Quitar foto 2 de 5: Dulce de membrillo» |
| H13 | Stock +/−: el número cambia sin anunciarse; cada clic calcula desde el valor ya renderizado (dos clics seguidos pierden uno) y dispara una escritura por clic | 4.1.3 | `aria-live="polite"`; un solo envío tras una pausa (o eliminar stock numérico) |
| H14 | Un único `role="alert"` al final de un formulario de ~35 campos; no mueve el foco ni marca el campo | 3.3.1, 3.3.3 | Resumen de errores arriba con enlaces; `aria-invalid`, `aria-describedby` |
| H15 | Foco: la confirmación de borrado no recibe foco; «Limpiar filtros» desaparece con el foco puesto; los anclajes no mueven el foco; el contador `role=status` se re-anuncia con cada letra | 2.4.3, 4.1.3 | Gestionar foco; anunciar tras 600 ms de pausa |
| H16 | Grupos de botones (filtros, rubros, meses) sin `role="group"` ni nombre | 1.3.1 | `fieldset`/`role="group"` + `aria-labelledby` |
| H17 | ~70 `style={{…}}` en `ProductosOfrecidosPanel`: se saltean tokens, modo oscuro y alto contraste | 1.4.11, 1.4.12 | Clases con tokens (parche de CSS aparte) |
| H27 | Formulario largo en celular sin divulgación progresiva; leyendas de 15+ palabras | 3.3.2 | Mínimo + «Más detalles»; leyendas de 3–5 palabras |

No verifiqué el tamaño real de los botones de ícono (`.vitrina-comercios__boton`).

### D. Servidor (`mercado.ts`, `productos.ts`)

**H18 · Alta · Errores sin atrapar.** Los 14 handlers de `mercado.ts` terminan en `catch (error) { throw error; }`. Con `express ^4.19.0` y sin `express-async-errors` en `package.json`, la petición queda colgada. `comercios.ts` y `productos.ts` sí responden 500. **No leí `app.ts`**: si hay un envoltorio, baja a Baja.

**H19 · Alta · Sin rollback cuando falla el sello.** En `mercado.ts` cada `create`/`update` va seguido de `sellar(...)` sin `try/catch`: la fila queda escrita y no acreditada (contra R4/R15, que `comercios.ts` y `productos.ts` sí cumplen).

**H20 · Alta · Gobernanza declarada, no exigida.** El encabezado dice «actor organizacional (ADR-041: JAMÁS persona)» y «otro actor» para verificar sellos. El código solo usa `requireJwt`. Misma familia que S1, S2, S3 y S7 de `PEDIDO_COLA_SERVIDOR_PANTALLAS.md`.

**H21 · Media · Listas sin tope.** `GET /ciclos`, `/pedidos`, `/anclas`, `/sellos-ess` usan `findMany` sin `take`; `/consumo` trae cuatro tablas a memoria.

**H22 · Media · Cualquiera propone ofertas en un comercio ajeno.** `POST /activos/:id/productos` solo pide sesión.

**H23 · Media · Cortes que desorientan.** `GET /productos` trae las 100 más recientes y el cliente las ordena A–Z. `ComerciosPanel` no tiene aviso de límite.

**H24 · Media · Formularios por tarjeta.** `renderFicha` monta `ComercioRelayForm` y `ReclamarTitularidad` en **cada** comercio, y `OfertasPanel` un `ComercioRelayForm` por oferta.

**H25 · Media · Dos «Mi comercio».** Bandeja al pie de la vitrina, productos en otro panel con su propio ingreso y selector, reclamo dentro de la ficha. `leerToken` está duplicada.

**H26 · Alta · El comerciante no ve lo que se rechazó.** `GET /activos/:id/productos` solo devuelve `propuesto|aprobado`; `GET /productos` solo `aprobado`. Una oferta rechazada desaparece sin explicación aunque el sello guarda el `motivo` (viola R5).

---

## 4. Diseño objetivo

### 4.1 Principios (heredados)
Documenta, no opera · precio lo declara quien vende, nunca se compara · sin ranking, sin comisión, sin promociones propias, sin pagos (v1) · «sin dato» no es cero (R15) · todo fallo con salida y reintento (R5) · el servidor decide, el cliente no calcula estados (ADR-036) · sin siglas de ingeniería (OP-R1) · WCAG 2.2 AA.

### 4.2 Mapa de superficies

```
VECINO  (Más › Comercios)
  Comercios ─ filtros ─ lista liviana ─► Ficha del comercio  #comercio/:id
  Ofertas   ─ filtros ─ lista liviana ─► Ficha del comercio  #comercio/:id
                                         ├ Cómo atiende (entrega, pagos, accesibilidad: lo declarado)
                                         ├ Habilitación (estado + fuente)
                                         ├ Ofertas vigentes de este comercio
                                         ├ Escribirle al comercio (único lugar con formulario)
                                         ├ Historial público
                                         └ ¿Es tu comercio? Reclamar

COMERCIANTE  (Más › Mi comercio)  ← una sola entrada
  [Tu comercio ▾ solo los propios]
  Resumen · Mensajes · Ofertas · Ficha y habilitación · Historial

MODERACIÓN  (Más › Herramientas por rol)
  Cola: comercios, ofertas propuestas, reclamos
```

### 4.3 «Mi comercio»: qué puede cada nivel

| Nivel | Qué ve | Qué puede hacer |
|---|---|---|
| Sin cuenta | Invitación a ingresar | Nada de gestión |
| Cuenta sin reclamo | «Todavía no tenés un comercio»; buscar el tuyo | Reclamar |
| Reclamada | Estado de titularidad y qué falta | Preparar ofertas en borrador; **no** lee mensajes (si la DH acepta S7) |
| Verificada | Todo | Editar ficha, habilitación, ofertas; leer mensajes |
| Desistida | Mensaje claro | Volver a reclamar |

El selector «Tu comercio» se arma **solo** con `relay/mios`, con el nodo y subnodo que devuelva el servidor (o, hasta entonces, los resueltos desde la lista pública por id).

### 4.4 Ofertas: un solo ciclo de vida, con las palabras del vecino

| Servidor | Derivado | Lo que dice la pantalla del comerciante | Lo que ve el vecino |
|---|---|---|---|
| — (solo en el dispositivo) | — | «Borrador en este dispositivo · no enviado» | nada |
| `propuesto` | — | «En revisión · todavía no la ven los vecinos» | nada |
| `aprobado` | `sin_vigencia` / `vigente` | «Visible para los vecinos» | Oferta |
| `aprobado` | `programada` | «Se verá desde el 12/01» | Oferta (según filtro «vigente») |
| `aprobado` | `vencida` | «Vencida · sigue visible marcada como vencida» | Oferta marcada vencida |
| `rechazado` | — | «No aprobada» + motivo (H26) | nada |
| `archivado` | — | «Retirada» | nada |

Se eliminan «Publicar» y «Pausar»: lo que existe es **«Enviar a revisión»** y **«Retirar»**.

**Editor v1 (hoy posible con el servidor):** nombre (3–120) · rubro por código · precio opcional (§4.6) · vigencia desde/hasta opcional · temporada (meses, `aria-pressed`) · motivo del cambio al editar (≥10, ADR-038; atajos: «Actualicé el precio», «Terminó la temporada», «Corregí un error», «Otro»).

**«Más detalles» (v1.1, requiere columnas opcionales en `productos`, D-MK-2):** disponibilidad declarada, unidad de venta, origen local, descripción corta.

**Fuera de alcance (con motivo):** stock numérico, variantes, SKU, precio promocional, costo de envío por producto, comparaciones: gestión de inventario o promoción, sin servidor que lo sostenga ni doctrina que lo permita.

### 4.5 Disponibilidad honesta (en lugar de stock)

- Estados declarados: **Disponible · A pedido · Hoy no hay · Sin dato**.
- Cada declaración lleva fecha: «Disponible · confirmado hace 2 días»; pasados 14 días: «Sin confirmar hace 15 días» (palabra, no solo color).
- Un botón por estado **sin** motivo obligatorio: requiere un `PATCH /productos/:id/disponibilidad` liviano que selle el cambio de estado y tenga límite de frecuencia (D-MK-4: excepción razonada a ADR-038).

### 4.6 Precio: entrada tolerante, almacenamiento exacto

Se guarda `precio_centavos` entero. Bajo el campo, en `aria-live="polite"`: «Se mostrará: $ 1.500».

| Escribe | Se entiende | Centavos |
|---|---|---|
| `1500` | $ 1.500 | 150000 |
| `1.500` | $ 1.500 (punto de miles) | 150000 |
| `1.500,50` | $ 1.500,50 | 150050 |
| `1500,5` | $ 1.500,50 | 150050 |
| `1500.50` | $ 1.500,50 (punto + 1–2 dígitos al final = decimal) | 150050 |
| `$ 1.500` | $ 1.500 | 150000 |
| `1,500` | ambiguo → no se adivina | error: «Escribilo así: 1500 o 1.500,50» |
| `0` | pregunta: «¿Es gratis? Marcá “Sin cargo”» | solo con la casilla |
| `-5`, `abc` | error con ejemplo | — |
| `> 100.000.000` | confirmar: «¿Seguro? Parece un monto muy alto» | — |

Todos son tests de unidad (`parsePrecioArs`).

### 4.7 Rubros

- Fuente única: el canon ratificado (MK-0 §5.1) por **código**; el cliente jamás infiere rubro por palabras.
- Si se quieren 15 rubros de barrio, se amplía el canon con una ADR y el servidor los valida.
- Filtro = igualdad por `rubro.id`; contador por rubro sobre lo cargado, con la leyenda «de los primeros 100»; código desconocido = «Otro rubro» (R15).

### 4.8 Ficha del comercio (vecino)

Ficha `#comercio/:id` (F5): nombre, rubro y zona · **cómo atiende** (lo declarado: retiro, envío barrial, medios de pago, accesibilidad) · habilitación con fuente · ofertas vigentes del comercio (requiere `?comercio=` en `GET /productos`) · **Escribirle al comercio** (formulario único, solo aquí) · historial público · «¿Es tu comercio?». La lista queda liviana: nombre, rubro, zona, una etiqueta y «Ver ficha» (resuelve H24).

**Orden opcional «Más cercanos»** (v1.1, D-MK-8): pide ubicación en el momento, no la guarda; lo que no tiene punto propio va al final con «sin ubicación» (R15).

### 4.9 Accesibilidad: lista de aceptación

1. Teclado: todo se alcanza y se opera; el foco nunca queda oculto (2.4.11).
2. Lector de pantalla (TalkBack, VoiceOver): cada botón de ícono dice qué y sobre qué; los cambios importantes se anuncian.
3. Errores: resumen arriba con enlaces; campo con `aria-invalid`; el foco va al resumen.
4. Foco gestionado al abrir/cerrar confirmaciones, al navegar por anclaje y al limpiar filtros.
5. Ampliación al 200 % y 400 % sin scroll horizontal (1.4.10); espaciado de texto aumentado (1.4.12).
6. Modo oscuro y alto contraste con tokens (sin estilos en línea).
7. Objetivos ≥44 px en pantalla táctil; texto ≥14 px.
8. Ingreso (3.3.8): permitir pegar y gestor de contraseñas; sin prueba cognitiva.
9. Datos ya dados no se piden de nuevo (3.3.7).
10. Lenguaje llano (`lecturaFacil`): sin «null», «k≥5», «epistémico».
11. Respetar `prefers-reduced-motion`.

### 4.10 Funcionamiento sin buena conexión (Iglesia y zonas rurales)

- Bandeja de salida **por cuenta y por comercio**: «Guardado en este dispositivo» → «Enviado · en revisión» → «No se pudo enviar · Reintentar».
- Si el almacenamiento falla o se llena, se dice en el momento (H9).
- Nunca se envía ni se publica solo lo que el comerciante no confirmó. Al cerrar sesión se ofrece borrar lo guardado.
- D-MK-10: reutilizar la capa offline-first de Firestore o un almacén propio; no mantener las dos.

### 4.11 Fotos (v1.1, no antes)

Hasta que haya almacenamiento en servidor, **ocultar** la carga. Cuando exista: reducir en el cliente (≤1280 px, ≈300 KB); **quitar EXIF, en especial el GPS** (Ley 25.326; una foto tomada en un local-vivienda revela la dirección); texto alternativo obligatorio con valor sugerido; máximo 3 fotos en v1. No leí `merchantProductImageUpload.ts`.

### 4.12 Seguridad, privacidad y gobernanza

| Tema | Propuesta |
|---|---|
| Quién propone ofertas | Activos con ficha de mercado: solo titular verificado o moderación; el resto mantiene la propuesta comunitaria (D-MK-5) |
| Bandeja | Abre con titularidad **verificada** (S7; D-MK-6) |
| Rechazos | Nuevo `GET /api/comercios/:id/ofertas` para el titular: todos los estados y el motivo (H26) |
| `mercado.ts` | Envoltorio de errores, rollback si falla el sello, `take` + cursor, rol exigido para declarar/verificar (H18–H21) |
| Datos personales | Un solo detector, en `contracts`; el servidor decide |
| Almacenamiento local | Por cuenta, con aviso de fallos y vaciado al salir |
| Mensajes | Límite de frecuencia por cuenta y comercio (no verificado si existe) |

---

## 5. Pruebas y criterios de aceptación

| Área | Prueba |
|---|---|
| Precio | La tabla de §4.6 como casos de `parsePrecioArs`; round-trip centavos → texto → centavos |
| Mi comercio | Cuenta sin comercios → selector vacío con guía; comercio de Iglesia → `nodo_key=iglesia` (H7); sin sesión → nada de gestión (H8) |
| Ofertas | Una por estado de §4.4; la rechazada muestra motivo; «Enviar a revisión» no pasa a «Publicado» |
| Almacenamiento | Cuota llena → mensaje y el borrador sigue en pantalla; dos cuentas en un navegador no se cruzan |
| Rubros | Ningún comercio aparece en dos rubros |
| Servidor | Error forzado en `mercado.ts` responde 500 sin colgarse; fallo de sello no deja fila; sin rol → 403 sin eco |
| Accesibilidad | Guion manual de §4.9 con TalkBack y VoiceOver; axe automático como red de seguridad |
| Rendimiento | 100 comercios y 100 ofertas: sin formularios en la lista; paginado por cursor con «mostrando 50 de N» |

---

## 6. Plan por slices

Convención del repo: una pantalla por PR, CSS en parche aparte, docs primero, EV al volver CI.

| # | Slice | Tipo | Toca | Verificable por |
|---|---|---|---|---|
| 0 | ADR «Ofertas = `productos`; sin `/api/merchant-products`» (propuesta en §9) | docs | `docs/` | PR docs-only ratificado |
| 1 | `parsePrecioArs` + tests (H6) | fix web | `marketplaceCatalog.ts` | Tabla §4.6 |
| 2 | Selector solo de comercios propios + nodo real (H7, H8) | fix web | `ProductosOfrecidosPanel.tsx` | §5 |
| 3 | Almacén local por cuenta, errores visibles (H9) | fix web | `merchantProductsStore.ts` | §5 |
| 4 | Accesibilidad base (H11–H16) | web | componentes | Guion §4.9 |
| 5 | `mercado.ts`: errores, rollback, `take`, roles (H18–H21) | servidor | `routes/mercado.ts` | E2E §5 |
| 6 | `GET /comercios/:id/ofertas` + `?comercio=` + restricción de alta (H22, H26) | servidor + contrato | `productos.ts`, contracts | E2E |
| 7 | Disponibilidad declarada (D-MK-4) | servidor + migración | `productos.ts`, `schema.prisma` | E2E |
| 8 | «Mi comercio» unificado sobre `productos` real (H3, H25) | web | nueva pantalla | §4.9 + §5 |
| 9 | Ficha `#comercio/:id`, listas livianas, rubros por código (H4, H23, H24) | web | `ComerciosPanel`, `OfertasPanel` | §5 |
| 10 | Parche de CSS sin estilos en línea (H17) | CSS | `styles.css` | Oscuro y alto contraste |
| 11 | Fotos con almacenamiento y quitado de EXIF | servidor + web | nuevo | §4.11 |
| 12 | Bandeja offline por cuenta | web | nuevo | §4.10 |
| 13 | Interfaz de circuito corto | web | nueva | D-MK-9 |

Orden sugerido para diciembre: **0 → 1, 2, 3, 4** → **5, 6** → **8, 9, 10** → 7 → resto en 2027, después de validar con usuarios reales.

---

## 7. Decisiones para la DH

| # | Decisión | Recomendación |
|---|---|---|
| D-MK-1 | ¿Las ofertas del comerciante son `productos` (se retira `/api/merchant-products`)? | **Sí** |
| D-MK-2 | Campos de la oferta v1 y v1.1; ¿se excluyen stock numérico, variantes, SKU, promoción tachada y envío por producto? | **Sí, excluir** |
| D-MK-3 | Rubros: ¿canon de 11 por código o ampliar a 15 por ADR? | Canon por código; ampliar solo con ADR |
| D-MK-4 | Motivo ≥10 en cada edición (ADR-038): ¿excepción para confirmar disponibilidad? | Excepción solo para disponibilidad |
| D-MK-5 | ¿Quién propone ofertas en un comercio con ficha de mercado? | Titular verificado y moderación |
| D-MK-6 | ¿La bandeja abre con titularidad verificada? (cierra S7) | **Sí** |
| D-MK-7 | Fotos: ¿ocultar la carga hasta tener almacenamiento y quitado de EXIF? | **Sí** |
| D-MK-8 | ¿«Más cercanos» cuenta como ranking? | Opcional y declarado, o A–Z en v1 |
| D-MK-9 | Circuito corto: ¿interfaz en diciembre o fase 2? | **Fase 2**; endurecer la API igual (slice 5) |
| D-MK-10 | Bandeja offline: ¿Firestore existente o almacén propio? | Una sola capa |

---

## 8. Qué no cubre este documento

- No escribe código ni migraciones; describe y ordena.
- No ejecutó pruebas ni navegador; leyó rutas, componentes y documentos de `main`.
- H10, H17 (tamaño real de botones) y H18 (envoltorio en `app.ts`) dependen de archivos que no abrí.
- Las decisiones marcadas «DH» no están tomadas.

---

## 9. Propuesta de ADR (para numerar y ratificar por la DH)

**Título:** Las ofertas del comerciante son `productos`; no existe un catálogo paralelo.

**Contexto:** el slice AI Studio (#994) pide `/api/merchant-products` para guardar productos ofrecidos con stock, variantes, SKU y promociones. El servidor ya tiene `productos` (VIG-005, MK-3b) con moderación, sellos y vigencia derivada; MK-0 §1.3 prohíbe tabla paralela.

**Decisión propuesta:** (1) el editor de «Mi comercio» usa `POST /activos/:id/productos` y `PATCH /productos/:id`; (2) no se construye `/api/merchant-products`; (3) las ampliaciones se hacen por columnas opcionales en `productos`; (4) stock numérico, variantes, SKU, promociones tachadas y costo de envío por producto quedan fuera del alcance.

**Consecuencias:** un solo catálogo, una sola moderación, un solo historial; el comerciante ve «En revisión» en lugar de «Publicado» hasta que modere la DH o quien ella designe.

**Alternativas descartadas:** servidor paralelo (duplica dominio); inventario completo (fuera del límite de rol de `MV-MARKETPLACE-CANALES` §4 y §6).
