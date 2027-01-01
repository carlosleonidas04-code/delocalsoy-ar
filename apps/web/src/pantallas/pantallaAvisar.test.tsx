/** 5.13, parte B: avisar que algo está mal y lo que ve quien decide, según lo que contesta el servidor. */
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  comoQuedoElCaso,
  fallaDelCaso,
  opcionesDelCaso,
  porQueNoSeAviso,
  quePasa,
  queSeDecidio,
  queTieneDe,
  type CasoParaMirar,
  type MiAviso,
} from '../lib/avisosDeContenido';
import PantallaAvisar, { FormularioDeAviso } from './PantallaAvisar';
import PantallaAvisosDeContenido, { DecidirAviso } from './PantallaAvisosDeContenido';

const mundo = vi.hoisted(() => ({ rol: 'moderador' as string | null, datos: null as unknown, falla: null as unknown }));
vi.mock('../hooks/useQuienEntra', () => ({
  useQuienEntra: () => ({
    revision: 'lista', causa: 'servidor', revisar: () => {}, refrescar: async () => {}, esVisitante: mundo.rol === 'visitante',
    sinSesion: mundo.rol === null, faltaSegundoPaso: false, puedeModerar: mundo.rol === 'moderador',
  }),
}));
vi.mock('../components/artefactos/SesionProvider', () => ({ useSesion: () => ({ estado: {}, refrescar: async () => {} }) }));
vi.mock('../hooks/useLectura', () => ({
  useLectura: () => ({ estado: mundo.falla === null ? 'listo' : 'falla', datos: mundo.datos, falla: mundo.falla, reintentar: () => {} }),
}));

const caso = (algo: Partial<CasoParaMirar> = {}): CasoParaMirar => ({
  id: 'k1', objeto_tipo: 'oferta', objeto_id: 'o1', comercio: 'Kiosco de ejemplo', nodo_key: 'capital', nombre: 'Remedios sueltos', categoria: null, descripcion: null, frase: null,
  estado: 'espera', oculto: false, desde: '2026-12-20T15:00:00.000Z', avisos: 2, que_tiene: ['no_se_vende'], detalles: [], pedido: null, alerta: null, se_puede_corregir: true, le_toca_a_otra: false, visto: 'v', ...algo,
});
const textoDe = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').replace(/ ([.:,])/g, '$1');
const dibujar = (e: Parameters<typeof renderToStaticMarkup>[0]) => textoDe(renderToStaticMarkup(e));
const fallo = (estado: number, codigo?: string) => ({ ok: false as const, estado, error: '', falta: [], codigo });

beforeEach(() => {
  mundo.rol = 'moderador';
  mundo.falla = null;
});

describe('Avisar que algo está mal', () => {
  const sobre = { tipo: 'oferta' as const, id: 'o1' };
  beforeEach(() => {
    mundo.datos = { nombre: 'Pan casero', comercio: 'Panadería de ejemplo', comercio_id: 'c1' };
  });
  it('viene completado sobre qué se avisa, sin nada marcado', () => {
    const html = renderToStaticMarkup(createElement(PantallaAvisar, { sobre }));
    expect(textoDe(html)).toContain('Pan casero · Panadería de ejemplo');
    for (const t of ['Muestra datos de una persona', 'Vende algo que no se puede', 'No se muestra quién avisó', 'Nada se saca solo']) expect(html).toContain(t);
    expect(html).not.toContain('checked');
    expect(textoDe(html)).not.toContain('Podés avisar sin cuenta');
  });
  it('sin cuenta, o con la de visitante, se puede avisar y dice qué cambia', () => {
    for (const rol of [null, 'visitante']) {
      mundo.rol = rol;
      const t = dibujar(createElement(PantallaAvisar, { sobre }));
      expect(t).toContain('Podés avisar sin cuenta. Con tu cuenta, además, te contamos qué se decidió.');
      expect(t).toContain('Enviar el aviso');
    }
  });
  it('si ya no está a la vista, no pide nada', () => {
    mundo.datos = null;
    mundo.falla = { causa: 'servidor', codigo: '404' };
    const t = dibujar(createElement(PantallaAvisar, { sobre }));
    expect(t).toContain('no hace falta avisar');
    expect(t).not.toContain('Enviar el aviso');
  });
  it('de un comercio no pregunta por lo que vende', () => {
    expect(queTieneDe('comercio').map(([c]) => c)).not.toContain('no_se_vende');
    expect(dibujar(createElement(FormularioDeAviso, { tipo: 'comercio', id: 'c1', conCuenta: true, alIngresar: () => {} }))).not.toContain('Vende algo');
  });
  it('dice qué pasa después, sin prometer lo que no va a pasar', () => {
    expect(quePasa('oferta', { ya_estaba: false, oculto: true }, true).join(' ')).toContain('La oferta queda oculta');
    const sinCuenta = quePasa('comercio', { ya_estaba: false, oculto: false }, false).join(' ');
    expect(sinCuenta).toContain('se sigue viendo');
    expect(sinCuenta).toContain('no vamos a poder contarte');
    expect(quePasa('oferta', { ya_estaba: true, oculto: false }, true)[0]).toContain('Ya lo habías avisado');
  });
  it('por qué no se mandó', () => {
    expect(porQueNoSeAviso(fallo(400, 'texto'))).toContain('dato de una persona');
    expect(porQueNoSeAviso(fallo(401))).toContain('lo que escribiste sigue acá');
    expect(porQueNoSeAviso(fallo(429))).toContain('Probá mañana');
    expect(porQueNoSeAviso(fallo(429), false)).toContain('Podés ingresar con tu cuenta');
    expect(quePasa('oferta', { ya_estaba: true, oculto: false }, false)[0]).toContain('desde tu conexión');
  });
});

