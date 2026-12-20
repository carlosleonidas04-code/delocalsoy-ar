# Especificación de la Ola 2 — Carcasa y mapa

| | |
|---|---|
| Estado | PROPUESTO (iteración A-2). Pide D-AR-7 a D-AR-10 ratificadas |
| Fecha | 19-dic-2026 |
| Base | `main @ 255f10b`: lectura del código, build de producción y Lighthouse en el entorno del veedor |
| Autor | Claude (diseño y auditoría). Implementa agent-vibe, un paquete por PR; la DH ratifica cada PR con el resultado a la vista |
| Regla de ventana | Levantada para las pantallas pospuestas por el destrabe DH 19-dic-2026 (D-DST-1 y D-DST-2): se montan desde ahora, en el orden de tandas de `FICHA_RATIFICACION_DESTRABE_PANTALLAS.md` §3, un paquete por PR, cada una con su ficha de pantalla y sus capturas a 390 px. No se levantan las dependencias técnicas ni las decisiones abiertas de cada paquete, el tope de peso ni el veredicto de la DH por PR (nota del ADR-094 en `docs/DECISIONES.md`) |
| Pantallas (regla del 19-dic) | Cada paquete con cambio visible trae su ficha de pantalla antes de montarse. Las de esta ola están pendientes: lista en `INVENTARIO_PANTALLAS_PRE_OLA3.md` §7 B, más las de WP-2.9 a WP-2.15 (P-3) |

## 1. Qué hay hoy

| Pieza | Estado en `main @ 255f10b` |
|---|---|
| Rutas | El hash se interpreta en cuatro lugares: `lib/navegacionIA.ts` (destinos de la barra y fichas, con parseo estricto), `App.tsx` (`rutaTerritorialDesdeHash` para `#nodo/:clave/:sub`, y `#lab` y `#demo` aparte), `ComerciosPanel.tsx` (`#comercio/:id`) y `PatrimonioPublicoPanel.tsx` (`#lugar/:id`). `App.tsx` tiene 2.050 líneas y cuatro escuchas de `hashchange` |
| Carga diferida | `App.tsx` ya tiene 56 `import()`: los 22 módulos del laboratorio y varios paneles. Quedan 27 componentes importados de forma fija, y 61 componentes viajan en el chunk principal |
| Chunk principal | 1.829 KB minificado y 372 KB con gzip -9 (Vite informa unos 383 KB con su nivel por defecto). Reparto: catálogo de lugares 748 KB (41 %), componentes 442 KB (24 %), resto de `lib/` 259 KB (14 %), react-dom 130 KB y zod 98 KB |
| Lo que puede salir del chunk principal | El catálogo (748 KB; unos 80 KB con gzip); los componentes A1 a A4 y la lógica del comerciante (unos 135 KB), que solo importa `ArtefactosRoot`, montado en Más (la lógica de A1, A3 y A4 se queda: la usan Inicio, Reportar, Preguntar y `montajePlataforma`); la exportación a Google Drive (unos 17 KB) |
| Gráficos | recharts ya va en un chunk aparte (391 KB; 107 KB con gzip) |
| Laboratorio | 28 archivos (840 KB de fuente) en `src/lab/`, con carga diferida pero adentro del producto (`#lab`) |
| Sesión | Un solo `SesionProvider`, en `App.tsx` (arreglado el 18-dic) |
| Mapa | `@vis.gl/react-google-maps` con `VITE_GOOGLE_MAPS_API_KEY`, en `TerritoriosMap.tsx` y `ReportarDestino.tsx`. **La tarea 2 de la alfa (reportar con ubicación) usa este mapa** |
| Catálogo y alfa | Lo importan, entre otros, `IngresarCuenta.tsx` y `lib/miCuenta.ts`: la tarea 1 de la alfa (crear cuenta y residencia) depende de él |
| Tipografías | `index.html` carga una hoja de estilos de `fonts.googleapis.com` (Fraunces, Inter y otras) que frena el primer dibujo: cada visita espera a Google antes de mostrar texto y le manda la IP de quien entra |

### Medición (cierra la parte pendiente del WP-0.2)

| Pantalla | Puntaje | Primer contenido (FCP) | Contenido principal (LCP) | Bloqueo total (TBT) | Saltos (CLS) |
|---|---|---|---|---|---|
| Inicio | 79 | 3,1 s | 3,6 s | 262 ms | 0 |
| Mapa | 85 | 3,1 s | 3,6 s | 63 ms | 0,006 |
| Reportar | 80 | 3,1 s | 3,5 s | 246 ms | 0,038 |

