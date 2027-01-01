# Evidencia: una fila, un archivo

Cada PR suma acá su archivo, `EV-###.md`. Las filas anteriores están en [`docs/EVIDENCIA.md`](../EVIDENCIA.md), que no suma más.

```markdown
# EV-400 · Título corto

- **Estado:** ok
- **PR:** #1234
- **Rama:** `claude/ejemplo`

Qué cambió y cómo se probó, con números y comandos.

## Límites

Lo que no se probó o quedó afuera.
```

El número es el siguiente al más alto entre los dos lugares. Si dos PR eligen el mismo, el segundo choca en Git y toma otro. Una fila que ya está en `main` no se edita ni se borra (`.github/scripts/guardia-evidencia.sh`).
