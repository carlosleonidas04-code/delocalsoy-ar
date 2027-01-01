/** 5.13, parte B: lo que lee quien vende de una decisión, y la segunda revisión de los dos lados. */
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ListaDeRevisiones, MirarloDeNuevo } from '../components/gestion/SegundasRevisiones';
import {
  comoQuedoLaRevision,
  comoVa,
  fallaDeLaRevision,
  hastaCuando,
  porQueNoSePidio,
  porQueNoSeRetiro,
  queSeDecidioEn,
  type MiDecision,
  type RevisionParaMirar,
} from '../lib/segundasRevisiones';
import PantallaDecisiones, { UnaDecision } from './PantallaDecisiones';

const mundo = vi.hoisted(() => ({ rol: 'ciudadano' as string | null, datos: null as unknown }));
vi.mock('../hooks/useQuienEntra', () => ({
  useQuienEntra: () => ({ revision: 'lista', causa: 'servidor', revisar: () => {}, refrescar: async () => {}, esVisitante: false, sinSesion: mundo.rol === null, faltaSegundoPaso: false, puedeModerar: true }),
}));
vi.mock('../components/artefactos/SesionProvider', () => ({ useSesion: () => ({ estado: {}, refrescar: async () => {} }) }));
vi.mock('../hooks/useLectura', () => ({ useLectura: () => ({ estado: 'listo', datos: mundo.datos, falla: null, reintentar: () => {} }) }));

const nada = () => {};
const DIA = '2026-12-20T15:00:00.000Z';
const mia = (algo: Partial<MiDecision> = {}): MiDecision => ({
  de: 'oferta', decision_id: 'f1', objeto_tipo: 'oferta', nombre: 'Pan casero', era_un_cambio: false, comercio_id: 'c1', comercio: 'Panadería de ejemplo',
  que: 'no_se_publica', motivo: 'No se entiende qué es.', decidida_en: DIA, pedir_hasta: '2027-01-19T15:00:00.000Z', revision: null, sacado: null, ...algo,
});
const revision = (algo: Partial<NonNullable<MiDecision['revision']>> = {}) => ({
  id: 'r1', estado: 'espera' as const, pedida_en: DIA, contestar_hasta: '2026-12-28T15:00:00.000Z', contestada_en: null, motivo: null, detalle: 'Es pan de molde.', se_puede_retirar: true, ...algo,
});
const paraMirar = (algo: Partial<RevisionParaMirar> = {}): RevisionParaMirar => ({
  id: 'r1', de: 'oferta', objeto_tipo: 'oferta', comercio: 'Panadería de ejemplo', nodo_key: 'capital', nombre: 'Pan casero', categoria: 'pan_dulce', descripcion: null, frase: null, cambio: null, que: 'no_se_publica',
  motivo_primero: 'No se entiende qué es.', decidida_en: DIA, por_que: 'no_vieron', detalle: 'Es pan de molde.', pedida_en: DIA, contestar_hasta: '2026-12-28T15:00:00.000Z',
  se_puede_cambiar: true, alerta: null, es_tuyo: false, la_decidiste: false, le_toca_a_otra: false, visto: 'v', ...algo,
});
const textoDe = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').replace(/ ([.:,])/g, '$1');
const dibujar = (e: Parameters<typeof renderToStaticMarkup>[0]) => textoDe(renderToStaticMarkup(e));
const fallo = (estado: number, codigo?: string, error = '') => ({ ok: false as const, estado, error, falta: [], codigo });

beforeEach(() => {
  mundo.rol = 'ciudadano';
});

