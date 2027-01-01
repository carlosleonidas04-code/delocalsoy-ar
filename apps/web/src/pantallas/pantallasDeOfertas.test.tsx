/** 5.8, parte B: «Mis ofertas», «Qué querés ofrecer» y «Cargar una oferta», según lo que contesta el servidor. */
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { OFERTA_VACIA } from '@delocalsoy/contracts';
import { formularioVacio } from '../lib/cargarOferta';
import type { OfertaMia } from '../lib/misOfertas';
import PantallaCargarOferta from './PantallaCargarOferta';
import PantallaMisOfertas from './PantallaMisOfertas';

const mundo = vi.hoisted(() => ({ rol: 'ciudadano' as string | null, datos: null as unknown, claves: [] as (string | null)[], borradores: [] as unknown[] }));
vi.mock('../components/artefactos/SesionProvider', () => ({ useSesion: () => ({ estado: { tipo: 'sesion', usuario: { id: 'ana' } }, refrescar: async () => {} }) }));
vi.mock('../hooks/useQuienEntra', () => ({
  useQuienEntra: () => ({
    revision: 'lista', causa: 'servidor', revisar: () => {}, refrescar: async () => {},
    sinSesion: mundo.rol === null, esVisitante: mundo.rol === 'visitante', faltaSegundoPaso: false, puedeModerar: false,
  }),
}));
vi.mock('../hooks/useLectura', () => ({
  useLectura: (_: unknown, clave: string | null) => {
    mundo.claves.push(clave);
    return { estado: 'listo', datos: mundo.datos, falla: null, reintentar: () => {} };
  },
}));
vi.mock('../lib/borradoresDeOfertas', async (original) => ({ ...(await original<object>()), leerBorradores: () => mundo.borradores }));

const mio = (algo: object = {}) => ({ comercio_id: 'c1', titulo: 'Panadería de ejemplo', nodo_key: 'jachal', subnodo_key: null, estado: 'comprobado', falta_para_publicar: [], ...algo });
const oferta = (algo: Partial<OfertaMia> = {}): OfertaMia => ({
  ...OFERTA_VACIA, id: 'o1', nombre: 'Pan casero', categoria: null, temporada_meses: [], vigencia_desde: null, vigencia_hasta: null, tipo: 'producto', estado: 'aprobado', version: 1,
  se_lee: 'Publicada', motivo: null, retirada: false, hoy_confirmado: false, hoy_confirmado_en: null, estado_vigencia: 'sin_vigencia', falta: [], pedido: null, promocion: null, freno: null, ...algo,
});
const tengo = (ofertas: OfertaMia[] | null, comercio: object | null = mio()) => (mundo.datos = { mio: comercio, ofertas });
const textoDe = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
const mias = () => renderToStaticMarkup(createElement(PantallaMisOfertas, { comercioId: 'c1' }));
const cargar = (algo: Partial<Parameters<typeof PantallaCargarOferta>[0]> = {}) =>
  renderToStaticMarkup(createElement(PantallaCargarOferta, { comercioId: 'c1', tipo: null, borradorId: null, ofertaId: null, ...algo }));

beforeEach(() => {
  mundo.rol = 'ciudadano';
  mundo.claves = [];
  mundo.borradores = [];
  tengo([]);
});

