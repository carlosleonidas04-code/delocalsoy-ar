import { describe, expect, it } from 'vitest';
import { OFERTA_VACIA } from '@delocalsoy/contracts';
import { armarOfertasPropias, motivoVisible, type ProductoParaLectura, type SelloEstadoProducto } from './lib/ofertasPropias.js';

const AHORA = Date.parse('2026-06-15T12:00:00.000Z');

function producto(parcial: Partial<ProductoParaLectura> & Pick<ProductoParaLectura, 'id' | 'estado'>): ProductoParaLectura {
  return {
    ...OFERTA_VACIA,
    activo_id: 'c1', categoria: null, temporada_meses: [], hoy_confirmado_en: null, version: 1, clave_alta: null, a_cargo_de: null, retirada_en: null,
    created_at: new Date(0), termina_en: null, hoy_confirmado: false, se_puede_pedir: false,
    nombre: 'Dulce de membrillo',
    slug: 'dulce-de-membrillo',
    precio_centavos: 150000,
    vigencia_desde: null,
    vigencia_hasta: null,
    ...parcial,
  };
}

describe('Ofertas propias del comercio (H26) — el rechazo no desaparece', () => {
  it('una no aprobada se lee «No aprobada» y conserva el motivo del sello', () => {
    const ofertas = armarOfertasPropias(
      [producto({ id: 'p1', estado: 'rechazado' })],
      [
        {
          occurred_at: '2026-06-01T10:00:00.000Z',
          payload: { producto_id: 'p1', estado: 'rechazado', motivo: 'El nombre no describe lo que se vende' },
        },
      ],
      [],
      AHORA,
    );
    expect(ofertas).toHaveLength(1);
    expect(ofertas[0].se_lee).toBe('No aprobada');
    expect(ofertas[0].motivo).toBe('El nombre no describe lo que se vende');
    expect(ofertas[0].estado_vigencia).toBeNull();
  });

  it('no arrastra el motivo de un rechazo viejo si después se aprobó', () => {
    const sellos: SelloEstadoProducto[] = [
      {
        occurred_at: '2026-05-01T10:00:00.000Z',
        payload: { producto_id: 'p1', estado: 'rechazado', motivo: 'Faltaba la temporada' },
      },
      {
        occurred_at: '2026-06-01T10:00:00.000Z',
        payload: { producto_id: 'p1', estado: 'aprobado', motivo: null },
      },
    ];
    const ofertas = armarOfertasPropias([producto({ id: 'p1', estado: 'aprobado' })], sellos, [], AHORA);
    expect(ofertas[0].se_lee).toBe('Visible para los vecinos');
    expect(ofertas[0].motivo).toBeNull();
    expect(ofertas[0].estado_vigencia).toBe('sin_vigencia');
  });

  it('una oferta programada dice desde qué día se ve', () => {
    const ofertas = armarOfertasPropias(
      [producto({ id: 'p1', estado: 'aprobado', vigencia_desde: new Date('2026-12-01T00:00:00.000Z') })],
      [],
      [],
      AHORA,
    );
    expect(ofertas[0].estado_vigencia).toBe('programada');
    expect(ofertas[0].se_lee).toBe('Se verá desde el 01/12');
  });

  it('una que terminó dice qué día, con el día de San Juan', () => {
    const ofertas = armarOfertasPropias(
      [producto({ id: 'p1', estado: 'aprobado', termina_en: new Date('2026-01-02T03:00:00.000Z') })],
      [],
      [],
      AHORA,
    );
    expect(ofertas[0].se_lee).toBe('Terminó el 01/01 · no sale en las listas');
  });

  it('en revisión y retirada usan las palabras del vecino', () => {
    const ofertas = armarOfertasPropias(
      [
        producto({ id: 'a', estado: 'propuesto', nombre: 'Queso' }),
        producto({ id: 'b', estado: 'archivado', nombre: 'Pan' }),
      ],
      [
        {
          occurred_at: '2026-06-02T10:00:00.000Z',
          payload: { producto_id: 'b', estado: 'archivado', motivo: 'Terminó la temporada' },
        },
      ],
      [],
      AHORA,
    );
    expect(ofertas[0].se_lee).toBe('En revisión · todavía no la ven los vecinos');
    expect(ofertas[0].motivo).toBeNull();
    expect(ofertas[1].se_lee).toBe('Retirada');
    expect(ofertas[1].motivo).toBe('Terminó la temporada');
  });

  it('no muestra un motivo que trae un dato personal', () => {
    expect(motivoVisible({ motivo: 'escribile a ana@correo.test' })).toBeNull();
    const ofertas = armarOfertasPropias(
      [producto({ id: 'p1', estado: 'rechazado' })],
      [
        {
          occurred_at: '2026-06-01T10:00:00.000Z',
          payload: { producto_id: 'p1', estado: 'rechazado', motivo: 'escribile a ana@correo.test' },
        },
      ],
      [],
      AHORA,
    );
    expect(ofertas[0].se_lee).toBe('No aprobada');
    expect(ofertas[0].motivo).toBeNull();
  });

  it('ignora un sello sin producto y un motivo vacío', () => {
    expect(motivoVisible({ motivo: '   ' })).toBeNull();
    expect(motivoVisible({})).toBeNull();
    const ofertas = armarOfertasPropias(
      [producto({ id: 'p1', estado: 'rechazado' })],
      [{ occurred_at: '2026-06-01T10:00:00.000Z', payload: { estado: 'rechazado', motivo: 'sin id' } }],
      [],
      AHORA,
    );
    expect(ofertas[0].motivo).toBeNull();
  });
});
