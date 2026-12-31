import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { problemasDeArranque } from './arranque.js';

// 7.1: en producción la API no arranca a medias.
describe('lo que hace falta para arrancar', () => {
  beforeEach(() => {
    vi.stubEnv('DATABASE_URL', 'postgresql://u:c@base:5432/d');
    vi.stubEnv('REDIS_URL', 'redis://cola:6379');
    for (const clave of ['JWT_SECRET', 'SEGUNDO_PASO_KEY', 'TITULARES_KEY']) vi.stubEnv(clave, 'x'.repeat(32));
  });
  afterEach(() => vi.unstubAllEnvs());

  it('con todo puesto, nada', () => expect(problemasDeArranque()).toEqual([]));

  it('nombra todo lo que falta de una vez', () => {
    for (const v of ['DATABASE_URL', 'REDIS_URL', 'JWT_SECRET', 'SEGUNDO_PASO_KEY', 'TITULARES_KEY']) vi.stubEnv(v, undefined);
    expect(problemasDeArranque()).toEqual(['falta DATABASE_URL', 'falta REDIS_URL', 'falta JWT_SECRET', 'falta SEGUNDO_PASO_KEY', 'falta TITULARES_KEY']);
  });

  it.each([
    ['DATABASE_URL', 'mysql://u:secreto@base/d'],
    ['REDIS_URL', 'cola:6379'],
    ['REDIS_URL', 'redis://:secreto@cola:6379'],
    ['REDIS_URL', 'rediss://cola:6379'],
    ['JWT_SECRET', 'secreto'],
    ['JWT_SECRET', 'cambiar-por-un-secreto-de-16-chars-o-mas'],
    ['TITULARES_KEY', 'secreto'],
  ])('%s mal puesta: la nombra sin mostrar el valor', (nombre, valor) => {
    vi.stubEnv(nombre, valor);
    const problemas = problemasDeArranque();
    expect(problemas).toHaveLength(1);
    expect(problemas[0]).toContain(nombre);
    expect(problemas[0]).not.toContain(valor);
  });
});
