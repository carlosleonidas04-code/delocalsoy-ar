import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { opcionesDe, type Pendiente } from './lib/gestion';
import * as L from './lib/lugares';
import { LaFicha } from './pantallas/PantallaLugarPublico';
import { TambienSePublica } from './pantallas/PantallaGestion';
import { MisPropuestas, YaHayUno } from './pantallas/PantallaSumarLugar';
import { resolverRuta } from './rutas';

const CENTRO = { clave: 'sj_capital_centro', nombre: 'Centro', escalon: 'localidad' as const };
const CAPITAL = { clave: 'capital', nombre: 'Capital', escalon: 'departamento' as const };
const ficha = (extra: Partial<L.FichaDeLugar> = {}): L.FichaDeLugar => ({
  id: 'l1',
  nombre: 'Biblioteca de ejemplo',
  tipo: 'Bibliotecas y cultura',
  lugar: { ...CENTRO, migas: [CAPITAL] },
  protegido: false,
  donde: 'Frente a la plaza',
  detalle: null,
  aportes: [],
  fuente: { nombre: 'Vecinos, con revisión', fecha_corte: '2026-12-27' },
  desde: '2026-12-27T12:00:00Z',
  ...extra,
});
const aporte = (de_que: L.AportePublicado['de_que'], texto: string, en = '2026-12-20T12:00:00Z') => ({ de_que, texto, en });
const texto = (html: string) => html.replace(/<!-- -->/g, '');
const dibujar = (f: L.FichaDeLugar) => texto(renderToString(createElement(LaFicha, { ficha: f })));

describe('la ficha de un lugar público', () => {
  it('lo que nadie cargó dice «Sin dato», y no que falte', () => {
    const html = dibujar(ficha());
    expect(html.match(/Sin dato/g)).toHaveLength(3);
    expect(html).toContain('Nadie cargó estos datos todavía. No quiere decir que no tenga.');
    expect(html).toContain('Fuente: Vecinos, con revisión · al 27 de diciembre de 2026');
    expect(html).toContain('Dónde queda: Frente a la plaza');
    expect(html).not.toContain('Lo que contaron los vecinos');
  });
  it('de cada cosa va lo último que se contó, con su fecha y sin nombres', () => {
    const html = dibujar(
      ficha({ aportes: [aporte('horario', 'De 9 a 13'), aporte('ya_no_esta', 'Se mudó a Trinidad'), aporte('horario', 'De 8 a 12', '2026-12-01T12:00:00Z')] }),
    );
    expect(html).toContain('De 9 a 13');
    expect(html).not.toContain('De 8 a 12');
    expect(html).toContain('Ya no está o se mudó.');
    expect(html).toContain('«Se mudó a Trinidad»');
    expect(html).toContain('Lo contó un vecino · 20 dic 2026');
    expect(html).not.toContain('Nadie cargó');
  });
  it('de un lugar protegido se dice la zona', () => {
    const html = dibujar(ficha({ protegido: true, donde: null }));
    expect(html).toContain('Lugar protegido: mostramos la zona, no el punto exacto.');
    expect(html).not.toContain('Dónde queda');
  });
  it('el historial va del más nuevo al más viejo y termina en la carga', () => {
    expect(L.historialDe(ficha({ aportes: [aporte('entrada', 'Hay rampa')] }))).toEqual([
      'Se sumó cómo es la entrada · 20 dic 2026',
      'Se cargó en la plataforma · 27 dic 2026',
    ]);
  });
});

describe('lo que falta, uno por vez', () => {
  it('al contar algo', () => {
    expect(L.faltaEnAporte(null, '')).toBe('Elegí de qué se trata.');
    expect(L.faltaEnAporte('horario', ' 9 ')).toBe('Contá un poco más.');
    expect(L.faltaEnAporte('horario', 'De 9 a 13')).toBeNull();
  });
  it('al sumar un lugar', () => {
    const pasos: Partial<L.Propuesta>[] = [{ nombre: 'Canchita' }, { que_es: 'deporte' }, { donde: 'La esquina' }, { abierto: true }];
    let p = L.PROPUESTA_VACIA;
    const dichos = pasos.map((paso) => {
      const falta = L.faltaEnPropuesta(p);
      p = { ...p, ...paso };
      return falta;
    });
    expect(dichos).toEqual(['Decí cómo se llama.', 'Elegí qué es.', 'Decí dónde queda.', 'Marcá la casilla si es un lugar abierto a la comunidad.']);
    expect(L.faltaEnPropuesta(p)).toBeNull();
    expect(L.cuerpoDe('capital', p)).toEqual({ lugar: 'capital', nombre: 'Canchita', que_es: 'deporte', donde: 'La esquina', abierto_a_la_comunidad: true });
  });
  it('si no llegó, lo dice sin repetir lo que contestó el servidor', () => {
    const fallo = (estado: number, error = '') => L.porQueNoLlego({ ok: false, estado, error, falta: [] });
    expect(fallo(400, 'el texto parece tener datos personales identificables')).toBe(L.DATOS_DE_PERSONAS);
    expect(fallo(0)).toContain('no se guarda dos veces');
    expect(fallo(401)).toContain('Lo que escribiste sigue acá');
  });
});

