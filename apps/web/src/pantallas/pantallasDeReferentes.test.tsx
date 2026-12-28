/** WP-3.9: qué dicen las pantallas de referentes, y qué piden antes de mandar. */
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import * as R from '../lib/referentes';
import { LoQueMeToca, UnirMiCuenta } from './PantallaLoQueConfirmo';
import { Lista, Proponer, UnReferente } from './PantallaReferentes';

const nada = () => undefined;
const ficha: R.ReferenteDeGestion = {
  id: 'r1',
  alias: 'manos_huerta',
  ambito: 'habitat',
  lugar: { clave: 'sj_capital_centro', nombre: 'Centro', escalon: 'localidad' },
  estado: 'propuesto',
  porque: 'Junta a los vecinos desde hace años.',
  motivo: null,
  propuesto_en: '2026-12-14T15:00:00.000Z',
  es_propio: false,
  con_cuenta: false,
  codigo_vence_en: null,
};
const ver = (cambio: Partial<R.ReferenteDeGestion>) => renderToStaticMarkup(h(UnReferente, { r: { ...ficha, ...cambio }, alVolver: nada }));

const organizacion = { id: 'o1', nombre: 'Club Los Pinos', dice: 'Organiza fútbol infantil.', cargada_en: '2026-12-14T15:00:00.000Z', lugar: { clave: 'sj_capital_centro', nombre: 'Centro' } };
const mio = (cambio: object): R.LoQueConfirmo =>
  ({ referente: { alias: 'manos_huerta', ambito: 'habitat', lugar: ficha.lugar }, por_contestar: [], esperan: 0, contestadas: [], ...cambio }) as unknown as R.LoQueConfirmo;
const loMio = (cambio: object, pestana: 'faltan' | 'contestadas') => renderToStaticMarkup(h(LoQueMeToca, { datos: mio(cambio), ver: pestana, alGuardar: nada }));

describe('proponer y ratificar', () => {
  it('pide cada cosa, una por vez, y avisa si es de la familia', () => {
    const p = { ...R.PROPUESTA_VACIA };
    expect(R.faltaEnPropuesta(p)).toBe('Poné un alias.');
    p.alias = 'Ana Pérez';
    expect(R.faltaEnPropuesta(p)).toMatch(/sin espacios/);
    p.alias = 'manos_huerta';
    expect(R.faltaEnPropuesta(p)).toBe('Elegí un tema.');
    p.ambito = 'habitat';
    expect(R.faltaEnPropuesta(p)).toBe('Elegí un lugar.');
    p.lugar = { departamento: 'capital', lugar: null } as R.Propuesta['lugar'];
    expect(R.faltaEnPropuesta(p)).toMatch(/10 letras/);
    p.porque = 'Junta a los vecinos.';
    expect(R.faltaEnPropuesta(p)).toMatch(/Preguntale primero/);
    p.deAcuerdo = true;
    expect(R.faltaEnPropuesta(p)).toMatch(/familia/);
    p.noEsFamilia = true;
    expect(R.faltaEnPropuesta(p)).toBeNull();
    expect(R.cuerpoDe(p)).toEqual({ nodo_key: 'capital', alias: 'manos_huerta', ambito: 'habitat', porque: 'Junta a los vecinos.', esta_de_acuerdo: true, no_es_familia: true });
  });

  it('el formulario dice que nunca va el nombre, y nada arranca marcado', () => {
    const html = renderToStaticMarkup(h(Proponer, { alVolver: nada }));
    expect(html).toContain('Nunca el nombre y apellido.');
    expect(html).not.toContain('checked');
  });

  it('quien propuso no ve cómo ratificar', () => {
    const html = ver({ es_propio: true });
    expect(html).toContain('Quien propone no ratifica.');
    expect(html).not.toContain('Número de acta');
    expect(ver({})).toContain('Número de acta');
  });

  it('de quien está ratificado dice si unió su cuenta', () => {
    expect(ver({ estado: 'ratificado' })).toContain('Hasta entonces no puede confirmar nada.');
    expect(ver({ estado: 'ratificado', codigo_vence_en: '2026-12-21T15:00:00.000Z' })).toContain('Crear otro código');
    expect(ver({ estado: 'ratificado', con_cuenta: true })).toContain('Ya unió su cuenta');
    expect(ver({ estado: 'no_ratificado', motivo: 'Falta hablar con más vecinos.' })).toContain('Motivo: Falta hablar con más vecinos.');
  });

  it('la lista dice el alias, el tema y el lugar', () => {
    const html = renderToStaticMarkup(h(Lista, { filas: [ficha], alAbrir: nada }));
    expect(html).toContain('manos_huerta');
    expect(html).toContain('· Centro');
    expect(html).toContain('Espera respuesta');
  });
});

describe('lo que confirmo', () => {
  it('sin cuenta unida pide el código, y acepta el que se copió con espacios', () => {
    expect(renderToStaticMarkup(h(UnirMiCuenta, { alUnir: nada }))).toContain('la administración te pasa un código');
    expect(R.faltaEnCodigo('hola')).toMatch(/empieza con RF/);
    expect(R.faltaEnCodigo('RF-ABCDE-23456')).toBeNull();
  });

  it('muestra a quién hay que confirmar y cuántas más esperan', () => {
    const html = loMio({ por_contestar: [organizacion], esperan: 3 }, 'faltan');
    expect(html).toContain('¿Conocés a esta organización?');
    expect(html).toContain('Organiza fútbol infantil.');
    expect(html).toContain('Sí, lo confirmo');
    expect(html).toContain('No puedo confirmarlo');
    expect(html).toContain('Hay 3 en total.');
    expect(loMio({}, 'faltan')).toContain('No hay nada acá.');
  });

  it('solo lo confirmado dice que queda en el registro', () => {
    const con = (respuesta: string) => loMio({ contestadas: [{ ...organizacion, respuesta, en: '2026-12-15T15:00:00.000Z' }] }, 'contestadas');
    expect(con('confirma')).toContain('Queda en el registro');
    expect(con('no_la_conoce')).toContain('Dijiste que no la conocés');
    expect(con('no_la_conoce')).not.toContain('registro');
    expect(con('de_cerca')).toContain('Corregir lo de Club Los Pinos');
  });
});

describe('por qué no se guardó', () => {
  const fallo = (estado: number, codigo?: string) => ({ ok: false, estado, error: '', codigo }) as Parameters<typeof R.porQueNo>[0];
  it.each([
    [403, 'decidir', /otra persona/],
    [403, 'unir', /visitante/],
    [404, 'unir', /Pedí otro/],
    [409, 'proponer', /alias/],
    [409, 'unir', /Es una por persona/],
    [0, 'contestar', /conexión/],
  ] as const)('%s al %s', (estado, que, dice) => expect(R.porQueNo(fallo(estado), que)).toMatch(dice));
  it('el código de la aplicación que no es, se dice', () => expect(R.porQueNo(fallo(403, 'codigo'), 'decidir')).toMatch(/no es/));
});
