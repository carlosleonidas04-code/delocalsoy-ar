# Especificación de pantallas sociales M4 Cuidados, M3 Banco de tiempo, M5 Fortalezas (diseño)

Estado: SOLO DISEÑO. Fecha original 2026-12-08 · Revisión 2026-12-10 (sesión 1 del acople Claude, docs-only). Implementación posterior al go/no-go del 30/12 (OPERATIVA #724). No toca App.tsx, no agrega dependencias, no cambia openapi.
Canvas: 6 pantallas de 390×844, tokens "noche andina" (mismos que el lote P0).

**Actualización, 23-dic-2026:** la DH aprobó las pantallas. Los textos exactos y el comportamiento están en `FICHAS_PANTALLAS_CUIDADOS_Y_HORAS.md`; donde difieren, vale esa ficha. Este documento conserva las decisiones de origen y los contratos.

> PROPUESTO el 1-ene-2027, vale con la firma de la DH: la barra pasa a ser Mi lugar · Mapa · Reportar · Mercado · Más; Portal y Preguntar van en «Más» (`FICHA_BARRA_INFERIOR_Y_MAS.md`).

## Navegación (vinculante, tras #950 y veredicto DH 11/12)
- Las pantallas sociales **no tienen barra propia**. Se llega a ellas desde las entradas **Sociales (Cuidados, Horas, Fortalezas)** de la pantalla «Más».
- La carcasa es la vigente: barra de 5 pares (Inicio · Mapa · Preguntar · Más · Portal) con Reportar como acción primaria de TopBarHeader. Dentro de las pantallas sociales el par activo es «Más».
- Los enlaces internos de los tableros que hoy quedan como «#» se resuelven a las rutas de hash de cada pantalla al implementarlas.

## Pantallas y contratos

| # | Pantalla | Endpoints (hoy) | Reglas |
|---|---|---|---|
| 1 | Cuidados · Inicio | GET /api/cuidados/ofertas (público, orden cronológico) | R5/ADR-036 sin ranking; estados activa/saturada/pausada DECLARADOS por la organización |
| 2 | Pedir apoyo | POST /api/cuidados/demandas | consentimiento_confirmado NUNCA premarcado (ADR-027, CDPD art.12); anti-PII por patrón; sin diagnóstico (ADR-051); agregado solo con al menos 5 personas |
| 3 | Vínculo | POST /vinculos, /vinculos/:id/aceptacion, /evaluacion | doble aceptación de OTRA parte (409 si es la misma); revisión a 30 días |
| 4 | Mis horas | GET /api/reciprocidad/saldos/mi-saldo, /acreditaciones/mias, /gastos/mias | saldo derivado del ledger; tope 200 h; rechazos visibles con motivo (R15: lo que no hay se dice, no se oculta) |
| 5 | Usar mis horas | GET /sumideros, POST /gastos | doble aceptación bilateral; sumidero agotado se declara; horas 1–24; sin conversión a dinero (ADR-054) |
| 6 | Mis fortalezas | contratos de destrezas/fortalezas (FORTALEZAS, DestrezaIntercambioAlta) | strengths-first; modalidad presencial/remota/mixta |

## Huecos que Vibe debe resolver antes de implementar
1. Las demandas NO tienen GET individual ni "mis demandas": la pantalla 3 necesita un endpoint propio o parte de GET /vinculos para el titular (no existe hoy). Decisión DH.
2. POST /vinculos exige oferta_id y demanda_id; la pantalla 1 solo lista ofertas. Falta definir cómo la persona elige oferta al pedir (propuesta: oferta elegida en pantalla 1 → pantalla 2).
3. POST /gastos exige contraparte_id (id de usuario, no sumidero). Falta mapear sumidero→contraparte; sin eso la pantalla 5 no se puede cerrar.
4. Acreditaciones hoy solo se emiten contra cuidado_vinculo activo (mutual_credit=false): las demás actividades se rechazan con motivo. La UI debe mostrarlo, no esconderlo.
5. El listado de 10 categorías de apoyo y de fortalezas está abreviado en el diseño ("Ver las 10 opciones"): usar los enums de social.ts con etiquetas en lenguaje llano, sin nombres de campo.
6. Confirmar con la DH el tope mensual de transferencia familiar (default 20 h) y si se expone en pantalla.

## Criterios de aceptación
- Un extraño no ve ninguna sigla de ingeniería (ADR, R5, «k≥5» solo como texto llano: «solo se muestran totales cuando hay al menos 5 personas»).
- Texto ≥14 px, AA, objetivos ≥44 px, estado nunca solo por color.
- Ninguna pantalla muestra datos de otras personas; solo agregados con al menos 5 personas o «datos insuficientes» (nunca un cero que no se midió).
- Mismos tokens `--state-*-fg` que P0.

## Secuencia propuesta (post 30/12)
1) Mis horas (solo lectura) 2) Cuidados inicio 3) Pedir apoyo 4) Vínculo 5) Canje 6) Fortalezas. Una slice por pantalla, label mixto-r9 si toca styles.css.

## Pendiente de la DH
Decidir sobre el PR #889 (pendiente heredado de la spec original). Las personas de OP-R3 (#729) se registran solo como P1 (Iglesia), P2 (Caucete) y P3 (Capital).