describe('Qué se decidió sobre lo tuyo', () => {
  it('la lista dice qué se decidió, cuándo y qué se puede hacer', () => {
    mundo.datos = { data: [mia(), mia({ decision_id: 'f2', objeto_tipo: 'comercio', nombre: null, que: 'sacada', revision: revision() })] };
    const t = dibujar(createElement(PantallaDecisiones));
    expect(t).toContain('Oferta «Pan casero» No se publica · 20 dic 2026 Podés pedir otra revisión hasta el 19 ene 2027');
    expect(t).toContain('Lo que dice Panadería de ejemplo Se sacó · 20 dic 2026 Pediste otra revisión: se contesta hasta el 28 dic 2026');
  });
  it('sin cuenta pide ingresar, y sin nada lo dice', () => {
    mundo.datos = { data: [] };
    expect(dibujar(createElement(PantallaDecisiones))).toContain('No hay nada frenado ni sacado');
    mundo.rol = null;
    expect(dibujar(createElement(PantallaDecisiones))).toContain('Ingresá con la cuenta de tu comercio');
  });
  it('al abrir una: el motivo, el formulario sin nada marcado y hasta cuándo', () => {
    const html = renderToStaticMarkup(createElement(UnaDecision, { d: mia(), alVolver: nada }));
    for (const x of ['Motivo: No se entiende qué es.', 'Hay algo que no vieron', 'Sin nombres ni teléfonos', 'Pedir la revisión', 'Se puede pedir una vez, hasta el 19 ene 2027']) expect(textoDe(html)).toContain(x);
    expect(html).not.toContain('checked');
  });
  it('pasado el plazo no se pide, y con una pedida tampoco', () => {
    const vencida = dibujar(createElement(UnaDecision, { d: mia({ pedir_hasta: null }), alVolver: nada }));
    expect(vencida).toContain('hasta 30 días después');
    expect(vencida).not.toContain('Pedir la revisión');
    const espera = dibujar(createElement(UnaDecision, { d: mia({ pedir_hasta: null, revision: revision() }), alVolver: nada }));
    expect(espera).toContain('En revisión La pediste el 20 dic 2026. Se contesta hasta el 28 dic 2026. Mientras tanto, la decisión sigue como está.');
    expect(espera).toContain('Retirar el pedido');
  });
  it('contestada dice si cambió, el motivo y que es la última', () => {
    const igual = dibujar(createElement(UnaDecision, { d: mia({ revision: revision({ estado: 'igual', contestada_en: DIA, motivo: 'Sigue sin decir qué lleva.', se_puede_retirar: false }) }), alVolver: nada }));
    for (const x of ['Sigue igual', 'Motivo: Sigue sin decir qué lleva.', 'Es la última revisión']) expect(igual).toContain(x);
    expect(igual).not.toContain('Retirar el pedido');
    expect(comoVa(mia({ revision: revision({ estado: 'cambio' }) }))).toContain('cambió la decisión');
  });
  it('de una edición dice que lo de antes sigue', () => {
    expect(queSeDecidioEn(mia({ era_un_cambio: true }))).toContain('Lo de antes sigue igual');
    expect(queSeDecidioEn(mia({ era_un_cambio: true, que: 'a_corregir' }))).toContain('corregir el cambio');
  });
  it('un comercio frenado: qué cambia, quién lee el motivo y cómo pedir otra revisión', () => {
    const freno = { de: 'freno', objeto_tipo: 'comercio', nombre: null, que: 'frenado', motivo: 'Cobró y no entregó.' } as const;
    const t = dibujar(createElement(UnaDecision, { d: mia(freno), alVolver: nada }));
    for (const x of ['Tu comercio está frenado Panadería de ejemplo', 'Pedidos nuevos no entran', 'No se saca solo', 'Motivo: Cobró y no entregó.', 'afuera no se publica', 'Pedir la revisión']) expect(t).toContain(x);
    const sacado = mia({ ...freno, pedir_hasta: null, sacado: { en: DIA, motivo: 'Los pedidos se entregaron.' } });
    const s = dibujar(createElement(UnaDecision, { d: sacado, alVolver: nada }));
    for (const x of ['Se sacó el freno', 'Motivo: Los pedidos se entregaron.', 'Estuvo frenado']) expect(s).toContain(x);
    for (const x of ['30 días', 'Pedir la revisión', 'no entran']) expect(s).not.toContain(x);
    expect(comoVa(sacado)).toBe('El freno se sacó el 20 dic 2026');
  });
  it('por qué no se pidió o no se retiró', () => {
    expect(porQueNoSePidio(fallo(400, 'texto'))).toContain('teléfono');
    expect(porQueNoSePidio(fallo(409, 'ya_pedida'))).toContain('ya se pidió');
    expect(porQueNoSePidio(fallo(401))).toContain('lo que escribiste sigue acá');
    expect(porQueNoSePidio(fallo(0))).toContain('no sabemos si llegó');
    expect(porQueNoSeRetiro(fallo(409))).toContain('Ya la contestaron');
  });
});

