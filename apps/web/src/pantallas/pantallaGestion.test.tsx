/** WP-2.12: Gestión con y sin permiso, con pendientes, vacía y con fallas. */
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import PantallaMas from './PantallaMas';
import { FallaLectura } from '../lib/lectura';
import type { Pendiente } from '../lib/gestion';
import PantallaGestion from './PantallaGestion';

const mundo = vi.hoisted(() => ({ rol: 'moderador' as string | null, lectura: {} as object, claves: [] as (string | null)[] }));
vi.mock('../components/artefactos/SesionProvider', () => ({
  useSesion: () => ({
    estado: mundo.rol === null ? { tipo: 'sin_sesion' } : { tipo: 'sesion', usuario: { id: 'u', rol: mundo.rol } },
    refrescar: async () => {},
  }),
}));
vi.mock('../hooks/useLectura', () => ({
  useLectura: (_leer: unknown, clave: string | null) => {
    mundo.claves.push(clave);
    return { ...mundo.lectura, reintentar: () => {} };
  },
}));

const reporte: Pendiente = {
  tipo: 'reporte', id: 'r1', titulo: 'Vereda rota', texto: 'Frente a la escuela', estado: 'evaluating', nodo_key: 'caucete',
  lugar: null, entro: '2026-12-03T15:00:00.000Z', demostracion: true, comercio: null, evidencia_revisada: null, prueba: null, prueba_enlace: null, nombra: null, tambien: null,
};
const listo = (data: Pendiente[], total = data.length) => ({ estado: 'listo', datos: { data, total, por_pagina: 10 }, falla: null });
const dibujar = () => renderToStaticMarkup(createElement(PantallaGestion));
const textoDe = (html: string) => html.replace(/<[^>]+>/g, '');

beforeEach(() => {
  mundo.rol = 'moderador';
  mundo.claves = [];
  mundo.lectura = listo([reporte], 18);
});

describe('Gestión', () => {
  it('cada pendiente con su tipo, cuándo entró, dónde y cómo está', () => {
    const texto = textoDe(dibujar());
    expect(mundo.claves).toContain('/api/gestion/pendientes?pagina=1');
    expect(texto).toContain('Pendientes · del más antiguo al más nuevo');
    expect(texto).toContain('Reporte · Entró 3 dic 2026');
    expect(texto).toContain('Caucete · ●●○○ · En evaluación');
    expect(texto).toContain('Dato de demostración');
    expect(texto).toContain('Mostrando 1 a 10 de 18');
  });

  it('el comercio por código pide todo y no trae nada elegido', () => {
    const html = dibujar();
    expect(html).toContain('Un comercio por código');
    expect(html).toContain('0 de 10 caracteres como mínimo');
    expect(html).toContain('No escribas nombres, teléfonos ni direcciones.');
    expect(html).not.toContain('checked');
  });

  it('vacía, sin conexión y sesión vencida', () => {
    mundo.lectura = listo([]);
    expect(dibujar()).toContain('No hay pendientes. Todo lo que llegó ya tiene decisión.');
    mundo.lectura = { estado: 'falla', datos: null, falla: new FallaLectura('sinConexion', '/api/gestion/pendientes') };
    expect(dibujar()).toContain('Sin conexión.');
    expect(dibujar()).not.toContain('No hay pendientes');
    mundo.lectura = { estado: 'falla', datos: null, falla: new FallaLectura('sesionVencida', '/api/gestion/pendientes') };
    expect(dibujar()).toContain('Tu sesión se venció. Ingresá de nuevo para seguir.');
  });

  it('sin permiso no pide nada', () => {
    for (const rol of ['ciudadano', null]) {
      mundo.rol = rol;
      expect(dibujar()).not.toContain('Pendientes ·');
    }
    expect(mundo.claves).toEqual([]);
  });

  it('en Más, la entrada solo la ve quien modera', () => {
    const mas = () => renderToStaticMarkup(createElement(PantallaMas, { nodoKey: 'capital', comercioId: null, ancla: null }));
    expect(mas()).toContain('href="#/gestion"');
    for (const rol of ['ciudadano', null]) {
      mundo.rol = rol;
      expect(mas()).not.toContain('#/gestion');
    }
  });
});
