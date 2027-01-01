import { describe, expect, it, vi } from 'vitest';
import { enElHistorial, leerEntradas, leerHistorial } from './historialDeFicha';

const T = '2026-12-01T10:00:00.000Z';
const CRUDAS = [
  { type: 'comercio.ingestado', occurred_at: T },
  { type: 'comercio.estado_cambiado', estado_anterior: 'propuesto', estado_nuevo: 'aprobado', justificacion: 'Datos completos', occurred_at: T },
  { type: 'comercio.titularidad_reclamada', metodo: 'expediente', occurred_at: T },
  { type: 'comercio.titularidad_verificada', metodo: 'expediente', motivo: 'El número coincide', occurred_at: T },
  { type: 'comercio.titularidad_rechazada', metodo: null, motivo: 'Es de otro comercio', occurred_at: T },
  { type: 'comercio.titularidad_desistida', metodo: null, occurred_at: T },
  { type: 'comercio.titular_cambiado', occurred_at: T },
  { type: 'comercio.titular_dejado', occurred_at: T },
  { type: 'comercio.habilitacion_actualizada', estado_anterior: 'sin_dato', estado_nuevo: 'verificada', fuente_key: 'fuente_interna', justificacion: 'Se vio en la fuente', occurred_at: T },
  { type: 'comercio.atributos_editados', campos: ['descripcion', 'pagos', 'horario'], occurred_at: T },
  { type: 'comercio.promocion', accion: 'publicada', oferta: 'Pan casero', forma: 'precio', precio_centavos: 280000, lleva: null, paga: null, precio_antes_centavos: 310000, desde: '2026-12-13', hasta: '2026-12-20', occurred_at: T },
  { type: 'producto.publicado', oferta: null, occurred_at: T },
  { type: 'producto.estado_cambiado', estado: 'archivado', oferta: null, motivo: 'No se vende', occurred_at: T },
];

describe('el historial de una ficha', () => {
  it('cada cambio tiene sus palabras, sin claves ni palabras de ingeniería', () => {
    const entradas = leerEntradas(CRUDAS);
    expect(entradas).toHaveLength(CRUDAS.length);
    const dichos = entradas.map(enElHistorial);
    expect(dichos.map((d) => d.que)).toEqual([
      'Alguien sumó el comercio', 'Se publicó la ficha', 'El reclamo quedó en revisión', 'Se confirmó quién es titular', 'No se confirmó quién es titular',
      'Se dejó el reclamo', 'Cambió el titular', 'Quien era titular lo dejó', 'Se comprobó la habilitación', 'El comercio cambió su ficha', 'Se puso una promoción', 'Se publicó una oferta', 'Se retiró una oferta',
    ]);
    expect(dichos[9].detalle).toBe('Cambió qué hace, las formas de pago y el horario.');
    expect(dichos[10].detalle?.replace(/\u00a0/g, ' ')).toBe('Pan casero: de $ 3.100 a $ 2.800, del 13/12/2026 al 20/12/2026.');
    expect(dichos[12].detalle).toBe('Una oferta que hoy no se ve. Motivo: No se vende');
    expect(JSON.stringify(dichos)).not.toMatch(/fuente_interna|expediente|null,"|sello|hash/);
  });

  it('un cambio que trae quién lo hizo, o que no se conoce, no se muestra', () => {
    expect(leerEntradas([{ ...CRUDAS[1], moderador_hash: 'abc' }, { type: 'comercio.otra_cosa', occurred_at: T }, { type: 'comercio.ingestado' }, 'x'])).toEqual([]);
    expect(leerEntradas(null)).toEqual([]);
  });

  it('va del más nuevo al más viejo, y dice si hay más de los que se ven', async () => {
    const data = [CRUDAS[0], ...Array.from({ length: 199 }, () => CRUDAS[1])];
    vi.stubGlobal('fetch', async (ruta: string) => Response.json({ success: true, data: ruta.endsWith('/historial') ? data : { id: 'c-1', titulo: 'Panadería' } }));
    const h = await leerHistorial('c-1');
    expect([h.titulo, h.entradas[0].type, h.entradas.at(-1)?.type, h.recortado]).toEqual(['Panadería', 'comercio.estado_cambiado', 'comercio.ingestado', true]);
    vi.unstubAllGlobals();
  });
});