describe('Segundas revisiones, para quien modera', () => {
  it('la lista dice hasta cuándo y si le toca a otra persona', () => {
    mundo.datos = { data: [paraMirar({ le_toca_a_otra: true, la_decidiste: true })], total: 1, por_pagina: 10 };
    const t = dibujar(createElement(ListaDeRevisiones, { alIngresar: nada, alAbrir: nada }));
    expect(t).toContain('Le toca a otra persona Oferta «Pan casero» No se publica · Capital');
    expect(hastaCuando(paraMirar(), Date.parse('2026-12-27T15:00:00Z'))).toBe('Hasta el 28 dic 2026');
    expect(hastaCuando(paraMirar(), Date.parse('2026-12-29T15:00:00Z'))).toContain('Había que contestarla');
  });
  it('al abrir una: lo publicado, la primera decisión y por qué la piden', () => {
    const html = renderToStaticMarkup(createElement(MirarloDeNuevo, { r: paraMirar(), alVolver: nada }));
    for (const x of ['«Pan casero» · categoría «pan dulce»', 'No se publica · 20 dic 2026 Motivo: No se entiende qué es.', 'Hay algo que no vieron. «Es pan de molde.»', 'Cambiar la decisión', 'Dejarla igual', 'Si la cambiás, la oferta queda a la vista']) expect(textoDe(html)).toContain(x);
    expect(html).not.toContain('checked');
  });
  it('si es de su comercio, o le toca a otra persona, no hay formulario', () => {
    expect(dibujar(createElement(MirarloDeNuevo, { r: paraMirar({ le_toca_a_otra: true }), alVolver: nada }))).toContain('Lo avisaste con tu cuenta');
    for (const algo of [{ es_tuyo: true }, { le_toca_a_otra: true }, { la_decidiste: true, le_toca_a_otra: true }]) {
      const t = dibujar(createElement(MirarloDeNuevo, { r: paraMirar(algo), alVolver: nada }));
      expect(t).toContain('la tiene que mirar otra persona');
      expect(t).not.toContain('Contestar');
    }
  });
  it('si no hay nadie más, la mira quien decidió, y lo dice', () => {
    const t = dibujar(createElement(MirarloDeNuevo, { r: paraMirar({ la_decidiste: true }), alVolver: nada }));
    expect(t).toContain('así que la mirás vos');
    expect(t).toContain('Contestar');
  });
  it('la de un comercio frenado no muestra nada publicado, y dice que se saca el freno', () => {
    const t = dibujar(createElement(MirarloDeNuevo, { r: paraMirar({ de: 'freno', objeto_tipo: 'comercio', nombre: null, categoria: null, que: 'frenado' }), alVolver: nada }));
    expect(t).toContain('Comercio Panadería de ejemplo · Capital');
    expect(t).toContain('Si la cambiás, se saca el freno del comercio');
    expect(t).not.toContain('Lo que se publicó');
  });
  it('si ya cambió lo publicado, solo se puede dejar igual', () => {
    const t = dibujar(createElement(MirarloDeNuevo, { r: paraMirar({ se_puede_cambiar: false }), alVolver: nada }));
    expect(t).not.toContain('Cambiar la decisión');
    expect(t).toContain('ya no se puede dar vuelta');
  });
  it('cómo quedó y por qué no se guardó', () => {
    expect(comoQuedoLaRevision('cambio', paraMirar({ cambio: { nombre: 'Pan' } }))[0]).toContain('Se hace el cambio');
    expect(comoQuedoLaRevision('cambio', paraMirar({ objeto_tipo: 'comercio' }))[0]).toContain('La descripción se ve de nuevo');
    expect(comoQuedoLaRevision('cambio', paraMirar({ objeto_tipo: 'comercio', descripcion: null, frase: 'Hay pan' }))[0]).toBe('✓ Cambió la decisión. La frase no vuelve sola: el comercio la puede escribir de nuevo.');
    expect(comoQuedoLaRevision('igual', paraMirar())[0]).toContain('queda como estaba');
    expect(fallaDeLaRevision(fallo(409, undefined, 'alguien avisó algo de esta oferta'))).toContain('«Avisos»');
    expect(fallaDeLaRevision(fallo(409))).toContain('Volvé a la lista');
    expect(fallaDeLaRevision(fallo(403, undefined, 'la primera decisión fue tuya'))).toContain('otra persona');
  });
});
