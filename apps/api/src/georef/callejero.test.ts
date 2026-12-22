import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

// CARRIL C · C3 (callejero INDEC San Juan): guardia del paquete de migración
// borrador con las decisiones D-C2-1..4 ratificadas por la DH el 21-dic-2026
// (opción A en las cuatro). Lee archivos del repo (mismo patrón que
// lib/siglasDestinos.test.ts de apps/web): la migración es código versionado
// y esta prueba fija que sus piezas decisivas existan y que la carga NO
// quede enganchada al seed (regla del carril C: sin sellos por alta hasta el
// veredicto de la auditoría del jue 24). La aplicación real de la migración
// la acreditan los jobs test/vertical del CI (db:deploy sobre base vacía).

const repoRoot = fileURLToPath(new URL('../../../../', import.meta.url));
const leer = (rel: string) => readFileSync(repoRoot + rel, 'utf8');

const migration = leer('packages/db/prisma/migrations/20261221130000_georef_c3_calles/migration.sql');
const script = leer('packages/db/scripts/cargar-calles.mjs');
const seed = leer('packages/db/prisma/seed.sql');
const seedMjs = leer('packages/db/scripts/seed.mjs');
const schema = leer('packages/db/prisma/schema.prisma');

describe('C3 · migración borrador del callejero (D-C2-1..4 ratificadas)', () => {
  it('la migración crea la tabla única con UNIQUE por external_id y GiST espacial (patrón territorios)', () => {
    expect(migration).toContain('CREATE TABLE "calles"');
    expect(migration).toContain('CREATE UNIQUE INDEX "calles_external_id_key"');
    expect(migration).toContain('CREATE INDEX "idx_calles_geometria_gist"');
    expect(migration).toContain('geometry(MultiLineString,4326)');
  });

  it('D-C2-1: la vista calles_unicas deduplica por hash de geometría sin fusionar filas fuente', () => {
    expect(migration).toContain('CREATE VIEW "calles_unicas"');
    expect(migration).toContain('GROUP BY "hash_geometria"');
    expect(migration).toContain('MIN("id") AS "id_canonico"');
  });

  it('D-C2-2: la vista calles_etiquetas traduce «CALLE S N» sin tocar el nombre fuente', () => {
    expect(migration).toContain('CREATE VIEW "calles_etiquetas"');
    expect(migration).toContain("'calle sin nombre'");
  });

  it('D-C2-4 y radios: calles_por_nodo expone distancia_m; los tres nodos con radio 15 km', () => {
    expect(migration).toContain('CREATE VIEW "calles_por_nodo"');
    expect(migration).toContain('ST_DWithin');
    expect(migration).toContain("('capital', 15000::double precision)");
    expect(migration).toContain("('caucete', 15000::double precision)");
    expect(migration).toContain("('iglesia', 15000::double precision)");
  });

  it('D-C2-3 (+ iglesia ratificada): el seed siembra los puntos validados de caucete (territorios) e iglesia (nodo)', () => {
    expect(seed).toContain('ST_MakePoint(-68.282, -31.651)');
    expect(seed).not.toContain('ST_MakePoint(-67.5061, -31.3864)');
    // centro del nodo iglesia corregido al centroide lc «Iglesia - Bella Vista» (ratificado DH 21-dic)
    expect(seed).toContain("'iglesia', 'Iglesia', 'Departamento', 'Producción y turismo', -30.4213, -69.2293");
    expect(seed).not.toContain("'Producción y turismo', -31.206, -68.866");
  });

  it('el schema tipa el modelo calles con la geometría Unsupported', () => {
    expect(schema).toContain('model calles {');
    expect(schema).toContain('geometry(MultiLineString,4326)');
  });

  it('la carga es upsert idempotente por external_id y vive FUERA del seed', () => {
    expect(script).toContain('ON CONFLICT ("external_id")');
    // regla del carril C: el seed NO carga el callejero hasta el veredicto
    expect(seedMjs).not.toContain('cargar-calles');
    expect(seedMjs).not.toContain('seed-calle');
  });
});
