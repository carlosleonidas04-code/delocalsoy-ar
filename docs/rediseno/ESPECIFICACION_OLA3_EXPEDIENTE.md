# Especificación de la Ola 3 — El lugar como expediente

| | |
|---|---|
| Estado | PROPUESTO. Pide WP-1.5 a WP-1.7 hechos (§2), la Ola 2 terminada. Las decisiones D-O3-1 a D-O3-7 (§9) están ratificadas desde el 25-dic-2026 |
| Fecha | 19-dic-2026 |
| Base | `main @ 7b7b032`: lectura del código, de `docs/api/openapi.json` 7.104.0 y del esquema Prisma |
| Autor | Claude (diseño y auditoría). Implementa agent-vibe, un paquete por PR; la DH ratifica cada PR con el resultado a la vista |
| Decisiones de la DH que aplica | ADR-088 ratificado (D-LR-1 a D-LR-4) y respuestas P-0 a P-5 al inventario de pantallas (19-dic-2026) |
| Pantallas | Regla del 19-dic: cada paquete con cambio visible trae su ficha. Componentes compartidos en el §5, fichas en el §6 |
| Ventana | La fecha ya no traba: las pantallas de la Ola 3 se montan cuando se cierren sus dependencias (WP-1.5 a WP-1.7, la Ola 2 completa y D-O3-1 a D-O3-7), una por una y con veredicto de la DH (destrabe DH 19-dic-2026; nota del ADR-094 en `docs/DECISIONES.md`) |

**Actualización, 23-dic-2026:** la DH aprobó las pantallas del expediente con sus seis pestañas. Los textos exactos y el comportamiento de F-2 y F-3 están en `../pantallas/FICHAS_PANTALLAS_EXPEDIENTE_DEL_LUGAR.md`; donde difieren, vale esa ficha. Este documento conserva los contratos, los paquetes y las decisiones de origen.

## 1. Qué cambia para la persona

Cada lugar, del departamento al paraje, tiene la misma pantalla: su expediente. Responde tres preguntas (qué hay, qué pasa y quién lo cuida), dice de dónde sale cada dato y cuánto cubre, y cuando el lugar es chico muestra el dato del lugar de arriba con su nombre. Quien pasa por el lugar de un reporte puede contar cómo está, quien modera cierra con esas respuestas a la vista, y quien reportó, corroboró o confirmó se entera del cierre en Mi cuenta.

Por decisión de la DH, la Ola 3 no hace esto:

- No muestra «qué se hace» ni «qué circula»: llegan con las olas 4 y 5 (P-4).
- San Juan entero no tiene expediente propio: el Portal muestra los 19 departamentos con su estado (P-2, precisión del I1 del ADR-088).
- El expediente no compara lugares. La comparación federada sigue en el Mapa, con su ficha de la Ola 2 (P-1).

En los textos visibles la palabra es **reporte**, la que la gente ya conoce («Mis reportes»). «Señal» es el nombre del modelo de lectura en el código (D-AR-4) y no aparece en pantalla.

## 2. Orden

| Paso | Paquetes | Por qué en este orden |
|---|---|---|
| 1 | Piloto WP-1.2 (Ola 1) | Lo fijó la DH: WP-1.5 a WP-1.7 van después del piloto |
| 2 | WP-1.5 Vocabulario único de nodos | Solo contratos. La vista del WP-1.7 y la API del WP-3.1 usan esas claves |
| 3 | WP-1.6 Puntos de los lugares a la base (S1a, D-LR-2), con el renombre de la D-LR-4 | El expediente muestra el punto de cada lugar desde la base, no desde el catálogo |
| 4 | WP-1.7 Vista de unidades territoriales y estado de activación (S3, D-LR-3) | El expediente y la lista de lugares dicen en qué estado está cada uno (§3) |
| 5 | La Ola 2, con el WP-2.3b (la web lee los lugares de la API) | El selector de lugar busca en la API. Mi cuenta (WP-2.9) y la bandeja de gestión (WP-2.12) ya existen |
| 6 | WP-3.1, WP-3.2, WP-3.3, WP-3.5, WP-3.4a, WP-3.6 y, cuando la DH decida la D-O3-7, WP-3.4b | El detalle del reporte (3.5) va antes que las confirmaciones (3.4), que viven en el detalle |

## 3. Lo que la Ola 3 necesita del WP-1.7

La vista `unidades_territoriales` (`nodos` ∪ `subnodos`, padre = `COALESCE(parent_key, nodo_key)`) calcula en lectura el estado de activación de cada lugar (I4: nunca se guarda). Vale el estado más alto que se cumple:

| Estado | Cuándo | En pantalla |
|---|---|---|
| `activo` | Hubo actividad orgánica en cada una de las últimas 8 semanas completas, y hay al menos un referente ratificado o un mediador con aval vigente (D-LR-3) | «Activo» |
| `en_activacion` | Hay al menos un referente ratificado o un mediador con aval vigente | «En activación» |
| `con_fuente` | Hay al menos un dato publicado con fuente sobre el lugar | «Con fuente» |
| `mapeado` | El lugar existe en el árbol | «Mapeado» |

Definiciones operativas, a ratificar en el §9:

- **Semana:** de lunes a domingo, hora de San Juan (`America/Argentina/San_Juan`). «Las últimas 8 semanas completas» son las 8 anteriores a la actual.
- **Dato publicado con fuente** (D-O3-1): un activo aprobado, una capa o un elemento del vocabulario publicado, o una ingesta publicada que cite el lugar o un lugar que está dentro de él. La ficha de BAHRA, Georef o GEOSanJuan que dio de alta el lugar es su procedencia (I7), no un dato sobre el lugar.
- **Actividad orgánica** (D-O3-2): reportes de vecinos, por la web o por un mediador (`is_synthetic = false`), corroboraciones, confirmaciones (WP-3.4) y observaciones de patrimonio, en el lugar o en un lugar que está dentro de él. No cuentan cargas de datos, semillas, datos sintéticos ni actos de moderación o de administración.
- **Quién activa y de dónde** (D-O3-3): un referente ratificado o un mediador con aval vigente, como dice la I4, del lugar o de un lugar que está dentro de él, nunca del de arriba. Los mediadores hoy solo tienen `nodo_key`, así que cuentan para su departamento.

