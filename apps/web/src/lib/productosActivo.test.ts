import { describe, expect, it } from 'vitest';

// Tablero O1 (#783): validación espejo de ProductoAltaSchema y mapa honesto
// de estados del POST /api/activos/:id/productos (main @ 3ab9db42).

import { mensajeErrorAlta, normalizarResultadoAlta, validarAltaProducto } from './productosActivo';

describe('validarAltaProducto (espejo de ProductoAltaSchema, VIG-005)', () => {
  it('acepta un alta válida con categoría y temporada', () => {
    const v = validarAltaProducto({ slug: 'miel-de-monte', nombre: 'Miel de monte del Valle', categoria: 'alimentos', temporada_meses: [1, 2, 3] });
    expect(v.ok).toBe(true);
    expect(v.errores).toEqual([]);
  });

  it('rechaza slug inválido, nombre corto y mes fuera de rango', () => {
    expect(validarAltaProducto({ slug: 'Miel De Monte', nombre: 'Miel de monte' }).ok).toBe(false);
    expect(validarAltaProducto({ slug: 'miel', nombre: 'M' }).ok).toBe(false);
    expect(validarAltaProducto({ slug: 'miel', nombre: 'Miel de monte', temporada_meses: [13] }).ok).toBe(false);
    expect(validarAltaProducto({ slug: 'miel', nombre: 'Miel de monte', categoria: 'Alimentos' }).ok).toBe(false);
  });

  it('sin categoria ni temporada es válido (opcionales del contrato)', () => {
    expect(validarAltaProducto({ slug: 'miel', nombre: 'Miel de monte del valle' }).ok).toBe(true);
  });
});

describe('mapa de estados del POST (mensajes sin eco del valor)', () => {
  it('mapea 201/400/401/403/404/409/503 a códigos honestos', () => {
    expect(normalizarResultadoAlta(201, {}).ok).toBe(true);
    expect(normalizarResultadoAlta(400, null).codigo).toBe('datos');
    expect(normalizarResultadoAlta(401, null).codigo).toBe('credenciales');
    expect(normalizarResultadoAlta(403, null).codigo).toBe('permiso');
    expect(normalizarResultadoAlta(404, null).codigo).toBe('no_encontrado');
    expect(normalizarResultadoAlta(409, null).codigo).toBe('duplicado');
    expect(normalizarResultadoAlta(409, { codigo: 'comercio_frenado' }).mensaje).toContain('está frenado');
    expect(normalizarResultadoAlta(503, null).codigo).toBe('no_disponible');
  });

  it('ningún mensaje del alta declara que ya es pública (R15: propuesto ≠ publicado)', () => {
    for (const s of [201, 400, 401, 403, 404, 409, 500]) {
      const r = normalizarResultadoAlta(s, null);
      expect(r.mensaje.toLowerCase()).not.toContain('ya está publicada');
    }
    expect(mensajeErrorAlta(201)).toContain('revisión');
  });

  it('aserción de no-eco: ningún mensaje contiene el valor enviado', () => {
    const r = normalizarResultadoAlta(400, null);
    expect(r.mensaje).not.toContain('Miel de monte');
    expect(r.mensaje).not.toContain('miel-de-monte');
  });
});
