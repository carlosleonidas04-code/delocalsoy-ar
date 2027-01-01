/** EV-364: sacar un reporte de la vista desde su página, solo quien modera. */
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { SacarReporte } from '../components/gestion/SacarReporte';
import type { ReporteDetalle } from '../lib/expediente';
import { guardarDecision, SACAR_UN_REPORTE } from '../lib/gestion';

const mundo = vi.hoisted(() => ({ rol: null as string | null }));
vi.mock('../components/artefactos/SesionProvider', () => ({
  useSesion: () => ({
    estado: mundo.rol === null ? { tipo: 'sin_sesion' } : { tipo: 'sesion', usuario: { id: 'u', rol: mundo.rol } },
    refrescar: async () => {},
  }),
}));

const reporte = { id: 'r1', estado: 'resolved', lugar: { clave: 'capital', nombre: 'Capital' } } as ReporteDetalle;
const dibujar = (rol: string | null) => {
  mundo.rol = rol;
  return renderToStaticMarkup(createElement(SacarReporte, { reporte, alSacar: () => {}, alActualizar: () => {} }));
};

describe('Sacar un reporte de la vista', () => {
  it('lo ve quien modera o administra, también en uno resuelto; nadie más', () => {
    for (const rol of ['moderador', 'admin']) expect(dibujar(rol)).toContain('Sacar de la vista');
    for (const rol of ['ciudadano', null]) expect(dibujar(rol)).toBe('');
  });

  it('pide «No corresponde» con el motivo y lo que se tenía a la vista', async () => {
    expect(SACAR_UN_REPORTE).toHaveLength(1);
    const escribir = vi.fn(async (_camino: string, _init?: RequestInit) => new Response('{}', { status: 200 }));
    expect(await guardarDecision(SACAR_UN_REPORTE[0], 'r1', ' Tenía un dato de alguien ', reporte, escribir, () => ({}))).toEqual({ ok: true });
    const [camino, init] = escribir.mock.calls[0];
    expect(camino).toBe('/api/reportes/r1/estado');
    expect(JSON.parse(String(init?.body))).toEqual({ estado: 'descartado', justificacion: 'Tenía un dato de alguien', desde: 'resolved' });
  });
});