Al programarlo (25-dic-2026) quedó precisado así:

- No es un dato con fuente un elemento del vocabulario que la plataforma arma juntando reportes de vecinos (`community_validated`): no trae una fuente nueva. Tampoco uno pendiente, en disputa o de muestra, ni un activo restringido.
- No es actividad un reporte que la moderación descartó: tampoco se publica (ADR-038).
- La semana de un reporte es la del día en que se cargó, no la de `observado_en`: una fecha declarada permitiría completar semanas pasadas.

**Aceptación que suma la Ola 3 al WP-1.7:** pruebas de casos límite del estado (7 semanas con actividad y una sin ella; una semana con un solo reporte sintético; referente propuesto pero no ratificado; mediador con aval retirado), y el p95 de la lectura de los hijos de Rawson (unos 220) por debajo de 300 ms, el mismo umbral del S1b.

## 4. Contratos

### 4.1 WP-3.1 Lectura del lugar

Composición de solo lectura que evoluciona el Atlas del ADR-084. El atlas sigue mientras la web lo use.

**Regla para toda la API de la ola: devuelve datos, no frases.** Estados, fuentes, fechas y coberturas van como campos; el texto en palabras lo arma la pantalla. El atlas de hoy manda frases con códigos en `detalle` (por ejemplo, «LIC-R1: … KPIs con snapshot para el nodo»), y así llegan siglas a la vista (H-5 del inventario).

```ts
// packages/contracts/src/territorio.ts (archivo nuevo)
// Los nodos son departamentos. Los subnodos traducen SubnodoTipoSchema:
// district → distrito, locality → localidad; barrio, paraje y subparaje quedan igual.
export type Escalon = 'departamento' | 'distrito' | 'localidad' | 'barrio' | 'paraje' | 'subparaje';
export type EstadoActivacion = 'mapeado' | 'con_fuente' | 'en_activacion' | 'activo';

export interface LugarRef { clave: string; nombre: string; escalon: Escalon }
export interface Cobertura { con: number; de: number; escalon: Escalon }   // «N de M»
export interface Fuente { nombre: string; fecha_corte: string | null }

// Un bloque nunca inventa un cero: sin dato es sin dato (R15).
export type Bloque<T> =
  | { estado: 'con_dato'; dato: T; cobertura: Cobertura; fuentes: Fuente[] }
  | { estado: 'insuficiente_datos'; nivel_superior: { lugar: LugarRef; dato: T; cobertura: Cobertura; fuentes: Fuente[] } | null }
  | { estado: 'sin_dato' };

export interface Expediente {
  lugar: LugarRef & {
    migas: LugarRef[];                                   // del departamento al padre; vacío en un departamento
    activacion: { estado: EstadoActivacion; desde: string | null };
    punto: { lat: number; lng: number; fuente: string } | { protegido: true } | null;
  };
  hay: Bloque<{ por_tipo: { tipo: string; nombre: string; cantidad: number }[] }>;
  pasa: Bloque<{ abiertos: number; por_estado: { estado: ReporteEstado; cantidad: number }[] }>;
  cuida: Bloque<{ referentes: { alias: string; ambito: string }[]; mediadores: { rol: string; aval: string }[] }>;
  hijos: { total: number; por_estado: Record<EstadoActivacion, number> };
  generado_en: string;
}
```

| Ruta | Devuelve | Reglas |
|---|---|---|
| `GET /api/territorio` | Los 19 departamentos con su estado, en orden alfabético, y cuántos hay en cada estado | Para el Portal (P-2). Sin orden por métrica |
| `GET /api/territorio/{clave}` | `Expediente` | `clave` es la de un nodo (`capital`) o la de un subnodo (`sj_capital_centro`). Una clave que no existe da 404 con `codigo: 'no_existe'` |
| `GET /api/territorio/{clave}/hijos?pagina=` | Los lugares de adentro, con su estado: 50 por página, en orden alfabético (es-AR) | Sin orden por métrica |
| `GET /api/territorio/buscar?q=` | Hasta 20 lugares con sus migas | Sin distinguir acentos ni mayúsculas; mínimo 2 letras; primero lo que empieza con el texto y después lo que lo contiene, cada grupo en orden alfabético |

Precisiones del 25-dic-2026, al programarlo:

- Los lugares de adentro son todos, también los que están dentro de un distrito. Cada uno trae `arriba`, el distrito en el que está, porque hay barrios con el mismo nombre.
- `activacion.desde` es la fecha del dato o del aval más antiguo de los vigentes. En «activo» va en `null`: habría que recorrer toda la historia.
- `punto` va en `null` en los departamentos: la tabla `nodos` no anota de dónde salió el centro.
- La cobertura cuenta los lugares de adentro del escalón que más hay (en Capital, barrios). Un lugar sin nada adentro se cuenta a sí mismo.
- Cada tipo de `hay` trae además sus fuentes y hasta 3 nombres, los primeros por orden alfabético, con el lugar en el que están; un lugar protegido trae `protegido: true` y nunca su punto. Cada referente trae el lugar que cuida. Lo piden las fichas de «Qué hay» y «Quién lo cuida» (WP-3.2).
- Lo que registra la propia plataforma (reportes, referentes, mediadores) lleva como fuente «DELocalSoy.AR», al día de la lectura.

Reglas de cada bloque:

- **`hay`:** activos aprobados y públicos (nunca `restricted`), elementos del vocabulario y patrimonio. Son datos públicos y se muestran con su cantidad. Sin ningún registro, el bloque es `sin_dato`: que no haya un registro no quiere decir que la cosa no exista.
- **`pasa`:** reportes del lugar y de los lugares de adentro. Con menos de 5, el bloque es `insuficiente_datos` y trae el dato del nivel superior (I6, ADR-069). Sin ningún reporte, es `con_dato` con 0: es un hecho sobre la plataforma, no sobre el lugar, y la pantalla lo dice así (§6, F-2).
- **`cuida`:** referentes ratificados y mediadores con aval vigente, con su alias y su rol públicos. Si no hay ninguno, es `sin_dato`, y la pantalla dice quién atiende los reportes del lugar (I8).

