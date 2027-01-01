/** WP-3.10: qué muestran las pantallas de murales, y qué no. */
import type { CasoDeMural, FichaDeMural, MiMuralEntero, MuralEnLista } from '@delocalsoy/contracts';
import { createElement as h, type ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { SesionProvider } from '../components/artefactos/SesionProvider';
import { DecidirCuenta, DecidirDisputa, DecidirReclamo, DecidirSugerido } from './PantallaComprobarMurales';
import { Reclamar } from './PantallaEsMiMural';
import { ElMio } from './PantallaMisMurales';
import { LaFicha } from './PantallaMural';
import { LaLista } from './PantallaMurales';
import { Sumar } from './PantallaSumarMural';

const nada = () => undefined;
const ver = (e: ReactElement) => renderToStaticMarkup(h(SesionProvider, null, e));
const lugar = { clave: 'sj_capital_centro', nombre: 'Centro', escalon: 'localidad' as const };
const mural: MuralEnLista = { id: 'm1', nombre: 'Zonda', donde: 'Mitre y Rioja', lugar, punto: null, artistas: ['Ana'], foto_id: 'f1', dominio_publico: false, autor: null };
const solo: MuralEnLista = { ...mural, id: 'm2', nombre: null, artistas: [], foto_id: null };
const delLugar = { lugar, departamento: 'capital', centro: null, murales: [mural, solo] };
const artista = { id: 'r1', nombre: 'Ana', palabras: null, comprobado_en: '2026-12-12T12:00:00.000Z', recibe_mensajes: true, recibe_aportes: false, alias: null };
const ficha: FichaDeMural = { ...mural, artistas: [artista] };

describe('murales y arte', () => {
  it('la lista separa los que esperan a su artista, que van sin foto', () => {
    const html = ver(h(LaLista, { datos: delLugar }));
    const [con, esperan] = html.split('Esperan a su artista');
    expect(con).toContain('/api/fotos/f1/400');
    expect(esperan).not.toContain('<img');
    expect(html).toContain('No hay puntajes ni «más vistos»');
  });
  it('sin artista no hay mensajes ni aportes: ofrece «Es mío»', () => {
    const html = ver(h(LaFicha, { mural: { ...solo, artistas: [] } }));
    expect(html).toContain('Es mío');
    for (const no of ['Dejarle un mensaje', 'Hacerle un aporte', 'Darle las gracias']) expect(html).not.toContain(no);
  });
  it('el aporte se ofrece solo con un alias comprobado, y se dice si no recibe', () => {
    expect(ver(h(LaFicha, { mural: ficha }))).toContain('Quien lo pintó no recibe aportes por acá.');
    const con = ver(h(LaFicha, { mural: { ...ficha, artistas: [{ ...artista, recibe_aportes: true, alias: 'ana.sol' }] } }));
    expect(con).toContain('Hacerle un aporte');
    expect(con).not.toContain('no recibe aportes');
  });
  it('sumar pregunta primero si lo pintó', () => {
    const html = ver(h(Sumar, { datos: delLugar }));
    expect(html).toContain('¿Lo pintaste vos?');
    expect(html).not.toContain('type="file"');
  });
  it('al reclamar nada viene elegido ni marcado', () => {
    const html = ver(h(Reclamar, { datos: { ...delLugar, elegido: null } }));
    expect(html).not.toMatch(/checked=""/);
    expect(html).toContain('Uno que todavía no está');
  });
});

describe('mis murales', () => {
  const mio: MiMuralEntero = {
    id: 'r1', mural_id: 'm1', nombre: 'Zonda', donde: 'Mitre y Rioja', lugar, nombre_artistico: 'Ana', estado: 'comprobado', mural_estado: 'publicado', motivo: null, puede_pedir_otra_revision: false, sin_palabras: false,
    mandado_en: '2026-12-10T12:00:00.000Z', comprobado_en: '2026-12-12T12:00:00.000Z', pruebas: 2, se_ve_la_foto: true, sin_contestar: 1, muestra: { foto: true, mensajes: true, aportes: false },
    gracias: 38, mensajes: [{ id: 'x1', firma: 'alguien de Centro', texto: '¡Qué lindo!', en: '2026-12-22T12:00:00.000Z', respuesta: null }], alias: null, segundo_paso: false,
  };
  const verMio = (cambio: Partial<MiMuralEntero>) => ver(h(ElMio, { m: { ...mio, ...cambio }, dicho: '', setDicho: nada, releer: nada, alSacar: nada }));
  it('muestra lo que le dejaron, y dice que no se publica', () => {
    const html = verMio({});
    expect(html).toContain('38 personas');
    expect(html).toContain('Solo lo ves vos.');
    expect(html).toContain('Alguien de Centro');
  });
  it('mientras se comprueba no hay placa ni mensajes', () => {
    const html = verMio({ estado: 'espera', mensajes: [], gracias: 0 });
    expect(html).toContain('2 pruebas');
    expect(html).toContain('foto y mensajes');
    expect(html).not.toContain('Ver la placa');
  });
  it('deja sumar pruebas si se las piden, y pedir otra revisión si se puede', () => {
    expect(verMio({ estado: 'pide_mas', motivo: 'Falta el boceto' })).toContain('Mandar las pruebas');
    expect(verMio({ estado: 'no_comprobado', puede_pedir_otra_revision: true })).toContain('Pedir que lo mire otra persona');
  });
});

describe('comprobar murales', () => {
  const c = (tipo: CasoDeMural['tipo']): CasoDeMural => ({ tipo, id: 'm1', nombre: null, donde: 'Mitre', lugar, entro: '2026-12-20T12:00:00.000Z', es_parte: false });
  const r = (id: string, dia: string) => ({ id, mandado_en: `2026-12-${dia}T12:00:00.000Z`, nombre_artistico: `Artista ${id}`, otras_personas: null, palabras: id === 'r1' ? 'Un sol para el barrio.' : null, aclaracion: null, pruebas: ['boceto' as const], cuantas: 2, pide: { foto: true, mensajes: true, aportes: false }, ya_comprobado: false, otra_revision: null });
  const juntos = { visto: 'v', foto_id: null, artista_dicho: null, reclamos: [r('r1', '18'), r('r2', '22')] };
  it('en todos los casos pide decir que no hay relación, y nada arranca marcado', () => {
    const casos = [
      h(DecidirSugerido, { c: c('sugerido'), d: { visto: 'v', foto_id: null, artista_dicho: null, lo_reclama: false, otra_revision: null, parecidos: [{ nombre: null, donde: 'Mitre', sacado: true }] }, alDecidir: nada }),
      h(DecidirReclamo, { c: c('reclamo'), d: { ...juntos, reclamos: [r('r1', '18')] }, alDecidir: nada }),
      h(DecidirDisputa, { c: c('disputa'), d: juntos, alDecidir: nada }),
      h(DecidirCuenta, { c: c('cuenta'), d: { visto: 'v', nombre_completo: 'Ana de Prueba', alias: 'ana.sol' }, alDecidir: nada }),
    ].map(ver);
    for (const html of casos) {
      expect(html).toContain('No tengo relación con quien lo sumó');
      expect(html).not.toMatch(/checked=""/);
    }
    expect(casos[0]).toContain('su artista pidió sacarlo');
    expect(casos[2]).toContain('A ninguna le decimos quién es la otra.');
    expect(casos[3]).toContain('No mandes plata.');
  });
  it('quien modera lee las palabras antes de que se vean, y puede no mostrarlas', () => {
    const html = ver(h(DecidirReclamo, { c: c('reclamo'), d: { ...juntos, reclamos: [r('r1', '18')] }, alDecidir: nada }));
    expect(html).toContain('«Un sol para el barrio.»');
    expect(html).toContain('No mostrarlas');
    expect(ver(h(DecidirReclamo, { c: c('reclamo'), d: { ...juntos, reclamos: [r('r2', '22')] }, alDecidir: nada }))).not.toContain('No mostrarlas');
  });
  it('las pruebas no se abren solas', () => {
    expect(ver(h(DecidirReclamo, { c: c('reclamo'), d: { ...juntos, reclamos: [r('r1', '18')] }, alDecidir: nada }))).toContain('Al abrirlos queda anotado que los miraste.');
  });
});
