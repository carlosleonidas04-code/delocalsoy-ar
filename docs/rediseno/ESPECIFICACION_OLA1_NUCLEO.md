# Especificación de la Ola 1 — Núcleo

| | |
|---|---|
| Estado | PROPUESTO (iteración A-2). La A-1 del ADR-094 está ratificada; la DH adelantó la Ola 1 el 19-dic-2026 |
| Fecha | 19-dic-2026 |
| Base | `main @ 255f10b`, relevado leyendo el código |
| Autor | Claude (diseño y auditoría). Implementa agent-vibe, un paquete por PR; la DH ratifica cada PR con el resultado a la vista |
| Documentos hermanos | `PLAN_OLAS_REDISENO_VIBE.md` (§3), `ADR-094_ARQUITECTURA_PLATAFORMA_INTELIGENCIA_TERRITORIAL.md` (D-AR-2, D-AR-3, D-AR-5), `ADR-088_HIPERLOCALIDAD_RECURSIVA.md` |

## 0. Qué cambia con el adelanto

- La Ola 1 arranca ya, en un orden que no toca lo que prueba la alfa. Autenticación, residencia y reportes (`auth.ts`, `me.ts`, `reportes.ts`) se migran recién después del go/no-go del 31-ene.
- La validación del ancla (#1044) cambia comportamiento: va al final, como paquete propio (WP-1.10).
- WP-1.5, 1.6 y 1.7 siguen bloqueados: son slices del ADR-088 y esperan la D-LR-1 (y la D-LR-2 o la D-LR-3).
- La Ola 2 toca pantallas y navegación: necesita la A-2 ratificada y su propia decisión sobre la alfa.

## 1. Qué hay hoy

| Pieza | Estado en `main @ 255f10b` |
|---|---|
| Escritura de sellos | 44 archivos de rutas escriben en `events_raw`, con 58 escrituras: 30 por una función local (`sellar` o `sellarEvento`) y 28 sueltas |
| Formato del sello | Las 30 funciones locales son la misma en dos redacciones: `hash = sha256(tipo + '\|' + occurred_at.toISOString() + '\|' + JSON.stringify(payload))` en hexadecimal entero, `occurred_at = new Date()`, y después `xaddEventReference('events:raw', { event_id, type, hash, occurred_at })`. De las 28 sueltas, 17 usan el mismo formato; las demás usan un hash propio: de contenido sin fecha (sellos idempotentes, como en `portafolios.ts` y `pps.ts`), el que manda el cliente (`events.ts`) o el de chequeos del sistema (`health.ts`, `modeloFederado.ts`) |
| Transacciones | Ninguna ruta usa `prisma.$transaction`. El sello se escribe después de la fila del dominio; si falla, se deshace a mano: `acreditarORevertir` de `lib/acreditar.ts` (9 usos, todos en `mercado.ts`) y variantes sueltas en otros archivos, como `activos.ts` |
| Redis | `xaddEventReference` ya falla abierta: traga el error y devuelve `null` |
| Seudónimo | 40 archivos tienen su propia `function seudonimo…`, todas iguales: `sha256(usuarioId)` en hexadecimal, cortado a 32 caracteres, sin sal |
| Duplicados | 64 capturas de `P2002` repartidas en las rutas |
| Mínimo de 5 | `lib/kanon.ts` exporta `K_ANON_MINIMO = 5` y `aplicarKAnonimato`; cuidados, capacidades, hogares y oportunidades declaran su propio `GATE_K = 5` |
| Anti-PII | `detectaPII(texto)` en 36 archivos, sobre lo que escribe la persona |
| Estados | 9 matrices `TRANSICIONES…` locales en 6 archivos |

Dos propiedades que la Ola 1 conserva, y que conviene tener presentes:

1. El hash del sello lleva la fecha, así que no detecta reintentos; eso lo hace el hash de cada dominio.
2. El seudónimo es el mismo en todos los dominios. Eso permite comprobar «un vecino distinto» y, por lo mismo, enlaza la actividad de una persona entre planos.

Cambiar cualquiera de las dos pide su propio ADR.

## 2. WP-1.1 — El módulo núcleo

Carpeta nueva `apps/api/src/nucleo/`, con un `index.ts` que reexporta. Los imports relativos llevan `.js` (tsconfig de la API, lección del #1052). Ninguna ruta lo usa en este paquete.

### 2.1 Sello y hashes

```ts
// nucleo/hash.ts
export function hashSello(tipo: string, ocurrido: Date, payload: Record<string, unknown>): string;
// sha256(tipo + '|' + ocurrido.toISOString() + '|' + JSON.stringify(payload)), hex entero
export function hashContenido(texto: string): string; // sha256(texto), hex entero
export function seudonimo(usuarioId: string): string; // sha256(usuarioId), hex, .slice(0, 32)
```

`hashContenido` reemplaza al «hashIdempotencia» del plan: cada dominio sigue armando su texto exactamente como hoy. Si cambiara la composición, una alta repetida dejaría de detectarse como duplicada.

### 2.2 registrar()

```ts
// nucleo/registrar.ts
import type { Prisma } from '@delocalsoy/db';
export type Tx = Prisma.TransactionClient;

export interface Sello {
  tipo: string;
  payload: Record<string, unknown>;
  hash?: string;   // solo si la ruta ya usa un hash propio (de contenido, sin fecha); por defecto, hashSello()
  ocurrido?: Date; // por defecto, new Date()
}

export type Registro<T> =
  | { estado: 'creado'; fila: T; eventoId: string }
  | { estado: 'duplicado' };

export async function registrar<T>(o: {
  escribir: (tx: Tx) => Promise<T>;
  sello: (fila: T) => Sello;
}): Promise<Registro<T>>;
```

Qué hace, en orden:

1. Abre `prisma.$transaction(async (tx) => …, { timeout: 10_000 })`.
2. Llama a `escribir(tx)`. Un `P2002` (único violado) en la tabla del dominio o en `events_raw.hash` devuelve `{ estado: 'duplicado' }` y no deja nada escrito: la ruta responde 409, como hoy.
3. Arma el sello y lo escribe con `tx.events_raw.create`. Antes corre `detectaPII(JSON.stringify(payload))` en **modo aviso**: si detecta algo, no bloquea, y registra solo el tipo de sello y la categoría detectada, nunca el payload (como ya pide `lib/acreditar.ts`).
4. Después del commit, fuera de la transacción, publica con `xaddEventReference('events:raw', { event_id, type, hash, occurred_at })`, que ya falla abierta.
5. Cualquier otro error deshace todo y sube a la ruta, que responde como hoy.

Pasar del modo aviso al bloqueo es una decisión aparte de la DH, cuando todos los lotes estén migrados y sin avisos.

### 2.3 transicionar()

```ts
export async function transicionar<E extends string, T>(o: {
  matriz: Readonly<Record<E, readonly E[]>>;
  desde: E;
  hacia: E;
  actualizar: (tx: Tx) => Promise<T>;
  sello: (fila: T) => Sello;
}): Promise<{ estado: 'hecho'; fila: T; eventoId: string } | { estado: 'transicion_invalida' }>;
```

- Usa la misma transacción y el mismo sello que `registrar()`.
- No vuelve a validar la justificación: la valida el contrato, como hoy. El `trim` es el WP-0.5.

### 2.4 corregir()

```ts
export async function corregir<T>(o: {
  entidad: string;      // por ejemplo, 'subnodo'
  id: string;
  campo: string;
  valorAnterior: unknown;
  valorNuevo: unknown;
  motivo: string;       // público (ADR-038)
  actualizar: (tx: Tx) => Promise<T>;
}): Promise<{ estado: 'hecho'; fila: T; eventoId: string }>;
// sello: tipo `${entidad}.corregido`, payload { id, campo, valor_anterior, valor_nuevo, motivo }
```

- El tipo de sello nuevo entra a la matriz de sellos: es contrato (R9).
- Las semillas de corrección pueden dejar el mismo sello con un hash fijo, siguiendo el patrón de `seed-subnodo-<clave>` (por ejemplo, `seed-correccion-<clave>-<campo>-<fecha>`).

### 2.5 Mínimo de 5 y cobertura

```ts
export { K_ANON_MINIMO, aplicarKAnonimato as agregadoK } from '../lib/kanon.js';
export function cobertura(n: number, m: number, escalon: string): {
  n: number; m: number; escalon: string; texto: string; // texto: `${n} de ${m} ${escalon}`
};
```

`cobertura()` es solo para lo nuevo: las respuestas que ya existen no cambian de forma en la Ola 1.

### 2.6 Aceptación del WP-1.1

- Pruebas contra una base efímera (patrón de `invariantes-territoriales.test.ts`): alta creada; duplicado por `P2002` en el dominio y en el sello; sello que falla, sin fila que quede; Redis caído, con la respuesta que sale igual; PII en modo aviso, que no bloquea ni escribe el payload en la salida.
- Compatibilidad: `hashSello` da el mismo valor que la función local de `activos.ts` y la de `alertas.ts` para el mismo tipo, fecha y payload, y `seudonimo` da el mismo valor que las funciones locales para tres ids de ejemplo.
- Ninguna ruta importa `nucleo/`.
- Antes del piloto, probar una transacción interactiva en el entorno donde corre la API. Es la primera vez que la API usa `$transaction`; si hay un pooler de conexiones, conviene confirmar que la soporta y con qué tiempo máximo.

## 3. WP-1.2 y WP-1.3 — Migración en orden seguro para la alfa

Regla por archivo: la función local de sello, la de seudónimo y los `createHash` sueltos pasan al núcleo; las suites quedan sin modificar y en verde; el flujo vertical sigue en verde; el PR declara cuántas líneas bajó cada archivo y que los hashes son idénticos.

| Paquete | Archivos | Nota |
|---|---|---|
| Piloto (WP-1.2) | `activos`, `comercios`, `alertas` | Cubre las dos redacciones de la función local, un alta anidada (`comercios`) y un deshacer a mano (`activos`). No toca la alfa. Reemplaza al piloto del plan, que incluía `reportes`. `acreditarORevertir` vive solo en `mercado.ts`, que va en el lote 4 |
| Lote 1 · Territorio | `patrimonio`, `fuentes`, `curricular`, `salud`, `convenios` | |
| Lote 2 · Territorio y Red | `comunicacion`, `referentes`, `mediadores`, `actoresSociales`, `referenciasExternas` | |
| Lote 3 · Red y Economía | `conexiones`, `hogares`, `cuidados`, `reciprocidad`, `destrezas` | |
| Lote 4 · Economía | `capacidades`, `apoyoLaboral`, `tallerTransito`, `voluntariado`, `mercado` | |
| Lote 5 · Economía y Decisión | `productos`, `oportunidades`, `participacion`, `comision`, `pedidos` | |
| Lote 6 · Decisión y Señal | `practicas`, `pps`, `portafolios`, `fichasValoracion`, `visibilizacion` | |
| Lote 7 · Conocimiento | `indiceAcogida`, `asistente`, `fuentesAutorizadas`, `respuestas`, `lecturaFacil` | El asistente está detrás de «Preguntar»: no es tarea de la alfa, pero se ve. Verificar la pantalla |
| Lote alfa | `auth`, `me`, `reportes` | Después del 31-ene. Antes de fusionar, recorrer las cuatro tareas de la alfa en un celular |
| Sistema | `events`, `health`, `modeloFederado` | No se migran: el primero es el ingreso crudo de eventos y los otros dos sellan chequeos del sistema. Se revisan al final |

La asignación a planos es tentativa: Vibe puede mover un archivo de lote si al leerlo encuentra dependencias.

Aceptación final de la migración: `grep -lE "function (sellar|sellarEvento|seudonimo)\w*\(" apps/api/src/routes/*.ts | wc -l` da 0, y `createHash('sha256')` solo aparece en `nucleo/` o con una excepción declarada (los tres archivos de sistema).

## 4. WP-1.4 — Registro de módulos

- Archivo nuevo `apps/api/src/modulos.ts` con la tabla `{ prefijo, router, plano, modulo }` de los 54 montajes de `app.ts`, en el mismo orden. Incluye los casos especiales: `productos`, `fuentes` y `alertas`, montados en `/api` (cada router declara su subprefijo), y `/api/health/detailed`.
- `app.ts` monta en un bucle; `rutas-colision.test.ts` lee la tabla.
- Aceptación: la lista de rutas (método y camino) queda idéntica antes y después, fijada en una prueba.
- Opcional, con contrato: `GET /api/plataforma/modulos`.

## 5. WP-1.8 — Activación de módulos por lugar

- Tabla nueva `activaciones_modulo`: `modulo`, `clave_lugar` (nodo o subnodo), `estado` (`activo` o `pausado`), `mandato_hash`, `motivo_publico`, `desde` y `hasta` opcional. Sin fila, el módulo está inactivo en ese lugar. El nombre evita confundirla con `capacidad_perfiles` (M5) y con `capacidades_asistente` (ADR-081).
- Activar o pausar pasa por `registrar()`, con sellos `modulo.activado` y `modulo.pausado`.
- Lectura pública: `GET /api/plataforma/modulos?lugar=<clave>`, que une este paquete con el WP-1.4.
- `capacidades_asistente` queda como está; unificarla se decide después.
- La herencia por escalón (D-AR-5) sigue abierta: hasta que la DH decida, la activación vale solo para la clave exacta.
- Mostrar lo activo en la navegación es de la Ola 2 o la 3, no de este paquete.

## 6. WP-1.9 limpieza y WP-1.10 validación del ancla

- **WP-1.9:** quitar de `vite.config.ts` los alias a `packages/domain` y `packages/events`, que no existen; retirar de `demo/` lo que no tenga importadores fuera de sus suites (con un grafo de imports); auditar `territorios` y `/api/territorios` sin quitarlos.
- **WP-1.10 (nuevo, después del lote alfa):** `registrar()` recibe `ancla?: { nodo_key: string; subnodo_key?: string | null }` y valida que el nodo exista, que el subnodo exista con el mismo nodo (I-2) y que su clave empiece con `sj_<nodo_key>_` (I-7). El código de respuesta sigue el patrón de `comercios` (404 para un nodo inexistente) y queda en el contrato. En el mismo PR se corrigen los fixtures de las 8 tablas que hoy tienen claves huérfanas (#1044).

## 7. Lo que sigue bloqueado

| Paquete | Espera |
|---|---|
| WP-1.5 Vocabulario único de nodos (ADR-088, S2) | D-LR-1 |
| WP-1.6 Puntos de los lugares a la base (S1a) | D-LR-1 y D-LR-2 |
| WP-1.7 Vista de unidades territoriales (S3) | D-LR-1 y D-LR-3 |

## 8. Orden

1. WP-1.1 y WP-1.9, ya y en paralelo.
2. Piloto (WP-1.2).
3. WP-1.4.
4. Lotes 1 a 7, uno por PR.
5. WP-1.8.
6. Después del 31-ene: lote alfa y WP-1.10.

Cada paquete es un PR, y la DH lo ratifica viendo el resultado.

## 9. Texto de arranque para Vibe (WP-1.1)

```
Trabajás SOLO sobre el WP-1.1 de docs/rediseno/ESPECIFICACION_OLA1_NUCLEO.md (§2): la carpeta apps/api/src/nucleo/ con hashSello, hashContenido, seudonimo, registrar, transicionar, corregir, agregadoK y cobertura, más sus pruebas.
Reglas:
1. Ninguna ruta importa nucleo/ en este PR.
2. Los hashes y el seudónimo reproducen exactamente los de hoy; las pruebas de compatibilidad lo demuestran.
3. PII en modo aviso: no bloquea y nunca escribe el payload en la salida.
4. Antes de abrir el PR, probá una transacción interactiva en el entorno donde corre la API e informá el resultado.
5. El PR declara agente, paquete, mandato (servidor, sin rutas nuevas) y EV, y espera mi veredicto con el resultado a la vista.
```