### 4.2 WP-3.3 Reportes por lugar

- **Proyección en el worker** (D-AR-4), tabla `senales`, alimentada desde `events_raw`: `reporte.recibido`, `reporte.estado_cambiado`, `reporte.corroborado` y el sello nuevo de confirmación (WP-3.4a). Una fila por reporte, con `ancestros text[]` (las claves del departamento al lugar) para filtrar por cualquier escalón con `ancestros @> ARRAY[clave]`.
- **Reconciliable:** el reconciliador (AUD-08, `apps/worker/src/reconcile.ts`) recalcula la proyección desde las tablas de dominio y los sellos. Una prueba compara las dos cosas sobre la semilla.

| Ruta | Devuelve | Reglas |
|---|---|---|
| `GET /api/territorio/{clave}/reportes?estado=abiertos\|resueltos\|todos&pagina=` | 20 por página, del cambio más reciente al más viejo: categoría en palabras, estado, `observado`, fecha del último cambio, lugar y corroboraciones | Las corroboraciones van como número desde 5 y como `'pocas'` por debajo. Por defecto, abiertos: recibidos, en evaluación y en gestión |
| Campo `convergencia` en la misma respuesta | Las categorías con reportes abiertos en los últimos 12 meses, en orden alfabético, o `null` si hay menos de dos | Sin cifras. La propuesta de un paquete de obras (D-PI-26) llega con la Ola 4 |

Precisiones del 26-dic-2026, al programarlo:

- «Todos» no trae los descartados: no se publican (ADR-038), aunque el dibujo muestre uno.
- `observado` llega con las confirmaciones (WP-3.4a), que son las que lo definen.
- `total` lleva el número exacto, también con menos de 5: la misma respuesta trae los reportes uno por uno. No presentar esa cifra como dato del lugar es tarea de la pantalla (I6).
- Un reporte descartado sale de la lista, de `total` y de la convergencia en el momento, aunque el worker esté detenido (ADR-038).
- Cada fila se calcula en la vista `senales_calculadas`. La usan el worker, con su grupo `ola3-senales`, y el control que compara y repara todas al arrancar y con el reconciliador.
- Con el worker detenido, la lista queda como estaba y la cifra del resumen, que se cuenta al leer, sigue al día.

`observado` no es un estado nuevo del contrato: se deriva en lectura. Es verdadero si alguien respondió «sigue igual» y nadie dijo después que cambió (§4.4).

### 4.3 WP-3.5 Detalle del reporte

- `GET /api/reportes/{id}`, público. Va declarado después de `GET /mios` (`routes/reportes.ts:884`): la guarda de rutas tapadas del WP-0.3b lo controla.
- Devuelve: categoría en palabras, descripción, estado, `observado`, fecha de alta, lugar con sus migas, punto (o `{ protegido: true }`), historial (`de`, `a`, `en`, `justificacion`) y corroboraciones con la regla de 5.
- Nunca devuelve `created_by_hash`, `reportado_por` ni `consentimiento`, y lo fija una prueba.

Precisiones del 26-dic-2026, al programarlo:

- Se lee de la base y de los sellos, no de `senales`: quien recién reportó lo ve sin esperar al worker.
- Un reporte descartado o de muestra responde 404, igual que uno que no existe.
- `observado` y el bloque «¿Pasaste por ahí?» llegan con el WP-3.4a.
- `punto` no trae `{ protegido: true }` todavía: ningún dato dice qué reportes están en un lugar protegido, y no se inventa una distancia. Hace falta la decisión de §9 sobre las fuentes protegidas. El punto que se muestra ya era público en `GET /api/nodos/{key}/reportes`.

### 4.4 WP-3.4a Confirmaciones en el lugar

Sigue el diseño del cierre del ciclo (`DISENO_CIERRE_DEL_CICLO.md`, en el Project del veedor, con las decisiones de la DH del 18-dic). Las reglas que usa este paquete están copiadas acá.

- **Migración `confirmaciones`:** `id`, `objeto_tipo` (`'reporte'`; la planificación lo reutiliza), `objeto_id`, `respuesta` (`'se_arreglo' | 'sigue_igual' | 'cambio_parcial'`), `estaba_cerca` (`boolean | null`; `null` si no dio la ubicación), `nota` (hasta 280 caracteres, con la compuerta anti-PII), `confirmante_hash` (seudónimo del núcleo), `es_autor`, `creado_en`. Única por `(objeto_tipo, objeto_id, confirmante_hash)`: una persona, una respuesta (D-O3-5). Se escribe con `registrar()` del núcleo, con el sello `reporte.confirmado` en la misma transacción.
- **`POST /api/reportes/{id}/confirmaciones`**, con cuenta de vecino (el autor también puede):

| Respuesta | Cuándo |
|---|---|
| 201 | Confirmación guardada |
| 409 `ya_respondiste` | Esa persona ya respondió sobre ese reporte |
| 409 `no_admite` | El reporte no está en un estado que admita confirmaciones (D-O3-6) |
| 400 `coordenadas_no` | El cuerpo trae `lat`, `lng` o cualquier coordenada. La ubicación se compara en el teléfono y nunca viaja |
| 400 `requiere_foto` | «Se arregló» en un reporte que todavía no está resuelto. Hasta el WP-3.4b la pantalla no ofrece esa opción en ese caso |

