# Plan por olas del rediseño — paquetes de trabajo para agent-vibe

| | |
|---|---|
| Estado | Plan PROPUESTO. La iteración A-1 del ADR-094 (D-AR-1 a D-AR-6) quedó RATIFICADA por la DH el 19-dic-2026 (#1054). Ese mismo día la DH adelantó la Ola 1: arranca antes del go/no-go, en el orden seguro para la alfa de `ESPECIFICACION_OLA1_NUCLEO.md`. También fijó que cada ola se entrega con el diseño de sus pantallas (§0, punto 5), y respondió las preguntas P-0 a P-5 del inventario de pantallas (WP-0.6, §4 y `ESPECIFICACION_OLA3_EXPEDIENTE.md`). Cada paquete pide su veredicto |
| Fecha | 18-dic-2026 |
| Base | `main @ 0ac7fd5`. Volver a mirar `main` antes de cada paquete |
| Autor | Claude (diseño y auditoría). Implementa agent-vibe en `agent-vibe/*`; la DH ratifica y aplica `r9-ratificado` |
| Documentos hermanos | `RADIOGRAFIA_REPO_ARQUITECTURA_18DIC.md`, `ADR-094_ARQUITECTURA_PLATAFORMA_INTELIGENCIA_TERRITORIAL.md`, `MAPA_RUTAS_PANTALLAS_OBJETIVO.md`, `INVENTARIO_PANTALLAS_PRE_OLA3.md`, `ESPECIFICACION_OLA3_EXPEDIENTE.md` |
| Nota de agent-vibe al aterrizar (WP-0.4, 18-dic-2026) | El hallazgo 10 del WP-0.1 ya está RESUELTO en `main @ 511e0c49` por el PR #1040 (`ETIQUETAS_NODO_CUENTA` derivada de `NODOS_NAV_ITEMS` con la excepción «Nodo Calingasta» ratificada por la DH), posterior a la redacción de este plan. Los demás puntos del WP-0.1 siguen vigentes. El resto del documento se conserva tal como fue escrito |

## 0. Cómo usar este plan con Vibe

1. **Un paquete por sesión y por PR.** Cada paquete dice qué toca, qué no toca, qué mandato necesita y cómo se acepta.
2. **Rige todo lo vigente:** R1 a R15, ramas por agente, PR que declara agente y EV, sin push directo a `main`, la DH decide los merges.
3. **La profundidad de cada cambio la define el paquete, no el pedido general.** No conviene pasarle a Vibe frases del pedido dictado como «los cambios profundos que sean necesarios» o «lo que sea necesario»: un agente puede leerlas como permiso para reescribir. Pasale el paquete.
4. **Si algo fuera del alcance parece necesario**, se abre un issue y se sigue con el paquete.
5. **Cada ola se entrega con el diseño de sus pantallas** (DH, 19-dic-2026). Todo paquete que cambia algo que ve una persona trae su ficha de pantalla en la especificación de la ola (plantilla en `INVENTARIO_PANTALLAS_PRE_OLA3.md` §8), y el PR adjunta capturas a 390 px de cada estado. Un paquete sin cambio visible lo declara. El veedor audita la pantalla contra su ficha, como audita el código. Diseñar no abre la ventana: hasta el 31-ene-2027 no se monta ninguna pantalla nueva, salvo lo que la DH adelantó.

### Texto de arranque para pegar en Vibe

```
Trabajás SOLO sobre el paquete <WP-x.y> de docs/rediseno/PLAN_OLAS_REDISENO_VIBE.md
(rediseño de arquitectura, ADR-094 propuesto). Reglas:
1. Tocás únicamente lo que el paquete lista en «Toca». Nada más.
2. El comportamiento observable queda idéntico, salvo que el paquete diga otra cosa.
3. Las pruebas existentes no se modifican, salvo las que el paquete nombra.
4. Sin dependencias nuevas sin medición registrada como EV.
5. Si algo fuera del alcance parece necesario, abrís un issue y seguís.
6. Antes de empezar, verificás main con git ls-remote y leés el paquete completo.
7. El PR declara agente, paquete, mandato y EV (R2, R7), y espera el veredicto de la DH.
8. Si el paquete cambia algo visible, implementás su ficha de pantalla y adjuntás capturas
   a 390 px de cada estado. Si no cambia nada visible, lo declarás en el PR.
```

## 1. Mapa de olas

```
Ola 0  Suelo firme (hasta el 31-ene)       arreglos, medición, pruebas guardianas, docs
  │
Ola 1  Núcleo (sin cambios visibles)        registro con sello, módulos, vocabulario, vista territorial
  │
Ola 2  Carcasa y mapa liviano               rutas, carga diferida, catálogo fuera del bundle, lab aparte
  │
Ola 3  El lugar como expediente             expediente, señales por lugar, cierre del ciclo, feed GeoReport
  │
  ├── Ola 4  Planificación (ADR-089 a 092)   relevamiento, propuestas, respaldo, elevación
  └── Ola 5  Economía de proximidad          19 nodos, valores locales, vitrina por lugar, recursividad
        │
Ola 6  Inteligencia                         indicadores por escalón, asistente sobre expedientes, datos abiertos
```

Las olas 4 y 5 pueden ir en paralelo después de la 3. Las ventanas después del go/no-go son tentativas y las confirma la DH.

## 2. Ola 0 — Suelo firme (sin pantallas nuevas ni contratos nuevos)

Puede empezar el domingo 20-dic. Respeta la regla del plan #964.

### WP-0.1 Arreglos que tocan la alfa
- **Objetivo:** cerrar los hallazgos abiertos del montaje del 18-dic que afectan a quien use la plataforma desde el celular.
- **Toca:** `apps/web/index.html`, `apps/web/src/App.tsx` (una línea, regla M0), `apps/web/src/lib/miCuenta.ts`, y el componente que cause el desborde una vez aislado.
- **Cambios:**
  1. Hallazgo 2: quitar el estilo en línea del `<body>` en `index.html`; el tema lo definen los tokens. De paso, cambiar la descripción del `<meta>` a una que hable del producto (texto propuesto: «DELocalSoy.AR: lo que pasa en tu lugar de San Juan, con fuente y sin rankings»; la DH lo aprueba en el PR).
  2. Hallazgo 3: memorizar `activeDataSource` (`App.tsx:726`) con `useMemo` según `useSyntheticInDemo`.
  3. Hallazgo 10: que `ETIQUETAS_NODO_CUENTA` salga de la misma lista que el catálogo (`NODOS_NAV_ITEMS`), en lugar de repetirla.
  4. Hallazgo 7: aislar la causa del desborde a 390 px y corregirla.
- **No toca:** rutas, contratos, servidor, navegación.
- **Mandato:** frontend puro, con M0 sobre `App.tsx`.
- **Aceptación:** texto legible con el celular en modo claro en `#inicio` (contraste de al menos 4,5:1); cero avisos «Maximum update depth exceeded» en 5 segundos con `VITE_MOCK_API=1`; ancho del documento igual al de la pantalla a 390 px; Calingasta con el mismo rótulo en la cuenta y en el catálogo (test nuevo); suite web verde (hoy 99 archivos y 1.048 tests).

### WP-0.2 Línea de base medida (sin código)
- **Objetivo:** fijar con números el punto de partida del presupuesto de peso (D-AR-9) y del slice S1b del ADR-088.
- **Mide:** peso de cada chunk con y sin gzip; tiempo de primera carga en celular emulado (Lighthouse en modo móvil sobre `vite preview`, tres corridas, mediana) para `#inicio`, `#mapa` y `#reportar`; bytes y p95 de `GET /api/nodos/rawson/subnodos` con la semilla cargada.
- **Referencia de esta auditoría:** chunk principal de 1,87 MB minificado y 383 KB con gzip; chunk de gráficos de 110 KB con gzip.
- **Mandato:** ninguno de código. Registro EV en `docs/EVIDENCIA.md` (ruta de CODEOWNERS, lleva `r9-ratificado`).
- **Aceptación:** fila EV con comando, fecha, entorno y resultado, más una propuesta de número para el presupuesto.

### WP-0.3 Pruebas guardianas (sin cambio de comportamiento)
- **Objetivo:** que dos errores que ya pasaron no vuelvan a pasar mientras dura el rediseño.
- **Toca:** solo archivos de prueba nuevos en `apps/api/src/`.
- **Pruebas:**
  1. **Colisión de rutas:** recorre los routers montados por `createApp()` y falla si dos declaran el mismo método y camino, o si aparece un prefijo doble. Antecedentes anotados en `app.ts` (líneas 478 y 480): el catálogo del asistente pisaba `/api/fuentes` (arreglo de #1000) y las alertas quedaban en `/api/alertas/alertas`.
  2. **Invariantes territoriales:** toda `nodo_key` y `subnodo_key` usada en tablas de dominio existe en `nodos` o `subnodos`, más los invariantes I-1 a I-5 de `ESPECIFICACION_SLICE_UNA_SOLA_FUENTE.md`. Cada consulta debe devolver 0 filas. Corre contra la base con semilla (por ejemplo, en el workflow de montaje full-stack); sobre una base vacía no prueba nada.
- **Mandato:** solo pruebas.
- **Aceptación:** las pruebas pasan en `main` actual; un caso armado a propósito con una colisión o una clave huérfana las hace fallar.

### WP-0.4 Documentos del rediseño en el repo
- **Toca:** `docs/rediseno/` (los cuatro documentos de este paquete) y la fila del ADR-094 en `docs/DECISIONES.md` como PROPUESTA.
- **Mandato:** solo documentos; `DECISIONES.md` es ruta de CODEOWNERS.
- **Aceptación:** número de ADR confirmado por agent-vibe; enlaces relativos que funcionan.

### WP-0.5 (opcional, con mandato de contrato) Justificaciones con espacios
- **Objetivo:** hallazgo 12. Que una justificación o un motivo de 10 espacios no pasen la validación.
- **Toca:** `packages/contracts/src/comercios.ts` (líneas 122, 158 y 175) y los demás esquemas de justificación del ADR-038 que encuentre la búsqueda `min(10` en `packages/contracts/src`.
- **Cambio:** `.trim()` antes de `.min(10)`.
- **Aceptación:** test nuevo que rechaza 10 espacios; suite verde.

### WP-0.6 Correcciones de pantalla (destrabado: mandato DH 19-dic-2026)
- **Objetivo:** corregir defectos de pantallas que ya existen, encontrados en `INVENTARIO_PANTALLAS_PRE_OLA3.md` (H-1, H-2, H-3, H-5, H-6, H-10 y H-12). No suma pantallas ni contratos. Destrabado por mandato de la DH del 19-dic-2026: se monta desde ahora como Tanda 1 de `FICHA_RATIFICACION_DESTRABE_PANTALLAS.md` §3, un paquete por PR y contra sus fichas de `FICHAS_PANTALLAS_OLA2_DESTRABADAS.md`. La barra y las pantallas de la alfa siguen saliendo igual: mismos pasos, mismo orden y mismos nombres de acceso.
- **Toca:** `apps/web/src/App.tsx` (límite de espera, regla M0), `apps/web/src/lib/navegacionIA.ts`, los componentes con siglas a la vista que liste la prueba nueva, los mensajes de falla que muestran Reportar, Preguntar y `components/TerritoriosMap.tsx`, el aviso del modo de prueba, la hoja de estilos base y una prueba nueva de la suite web (sin tocar workflows).
- **Cambios** (un PR por número):
  1. Un límite de espera por destino, dentro del área de contenido, con un texto llano. La cabecera y la barra no se van.
  2. `#nodo/:clave/:sub` abre el Mapa con ese subnodo: una sola función de parseo para `navegacionIA.ts` y `App.tsx`.
  3. Una prueba recorre los destinos del producto con los datos de prueba y falla si el texto visible tiene siglas de ingeniería; el patrón y la lista de excepciones viven en la prueba. Se corrigen los textos que encuentre.
  4. El vecino nunca lee el mensaje técnico de una falla: la pantalla dice qué pasó, qué quedó guardado y qué puede hacer.
  5. `button { font: inherit; }` en la base.
  6. El aviso del modo de prueba, en palabras.
  7. «Comparar» lleva a la comparación federada, que queda en el producto (P-1). Hoy navega a `#comparar`, que ningún parseo reconoce.
- **No toca:** rutas nuevas, contratos, servidor ni el orden de los destinos.
- **Mandato:** frontend puro, con M0 sobre `App.tsx`. Las pruebas existentes que afirmen un texto corregido se nombran en el PR.
- **Aceptación:** con la carga del panel diferido de Más retrasada 2,5 s, la cabecera y la barra siguen a la vista y se lee el texto de espera; `#nodo/capital/centro` abierto en una pestaña nueva lleva al Mapa con ese subnodo; la prueba de siglas pasa en los siete destinos; ningún texto visible contiene `malformada`, `VITE_` ni `DataSource`; el selector «San Juan ▼» usa la tipografía del sitio; «Comparar» lleva a la comparación federada desde cualquier destino; el recorrido OP-R3 sale igual; suite web verde.

## 3. Ola 1 — Núcleo (sin cambios visibles para el vecino)

Pide la iteración A-1 ratificada (D-AR-1 a D-AR-5).

Detalle, firmas y orden vigente (adelanto de la DH del 19-dic-2026): `ESPECIFICACION_OLA1_NUCLEO.md`. Si algo de esta sección difiere, vale la especificación.

### WP-1.1 Módulo núcleo
- **Objetivo:** que lo transversal viva una sola vez (P1).
- **Toca:** carpeta nueva `apps/api/src/nucleo/` con pruebas unitarias. Ninguna ruta lo usa todavía.
- **Funciones propuestas** (nombres a confirmar por agent-vibe):

| Función | Qué hace |
|---|---|
| `registrar()` | Dentro de `prisma.$transaction`: valida anti-PII del sello, escribe la fila del dominio y el sello en `events_raw`; si el hash de idempotencia ya existe, devuelve «duplicado» (para el 409). Publica en Redis después del commit; si falla, sigue (el reconciliador repone, AUD-08) |
| `transicionar()` | Valida la matriz de estados del dominio y la justificación pública (ADR-038, con `trim`), actualiza y sella en la misma transacción |
| `corregir()` | Cambia un dato que ya existe (por ejemplo, el nombre público de un lugar) y sella el valor anterior, el nuevo y el motivo en la misma transacción. Hoy las semillas de corrección cambian datos sin sello (#1050; `seed-nodos-codase-alto-sierra.sql`, 19 cambios): la traza queda en git, no en la plataforma. El tipo de sello nuevo pasa por contrato (R9) |
| `seudonimo()` y `hashIdempotencia()` | Reproducen **exactamente** los formatos que ya usa cada dominio (hay variantes, completas y truncadas); las pruebas existentes lo verifican |
| `agregadoK()` | Devuelve la cifra o `insuficiente_datos` por debajo del mínimo de 5 (ADR-069) |
| `cobertura()` | Arma «N de M» con el escalón |

- **Mandato:** servidor, sin rutas nuevas.
- **Aceptación:** pruebas unitarias de cada función, incluidos el duplicado, el fallo del sello (no queda fila), el fallo de Redis (la respuesta igual sale) y la corrección con el valor anterior sellado.

### WP-1.2 Migración piloto al núcleo
- **Toca:** `routes/reportes.ts`, `routes/comercios.ts`, `routes/activos.ts`.
- **Regla:** comportamiento idéntico. Se reemplazan la función `sellar` local, los hashes sueltos y el rollback a mano por el núcleo.
- **Aceptación:** sus suites sin modificar y verdes; flujo vertical E2E verde; el PR informa cuántas líneas bajó cada archivo.

### WP-1.3 Migración por lotes
- **Toca:** el resto de los 30 archivos con `sellar` local, de a cinco por PR, agrupados por plano.
- **Aceptación final:** `grep -lE "function (sellar|sellarEvento)\b" apps/api/src/routes/*.ts | wc -l` da 0, y `createHash('sha256')` solo aparece dentro de `nucleo/` o con una excepción justificada en el PR.

### WP-1.4 Registro de módulos de la API
- **Toca:** `apps/api/src/app.ts` y un archivo nuevo con la tabla declarativa (prefijo, router, plano, capacidad).
- **Cambio:** `app.ts` monta en un bucle; la prueba de colisiones de WP-0.3 pasa a leer la tabla.
- **Opcional, con mandato de contrato:** `GET /api/plataforma/modulos`, de solo lectura, para que la web sepa qué módulos existen. Si se agrega, actualiza la openapi.
- **Aceptación:** mismas rutas montadas antes y después (snapshot de la lista de rutas en un test).

Con el ADR-088 ratificado (D-LR-1 a D-LR-4, 19-dic-2026), WP-1.5, WP-1.6 y WP-1.7 van después del piloto WP-1.2, en ese orden (`ESPECIFICACION_OLA3_EXPEDIENTE.md`, §2).

### WP-1.5 Vocabulario único de nodos (ADR-088, S2)
- **Toca:** `packages/contracts/src/` (archivo hoja nuevo con `SanJuanNodeSlugSchema`, importado por `comercios.ts`, `social.ts` y `curricular.ts`), y `NODOS_VALIDOS` (`routes/comercios.ts:52`) y `NODOS_SOCIALES` (`routes/cuidados.ts:771`) según lo que decida la DH en D-AR-12. Si D-AR-12 todavía no está decidida, esas dos listas quedan como están y solo se unifica el vocabulario.
- **Mandato:** contratos.
- **Aceptación:** no queda ningún `z.enum` de 3 nodos; los tests que afirmaban el comportamiento de 3 nodos se nombran en el PR.

### WP-1.6 Puntos de los lugares a la base (ADR-088, S1a)
- **Precondición:** D-LR-2, ratificada el 19-dic-2026.
- **Especificación:** `ESPECIFICACION_SLICE_UNA_SOLA_FUENTE.md`, sub-slice S1a. Incluye el renombre de la D-LR-4 («barrios-gsn» → «barrios y asentamientos (GEOSanJuan)»).

### WP-1.7 Vista de unidades territoriales (ADR-088, S3)
- **Toca:** migración con la vista `unidades_territoriales` (`nodos` ∪ `subnodos`, padre = `COALESCE(parent_key, nodo_key)`), estado de activación derivado en lectura y «N de M».
- **Precondición:** D-LR-3, ratificada el 19-dic-2026 (8 semanas seguidas con actividad orgánica y al menos un referente con aval). Definiciones operativas y casos límite: `ESPECIFICACION_OLA3_EXPEDIENTE.md`, §3 (decisiones D-O3-1 a D-O3-3).
- **Aceptación:** los invariantes de WP-0.3 siguen en 0 filas; pruebas de los casos límite del estado derivado; p95 de la lectura de los hijos de Rawson por debajo de 300 ms.

### WP-1.8 Capacidades por lugar (D-AR-5)
- **Objetivo:** que cada módulo sepa si está activo en un lugar, con qué mandato y desde cuándo. Generaliza `capacidades_asistente` (ADR-081) a todos los módulos.
- **Toca:** migración con una tabla de capacidades por lugar (módulo, unidad territorial, estado activo, pausado o inactivo, hash del mandato, motivo visible, desde), sellos de activación y pausa por el núcleo, y lectura pública `GET /api/plataforma/capacidades?lugar=<clave>`.
- **Regla:** sin fila, el módulo está inactivo en ese lugar. La herencia por escalón (activo en el departamento → activo en sus barrios, salvo pausa local) la decide la DH.
- **Mandato:** contrato y migración.
- **Aceptación:** pruebas de herencia y de pausa; el mandato nunca se guarda, solo su hash (patrón ADR-031 y ADR-044).

### WP-1.9 Limpieza
- Quitar de `vite.config.ts` los alias a `packages/domain` y `packages/events`, que no existen.
- Retirar lo del árbol `demo/` que no tenga importadores fuera de sus propias suites (ADR-040), verificado con un grafo de imports.
- Auditar el uso de la tabla `territorios` y de `/api/territorios`: la web valida la existencia de un nodo contra ese directorio. No se quita sin reemplazo (la vista de WP-1.7).

## 4. Olas 2 a 6 (se detallan en las próximas iteraciones)

| Paquete | Qué | Mandato | Aceptación principal |
|---|---|---|---|
| **Ola 2 — Carcasa y mapa** | | | |
| WP-2.1 | Router por tabla sobre hash, proveedores en la raíz, redirecciones de compatibilidad. Refactor puro con la navegación de la opción A | Frontend, M0 | Recorrido OP-R3 igual; todos los hashes actuales llegan a la misma pantalla |
| WP-2.2 | Pantallas en carpetas por plano y carga diferida por ruta | Frontend | `App.tsx` por debajo de 300 líneas; chunk de Inicio dentro del presupuesto |
| WP-2.3 | Catálogo fuera del bundle (S1c y S1d) con un hook de datos por recurso | Frontend | `grep -R "ALTAS_GSN_TANDA" apps/web/src` vacío; EV de peso antes y después |
| WP-2.4 | Laboratorio como entrada aparte (`lab.html`) | Frontend | El chunk principal no contiene código de `lab/` |
| WP-2.5 | Mapa diferido con Argenmap por defecto y Google opcional | Frontend; dependencia nueva solo con medición | Mapa sin clave; alternativa textual paginada |
| WP-2.6 | Presupuesto de peso en CI | Workflow (CODEOWNERS) | El CI falla si Inicio supera el número fijado |
| WP-2.7 | Entorno de desarrollo según D-AR-14 | Frontend y docs | Un solo modo por defecto, declarado |
| WP-2.9 | Mi cuenta (`#/mi`): mis reportes, residencia, exportar mis datos y apariencia (P-3) | Frontend | Lo de la cuenta que hoy está en Más queda en un solo lugar |
| WP-2.10 | Datos abiertos y fuentes (`#/datos`) (P-3) | Frontend | Cada fuente con su fecha y cómo se lee cada estado |
| WP-2.11 | Libro de sellos (`#/datos/auditoria`) (P-3) | Frontend | Integridad del registro y cobertura, sin datos personales |
| WP-2.12 | Bandeja de gestión (`#/gestion`): moderación con justificación pública, la cola M-B (P-3) | Frontend | Cada cambio con su justificación (ADR-038) |
| WP-2.13 | Ingestas (`#/gestion/fuentes`) (P-3) | Frontend | Procedencia de cada ingesta a la vista |
| WP-2.14 | Capacidades por lugar (`#/gestion/capacidades`), después del WP-1.8 (P-3) | Frontend | Activar o pausar con mandato y motivo visible |
| WP-2.15 | Más ordenado por planos (D-AR-7, opción A) (P-3) | Frontend | Cada plano con su entrada; nada se pierde de lo que hoy está en Más |
| **Ola 3 — El lugar como expediente** | | | |
| WP-3.1 | `GET /api/territorio`, `GET /api/territorio/{clave}`, hijos y búsqueda (composición de solo lectura que evoluciona el Atlas del ADR-084) | Contrato y servidor | Expediente de cualquier lugar de los 19 nodos con cobertura y vacíos honestos |
| WP-3.2 | Pantallas Mi lugar y Expediente (resumen, qué hay, quién lo cuida) con los componentes de honestidad, y en el Portal los 19 departamentos con su estado (P-2). Sin «qué se hace» ni «qué circula» hasta las olas 4 y 5 (P-4) | Frontend | WCAG 2.2 AA; sin cifras por debajo de 5 |
| WP-3.3 | Proyección de señales en el worker, lectura por lugar, pestaña «Qué pasa» y convergencia derivada | Servidor, contrato y frontend | Proyección reconciliable contra `events_raw` |
| WP-3.4 | Confirmaciones en el lugar: tabla genérica, endpoint, «¿Pasaste por ahí?», vista del moderador y devolución en Mi cuenta a quien reportó, corroboró o confirmó (P-5). Se parte en 3.4a, sin fotos, y 3.4b, fotos (D-O3-7) | Contrato, migración y frontend | Reglas del diseño del cierre del ciclo (3 vecinos, «observado», ubicación nunca guardada) |
| WP-3.5 | `GET /api/reportes/{id}` y la ruta del detalle de señal | Contrato y frontend | Detalle con historial y corroboraciones |
| WP-3.6 | Feed GeoReport v2 de solo lectura para Capital | Contrato y servidor | Valida contra la especificación; sin datos personales ni puntos protegidos |
| **Ola 4 — Planificación** | | | |
| WP-4.1 | Observaciones de relevamiento de la vertical 1 (paradas) sobre el núcleo, y `#/relevar/parada` | Contrato, migración y frontend | Ciclo de la vertical 1 del ADR-089 |
| WP-4.2 | Propuestas, respaldo de 3 vecinos del lugar y paquete integral | Ídem | D-PL-11 a 15 y D-PI-23 a 25 |
| WP-4.3 | Elevación por partes vía `pedidos` y seguimiento con sublíneas | Ídem | Silencio a los 30 días visible |
| WP-4.4 | Verticales siguientes (veredas, sombra, luminarias, espacios verdes) reutilizando 4.1 y 4.2 | Ídem | Una vertical por PR |
| **Ola 5 — Economía de proximidad** | | | |
| WP-5.1 | Alta de comercios en los 19 nodos, si D-AR-12 lo decide | Contrato | Alta en cualquier nodo |
| WP-5.2 | Atributos de valor local declarados | Contrato, migración y frontend | Estado «declarado» visible |
| WP-5.3 | Vitrina por lugar y `#/mercado`: el filtro por lugar usa la clave y la jerarquía de la unidad territorial (WP-3.1), no palabras sueltas, y la tarjeta muestra el nombre público que da la API | Frontend | Sin orden por métrica. Línea de base del 19-dic (revisión, §7 ter): 344 pares lugar-entrada que dependen de una palabra suelta, 43 lugares que ningún filtro alcanza y tarjetas con «Zona Sj …» |
| WP-5.4 | Oferta local declarada en señales y propuestas, y registro de oportunidad cuando no hay | Contrato y frontend | Orden alfabético, sin recomendación |
| WP-5.5 | Lecturas de circuito corto por lugar | Servidor y frontend | Siempre «N de M» |
| WP-5.6 | Capacidades sociales por lugar (M2 a M6) con mandato, y primeras pantallas de solo lectura (plan #964) | Contrato y frontend | Inactivo por defecto, declarado en pantalla |
| **Ola 6 — Inteligencia** | | | |
| WP-6.1 | Indicadores por escalón con mínimo de 5 y dato del nivel superior | Servidor | Rótulos correctos en casos límite |
| WP-6.2 | Asistente sobre los expedientes (índice RAG ampliado) | Servidor | Cita o abstención en el 100 % de las respuestas |
| WP-6.3 | Datos abiertos por lugar (GeoJSON y CSV con metadatos IDERA) | Servidor | Valida contra el esquema |
| WP-6.4 | Piloto LM3 opcional, fuera del producto | Investigación | Solo con consentimiento y agregado |

## 5. Plantilla de issue para cada paquete

```md
**Paquete:** WP-x.y — <título>
**ADR:** ADR-094 (D-AR-n) · **Ola:** n
**Mandato:** frontend puro | servidor | contrato | migración | solo pruebas | solo docs
**Toca:** <archivos o carpetas>
**No toca:** <lo explícitamente fuera>
**Aceptación:** <comandos y resultado esperado>
**Pantalla:** <ficha de pantalla de la especificación, o «sin cambio visible» y por qué>
**EV:** EV-xxx (se asigna al registrar)
**Riesgos:** <qué podría romperse y cómo se verifica que no>
```

## 6. Quién hace qué

| Rol | Hace |
|---|---|
| Dirección Humana | Ratifica por iteración, decide lo abierto, aplica `r9-ratificado` y los merges |
| agent-vibe | Implementa un paquete por PR, registra la EV, da conformidad técnica R12 a los ADR |
| Claude | Detalla las especificaciones de la ola siguiente, pre-audita los PR contra su paquete y mantiene la radiografía al día |

## 7. Cómo sigue el proceso iterativo

1. **Iteración A-1:** ratificada el 19-dic-2026 (#1054), con un agregado en la D-AR-6: la Ola 0 también admite cargas de datos con directiva de la DH y sin contrato nuevo.
2. **Ola 0:** hechos el WP-0.1 (#1041 y #1047), el WP-0.2 (#1045 y la medición de la EV-248), el WP-0.3 (#1042 y #1046) y el WP-0.4 (#1043); el WP-0.5, opcional, sin hacer; el WP-0.6, destrabado (mandato DH 19-dic-2026, Tanda 1 de `FICHA_RATIFICACION_DESTRABE_PANTALLAS.md`).
3. **Iteración A-2:** ratificada el 19-dic-2026 con precisiones (#1060). De la Ola 2 ya están el WP-2.4, el WP-2.6 (con el tope del CSS, #1066) y el WP-2.8 (con el arreglo del #1067).
4. **Iteración A-3:** economía, entorno y documentación (D-AR-12 a D-AR-15).
5. **Ola 1:** adelantada por la DH el 19-dic-2026, en el orden de `ESPECIFICACION_OLA1_NUCLEO.md` (autenticación, residencia y reportes, después del 31-ene). La Ola 2 y las siguientes, después de su iteración, un paquete por PR.
6. **Ola 3:** especificada el 19-dic-2026 en `ESPECIFICACION_OLA3_EXPEDIENTE.md`, con las respuestas P-0 a P-5 de la DH aplicadas y las decisiones D-O3-1 a D-O3-7 pendientes. Va después de la Ola 2.

## 8. Riesgos del plan

| Riesgo | Mitigación |
|---|---|
| La Ola 0 se estira y se come enero, que es de la alfa | WP-0.1 a WP-0.4 son chicos; WP-0.5 es opcional |
| El núcleo cambia formatos de hash o seudónimo sin querer | Pruebas existentes sin modificar; `seudonimo()` reproduce cada variante |
| El refactor de la carcasa rompe el recorrido de la alfa | WP-2.1 es refactor puro; el recorrido OP-R3 es criterio de aceptación |
| Se suman pantallas antes de que el núcleo exista | D-AR-2 (congelar superficie) |
| Las proyecciones divergen del libro de eventos | Reconciliador (AUD-08) e invariantes en CI |