describe('Mis ofertas', () => {
  it('sin ofertas: el botón para cargar la primera', () => {
    expect(textoDe(mias())).toContain('Todavía no cargaste ninguna oferta.');
    expect(mias()).toContain('href="#/mi/comercio/c1/ofertas/nueva"');
  });
  it('cada una en su sección, con lo que se puede hacer', () => {
    tengo([
      oferta(),
      oferta({ id: 'o2', nombre: 'Torta', freno: { causa: 'sin_comprobar', palabra: 'sin TACC', estado: 'espera', motivo: null, cambio: { nombre: 'Torta sin TACC' } } }),
      oferta({ id: 'o3', nombre: 'Viejo', estado: 'archivado', retirada: true }),
      oferta({ id: 'o4', nombre: 'Sacada', estado: 'archivado', motivo: 'No se vende' }),
    ]);
    const texto = textoDe(mias());
    for (const t of ['Publicadas (1)', 'En revisión (1)', 'Torta sin TACC', 'Mientras tanto se ve la de antes', 'Retiradas por vos (1)', 'Volver a publicarla', 'No se ven (1)', 'Motivo: No se vende', 'pedir que lo miren de nuevo']) {
      expect(texto).toContain(t);
    }
    expect(mias()).not.toContain('/ofertas/editar/o4');
  });
  it('le falta algo al comercio: lo dice y deja guardar borradores', () => {
    tengo([], mio({ falta_para_publicar: ['descripcion'] }));
    const texto = textoDe(mias());
    expect(texto).toContain('Para publicar falta:');
    expect(texto).not.toContain('se ve en el momento');
  });
  it('los borradores se ven aparte y dicen que están solo en este teléfono', () => {
    mundo.borradores = [{ id: 'b1', guardado: '2027-01-01T12:00:00.000Z', oferta: { ...formularioVacio('comida'), nombre: 'Locro' } }];
    const texto = textoDe(mias());
    expect(texto).toContain('Borradores en este teléfono (1)');
    expect(texto).toContain('Si cambiás de teléfono, no los vas a ver.');
    expect(texto).not.toContain('Todavía no cargaste');
  });
  it('sin comprobar, ajeno o sin sesión no muestra ofertas', () => {
    tengo(null, mio({ estado: 'reclamado' }));
    expect(textoDe(mias())).toContain('Primero hay que comprobar que sos titular.');
    tengo(null, null);
    expect(textoDe(mias())).toContain('Este comercio no está entre los tuyos.');
    mundo.rol = null;
    mundo.claves = [];
    expect(textoDe(mias())).toContain('Para ver tus ofertas necesitás ingresar.');
    expect(mundo.claves).toEqual([]);
  });
});

describe('Cargar una oferta', () => {
  it('primero pregunta qué es', () => {
    const html = cargar();
    for (const t of ['producto', 'comida', 'trabajo']) expect(html).toContain(`href="#/mi/comercio/c1/ofertas/nueva/${t}"`);
    expect(html).not.toContain('<form');
  });
  it('cada tipo pide lo suyo, y nada viene marcado', () => {
    const [producto, comida, trabajo] = (['producto', 'comida', 'trabajo'] as const).map((tipo) => cargar({ tipo }));
    expect(textoDe(producto)).toContain('Si se arrepienten');
    expect(textoDe(producto)).toContain('Fuera de San Juan');
    expect(textoDe(comida)).toContain('Se pide hasta las');
    expect(textoDe(comida)).toContain('no puse datos de personas');
    expect(textoDe(comida)).not.toContain('Si se arrepienten');
    expect(textoDe(trabajo)).toContain('¿Cómo cobrás?');
    expect(textoDe(trabajo)).not.toContain('Rubro');
    // «Prefiero no decirlo» es no haber elegido: es lo único que puede venir puesto.
    expect(producto.match(/<input[^>]*checked=""[^>]*>/g)?.length).toBe(2);
    for (const html of [comida, trabajo]) expect(html).not.toContain('checked=""');
  });
  it('editar trae lo que ya decía, con el cambio que espera encima', () => {
    tengo([oferta({ precio_centavos: 150_050, precio_sin_impuestos_centavos: 124_000, unidad: 'kilo', formas: ['en_el_local'], freno: { causa: 'no_se_vende', palabra: 'x', estado: 'espera', motivo: null, cambio: { nombre: 'Pan nuevo' } } })]);
    const html = cargar({ ofertaId: 'o1' });
    for (const v of ['value="Pan nuevo"', 'value="1500,50"', 'value="1240"']) expect(html).toContain(v);
    expect(textoDe(html)).toContain('Guardar y publicar');
    expect(textoDe(html)).not.toContain('Guardar borrador');
  });
  it('una que cargó otra persona y no dice qué es lo pregunta primero', () => {
    tengo([oferta({ tipo: null })]);
    expect(textoDe(cargar({ ofertaId: 'o1' }))).toContain('Cada cosa pide datos distintos.');
  });
  it('una oferta o un borrador que no están', () => {
    expect(textoDe(cargar({ ofertaId: 'ajena' }))).toContain('No encontramos esta oferta entre las tuyas.');
    expect(textoDe(cargar({ borradorId: 'b9' }))).toContain('Este borrador no está en este teléfono');
  });
  it('sin comprobar no hay formulario', () => {
    tengo(null, mio({ estado: 'reclamado' }));
    expect(cargar({ tipo: 'producto' })).not.toContain('<form');
  });
});
