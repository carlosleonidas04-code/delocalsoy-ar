
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// Plataforma Social León XIV — M9-S4 (#511, épica #459): gate transversal de
// publicación agregada (ADR-069, conexión C11 compuertas CI · C13 Índice de
// Acogida), extremo a extremo:
// - lib/kanon.ts: k-anonimato ≥ 5 → publicada; < 5 → null + insuficiente_datos
//   (JAMÁS 0 fabricado, R15); conteo inválido → insuficiente_datos
// - auditoria_privacidad: claves identificadoras de persona, patrones PII
//   argentina (anti-pii.ts) y valores de hash → BLOQUEADA → insuficiente_datos
//   (nunca 0) con motivo genérico SIN eco del valor (ADR-027/Ley 25.326)
// - resolverPublicacion combina ambas: la auditoría manda sobre el conteo
// - diente CI: los agregados públicos del módulo Social declaran el gate
//   (K_ANON_MINIMO / auditarPrivacidad) en su fuente — se cae ruidosamente si
//   alguien publica un agregado bypassando lib/kanon.ts
// - E2E: GET /api/indice-acogida y GET /api/mercado/consumo exponen
//   auditoria_privacidad y nacen honestos (vacío/insuficiente, R15)
//
// Requiere Postgres real (job test de CI); sin base el suite E2E se salta.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-social-m9-s4-511';

const { createApp } = await import('./app.js');
const prisma = (await import('./lib/prisma.js')).default;

const repoRoot = fileURLToPath(new URL('../../../', import.meta.url));

const dbUp = await prisma
  .$queryRawUnsafe('SELECT 1')
  .then(() => true)
  .catch(() => false);

let server: any;
let base = '';

beforeAll(async () => {
  execSync('pnpm --filter @delocalsoy/db db:seed', { cwd: repoRoot, stdio: 'pipe' });
  server = createApp().listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  base = 'http://127.0.0.1:' + server.address().port;
}, 60000);

afterAll(async () => {
  await new Promise((resolve, reject) => {
    server.close((err: any) => {
      if (err) reject(err);
      else resolve(null);
    });
    if (typeof server.closeAllConnections === 'function') server.closeAllConnections();
  });
});

import { aplicarKAnonimato, auditarPrivacidad, K_ANON_MINIMO, resolverPublicacion } from './lib/kanon.js';

describe('Gate k-anonimato + auditoria_privacidad — unidad (M9-S4 — #511, épica #459)', () => {
  it('K_ANON_MINIMO es 5 y es la única fuente del umbral (ADR-069)', () => {
    expect(K_ANON_MINIMO).toBe(5);
  });

  it('k < 5 → null honesto + insuficiente_datos, JAMÁS 0 fabricado (R15)', () => {
    const r = aplicarKAnonimato(4);
    expect(r.estado).toBe('insuficiente_datos');
    expect(r.valor).toBeNull();
    expect(r.motivo).toContain('ADR-069');
    // El veto original de cualquier '0' era autocontradictorio: el propio
    // 'ADR-069' (exigido arriba) contiene un 0. La semántica real: el VALOR
    // jamás es 0 fabricado.
    expect(JSON.stringify(r)).not.toContain('"valor":0');
  });

  it('k = 5 → publicada; k grande → publicada', () => {
    expect(aplicarKAnonimato(5).estado).toBe('publicada');
    expect(aplicarKAnonimato(5).valor).toBe(5);
    expect(aplicarKAnonimato(120).estado).toBe('publicada');
  });

  it('conteo inválido (negativo, no entero) → insuficiente_datos, jamás publica', () => {
    expect(aplicarKAnonimato(-1).estado).toBe('insuficiente_datos');
    expect(aplicarKAnonimato(2.5).estado).toBe('insuficiente_datos');
  });

  it('auditoria_privacidad BLOQUEA claves identificadoras de persona (sin eco del valor)', () => {
    for (const clave of ['titular_hash', 'persona_hash', 'productor_hash', 'respondedor_hash', 'usuario_id']) {
      const a = auditarPrivacidad({ nodo_key: 'capital', [clave]: 'valor-sensible' });
      expect(a.bloqueada, clave).toBe(true);
      expect(a.motivo ?? '', clave).toContain(clave);
      expect(a.motivo ?? '', clave).not.toContain('valor-sensible');
    }
  });

  it('auditoria_privacidad BLOQUEA patrones PII argentina y valores de hash', () => {
    expect(auditarPrivacidad({ nota: 'escribí a alguien@gmail.com' }).bloqueada).toBe(true);
    expect(auditarPrivacidad({ nota: 'CUIL 20-12345678-4' }).bloqueada).toBe(true);
    expect(auditarPrivacidad({ dato: 'a'.repeat(64) }).bloqueada).toBe(true);
    expect(auditarPrivacidad({ dato: 'deadbeef'.repeat(4) }).bloqueada).toBe(true);
  });

  it('agregado limpio NO se bloquea (la auditoría no paranoica: conteos y notas pasan)', () => {
    const a = auditarPrivacidad([{ nodo_key: 'capital', total: 12, insuficiente_datos: false }]);
    expect(a.bloqueada).toBe(false);
    expect(a.motivo).toBeNull();
  });

  it('resolverPublicacion: la auditoría manda — bloqueada → insuficiente_datos, jamás 0 (R15)', () => {
    const r = resolverPublicacion(50, { titular_hash: 'abc' });
    expect(r.estado).toBe('insuficiente_datos');
    expect(r.valor).toBeNull();
    expect(r.auditoria_privacidad.bloqueada).toBe(true);
    expect(r.motivo).toContain('BLOQUEADA');
  });

  it('resolverPublicacion: payload limpio → decide el gate k≥5', () => {
    expect(resolverPublicacion(3, { total: 3 }).estado).toBe('insuficiente_datos');
    expect(resolverPublicacion(9, { total: 9 }).estado).toBe('publicada');
  });
});