describe('Lo que avisaste', () => {
  const mio = (algo: Partial<MiAviso>): MiAviso => ({ id: 'a1', objeto_tipo: 'oferta', comercio: 'Kiosco de ejemplo', que_tiene: 'falso', creado_en: '2026-12-20T15:00:00.000Z', accion: null, motivo: null, decidido_en: null, ...algo });
  it('muestra qué se decidió y el motivo', () => {
    mundo.datos = { data: [mio({ accion: 'dejar', motivo: 'El precio es el que cobra.', decidido_en: '2026-12-22T15:00:00.000Z' }), mio({ id: 'a2' })] };
    const t = dibujar(createElement(PantallaAvisar, { sobre: null }));
    expect(t).toContain('Una oferta de Kiosco de ejemplo Es falso o confunde · lo avisaste el 20 dic 2026 Se dejó como está el 22 dic 2026. Motivo: El precio es el que cobra.');
    expect(t).toContain('Todavía lo estamos mirando.');
  });
  it('sin cuenta pide ingresar', () => {
    mundo.rol = null;
    expect(dibujar(createElement(PantallaAvisar, { sobre: null }))).toContain('Ingresá para ver lo que avisaste');
    expect(queSeDecidio(mio({ accion: 'corregir', decidido_en: '2026-12-22T15:00:00.000Z' }))).toContain('que lo corrija');
  });
});

describe('Avisos sobre lo publicado', () => {
  it('la lista dice cómo está, qué dicen y cuántos avisos', () => {
    mundo.datos = { data: [caso(), caso({ id: 'k2', objeto_tipo: 'comercio', nombre: null, descripcion: 'Pan.', oculto: true, que_tiene: ['datos_de_persona', 'falso'], avisos: 1 })], total: 2, por_pagina: 10 };
    const t = dibujar(createElement(PantallaAvisosDeContenido));
    expect(t).toContain('Sigue a la vista Vende algo que no se puede Oferta «Remedios sueltos» · Capital · Entró el 20 dic 2026 · 2 avisos');
    expect(t).toContain('Está oculta mientras la mirás Muestra datos de una persona · Es falso o confunde Descripción de Kiosco de ejemplo');
  });
  it('sin permiso no muestra nada', () => {
    mundo.rol = 'ciudadano';
    expect(dibujar(createElement(PantallaAvisosDeContenido))).toContain('Esta parte es solo para quienes moderan.');
  });
  it('al abrir uno: lo publicado, lo que contaron y quién lee el motivo', () => {
    const html = renderToStaticMarkup(createElement(DecidirAviso, { c: caso({ detalles: ['Los vende por unidad.'], pedido: 'Sacá la marca.' }), alVolver: () => {} }));
    const t = textoDe(html);
    for (const x of ['«Remedios sueltos»', '«Los vende por unidad.»', 'Sacá la marca.', 'Lo leen quien lo publicó y quien avisó']) expect(t).toContain(x);
    expect(html).not.toContain('checked');
  });
  it('si lo avisó quien está mirando y hay otra persona, no decide', () => {
    const suyo = caso({ le_toca_a_otra: true });
    mundo.datos = { data: [suyo], total: 1, por_pagina: 10 };
    expect(dibujar(createElement(PantallaAvisosDeContenido))).toContain('Le toca a otra persona');
    const t = dibujar(createElement(DecidirAviso, { c: suyo, alVolver: () => {} }));
    expect(t).toContain('Lo avisaste con tu cuenta');
    expect(t).not.toContain('Motivo');
    expect(fallaDelCaso({ ...fallo(403), error: 'lo avisaste con tu cuenta: x' })).toContain('otra persona');
  });
  it('las opciones son las que el servidor acepta', () => {
    const claves = (c: CasoParaMirar) => opcionesDelCaso(c).map(([k]) => k);
    expect(claves(caso())).toEqual(['sacar', 'corregir', 'dejar']);
    expect(claves(caso({ se_puede_corregir: false }))).toEqual(['sacar', 'dejar']);
    expect(claves(caso({ objeto_tipo: 'comercio', descripcion: 'Pan.' }))).toEqual(['sacar', 'dejar']);
    expect(claves(caso({ objeto_tipo: 'comercio', descripcion: null }))).toEqual(['dejar']);
  });
  it('cómo quedó no dice que se ve si sigue oculta', () => {
    expect(comoQuedoElCaso('corregir', caso({ oculto: true }))[0]).toContain('Sigue oculta');
    expect(comoQuedoElCaso('dejar', caso({ oculto: true }))[0]).toContain('se ve de nuevo');
    expect(fallaDelCaso(fallo(409))).toContain('Volvé a la lista');
  });
});
