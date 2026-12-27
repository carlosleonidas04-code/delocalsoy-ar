/** WP-3.7, parte A: las pantallas del Portal que se leen sin cuenta. */
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { DeUnGrupo, ElAviso } from './components/portal/Avisos';
import { MapasDeSismos, TotalesDeSalud } from './components/portal/SaludYSismos';
import { QUE_CUBRE, QueCubre, Tableros, Transparencia } from './components/portal/TextosFijos';
import type { TerritorioSanJuan } from './lib/expediente';
import type { AvisoPublico } from './lib/avisos';
import * as P from './lib/portal';
import type { ParSalud } from './lib/saludUrbana';
import { queCubreHoy } from './pantallas/PantallaPortal';
import { resolverRuta } from './rutas';

const texto = (nodo: Parameters<typeof renderToStaticMarkup>[0]) =>
  renderToStaticMarkup(nodo).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
const aviso = (algo: Partial<AvisoPublico> = {}, fuente: Partial<AvisoPublico['fuente']> = {}): AvisoPublico => ({
  id: 'a1', nodo_key: 'capital', titulo: 'Viento Zonda para el fin de semana', cuerpo: 'Se esperan ráfagas.', tipo: 'riesgo_climatico',
  estado: 'publicado', caduca_en: '2026-12-28', creado_en: '2026-12-19T12:00:00.000Z', ...algo,
  fuente: { fuente_key: 'smn', fecha_corte: '2026-12-19', certeza: 'verificado', ...fuente },
});

describe('avisos', () => {
  it('un vencido pasa a «Vencidos»; un desmentido no vence', () => {
    expect(P.grupoDe(aviso())).toBe('vigentes');
    expect(P.grupoDe(aviso({ estado: 'caducado' }))).toBe('vencidos');
    expect(P.grupoDe(aviso({ tipo: 'desmentido', estado: 'caducado' }))).toBe('desmentidos');
    expect(P.hastaCuando(aviso({ estado: 'caducado' }))).toBe('Venció el 28 dic 2026');
    expect(P.hastaCuando(aviso({ caduca_en: null, tipo: 'comunitario' }))).toBe('Sin fecha de vencimiento');
  });

  it('cada fila dice de qué es, de dónde, quién lo da y hasta cuándo', () => {
    expect(texto(h(DeUnGrupo, { grupo: 'vigentes', avisos: [aviso()] }))).toBe(
      'Viento Zonda para el fin de semana Clima · Capital · 19 dic 2026 · Fuente: Servicio Meteorológico Nacional · Vence el 28 dic 2026',
    );
  });

  it('sin avisos vigentes se dice que eso no significa que no pase nada', () => {
    expect(texto(h(DeUnGrupo, { grupo: 'vigentes', avisos: [] }))).toContain('No quiere decir que no pase nada.');
    expect(texto(h(DeUnGrupo, { grupo: 'vencidos', avisos: [] }))).toBe('No hay avisos vencidos.');
  });

  it('un aviso: el texto como se publicó y, antes de la fuente, que no es una alerta', () => {
    const t = texto(h(ElAviso, { aviso: aviso() }));
    expect(t.indexOf('no es una alerta oficial')).toBeLessThan(t.indexOf('De dónde sale'));
    expect(t).toContain('Se esperan ráfagas.');
    expect(t).not.toContain('Ir a la fuente');
  });

  it('el enlace a la fuente se abre aparte, y solo si es una dirección web', () => {
    const con = (fuente_url: string) => renderToStaticMarkup(h(ElAviso, { aviso: aviso({}, { fuente_url }) }));
    expect(con('https://www.smn.gob.ar/')).toMatch(/href="https:\/\/www\.smn\.gob\.ar\/" target="_blank" rel="noopener noreferrer"/);
    expect(con('javascript:alert(1)')).not.toContain('javascript:');
  });

  it('un desmentido dice «Rumor descartado» y «No vence»', () => {
    const t = texto(h(ElAviso, { aviso: aviso({ tipo: 'desmentido', estado: 'caducado' }, { certeza: 'rumor_descartado' }) }));
    for (const dice of ['Desmentido', 'Rumor descartado', 'No vence']) expect(t).toContain(dice);
    expect(t).not.toContain('ya venció');
  });

  it('una fuente sin nombre propio se lee con espacios', () => {
    expect(P.quienLoDice('municipio-capital')).toBe('Municipio capital');
    expect(P.quienLoDice('hidraulica-sj')).toBe('Departamento de Hidráulica');
  });
});

