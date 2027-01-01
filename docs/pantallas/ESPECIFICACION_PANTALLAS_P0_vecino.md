# Pantallas P0 del recorrido vecino — especificación de handoff para agent-vibe

Fecha original: 2026-12-08 · Revisión: 2026-12-10 (sesión 1 del acople Claude, docs-only) · Autor: Claude (rol de diseño/auditoría) · Estado: PROPUESTA para ratificación de la DH (aterriza en docs/pantallas/; nada de esto toca código).
Prototipo navegable: lienzo «DELocalSoy.AR — Pantallas P0 del recorrido vecino» (6 pantallas, 390×844, tokens reales del repo).

> PROPUESTO el 1-ene-2027, vale con la firma de la DH: la barra pasa a ser Mi lugar · Mapa · Reportar · Mercado · Más; Portal y Preguntar van en «Más» (`FICHA_BARRA_INFERIOR_Y_MAS.md`).

## 1. Alcance (y lo que queda afuera)
- Sirve a la épica OPERATIVA #724 y a OP-R3 #729 (go/no-go 30/12): las tres tareas de la alfa interna — (1) crear cuenta y declarar residencia, (2) reportar con ubicación, (3) ver el estado del reporte.
- Son SOLO front: 0 rutas nuevas, openapi intacta, 0 dependencias nuevas.
- Afuera en diciembre: módulos M3–M5 de la Plataforma Social (reciprocidad, cuidados, capacidades, taller de tránsito, empleo con apoyo, destrezas) y las ~26 rutas sin pantalla que #724 ya declaró «administración, detalle o nace vacío».