describe('M9-S4 (#511) — diente CI: los agregados públicos declaran el gate (épica #459)', () => {
  const RUTAS = fileURLToPath(new URL('./routes/', import.meta.url));
  const CON_AGREGADO_PUBLICO = ['indiceAcogida.ts', 'mercado.ts', 'visibilizacion.ts', 'voluntariado.ts'];

  it('todo dominio con agregado público usa K_ANON_MINIMO/auditarPrivacidad y declara ADR-069', () => {
    for (const f of CON_AGREGADO_PUBLICO) {
      const src = readFileSync(RUTAS + f, 'utf8');
      expect(src, f + ' debe declarar ADR-069').toContain('ADR-069');
      expect(src, f + ' debe declarar el vacío honesto').toMatch(/insuficiente|K_ANON_MINIMO|>= 5|< 5/);
    }
  });

  it('los consumidores directos del gate lo importan de lib/kanon.ts (sin umbral duplicado suelto)', () => {
    for (const f of ['indiceAcogida.ts', 'mercado.ts']) {
      const src = readFileSync(RUTAS + f, 'utf8');
      expect(src, f + ' debe importar lib/kanon.js').toContain("from '../lib/kanon.js'");
      expect(src, f + ' no debe duplicar el umbral literal').not.toMatch(/K_MIN = 5|>= 5/);
    }
  });
});

describe.skipIf(!dbUp)('Gate transversal — E2E (M9-S4 — #511, épica #459)', () => {
  const jsonHeaders = { 'content-type': 'application/json' };

  it('GET /api/indice-acogida expone auditoria_privacidad y nace honesto (R15)', async () => {
    const res = await fetch(base + '/api/indice-acogida');
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(body.data.auditoria_privacidad).toBeDefined();
    expect(body.data.auditoria_privacidad.bloqueada).toBe(false);
    expect(body.data.cautela).toContain('k-anonimato');
  });

  it('GET /api/indice-acogida/nodos/:nodo expone auditoria_privacidad (capital READ-ONLY)', async () => {
    const res = await fetch(base + '/api/indice-acogida/nodos/capital');
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(body.data.auditoria_privacidad).toBeDefined();
    expect(body.data.auditoria_privacidad.bloqueada).toBe(false);
    expect(JSON.stringify(body.data.versiones ?? [])).not.toContain('@test.local');
  });

  it('GET /api/mercado/consumo expone auditoria_privacidad y sin productores → insuficiente honesto, jamás 0', async () => {
    const res = await fetch(base + '/api/mercado/consumo');
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(body.data.auditoria_privacidad).toBeDefined();
    expect(body.data.auditoria_privacidad.bloqueada).toBe(false);
    expect(body.data.regla).toContain('k-anonimato');
    for (const fila of body.data.por_nodo ?? []) {
      if (fila.pedidos?.insuficiente_datos === true) {
        expect(fila.pedidos.total).toBeNull();
        expect(fila.pedidos.por_modo).toBeNull();
      }
    }
  });
});
