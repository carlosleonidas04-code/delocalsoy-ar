/** 5.13, parte D: «Bloquear» y «A quiénes bloqueé», según lo que contesta el servidor. */
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { aQuien, caminoDeUnBloqueo, porQueNoSeBloqueo } from '../lib/bloqueos';
import { enviarRelay, mensajeErrorRelay, type ErrorRelay } from '../lib/comercioRelay';
import { normalizarBandejas } from '../lib/miComercio';
import PantallaBloquear, { type QueSeBloquea } from './PantallaBloquear';

const mundo = vi.hoisted(() => ({ sinSesion: false, datos: null as unknown, falla: null as unknown, claves: [] as (string | null)[] }));
vi.mock('../components/IngresarCuenta', () => ({ IngresarCuenta: ({ motivo }: { motivo: string }) => motivo }));
vi.mock('../hooks/useQuienEntra', () => ({ useQuienEntra: () => ({ revision: 'lista', causa: 'servidor', revisar: () => {}, sinSesion: mundo.sinSesion, esVisitante: false }) }));
vi.mock('../hooks/useLectura', () => ({
  useLectura: (_: unknown, clave: string | null) => {
    mundo.claves.push(clave);
    return { estado: mundo.falla === null ? 'listo' : 'falla', datos: mundo.falla === null ? mundo.datos : null, falla: mundo.falla, reintentar: () => {} };
  },
}));
const textoDe = (que: Partial<QueSeBloquea>) =>
  renderToStaticMarkup(createElement(PantallaBloquear, { comercioId: null, mensajeId: null, esLista: false, ...que }))
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ');

describe('Bloquear', () => {
  beforeEach(() => Object.assign(mundo, { sinSesion: false, datos: null, falla: null, claves: [] }));

  it('a un comercio: dice qué cambia antes, y sin cuenta la pide', () => {
    mundo.datos = { id: 'c1', titulo: 'Panadería La Espiga' };
    const texto = textoDe({ comercioId: 'c1' });
    for (const t of ['¿Bloqueás a Panadería La Espiga?', 'No va a poder recibir pedidos tuyos ni escribirte.', 'No le avisamos que lo hiciste.', 'Lo que ya está en marcha se termina', 'Avisar que algo está mal']) expect(texto).toContain(t);
    mundo.sinSesion = true;
    expect(textoDe({ comercioId: 'c1' })).toContain('Ingresá para bloquear a este comercio.');
  });

  it('a quien escribió: se ve el mensaje, no quién es', () => {
    mundo.datos = { data: [{ id: 'm1', mensaje: 'Te voy a romper todo', created_at: '2026-12-03T15:00:00.000Z', bloqueada: false }] };
    const texto = textoDe({ comercioId: 'c1', mensajeId: 'm1' });
    expect(texto).toContain('No ves su nombre: la reconocemos por lo que te escribió el 3 dic 2026');
    expect(texto).toContain('Te voy a romper todo');
    expect(textoDe({ comercioId: 'c1', mensajeId: 'otro' })).toContain('No encontramos ese mensaje');
  });

  it('las dos listas', () => {
    mundo.datos = { data: [{ id: 'b1', comercio_id: 'c1', comercio: 'Kiosco Sol', desde: '2026-12-03T15:00:00.000Z' }] };
    expect(textoDe({ esLista: true })).toContain('Kiosco Sol Bloqueado el 3 dic 2026');
    mundo.datos = { data: [{ id: 'b2', desde: '2026-12-04T15:00:00.000Z', mensaje: null, escribio_en: null }] };
    expect(textoDe({ esLista: true, comercioId: 'c1' })).toContain('Quien te escribió Bloqueado el 4 dic 2026');
    mundo.datos = { data: [] };
    expect(textoDe({ esLista: true })).toContain('No tenés a nadie bloqueado. Podés bloquear desde la ficha de un comercio.');
    mundo.falla = { codigo: '404', causa: 'otra' };
    expect(textoDe({ esLista: true, comercioId: 'c1' })).toContain('Esta lista la ve solo quien es titular del comercio.');
    expect(mundo.claves).toContain('/api/me/bloqueos');
    expect(mundo.claves).toContain('/api/comercios/c1/bloqueos');
  });

  it('las direcciones y las fallas', () => {
    expect(caminoDeUnBloqueo(null, 'b1')).toBe('/api/me/bloqueos/b1');
    expect(caminoDeUnBloqueo('c1', 'b1')).toBe('/api/comercios/c1/bloqueos/b1');
    expect(aQuien({ id: 'b', desde: '', mensaje: 'x', escribio_en: '2026-12-03T15:00:00.000Z' })).toContain('quien te escribió el 3 dic');
    const falla = (estado: number, codigo?: string) => porQueNoSeBloqueo({ ok: false, estado, error: '', falta: [], codigo });
    expect(falla(409, 'propio')).toContain('Es tuyo');
    expect(falla(409, 'sin_cuenta')).toContain('ya no existe');
    expect(falla(401)).toContain('se venció');
  });

  it('al escribir: a quien está bloqueado no se le dice', async () => {
    const con = async (codigo: string) =>
      enviarRelay({ token: () => 't', transporte: async () => ({ ok: false, status: 409, json: async () => ({ codigo }) }) }, 'c1', 'Hola, ¿abren el domingo?').then(
        () => '',
        (e: ErrorRelay) => mensajeErrorRelay(e.codigo),
      );
    expect(await con('lo_bloqueaste')).toContain('Bloqueaste a este comercio');
    const apagados = await con('no_recibe_mensajes');
    expect(apagados).toContain('no recibe mensajes');
    expect(apagados).not.toMatch(/bloque/i);
  });

  it('en «Mi comercio», qué mensaje es de alguien bloqueado', () => {
    const [b] = normalizarBandejas({ data: [{ comercio_id: 'c1', titulo: 'Kiosco', titularidad_estado: 'verificada', recibe_mensajes: false, mensajes: [{ id: 'm1', mensaje: 'Hola', created_at: null, bloqueada: true }] }] })!;
    expect(b).toMatchObject({ recibeMensajes: false, mensajes: [{ bloqueada: true }] });
  });
});
