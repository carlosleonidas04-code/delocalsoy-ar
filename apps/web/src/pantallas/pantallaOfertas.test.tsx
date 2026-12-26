/** 5.13, parte A: «Ofertas frenadas», según lo que contesta el servidor. */
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { caminoDeOfertas, comoQuedo, comoSeVeria, fallaAlDecidir, opcionesDeOferta, precio, type OfertaParaMirar, type Ver } from '../lib/ofertasFrenadas';
import PantallaOfertas, { DecidirOferta } from './PantallaOfertas';

const mundo = vi.hoisted(() => ({ rol: 'moderador' as string | null, datos: null as unknown, claves: [] as (string | null)[] }));
vi.mock('../components/artefactos/SesionProvider', () => ({ useSesion: () => ({ estado: {}, refrescar: async () => {} }) }));
vi.mock('../hooks/useQuienEntra', () => ({
  useQuienEntra: () => ({
    revision: 'lista', causa: 'servidor', revisar: () => {}, refrescar: async () => {},
    sinSesion: mundo.rol === null, faltaSegundoPaso: false, puedeModerar: mundo.rol === 'moderador',
  }),
}));
vi.mock('../hooks/useLectura', () => ({
  useLectura: (_: unknown, clave: string | null) => {
    mundo.claves.push(clave);
    return { estado: 'listo', datos: mundo.datos, falla: null, reintentar: () => {} };
  },
}));

const oferta = (algo: Partial<OfertaParaMirar> = {}): OfertaParaMirar => ({
  id: 'o1', nombre: 'Soporte para garrafa', categoria: 'ferreteria', precio_centavos: 1_200_000, estado: 'propuesto', comercio: 'Ferretería de ejemplo', comercio_id: 'c1',
  publicada: '2026-12-02T15:00:00.000Z', visto: '1.2',
  freno: { causa: 'no_se_vende', palabra: 'garrafa', estado: 'espera', desde: '2026-12-12T15:00:00.000Z', cambio: null }, ...algo,
});
const conCambio = oferta({
  nombre: 'Pan', estado: 'aprobado', precio_centavos: 50_000,
  freno: { causa: 'no_se_vende', palabra: 'pistola', estado: 'espera', desde: '2026-12-12T15:00:00.000Z', cambio: { nombre: 'Pistola 9 mm', precio_centavos: null, vigencia_hasta: '2027-05-01' } },
});
const textoDe = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
const decidir = (o: OfertaParaMirar, ver: Ver = 'frenadas') => renderToStaticMarkup(createElement(DecidirOferta, { o, ver, alVolver: () => {} }));

describe('Ofertas frenadas', () => {
  beforeEach(() => {
    mundo.rol = 'moderador';
    mundo.claves = [];
    mundo.datos = { data: [oferta(), conCambio], total: 2, por_pagina: 10 };
  });
  const lista = () => textoDe(renderToStaticMarkup(createElement(PantallaOfertas)));

  it('la lista dice por qué se frenó, y de un cambio muestra lo que espera', () => {
    const texto = lista();
    expect(texto).toContain('Nombra algo que no se vende Soporte para garrafa Ferretería de ejemplo · desde el 12 dic 2026');
    expect(texto).toContain('Pistola 9 mm');
    expect(mundo.claves).toEqual(['/api/gestion/ofertas-frenadas?ver=frenadas&pagina=1']);
  });
  it('sin permiso no pide nada', () => {
    mundo.rol = 'ciudadano';
    expect(lista()).toContain('Esta parte es solo para quienes moderan.');
    expect(mundo.claves).toEqual([]);
  });
  it('al abrir una: la palabra, cómo se vería y nada marcado', () => {
    const html = decidir(oferta());
    const texto = textoDe(html);
    for (const t of ['Dice «garrafa», que está en la lista', 'a veces se equivoca', 'Precio $ 12.000', 'pirotecnia', 'No tengo relación']) expect(texto.replace(/\u00a0/g, ' ')).toContain(t);
    expect(html).not.toContain('checked');
  });
  it('una en pausa que ahora nombra algo que no se vende lo dice antes de volver a mostrarla', () => {
    const pausada = oferta({ nombre: 'Pistola nueva', estado: 'pausado', freno: null, alerta: { causa: 'no_se_vende', palabra: 'pistola' } });
    expect(textoDe(decidir(pausada, 'publicadas'))).toContain('Antes de volver a mostrarla Dice «pistola»');
  });
  it('un cambio que espera dice qué se sigue viendo', () => {
    const texto = textoDe(decidir(conCambio)).replace(/\u00a0/g, ' ');
    expect(texto).toContain('Mientras tanto se sigue viendo «Pan». Precio: $ 500.');
    expect(texto).toContain('Nombre Pistola 9 mm Precio a consultar');
    expect(texto).toContain('El cambio no se publica');
    // Al mirar la publicada se decide sobre la que se ve.
    expect(textoDe(decidir(conCambio, 'publicadas'))).toContain('Cómo está Nombre Pan');
  });
});

describe('en palabras', () => {
  it('las opciones, según dónde está', () => {
    const claves = (o: OfertaParaMirar, ver: Ver) => opcionesDeOferta(o, ver).map(([c]) => c);
    expect(claves(oferta(), 'frenadas')).toEqual(['publicar', 'pedir_cambio', 'no_publicar']);
    expect(claves(conCambio, 'publicadas')).toEqual(['pausar', 'sacar']);
    expect(claves(oferta({ estado: 'pausado' }), 'publicadas')).toEqual(['volver_a_mostrar', 'sacar']);
  });
  it('cómo quedó no promete que se ve si está en pausa', () => {
    expect(comoQuedo('publicar', { ...conCambio, estado: 'pausado' }).join(' ')).toContain('sigue en pausa');
    expect(comoQuedo('no_publicar', conCambio)[0]).toContain('La de antes sigue');
  });
  it('el precio, las fechas y la búsqueda', () => {
    expect([precio(null), precio(123_450).replace(/\s/g, ' ')]).toEqual(['a consultar', '$ 1.234,50']);
    expect(comoSeVeria(conCambio)).toContainEqual(['Hasta', '01/05/2027']);
    expect(comoSeVeria({ ...conCambio, freno: { ...conCambio.freno!, cambio: { temporada_meses: [1, 12] } } })).toContainEqual(['Meses', 'enero, diciembre']);
    expect(caminoDeOfertas('publicadas', 2, ' pan ')).toBe('/api/gestion/ofertas-frenadas?ver=publicadas&pagina=2&q=pan');
    expect(caminoDeOfertas('publicadas', 1, 'p')).not.toContain('q=');
  });
  it('por qué no se guardó', () => {
    const r = (estado: number, error = '', codigo?: string) => fallaAlDecidir({ ok: false, estado, error, falta: [], codigo });
    expect(r(403, 'es de tu comercio: la tiene que mirar otra persona')).toContain('otra persona del equipo');
    expect(r(400, '', 'texto')).toContain('un enlace');
    expect(r(409)).toContain('Volvé a la lista');
  });
});
