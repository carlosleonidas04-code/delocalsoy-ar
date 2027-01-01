/** 5.8, parte C: «Promociones», ponerla, y cómo la lee cualquiera. */
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { OFERTA_VACIA, type PromocionPropia } from '@delocalsoy/contracts';
import { LaPromocion } from '../components/ofertas/LaPromocion';
import { diaEnSanJuan } from '../lib/cargarOferta';
import type { OfertaMia } from '../lib/misOfertas';
import PantallaCargarOferta from './PantallaCargarOferta';
import PantallaMisOfertas from './PantallaMisOfertas';
import PantallaPromociones from './PantallaPromociones';

const mundo = vi.hoisted(() => ({ datos: null as unknown }));
vi.mock('../components/artefactos/SesionProvider', () => ({ useSesion: () => ({ estado: { tipo: 'sesion', usuario: { id: 'ana' } }, refrescar: async () => {} }) }));
vi.mock('../hooks/useQuienEntra', () => ({
  useQuienEntra: () => ({ revision: 'lista', causa: 'servidor', revisar: () => {}, refrescar: async () => {}, sinSesion: false, esVisitante: false, faltaSegundoPaso: false, puedeModerar: false }),
}));
vi.mock('../hooks/useLectura', () => ({ useLectura: () => ({ estado: 'listo', datos: mundo.datos, falla: null, reintentar: () => {} }) }));
vi.mock('../lib/borradoresDeOfertas', async (original) => ({ ...(await original<object>()), leerBorradores: () => [] }));

const promo = (algo: Partial<PromocionPropia> = {}): PromocionPropia => ({ forma: 'precio', precio_centavos: 280_000, lleva: null, paga: null, limite: 'hasta 20 por día', precio_antes_centavos: 300_000, desde: diaEnSanJuan(), hasta: diaEnSanJuan(9), ...algo });
const oferta = (algo: Partial<OfertaMia> = {}): OfertaMia => ({
  ...OFERTA_VACIA, id: 'o1', nombre: 'Pan casero', categoria: null, temporada_meses: [], vigencia_desde: null, vigencia_hasta: null, tipo: 'producto', estado: 'aprobado', version: 1,
  se_lee: 'Publicada', motivo: null, retirada: false, hoy_confirmado: false, hoy_confirmado_en: null, estado_vigencia: 'sin_vigencia', falta: [], pedido: null, freno: null,
  precio_centavos: 320_000, unidad: 'kilo', promocion: null, ...algo,
});
const tengo = (ofertas: OfertaMia[] | null, estado = 'comprobado') => (mundo.datos = { mio: { comercio_id: 'c1', titulo: 'Panadería', nodo_key: 'jachal', subnodo_key: null, estado, falta_para_publicar: [] }, ofertas });
const textoDe = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
const ver = (algo: Partial<Parameters<typeof PantallaPromociones>[0]> = {}) => renderToStaticMarkup(createElement(PantallaPromociones, { comercioId: 'c1', nueva: false, ofertaId: null, ...algo }));
beforeEach(() => void tengo([]));

describe('Promociones', () => {
  it('la que corre dice a cuánto vuelve; la que no empezó se saca', () => {
    tengo([oferta({ promocion: promo() }), oferta({ id: 'o2', nombre: 'Torta', promocion: promo({ forma: 'llevas_pagas', precio_centavos: null, precio_antes_centavos: null, lleva: 3, paga: 2, desde: diaEnSanJuan(3) }) })]);
    const texto = textoDe(ver());
    for (const t of ['En marcha (1)', 'hasta 20 por día', 'El precio vuelve a', '3.200', 'Apagarla ahora', 'Para más adelante (1)', 'Llevás 3 y pagás 2', 'Sacarla', 'Poner otra promoción']) expect(texto).toContain(t);
  });
  it('sin ninguna, o sin comprobarse', () => {
    expect(textoDe(ver())).toContain('No tenés ninguna promoción.');
    tengo(null, 'reclamado');
    expect(textoDe(ver())).toContain('Primero hay que comprobar que sos titular.');
  });
  it('ponerla: ofrece solo las que pueden y trae elegida de la que se vino', () => {
    tengo([oferta(), oferta({ id: 'o2', nombre: 'Con otra', promocion: promo() }), oferta({ id: 'o3', nombre: 'Sin precio', precio_centavos: null })]);
    const html = ver({ nueva: true, ofertaId: 'o1' });
    expect(html).toMatch(/<option value="o1" selected=""/);
    expect(html).not.toContain('value="o2"');
    expect(html).not.toContain('value="o3"');
    expect(textoDe(ver({ nueva: true, ofertaId: 'o2' }))).toContain('«Con otra» no puede tener una promoción ahora');
    tengo([]);
    expect(textoDe(ver({ nueva: true }))).toContain('hace falta una oferta a la vista');
  });
});

it('«Mis ofertas» y el formulario avisan de la promoción', () => {
  tengo([oferta({ promocion: promo() }), oferta({ id: 'o2', nombre: 'Torta' })]);
  const html = renderToStaticMarkup(createElement(PantallaMisOfertas, { comercioId: 'c1' }));
  expect(textoDe(html)).toContain('Promociones · 1 en marcha');
  expect(textoDe(html)).toContain('Ver o apagar la promoción : Pan casero');
  expect(html).toContain('href="#/mi/comercio/c1/promociones/nueva/o2"');
  expect(html).not.toContain('promociones/nueva/o1');
  expect(textoDe(renderToStaticMarkup(createElement(PantallaCargarOferta, { comercioId: 'c1', tipo: null, borradorId: null, ofertaId: 'o1' })))).toContain('mientras dure, el precio y cuánto trae no se cambian');
});

it('cualquiera lee el precio de antes, las fechas, el límite, quién la pone y la frase de la ley', () => {
  const p = { forma: 'precio' as const, lleva: null, paga: null, limite: 'hasta 20 por día', desde: '2027-01-10', hasta: '2027-01-20', precio_antes_centavos: 300_000 };
  const html = renderToStaticMarkup(createElement(LaPromocion, { p, comercio: { id: 'c1', titulo: 'Panadería' } }));
  expect(html).toMatch(/<s>[^<]*3\.000<\/s>/);
  expect(textoDe(html)).toContain('La promoción la pone Panadería, del 10/01/2027 al 20/01/2027, hasta 20 por día.');
  expect(textoDe(html)).toContain('PARA MÁS INFORMACIÓN O LIMITACIONES APLICABLES CONSULTE EN');
  expect(html).toContain('href="#/comercio/c1/quien-vende"');
});