describe('a dónde lleva cada lugar', () => {
  it('a su ficha, a la de patrimonio, a la del comercio o a ninguna', () => {
    expect(L.direccionDe({ id: 'a', abre: 'lugar' })).toBe('#/que-hay/a');
    expect(L.direccionDe({ id: 'a', abre: 'patrimonio' })).toBe('#lugar/a');
    expect(L.direccionDe({ id: 'a', abre: 'comercio' })).toBe('#comercio/a');
    expect(L.direccionDe({ id: 'a', abre: null })).toBeNull();
    // Lo que el teléfono guardó antes de esta versión no trae el código.
    expect(L.direccionDe({})).toBeNull();
  });
  it('las direcciones abren su pantalla', () => {
    expect(resolverRuta(L.hashDeLugarPublico('abc'))?.ruta.id).toBe('lugarPublico');
    expect(resolverRuta(L.hashDeSumar('sj_capital_centro'))).toMatchObject({ ruta: { id: 'sumarLugar' }, parametros: { clave: 'sj_capital_centro' } });
    expect(resolverRuta('#/territorio/capital/hay')?.ruta.id).toBe('expediente');
  });
  it('avisa si ya hay uno parecido, y deja seguir', () => {
    const html = texto(renderToString(createElement(YaHayUno, { lugar: { id: 'l1', nombre: 'Biblioteca de ejemplo', abre: 'lugar', protegido: false, lugar: CENTRO } })));
    expect(html).toContain('Ya hay uno parecido: Biblioteca de ejemplo, en Centro.');
    expect(html).toContain('Si es otro, seguí.');
  });
});

describe('lo que propuso la cuenta', () => {
  const propuesto = (estado: L.LugarPropuesto['estado'], motivo: string | null): L.LugarPropuesto => ({
    id: estado, nombre: `Canchita ${estado}`, que_es: 'deporte', lugar: CENTRO, estado, motivo, creado_en: '2026-12-27T12:00:00Z',
  });
  it('dice cómo quedó y por qué; solo lo publicado tiene ficha', () => {
    const html = texto(
      renderToString(createElement(MisPropuestas, { lugares: [propuesto('propuesto', null), propuesto('rechazado', 'Es una casa.'), propuesto('aprobado', 'Se comprobó.')] })),
    );
    expect(html).toContain('En revisión');
    expect(html).toContain('Motivo: Es una casa.');
    expect(html.match(/#\/que-hay\//g)).toHaveLength(1);
  });
});

describe('en Gestión', () => {
  const pendiente = (extra: Partial<Pendiente>): Pendiente => ({
    tipo: 'recurso', id: 'x', titulo: 'Canchita', texto: null, estado: 'propuesto', nodo_key: 'capital', lugar: 'Centro', entro: '2026-12-27T12:00:00Z',
    demostracion: false, comercio: null, evidencia_revisada: null, prueba: null, prueba_enlace: null, nombra: null, tambien: null, ...extra,
  });
  const dice = (p: Pendiente) => texto(renderToString(createElement(TambienSePublica, { p })));
  it('de un lugar propuesto se lee qué es y dónde queda, y se pide cuidar las casas', () => {
    const p = pendiente({ tambien: 'deporte|Frente a la plaza | al lado del canal' });
    expect(dice(p)).toContain('Cancha o club. Dónde queda: Frente a la plaza | al lado del canal');
    expect(dice(p)).toContain('Fijate que no sea la casa de alguien');
    expect(opcionesDe(p).map((o) => o.texto)).toEqual(['Publicar', 'No publicar']);
    expect(opcionesDe(pendiente({}))[0].texto).toBe('Publicar en el mapa');
  });
  it('de un dato de un lugar se lee de qué habla, y se decide en su ruta', () => {
    const p = pendiente({ tipo: 'aporte', estado: 'espera', tambien: 'horario' });
    expect(dice(p)).toContain('De qué habla: El horario');
    expect(dice(p)).not.toContain('solo la zona');
    const protegido = dice(pendiente({ tipo: 'aporte', estado: 'espera', tambien: 'horario|zona' }));
    expect(protegido).toContain('De qué habla: El horario');
    expect(protegido).toContain('se muestra solo la zona');
    expect(opcionesDe(p)[0].pedido('a1', 'Se comprobó en la puerta.')).toMatchObject({ camino: '/api/lugares/aportes/a1/estado', cuerpo: { estado: 'publicado' } });
  });
});