Condiciones: Lighthouse 12.2.1 en modo celular con limitación simulada (4G lenta, CPU ×4), mediana de tres corridas, sobre `vite preview` del build de producción, sin API y con las tipografías de Google bloqueadas en mi entorno. En un celular real esas tipografías suman un viaje más a Google, así que el tiempo real probablemente sea peor. Las tres pantallas transfieren 374 KB de JavaScript: el mismo chunk.

## 2. Paquetes

### Antes del 31-ene (no cambian lo que ve la persona)

**WP-2.6 Presupuesto de peso en CI.**
- Un control de CI que mide con gzip -9 el chunk de entrada y falla si supera el tope.
- Topes escalonados: 380 KB ya (que no crezca), 300 KB cuando el catálogo salga del chunk, 220 KB con la carga diferida por pantalla y 170 KB como meta.
- Toca un workflow: lleva `r9-ratificado`. Aceptación: el control pasa en `main` y falla con un chunk inflado a propósito.

**WP-2.8 (nuevo) Tipografías servidas desde el propio sitio.**
- Las mismas familias y pesos, como archivos del sitio (por ejemplo, paquetes `@fontsource`), con `font-display: swap`.
- Es un arreglo de hallazgo (rendimiento y privacidad), compatible con la Ola 0. La dependencia nueva va con medición en una EV.
- Aceptación: ninguna petición a `fonts.googleapis.com` ni `fonts.gstatic.com`; capturas iguales en modo claro y oscuro en Inicio, Mapa y Reportar.

**WP-2.4 Laboratorio aparte.**
- `lab.html` como segunda entrada de Vite; `#lab` lleva a `lab.html`.
- La alfa no usa el laboratorio.
- Aceptación: el chunk principal no contiene código de `src/lab/`.

### Carcasa y mapa, destrabadas (tocan pantallas de la alfa)

**WP-2.1 Router por tabla sobre hash.** Refactor puro: los hashes de hoy llevan a las mismas pantallas.

```ts
// apps/web/src/rutas.ts
export interface Ruta {
  id: 'inicio' | 'mapa' | 'reportar' | 'preguntar' | 'mas' | 'portal'
    | 'nodo' | 'subnodo' | 'comercio' | 'lugar' | 'lab' | 'demo';
  patron: RegExp;                                   // estricto, como hoy
  destino: DestinoIA;                               // qué destino de la barra queda marcado
  parametros?: (m: RegExpMatchArray) => Record<string, string>;
  pantalla: () => Promise<{ default: React.ComponentType<Record<string, string>> }>;
}
export const RUTAS: readonly Ruta[];
export function resolverRuta(hash: string): { ruta: Ruta; parametros: Record<string, string> } | null;
// null = hash no reconocido: la pantalla no cambia (R15)
```

| Hash de hoy | Ruta | Destino marcado |
|---|---|---|
| `''`, `#`, `#inicio` | inicio | Inicio |
| `#mapa`, `#preguntar`, `#mas`, `#portal` | el mismo nombre | el mismo |
| `#reportar` | reportar | ninguno (acción primaria) |
| `#nodo/:clave` | nodo | Mapa |
| `#nodo/:clave/:sub` | subnodo | Mapa |
| `#comercio/:id` | comercio | Más |
| `#lugar/:id` | lugar | Portal |
| `#lab` | lab (o `lab.html` después del WP-2.4) | ninguno |
| `#demo` | demo | ninguno |

- Una sola escucha de `hashchange`; `ComerciosPanel` y `PatrimonioPublicoPanel` reciben el id por parámetro en lugar de leer el hash.
- Aceptación: una prueba recorre la tabla y comprueba que cada hash de hoy abre la misma pantalla, y que `#nodo/:clave/:sub` abre siempre el Mapa (hoy, desde un enlace, abre Inicio: H-2 del inventario de pantallas, que corrige el WP-0.6); el recorrido de las tareas de la alfa sale igual.

**WP-2.2 Carga diferida por pantalla.**
- Primero `ArtefactosRoot` (con A1 a A4) y la exportación a Drive; después el resto de las pantallas, por plano.
- Mientras carga, un texto llano («Cargando…»), nunca una pantalla vacía. El límite de espera va dentro del área de contenido: la cabecera y la barra quedan a la vista. Hoy el único límite está en la raíz y no muestra nada (H-1 del inventario).
- Aceptación: `App.tsx` por debajo de 300 líneas; el chunk de entrada dentro del tope del WP-2.6.

