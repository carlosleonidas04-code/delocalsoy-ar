# Carga inicial limpia (7.9, EV-368)

Cómo se carga la base de producción: con los lugares y las fuentes, y sin ningún dato de ejemplo.

## Pasos

1. Migraciones: `pnpm --filter @delocalsoy/db db:deploy`.
2. Carga limpia: `pnpm --filter @delocalsoy/db db:seed:limpia`.
3. Calles, si toca: `pnpm --filter @delocalsoy/db db:calles`.

La base tiene que estar vacía. Si ya tiene un dato de ejemplo, la carga se niega, no guarda nada y no borra nada.

## Qué entra y qué no

- **Entra:** departamentos, distritos, barrios, capas, categorías, corredores, puntos de referencia y fuentes, cada uno con su procedencia; y lo que se cargó de Iglesia con fuente citada (seis lugares y organizaciones, y diez oportunidades que no se ven hasta que alguien las valide).
- **No entra:** los 7 reportes y los 64 puntos de ejemplo del mapa (`is_synthetic`, fuente «Ilustrativa · …»). Ahí están también los 18 tramos de vereda y las obras de la RN 150: el anuncio es real, pero sus puntos en el mapa son inventados. Los hitos de la Capital quedan en su catálogo, sin punto, hasta que alguien los verifique.

`db:seed` (pruebas y demostración) carga lo mismo que antes, con los ejemplos.

## Cómo se comprueba

La misma carga lo comprueba antes de guardar. A mano, las tres dan 0:

```sql
SELECT count(*) FROM features WHERE is_synthetic;
SELECT count(*) FROM reportes WHERE is_synthetic;
SELECT count(*) FROM activos WHERE is_synthetic;
```

Un dato de ejemplo nuevo va en `packages/db/prisma/seed-ejemplos.sql` y en ningún otro archivo.
