## Qué hace este PR

## Evidencia asociada (`docs/evidencia/EV-xxx.md`)

- [ ] EV-xxx: `comando` → salida esperada

## Accesibilidad (compuerta AA — ADR-061, `docs/OPERACION/COMPUERTA-AA.md`)

- [ ] Contraste verificado en las pantallas tocadas (texto y estados ≥ AA)
- [ ] Foco visible y orden de teclado correcto
- [ ] Touch targets ≥ 44 px
- [ ] aria-live para estados cargando/vacío/error (jamás un dato como 0)
- [ ] Labels asociados; jamás solo color como señal (1.4.1)

> Verificación MANUAL acreditada en este PR (R15: sin e2e browser en CI, la
> automatización con axe queda declarada `requiere_infra_e2e` — jamás simulada).

## Checklist

- [ ] No rompe decisiones de `docs/ARCHITECTURE_STATE_v7.1.md` (o actualiza el ADR correspondiente)
- [ ] `pnpm run build` pasa