describe('salud y sismos', () => {
  const par = (algo: Partial<ParSalud>): ParSalud => ({
    indicador: 'x', nombre: 'Establecimientos', unidad: 'u', organismo: 'o', periodo: '2025', valor: 1200, estado: 'publicado',
    procedencia: { fuente_key: 'refes', source_id: 's', fecha_corte: '2026-06-30' }, ...algo,
  });

  it('sin publicar no hay número, y se dice por qué', () => {
    expect(P.totalDeSalud(par({}))).toEqual({
      cifra: '1.200',
      nota: 'Fuente: Registro Federal de Establecimientos de Salud · año 2025 · al 30 jun 2026',
    });
    expect(P.totalDeSalud(par({ valor: 0 })).cifra).toBe('0');
    expect(P.totalDeSalud(par({ estado: 'en_custodia', procedencia: null }))).toEqual({ cifra: 'Sin dato', nota: 'Cargado, falta publicarlo' });
    expect(P.totalDeSalud(par({ estado: 'sin_fuente_ingestada', valor: null, procedencia: null })).nota).toBe('Todavía no cargamos una fuente');
  });

  it('salud abre en el departamento elegido y muestra uno solo: no los compara', () => {
    const nodos = [{ nodo_key: 'iglesia', pares: [par({ valor: 3 })] }, { nodo_key: 'capital', pares: [par({ valor: 7 })] }];
    const cifras = (departamento: string | null) => [...renderToStaticMarkup(h(TotalesDeSalud, { nodos, departamento })).matchAll(/<dd>(.*?)<\/dd>/g)].map((m) => m[1]);
    expect(cifras('iglesia')).toEqual(['3']);
    expect(cifras(null)).toEqual(['7']);
    expect(cifras('zonda')).toEqual(['7']);
  });

  it('un mapa sin cargar lo dice y no se estima', () => {
    const nodo = { nodo_key: 'caucete', capa_key: 'c', nombre: null, dominio: null, estado: 'declarada', ingesta: null };
    expect(texto(h(MapasDeSismos, { nodos: [nodo] })).match(/Sin cargar/g)).toHaveLength(3);
    const con = { ...nodo, ingesta: { source_id: 's', fuente_key: 'inpres', fecha_corte: '2026-10-01', crs_normalizado: '', escala_precision: '', licencia: null } };
    const t = texto(h(MapasDeSismos, { nodos: [con] }));
    expect(t).toContain('Zonas de peligro sísmico, Caucete Publicado Fuente: Instituto Nacional de Prevención Sísmica · al 1 oct 2026 Fallas');
    const completo = { ...con, ingesta: { ...con.ingesta, escala_precision: '1:50.000', licencia: 'CC BY 4.0' } };
    expect(texto(h(MapasDeSismos, { nodos: [completo] }))).toContain('al 1 oct 2026 · Escala: 1:50.000 · Licencia: CC BY 4.0');
    expect(t.match(/Sin cargar/g)).toHaveLength(2);
  });

  it('una respuesta que no se entiende es una falla, no un vacío', async () => {
    const responde = (cuerpo: unknown) => async () => new Response(JSON.stringify(cuerpo));
    await expect(P.leerSalud(responde({ success: true, data: null }))).rejects.toMatchObject({ causa: 'ilegible' });
    await expect(P.leerSismos(responde({ data: null }))).rejects.toMatchObject({ causa: 'ilegible' });
    await expect(P.leerAvisos(responde({ data: {} }))).rejects.toMatchObject({ causa: 'ilegible' });
  });
});

describe('las que no leen nada', () => {
  it('todos los enlaces llevan a una pantalla que existe', () => {
    for (const departamento of [null, 'capital']) {
      const html = [h(Tableros, { departamento }), h(Transparencia, { departamento }), h(QueCubre)].map((p) => renderToStaticMarkup(p)).join('');
      for (const [, hash] of html.matchAll(/href="([^"]*)"/g)) expect(resolverRuta(hash)?.ruta.destino, hash).toBeTruthy();
    }
  });

  it('qué cubre va en orden alfabético y no nombra lo que no existe', () => {
    const partes = QUE_CUBRE.map((q) => q.parte);
    expect(partes).toEqual([...partes].sort((a, b) => a.localeCompare(b, 'es-AR')));
    expect(partes).not.toContain('Planificación');
  });

  it('«Hoy cubre» sale de los departamentos con datos publicados', () => {
    const l = (nombre: string, estado: string) => ({ nombre, estado }) as unknown as TerritorioSanJuan['lugares'][number];
    const lugares = [l('Capital', 'activo'), l('Caucete', 'con_fuente'), l('Iglesia', 'en_activacion'), l('Zonda', 'mapeado')];
    expect(queCubreHoy({ lugares })).toBe('Hoy cubre Capital, Caucete e Iglesia.');
    expect(queCubreHoy({ lugares: lugares.slice(3) })).toContain('Todavía no hay datos');
    expect(queCubreHoy({ lugares: lugares.slice(0, 2) })).toBe('Hoy cubre los 2 departamentos.');
  });
});