- **Cerca o no:** la web pide la ubicación solo al confirmar, la compara en el teléfono con el punto del reporte (100 m, `RADIO_PRE_CHEQUEO_M` de `lib/artefactoA1.ts`) y manda solo `estaba_cerca`. Para quien modera es contexto, no prueba.
- **Regla en la transición a resuelto** (`PATCH /api/reportes/{id}/estado`): si el reporte está observado, la API responde 409 `observado`. Con 3 «se arregló» de personas distintas, la pantalla prellena la justificación; sin ellas, quien modera puede cerrar igual con la justificación de otra evidencia (D-O3-4). La justificación sigue la regla del ADR-038.
- **Devolución** (P-5): `GET /api/me/reportes-seguidos`, con los reportes que la persona reportó, corroboró o confirmó, su estado, `observado`, el último cambio (`a`, `en`, `justificacion`) y la relación de la persona (`reporte`, `corroboracion`, `confirmacion`). Las corroboraciones viven en los sellos (`reporte.corroborado`, con el seudónimo en `reportante_hash`). Solo dentro de la app (#594): la web marca «Novedad» comparando la fecha del último cambio con la última visita, guardada en el teléfono.

**Precisiones del 26-dic-2026, al programarlo:**

- **La cuenta de visitante no confirma.** Ese rol solo lee en toda la API (ADR-031, `lib/auth.ts`), y abrirle una escritura es otra decisión. La pantalla se lo dice.
- **Cómo deja de estar observado un reporte (decidido por la DH, 26-dic-2026: «Lo destraba otro vecino»).** Hace falta que otra persona diga después que cambió: «cambió en parte» o «se arregló». Quien dijo «sigue igual» no lo destraba, porque responde una sola vez, y quien modera tampoco puede levantarlo con su cargo. Si nadie más pasa, el reporte queda abierto aunque esté arreglado: es lo que se eligió. Hasta el 3.4b, antes del cierre solo sirve «cambió en parte», porque «se arregló» pide una foto.
- **Quien lo destrabó no lo cierra (ratificado por la DH, 26-dic-2026, #1182).** Quien modera puede contestar como vecino, pero si el reporte quedó destrabado solo por su respuesta, la API contesta 409 `lo_destrabaste` y lo cierra otra cuenta del equipo. Si además lo dijo otra persona, lo puede cerrar.
- **Observado** es un «sigue igual» sin que otra persona haya dicho después que cambió (vista `reportes_observados`). Un cambio de estado no lo levanta: si no, pasarlo de «En evaluación» a «En gestión» alcanzaría para cerrarlo. Mientras está observado admite respuestas aunque no hayan pasado los 30 días de la D-O3-6, para que alguien pueda destrabarlo. Si dos respuestas caen en el mismo milisegundo, queda observado.
- **Un reporte ya resuelto que alguien dice que sigue igual queda observado a la vista de todos, y no vuelve a «Pendientes».** «Resuelto» es final (ADR-038) y ahí no habría nada para decidir.
- **El cierre y las respuestas toman el reporte antes de mirar.** Un «sigue igual» que llega a la vez que el cierre entra antes (y no se cierra) o después (y queda observado): nunca se pierde.
- **La nota tampoco lleva una ubicación escrita** (coordenadas o un enlace a un mapa): 400 `ubicacion_en_la_nota`.
- **F-6 vive en «Decidir», dentro de `#/gestion`**, y no en `#/gestion/cierre`: es la misma decisión, con lo que contaron los vecinos a la vista. La justificación prellenada con 3 «se arregló» llega con el 3.4b; hasta entonces ese caso no puede darse antes del cierre.
- **Estaba cerca** queda vacío si el teléfono no sabe la ubicación con esa precisión.
- **«Novedad»** se compara con el último cambio que esa cuenta ya vio en ese teléfono, no con la hora del teléfono.

### 4.5 WP-3.4b Fotos (D-O3-7: aparte, con el 7.10)

La API de hoy no recibe archivos: no hay subida ni almacenamiento de fotos. La foto que la DH pidió para «se arregló» necesita infraestructura nueva:

1. Almacenamiento fuera de la base, que guarde solo una referencia.
2. Borrado de los datos de ubicación de la foto (EXIF) en el teléfono y otra vez en el servidor. Una foto de celular suele llevar la coordenada de quien la sacó, y eso contradice la decisión de que la ubicación de quien confirma nunca se guarda.
3. Revisión antes de publicarla: es una foto del lugar, nunca de personas (ADR-027).
4. Límites de tamaño y de tiempo de guarda.

### 4.6 WP-3.6 Feed GeoReport v2

Sin cambio visible. Feed de solo lectura para Capital (D-AR-11), sin datos personales ni puntos protegidos, validado contra la especificación de Open311 GeoReport v2.

**Cómo quedó (EV-340):** `GET /api/georeport/v2/services`, `/requests` y `/requests/{id}`, cada uno en `.xml` (el que exige el estándar) y `.json`.

- **Qué sale:** los reportes de la Capital que ya son públicos. No salen los de muestra, los descartados ni los de otro departamento. De quien reportó o modera, nada.
- **Estado:** «Resuelto» es `closed`; los demás, `open`. `status_notes` lo dice en palabras, con la última explicación de moderación, si un vecino contó que sigue igual y si la ubicación es aproximada.
- **`agency_responsible` va vacío:** no sabemos qué organismo se ocupa, y no se inventa.
- **Los 90 días y los 1000 reportes por pedido** son los del estándar. Quien quiere más pide otro rango de fechas.
- **`updated_datetime` es el último cambio de estado.** No se mueve cuando un vecino cuenta que sigue igual: eso se lee en `status_notes`.
- **Una fecha sin hora es la medianoche UTC:** un `end_date` así deja afuera ese día. Conviene mandar hora y zona.
- **Puntos protegidos:** vale lo mismo que en el detalle del reporte (§4.3). Ningún dato dice qué reportes están en un lugar protegido; el punto que sale ya era público. Cuando la DH decida las fuentes protegidas (§9), hay que ocultarlo en los dos lados.
- **`jurisdiction_id` es «capital».** El estándar sugiere la dirección web del municipio: revisarlo antes de que alguien lo use.
- **Falta** el archivo de descubrimiento del estándar (`discovery`): lleva la dirección pública de la plataforma, que todavía no existe.

## 5. Componentes compartidos

Los usan todas las fichas del §6. `Esperando` y `FallaEnPalabras` vienen del WP-0.6 y del WP-2.2, y `FuenteYFecha` ya existe (`DatoConFuente` y `PieDeFuente`).

| Componente | Qué muestra | Textos | Aceptación |
|---|---|---|---|
| `MigasTerritoriales` | El camino del lugar: «San Juan › Capital › Centro». «San Juan» lleva al Portal (P-2) | Cada miga es un enlace; la última es el lugar actual, sin enlace | A 390 px nunca corta una palabra: si no entra, muestra las dos últimas y un botón «…» que despliega el resto (H-7) |
| `SelectorLugar` | Buscador de lugares y los últimos lugares elegidos en este teléfono | Campo «Buscá un barrio, paraje o departamento». Cada resultado con sus migas («Centro · Capital»). Sin resultados: «No encontramos “{texto}”. Probá con otro nombre o buscá el departamento.» | Se usa con teclado y lector de pantalla; resultados con objetivos de 44 px |
| `Cobertura` | Cuánto cubre una cifra | «{con} de {de} {escalón en plural}», por ejemplo «3 de 19 departamentos» o «12 de 148 barrios con datos» | Siempre con el escalón. Nunca un porcentaje solo, ni una barra para comparar lugares |
| `VacioHonesto` | Que no hay dato | «Sin dato todavía.» Si se sabe por qué, una línea más: «Nadie publicó datos de este lugar todavía.» | Nunca un 0 inventado. El cero confirmado lleva su fuente: «Ninguno, según {fuente}, al {fecha}.» |
| `DatoDelNivelSuperior` | El dato del lugar de arriba cuando el de acá no alcanza | Rótulo «Dato de {Capital}» encima del valor, y la línea «Este lugar todavía tiene pocos datos para mostrar una cifra propia.» | Nunca se presenta como dato del lugar (I6) |
| `EstadoEnPalabras` | Un estado con texto y glifo, nunca solo con color | Reportes: «Recibido», «En evaluación», «En gestión», «Resuelto», «No corresponde» (los de `lib/estadosReporteVecino.ts`) y el derivado «Observado». Lugares: «Mapeado», «Con fuente», «En activación», «Activo», cada uno con una línea de ayuda (F-8) | Contraste 4,5:1 en claro y en oscuro |
| `PocasConfirmaciones` | Que hay respuestas, pero menos de 5 | «Pocas confirmaciones todavía.» y «Sin confirmaciones no quiere decir que siga sin resolverse.» | Por debajo de 5 no hay cifra pública |
| `PuntoProtegido` | La zona de un lugar sensible, sin el punto exacto | «Lugar protegido: mostramos la zona, no el punto exacto.» | Sin pin y sin coordenada en la respuesta |

## 6. Fichas de pantalla

Medidas comunes a todas, salvo que la ficha diga otra cosa:

- A 390 px no se corta nada; objetivos de al menos 44 px; texto de al menos 14 px.
- Ninguna sigla visible: la prueba de siglas del WP-0.6 suma las rutas nuevas.
- WCAG 2.2 AA en claro y en oscuro.
- La pantalla se carga diferida (WP-2.2), y el chunk de entrada sigue dentro del tope del WP-2.6.
- El PR adjunta capturas a 390 px de cada estado.

Las maquetas son bocetos de baja fidelidad. Las cifras y los estados que muestran son de ejemplo, no datos reales.

### F-1 Mi lugar (`#/`, WP-3.2)

- **Para quién y para qué:** cualquiera que entra. Ver su lugar de un vistazo y qué puede hacer hoy.
- **Cómo se llega:** al abrir la plataforma, con «Inicio» en la barra o con el nombre del lugar en la cabecera.
- **Qué lugar muestra:** con cuenta, la residencia declarada (`residencia_subnodo_key`); sin cuenta, el último lugar elegido en este teléfono; si no hay ninguno, el estado «sin lugar».
- **Datos:** `GET /api/territorio/{clave}` y los avisos del nodo (`GET /api/comunicacion/avisos`, como hoy).
- **Estados:**
  - cargando: «Cargando tu lugar…»;
  - sin lugar;
  - lleno;
  - un bloque sin dato;
  - un bloque con pocos datos;
  - lugar que ya no existe (una clave vieja guardada en el teléfono): se vuelve a «sin lugar» con la línea «No encontramos el lugar que habías elegido.»;
  - error: `FallaEnPalabras`;
  - sin conexión: si el teléfono guardó la última lectura, se muestra con su fecha; si no, «Sin conexión. Probá de nuevo cuando tengas señal.».
- **Componentes:** `MigasTerritoriales`, `SelectorLugar`, `EstadoEnPalabras`, `Cobertura`, `VacioHonesto`, `DatoDelNivelSuperior` y `FuenteYFecha`.
- **Textos:**
  - cabecera: el nombre del lugar, las migas y el botón «Cambiar lugar»;
  - tres tarjetas: «Qué hay», «Qué pasa», «Quién lo cuida»;
  - «Qué podés hacer hoy»: «Reportar algo de acá», «Ver reportes de acá», «Preguntar»;
  - sin lugar: «Elegí tu lugar», «Buscá tu barrio, paraje o departamento. Podés cambiarlo cuando quieras.», el botón «Buscar mi lugar» y el enlace «Ver dónde está la plataforma» (Portal).
- **Escalones:** la misma pantalla en departamento, distrito, barrio y paraje. Cambia el contenido de las tarjetas, no su forma.
- **Paso del ciclo:** ver.
- **Aceptación:**
  - con las tres tarjetas, cabe en 2 pantallas de alto;
  - no compara con otros lugares ni muestra puntajes;
  - el «¿Qué es DELocalSoy.AR?» de hoy (`InicioQueEs`) pasa al Portal (H-11).

```
┌──────────────────────────────────┐
│ Centro                [Cambiar]  │
│ San Juan › Capital               │
│ ● En activación                  │
├──────────────────────────────────┤
│ Qué hay                        › │
│ 14 lugares públicos · 2 fuentes  │
├──────────────────────────────────┤
│ Qué pasa                       › │
│ Pocos reportes todavía.          │
│ Dato de Capital: 38 abiertos     │
├──────────────────────────────────┤
│ Quién lo cuida                 › │
│ 1 referente · educación          │
├──────────────────────────────────┤
│ Qué podés hacer hoy              │
│ [Reportar algo de acá]           │
│ [Ver reportes de acá] [Preguntar]│
└──────────────────────────────────┘
```

### F-2 Expediente (`#/territorio/:clave`, con `/hay`, `/pasa` y `/cuida`; WP-3.2 y WP-3.3)

- **Para quién y para qué:** cualquiera, sobre cualquier lugar. Leer las tres preguntas en detalle y bajar a los lugares de adentro.
- **Cómo se llega:** desde una tarjeta de Mi lugar, las migas, la lista de lugares de adentro, el buscador o un enlace compartido.
- **Datos:** `GET /api/territorio/{clave}`, `/hijos` y, en la pestaña «Qué pasa», `/reportes`.
- **Pestañas:** «Resumen», «Qué hay», «Qué pasa», «Quién lo cuida». Nada de «qué se hace» ni «qué circula» hasta las olas 4 y 5 (P-4).
- **Resumen:** las tres tarjetas de F-1 y la sección «Lugares dentro de {nombre}», con la cobertura («12 de 148 barrios con datos»), la cantidad por estado y la lista en orden alfabético, 50 por página, con «Ver más».
- **Estados:** los de F-1, más la clave que no existe: «No encontramos ese lugar.», con el buscador.
- **Textos de los bloques vacíos o chicos:**
  - Qué hay, sin dato: «Sin dato todavía. Nadie publicó datos de este lugar todavía.»
  - Qué pasa, sin reportes: «Todavía no hay reportes de este lugar.» y el botón «Reportar algo de acá».
  - Qué pasa, con menos de 5: «Pocos reportes todavía para mostrar una cifra.», la lista y el dato del nivel superior.
  - Quién lo cuida, sin nadie: «Todavía no hay referentes ni mediadores en este lugar. Los reportes de acá los revisa la moderación de {departamento}.» (I8).
- **Componentes:** los de F-1.
- **Escalones** (los cuatro van en las capturas del PR):
  - departamento activo (Capital): bloques con dato y la lista de distritos y barrios;
  - departamento sin activar (Rawson): «Mapeado», bloques sin dato y sus lugares de adentro. Reemplaza al «No hay nodo «rawson» en el directorio vivo» de hoy (H-4);
  - distrito (Centro): bloques propios o el dato de Capital rotulado;
  - paraje (Angualasto): casi todo con el dato de Iglesia rotulado, y quién atiende sus reportes.
- **Paso del ciclo:** ver.
- **Aceptación:**
  - ninguna cifra de reportes por debajo de 5;
  - la lista de lugares de adentro va en orden alfabético, nunca por cantidad;
  - el expediente de cualquier clave de la base abre por enlace en una pestaña nueva.

```
┌──────────────────────────────────┐
│ Rawson                           │
│ San Juan                         │
│ ○ Mapeado                        │
│ Está en el mapa, todavía sin     │
│ datos publicados.                │
├──────────────────────────────────┤
│ Resumen│Qué hay│Qué pasa│Quién…  │
├──────────────────────────────────┤
│ Lugares dentro de Rawson         │
│ 0 de 207 con datos               │
│ Mapeado 207                      │
│ › Colonia Médano de Oro          │
│   Mapeado                        │
│ › Colonia Pan de Azúcar          │
│   Mapeado                        │
│ [Ver más]                        │
└──────────────────────────────────┘
```

### F-3 Qué pasa (`#/territorio/:clave/pasa`, WP-3.3)

- **Para quién y para qué:** ver qué se reportó en el lugar y en qué quedó.
- **Cómo se llega:** con la pestaña del expediente, con «Ver reportes de acá» en Mi lugar o desde el Mapa.
- **Datos:** `GET /api/territorio/{clave}/reportes`.
- **Contenido:** el filtro «Abiertos» (por defecto), «Resueltos» o «Todos»; la línea de convergencia; y la lista, en la que cada reporte muestra categoría, estado en palabras, «Observado» si corresponde, fecha del último cambio, lugar (si es de un lugar de adentro) y corroboraciones (número desde 5; si no, «pocas»). 20 por página.
- **Estados:** cargando; sin reportes («Todavía no hay reportes de este lugar.» y «Reportar algo de acá»); lleno; error; sin conexión.
- **Componentes:** `EstadoEnPalabras`, `PocasConfirmaciones` y `Cobertura`.
- **Textos:** convergencia: «En este lugar hay reportes abiertos de {a}, {b} y {c}.» Corroboraciones: «{N} personas lo corroboran» desde 5; si no, «Pocas corroboraciones».
- **Escalones:** en un departamento suma los de todos sus lugares; en un paraje, solo los suyos.
- **Paso del ciclo:** ver e interpretar.
- **Aceptación:**
  - el orden es del cambio más reciente al más viejo, nunca por cantidad de corroboraciones;
  - la convergencia no lleva cifras.

### F-4 Detalle del reporte (`#/senal/:id`, WP-3.5)

- **Para quién y para qué:** cualquiera. Saber qué pasó con un reporte y por qué.
- **Cómo se llega:** desde la lista de F-3, Mis reportes, el Mapa o un enlace compartido.
- **Datos:** `GET /api/reportes/{id}`.
- **Contenido:**
  - categoría, estado en palabras, lugar con migas, fecha y descripción;
  - un mapa chico con el punto (o `PuntoProtegido`);
  - el historial: cada cambio con su fecha y su justificación;
  - las corroboraciones;
  - el bloque «¿Pasaste por ahí?» (F-5).
- **Estados:** cargando; lleno; reporte que no existe («No encontramos ese reporte.»); error; sin conexión.
- **Textos:** «Corroborar suma peso a este reporte, pero no lo verifica.» Historial: «{fecha} · Pasó a {estado}: {justificación}».
- **Paso del ciclo:** ver, verificar e interpretar.
- **Aceptación:**
  - nada que identifique a quien reportó;
  - el historial completo, con todas las justificaciones.

### F-5 ¿Pasaste por ahí? (bloque del detalle, WP-3.4a)

- **Para quién y para qué:** quien pasó por el lugar. Contar cómo está.
- **Cuándo aparece:** según la D-O3-6, cuando el reporte está resuelto, o en evaluación o en gestión sin cambios hace 30 días.
- **Contenido:**
  - las tres opciones: «Se arregló», «Sigue igual», «Cambió, pero no del todo»;
  - el permiso opcional «Usar mi ubicación para marcar que estoy cerca»;
  - la nota opcional;
  - el botón «Contar cómo está».
- **Hasta el WP-3.4b:** en un reporte que todavía no está resuelto no se ofrece «Se arregló». En su lugar va la línea «Para decir que se arregló hace falta una foto, y todavía no se pueden subir. Podés decir si sigue igual o si cambió en parte.»
- **Estados:**
  - sin cuenta: «Para contar cómo está necesitás entrar con tu cuenta.» y «Ingresar»;
  - formulario;
  - enviando;
  - listo: «Gracias. Tu respuesta ya cuenta.»;
  - ya respondió: «Ya contaste cómo está. Gracias.»;
  - error: `FallaEnPalabras`, sin perder lo escrito.
- **Resultado público:**
  - con menos de 5 respuestas: `PocasConfirmaciones`;
  - desde 5: «{N} personas confirman que se arregló»;
  - si alguien dijo que sigue igual: «Observado: alguien que pasó dice que sigue igual.»
- **Textos de cuidado:**
  - ubicación: «Tu ubicación no sale del teléfono: solo guardamos si estabas cerca, sí o no.»;
  - nota: «Contá cómo está (opcional). No pongas nombres, teléfonos ni direcciones de personas.»
- **Paso del ciclo:** verificar.
- **Aceptación:**
  - con la ubicación permitida, el pedido no lleva coordenadas (se revisa en la prueba y en el pedido real);
  - sin permiso de ubicación se puede confirmar igual.

```
┌──────────────────────────────────┐
│ ¿Pasaste por ahí?                │
│ Contanos cómo está.              │
│ ( ) Se arregló                   │
│ ( ) Sigue igual                  │
│ ( ) Cambió, pero no del todo     │
│ [ ] Usar mi ubicación para       │
│     marcar que estoy cerca       │
│ Tu ubicación no sale del         │
│ teléfono: solo guardamos si      │
│ estabas cerca, sí o no.          │
│ [Contar cómo está]               │
│ Pocas confirmaciones todavía.    │
└──────────────────────────────────┘
```

### F-6 Cierre con confirmaciones (`#/gestion/cierre`, WP-3.4a; solo moderación)

- **Para quién y para qué:** quien modera. Cerrar un reporte con la evidencia de los vecinos a la vista.
- **Cómo se llega:** desde la bandeja de gestión (WP-2.12).
- **Datos:** el reporte, sus confirmaciones con la cantidad exacta (es una vista de gestión, no pública), las notas y la marca «estaba cerca».
- **Contenido:**
  - las confirmaciones agrupadas por respuesta, con fecha;
  - «estaba cerca» rotulado «Dato del teléfono, no es prueba»;
  - la justificación, que se edita, y el botón «Marcar como resuelto».
- **Justificación prellenada** cuando hay 3 «Se arregló» de personas distintas: «Tres vecinos que pasaron por el lugar confirman que se arregló ({fechas}).»
- **Estados:**
  - observado: el botón no está disponible, con la línea «No se puede marcar como resuelto: alguien dijo que sigue igual el {fecha}. Hace falta que otra persona pase y diga que cambió.»;
  - sin 3 confirmaciones: se puede cerrar, con el campo de justificación vacío y la ayuda «Contá qué evidencia tenés: respuesta del organismo, inspección u otra.» (D-O3-4).
- **Paso del ciclo:** cerrar.
- **Aceptación:**
  - la justificación cumple el ADR-038;
  - la API rechaza el cierre de un reporte observado (409), aunque la pantalla se saltee.

### F-7 Reportes que seguís (sección de Mi cuenta, `#/mi`, WP-3.4a; P-5)

- **Para quién y para qué:** quien reportó, corroboró o confirmó. Enterarse de qué pasó.
- **Cómo se llega:** desde Mi cuenta (WP-2.9) y desde el aviso «Novedad», dentro de la app.
- **Datos:** `GET /api/me/reportes-seguidos`.
- **Contenido:** cada reporte con su estado en palabras, «Novedad» si cambió desde la última visita, el último cambio con su fecha y su justificación, y qué hizo la persona («Lo reportaste», «Lo corroboraste», «Contaste cómo estaba»).
- **Estados:** cargando; sin reportes («Todavía no seguís ningún reporte. Cuando reportes, corrobores o cuentes cómo está uno, lo vas a ver acá.»); lleno; error; sin conexión.
- **Paso del ciclo:** devolver.
- **Aceptación:**
  - un reporte cerrado con la confirmación de la persona aparece con «Novedad» en su próxima visita;
  - solo dentro de la app: ni correo ni avisos del sistema (#594).

### F-8 Dónde está la plataforma (sección del Portal, `#/portal`, WP-3.2; P-2)

- **Para quién y para qué:** quien todavía no eligió lugar, o quiere ver el alcance. Saber dónde está activa la plataforma.
- **Cómo se llega:** con «San Juan» en las migas, «Ver dónde está la plataforma» en Mi lugar sin lugar, o desde el Portal.
- **Datos:** `GET /api/territorio`.
- **Contenido:**
  - la cobertura: «{n} de 19 departamentos activos»;
  - la leyenda de los estados;
  - los 19 departamentos en orden alfabético, cada uno con su estado y su enlace al expediente.
- **Textos de la leyenda:**
  - Mapeado: «Está en el mapa, todavía sin datos publicados.»
  - Con fuente: «Tiene datos publicados con su fuente.»
  - En activación: «Tiene una persona referente o mediadora.»
  - Activo: «Tiene vecinos que participan todas las semanas desde hace dos meses, y una persona referente o mediadora.»
- **Paso del ciclo:** ver.
- **Aceptación:** orden alfabético y estado con texto, nunca un ranking ni un mapa de calor de departamentos.

### Precisiones del 26-dic-2026, al programar F-1, F-2 y F-8 (WP-3.2)

- «Dónde está la plataforma» es una pantalla propia, `#/territorio`, como en el dibujo, y se abre desde el Portal. «San Juan», en las migas, lleva ahí.
- No se muestran los enlaces a pantallas que todavía no existen.
- Se dice «lugares y servicios», y no «lugares públicos»: en la base también hay servicios y cooperativas.
- Con cuenta manda la zona declarada, salvo que en esta visita se haya elegido otro lugar. El teléfono recuerda solo lo que se eligió en él: la zona de una cuenta y su lectura no se guardan, porque el teléfono puede ser compartido.
- Entrar a la ficha de un lugar es elegirlo, igual que entrar a su dirección en el mapa.
- Los datos generales del nodo que mostraba Inicio siguen en el recorrido del lugar, en el Mapa.

## 7. Paquetes

| Paquete | Toca | No toca | Mandato | Pantalla | Aceptación principal |
|---|---|---|---|---|---|
| WP-3.1 | `packages/contracts/src/territorio.ts` (nuevo), `apps/api/src/routes/territorio.ts` (nuevo; no confundir con `routes/territorios.ts`, el directorio que hoy usa la web, WP-1.9), la tabla de módulos del WP-1.4 y la openapi | El atlas y las rutas de nodos | Contrato y servidor | Sin cambio visible | Las 1.462 claves de la base (19 nodos y 1.443 subnodos) dan 200 y una clave inventada da 404. Ningún campo trae frases con códigos (prueba con el patrón de siglas). `pasa` por debajo de 5 da `insuficiente_datos`. Rawson, p95 por debajo de 300 ms |
| WP-3.2 | Mi lugar, el expediente (resumen, qué hay, quién lo cuida), la sección del Portal y los componentes del §5 | Reportar y la barra | Frontend | F-1, F-2 y F-8 | Fichas cumplidas, con capturas de cada estado en los cuatro escalones |
| WP-3.3 | Proyección `senales` en el worker, reconciliador, ruta por lugar y pestaña «Qué pasa» | Las tablas de escritura de reportes | Servidor, contrato y frontend | F-3 | La proyección coincide con el recálculo sobre la semilla; un reporte de un barrio aparece en su distrito y en su departamento |
| WP-3.5 | `GET /api/reportes/{id}` y la ruta del detalle | `GET /mios` | Contrato y frontend | F-4 | Prueba de campos que nunca salen; guarda de rutas tapadas en verde |
| WP-3.4a | Migración `confirmaciones`, endpoint, regla de observado en la transición, `GET /api/me/reportes-seguidos` y las pantallas | Las fotos | Contrato, migración y frontend | F-5, F-6 y F-7 | Una persona, una respuesta; coordenadas rechazadas; observado bloquea resuelto en la API; cifras públicas desde 5 |
| WP-3.4b | Subida de fotos (§4.5) | — | Lo define la D-O3-7 | F-5, con foto | EXIF borrado en el teléfono y en el servidor; revisión antes de publicar |
| WP-3.6 | Feed GeoReport v2 para Capital | Las pantallas | Contrato y servidor | Sin cambio visible | Valida contra la especificación; sin datos personales ni puntos protegidos |

## 8. Qué se mide al terminar la ola

Cada medida va con su cobertura y sin comparar lugares (I5):

- tiempo hasta ver el expediente en un celular con 4G lenta;
- cuántos lugares hay en cada estado de activación;
- cuántos reportes cerrados en el período tuvieron al menos una confirmación, «N de M».

## 9. Decisiones de la DH

**Ratificadas las siete por la DH el 25-dic-2026**, como están en la columna «Recomendación» (respondió «Sí, las siete» a la lista en el hilo del lanzamiento). El 3.4b sigue esperando el guardado de fotos (7.10) y su gasto, que está suspendido.

| ID | Decisión | Recomendación |
|---|---|---|
| D-O3-1 | Qué cuenta como «con fuente» | Un dato publicado con fuente sobre el lugar o un lugar de adentro. La ficha que dio de alta el lugar es su procedencia, no un dato sobre él |
| D-O3-2 | Qué cuenta como actividad orgánica para «activo» | Reportes de vecinos (por la web o mediados), corroboraciones, confirmaciones y observaciones de patrimonio. No cuentan cargas, semillas, datos sintéticos ni actos de moderación |
| D-O3-3 | Quién activa un lugar y de dónde | Un referente ratificado o un mediador con aval vigente, como dice la I4, del lugar o de un lugar de adentro, nunca del de arriba. La D-LR-3 nombra solo al referente: sumar al mediador es lectura del veedor |
| D-O3-4 | Cerrar como resuelto sin 3 confirmaciones | Se puede, con la justificación de otra evidencia. Nunca mientras el reporte esté observado |
| D-O3-5 | Cambiar la respuesta propia | No en esta versión: una persona, una respuesta |
| D-O3-6 | Cuándo aparece «¿Pasaste por ahí?» | Con el reporte resuelto, o en evaluación o en gestión sin cambios hace 30 días |
| D-O3-7 | Fotos para «se arregló» | Partir el WP-3.4: el 3.4a sin fotos, y el 3.4b con almacenamiento nuevo, decidido aparte con su costo y su dependencia (R4), EXIF borrado y revisión antes de publicar |

## 10. Qué leí y qué no

**Leí:**

- `routes/reportes.ts` (alta, transición, corroboración, `/mios`, historial y convergencia de grupos de reportes);
- `routes/atlas.ts`;
- los modelos `nodos`, `subnodos`, `reportes`, `referentes`, `mediadores` y `events_raw`;
- `ReporteEstadoSchema` y `ReferenteEstadoSchema`;
- `lib/estadosReporteVecino.ts` y `lib/miCuenta.ts`;
- la openapi 7.104.0;
- el ADR-088 ratificado, el ADR-094, el mapa de rutas, el inventario de pantallas y el diseño del cierre del ciclo.

**No verifiqué:**

- cuántos lugares cambian de estado con estas definiciones sobre datos reales;
- el tiempo real de las lecturas;
- si `reportes.nodo_id` y las claves de los subnodos alcanzan para armar `ancestros` sin datos faltantes;
- qué fuentes de patrimonio quedan como «protegidas».
