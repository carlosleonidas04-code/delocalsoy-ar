## Qué hace este PR

## Evidencia asociada (`docs/evidencia/EV-xxx.md`)

- [ ] EV-xxx: `comando` → salida esperada

## Accesibilidad (compuerta AA — ADR-061, `docs/OPERACION/COMPUERTA-AA.md`)

- [ ] Contraste verificado en las pantallas tocadas (texto y estados ≥ AA)
- [ ] Foco visible y orden de teclado correcto
- [ ] Touch targets ≥ 44 px
- [ ] aria-live para estados cargando/vacío/error (jamás un dato como 0)
- [ ] Labels asociados; jamás solo color como señal (1.4.1)

> `Recorridos` pasa axe por todas las pantallas en cada PR. Lo que axe no ve se
> verifica a MANO y se acredita acá (R15: jamás simulado).

## Checklist

- [ ] No rompe decisiones de `docs/ARCHITECTURE_STATE_v7.1.md` (o actualiza el ADR correspondiente)
- [ ] `pnpm run build` pasa