**WP-2.3a Catálogo en un chunk diferido.**
- Mismo contenido, cargado con `import()` solo por las pantallas que lo usan.
- Aceptación: el tope de 300 KB del WP-2.6 se cumple; crear cuenta y elegir residencia funcionan igual con 4G lenta.

**WP-2.5 Mapa con Argenmap por defecto.**
- Teselas del IGN sin clave; Google Maps queda como opción; la biblioteca (Leaflet o MapLibre) se elige con medición en una EV.
- Se monta en la Tanda 2 del destrabe (después del WP-2.2 y del WP-2.16) y se fusiona al pasar revisión, con capturas antes y después y el recorrido de la tarea 2 a la vista (D-DST-3; antes iba después del 31-ene porque Reportar usa el mapa).
- Aceptación: el mapa anda sin clave; la alternativa textual queda paginada por lugar (corrección del 19-dic: hoy no está paginada, `TerritoriosMap.tsx` lista todo; paginarla es un cambio visible y lleva ficha); elegir un punto público al reportar funciona igual.
- La comparación federada queda en el Mapa por decisión de la DH (P-1). Su ficha va con este paquete: sin comparar ni ordenar lugares (ADR-036) y sin los textos de ingeniería de hoy («Demo Base + PostGIS + R5-UI»).

### Pantallas que faltaban, destrabadas (P-3, DH 19-dic-2026)

Las seis rutas que el mapa de rutas ponía en la Ola 2 y el Más por planos. Son pantallas nuevas, destrabadas por el mandato DH 19-dic-2026: se montan una por PR en el orden de tandas de `FICHA_RATIFICACION_DESTRABE_PANTALLAS.md` §3, cada una con su ficha; las que tocan las tareas de la alfa (WP-2.9 y WP-2.15) van al final de la Tanda 3 y se fusionan al pasar revisión (D-DST-2 y D-DST-3).

| Paquete | Pantalla | Lee | Depende de |
|---|---|---|---|
| WP-2.9 | Mi cuenta (`#/mi`): mis reportes, residencia, exportar mis datos y apariencia | `GET /api/reportes/mios`, `GET /api/me/export`, `GET /api/auth/me`, `PUT /api/me/residencia` | WP-2.1 |
| WP-2.10 | Datos abiertos y fuentes (`#/datos`) | `GET /api/fuentes`, `GET /api/ingestas`, `GET /api/evidencias` | WP-2.1 |
| WP-2.11 | Libro de sellos (`#/datos/auditoria`) | `GET /api/sellos`, `GET /api/sellos/tipos` | WP-2.10 |
| WP-2.12 | Bandeja de gestión (`#/gestion`): moderación con justificación pública, la cola M-B | Los `PATCH …/estado` que ya existen | WP-2.1 |
| WP-2.13 | Ingestas (`#/gestion/fuentes`) | `GET /api/ingestas` | WP-2.12 |
| WP-2.14 | Capacidades por lugar (`#/gestion/capacidades`) | La lectura de capacidades del WP-1.8 (todavía no existe) | WP-1.8 y WP-2.12 |
| WP-2.15 | Más ordenado por planos (D-AR-7, opción A). El recorrido de la vitrina queda en Más (P-1) | Lo que hoy monta Más | WP-2.9, que se lleva lo de la cuenta |

### Bloqueados

| Paquete | Espera |
|---|---|
| WP-2.3b Catálogo leído de la API (S1c y S1d del ADR-088) | El WP-1.6 (S1a). La D-LR-1 y la D-LR-2 ya están ratificadas (19-dic-2026) |
| WP-2.7 Entorno de desarrollo | D-AR-14 (iteración A-3) |

## 3. Orden

1. Antes del 31-ene, en paralelo: WP-2.6, WP-2.8 y WP-2.4. Hechos: #1061 y el tope del CSS (#1066), #1063 con el arreglo del #1067, y #1062.
2. Destrabadas (mandato DH 19-dic-2026): WP-2.1, WP-2.2, WP-2.3a, WP-2.16 y WP-2.5, en ese orden (Tanda 2); después, WP-2.10, WP-2.11, WP-2.12, WP-2.13, WP-2.9 y WP-2.15 (Tanda 3), cada uno con su ficha.
3. Cuando esté el WP-1.6: WP-2.3b. Cuando la DH ratifique la D-AR-14: WP-2.7.