## 2. Alineación con el repo (lo que se reutiliza, no se reinventa)
- Tokens: apps/web/src/styles/tokens.css (canónico desde RFC-058); design/tokens.css es re-export. Estilos SOLO con var(--…); nada de hex sueltos en el código real (el prototipo usa los valores equivalentes).
- **Navegación (vigente tras #950):** barra de 5 pares — Inicio · Mapa · Preguntar · Más · Portal — con **Reportar como ACCION_PRIMARIA de TopBarHeader** (aria-current, parseo estricto de #reportar/#portal/#lab). Veredicto DH 11/12: Portal es el 5.º par. Links de hash con aria-current, NO role=tab (decisión REF-R1). Lógica en lib/navegacionIA.ts + NavDestinos.
- Lógica: ReportarDestino.tsx (wizard de 3 pasos), lib/artefactoA1.ts (crearReporte, corroborar, ReporteMio/transiciones), lib/sesion.ts + SesionProvider (register → login → /me), lib/miCuenta.ts (residencia).
- Reglas vivas que NO se tocan: M0 (App.tsx solo con orden expresa), R5/R15 (nada simulado, errores visibles; «sin dato» se dice «sin dato», nunca se muestra como cero), ADR-036/Ley 25.326 (punto público, jamás domicilio ni email expuesto), ADR-039 (corroborar ≠ duplicar), ADR-027 (consentimiento nunca pre-marcado), dominio visual de agent-google (ADR-034): este documento no cambia tokens.
- Criterio rector de OP-R1: un extraño no ve ninguna sigla de ingeniería (el grep de CI sigue verde).

## 3. Pantallas
| # | Pantalla | Dónde vive | Hoy | Propuesta (front-only) |
|---|---|---|---|---|
| 1 | Qué pasó | #reportar, paso 1 | categoría en texto libre | chips de categoría (las del nodo: tipo CategoriaNodo ya existe) + «Otro»; descripción con aviso anti-PII |
| 2 | Dónde | #reportar, paso 2 | lat/lng escritas a mano | pin en mapa + «usar mi ubicación»; lat/lng pasan a «Avanzado». Verificar qué mapa ya usa TerritoriosMap (ADR-037: capa visual, nunca registro); sin dependencias nuevas |
| 3 | Revisar | #reportar, paso 3 | pide sesión recién al enviar y termina en callejón | CTA «Crear cuenta y enviar» que abre la pantalla 4 conservando el borrador en estado local (sin persistir PII); parecidos con «Sí, me sumo» (cliente.corroborar ya existe) y «No, es otro» |
| 4 | Crear cuenta | desde 3 | alta en la barra de sesión de Más + MiCuenta con «cargar subnodos» y selects con claves | UNA pantalla que encadena POST /api/auth/register → /login → PUT residencia; los subnodos se cargan al elegir nodo y se muestran por nombre, sin claves; error 409 → «Ya tengo cuenta» |
| 5 | Mi reporte | tras enviar | solo «reporte {id} recibido» | vista de estado en lenguaje de vecino con línea de tiempo (usa ReporteMio.transiciones); sin moderador_hash |
| 6 | Mis reportes | #reportar, enlace «Mis reportes» | enterrado en el panel A1 de Más, con botón «cargar mis reportes» y textos técnicos | lista de tarjetas con estado + última justificación entre comillas; carga al entrar |

## 4. Vocabulario de estados (texto + glifo + color; el color nunca es la única señal)
| API | Texto | Glifo | Token |
|---|---|---|---|
| received | Recibido | ●○○○ | --state-publicado |
| evaluating | En evaluación | ●●○○ | --state-pendiente |
| in_progress | En gestión | ●●●○ | --state-en-revision |
| resolved | Resuelto | ●●●● | --state-verificado |
| descartado | No corresponde | ✕ | --state-rechazado |
Los glifos son decorativos (aria-hidden); el texto lleva el significado. «No corresponde» siempre muestra la justificación del moderador.

## 5. Aceptación
- WCAG 2.2 AA: contrastes medidos con la fórmula WCAG — texto tenue #9A9283 6,38:1 sobre fondo y 5,94:1 sobre tarjeta; borde fuerte #7A715F 4,08:1 / 3,80:1 (≥3 para componentes); texto oscuro sobre botón dorado 12,6:1; colores de estado sobre su tinte 5,4–8,7:1.
- Touch ≥ 44 px, texto ≥ 0,875 rem, foco visible 3 px, aria-live (status/alert) en avisos y errores, prefers-reduced-motion, lang="es-AR".
- Errores sin eco del valor ingresado (patrón OP-R2). Anti-PII: el aviso de la pantalla 1 coincide con el bloqueo real de «@».
- Criterio OP-R3: al menos 2 de 3 personas completan cada tarea sin ayuda; 0 «bloquea» abiertos al 30/12.

## 6. Riesgos a verificar en la ronda OP-R3 (NO verificados por mí)
1. lib/sesion.ts comenta «JWT 15 min» y quienSoy() borra el token ante 401: una persona lenta podría perder la sesión a mitad del flujo. Probar con el celular.
2. Techo del ciudadano 10 req/min (RATE_LIMIT_POR_ROL): bandeja + reintentos + alta + corroborar podrían rozarlo.
3. **Barra de 5 pares en 390 px:** medir en el celular real (Android de gama media) que cada par conserve texto ≥ 14 px y objetivo táctil ≥ 44 px, en especial «Preguntar», y que la acción primaria Reportar no tape ni desplace a ningún par. Los prototipos son referencia visual; la medición válida es la del dispositivo.
4. Los subnodos del prototipo son ejemplos: solo «Av. de los Ríos» (piloto de Caucete) viene de los documentos; los reales salen de la API.
5. El alta ciudadana no tiene consentimiento en el contrato (solo el visitante); confirmar con la DH si hace falta.

## 7. Decisiones pendientes de la DH
- ¿«Mis reportes» dentro de Reportar (propuesto) o en Más?
- Orden sugerido de slices: FRONT-1 pantallas 1–4 (reportar con cuenta en línea); FRONT-2 pantallas 5–6 (estado). Cada uno con su issue y su EV.
- Participantes de OP-R3 (#729): se registran solo como P1 (Iglesia), P2 (Caucete) y P3 (Capital); nunca por nombre.

## 8. Protocolo
Claude diseña, construye bajo mandato por sesión y reporta; Vibe orquesta y audita; la DH ratifica. Este documento aterriza por push por poder (#902).
