/** WP-3.7, parte B: patrimonio, cuidarlo y publicar un aviso. */
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
// Las reglas reales del servidor: lo que arma cada pantalla tiene que pasarlas.
import { AvisoAltaSchema, PatrimonioCustodiaSchema, PatrimonioObservacionAltaSchema } from '../../../packages/contracts/src/index';
import { LosVigentes } from './components/InicioAvisosPanel';
import { ElAviso } from './components/portal/Avisos';
import { DejarTestimonio, LaFicha, LaLista, LoQueCambio, LosTestimonios } from './components/portal/Patrimonio';
import * as P from './lib/patrimonio';
import { cuerpoDelAviso, claveDeFuente, EN_BLANCO, faltaEnElAviso, LUGARES_DE_UN_AVISO, porQueNoSePublico, type AvisoEscrito } from './lib/publicarAviso';
import { CuidarUno } from './pantallas/PantallaCuidarPatrimonio';
import { EscribirAviso } from './pantallas/PantallaPublicarAviso';
import { resolverRuta } from './rutas';

const texto = (nodo: Parameters<typeof renderToStaticMarkup>[0]) =>
  renderToStaticMarkup(nodo).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
const ficha = (algo: Partial<P.FichaDePatrimonio> = {}): P.FichaDePatrimonio => ({
  activo_id: 'm1', titulo: 'Molino de ejemplo', nodo_key: 'jachal', lugar: 'Huaco', visibilidad: 'generalized',
  proteccion_nivel: 'provincial_ley', proteccion_norma: 'Ley 6801', demostracion: false, conservacion_estado: null,
  reglas_acceso: [{ regla: 'Abierto por la mañana.', fuente: 'Municipio' }], cambios: [], ...algo,
});

describe('la ficha de un lugar', () => {
  it('dice quién la protege, por qué vía y con qué norma', () => {
    const t = texto(h(LaFicha, { ficha: ficha() }));
    expect(t).toBe('Huaco, Jáchal Qué protección tiene Protección provincial Por ley. Norma: Ley 6801. Cómo se accede Abierto por la mañana. Fuente: Municipio.');
  });

  it('sin declaratoria no dice que no valga', () => {
    expect(texto(h(LaFicha, { ficha: ficha({ proteccion_nivel: 'sin_declaratoria', proteccion_norma: '' }) }))).toContain(
      'Sin declaratoria registrada No quiere decir que no tenga valor.',
    );
  });

  it('en reserva lo dice, sin departamento', () => {
    const t = texto(h(LaFicha, { ficha: ficha({ visibilidad: 'restricted', nodo_key: null, lugar: null }) }));
    expect(t).toMatch(/^Su ubicación está en reserva\./);
    expect(t).not.toContain('Jáchal');
  });

  it('el estado de conservación se muestra solo si alguien lo cargó con un motivo', () => {
    const conEstado = { conservacion_estado: 'Regular' };
    expect(texto(h(LaFicha, { ficha: ficha(conEstado) }))).not.toContain('Regular');
    const cambios = [{ que: ['conservacion' as const], motivo: 'Informe del 3 de octubre.', creado_en: '2026-12-20T12:00:00.000Z' }];
    expect(texto(h(LaFicha, { ficha: ficha({ ...conEstado, cambios }) }))).toContain('Estado de conservación Regular');
  });

  it('qué cambió, cuándo y por qué', () => {
    const cambios = [{ que: ['proteccion' as const, 'norma' as const, 'ubicacion' as const], motivo: 'Salió la ley.', creado_en: '2026-12-20T12:00:00.000Z' }];
    expect(texto(h(LoQueCambio, { cambios }))).toBe(
      'Qué cambió en esta ficha Cambió la protección, la norma y qué se muestra de la ubicación · 20 dic 2026 Salió la ley.',
    );
    expect(texto(h(LoQueCambio, { cambios: [] }))).toBe('');
  });

  it('la lista lleva a cada ficha y la de cuidar, a cambiarla', () => {
    const lista = (a: (id: string) => string) => renderToStaticMarkup(h(LaLista, { lugares: [ficha()], a }));
    expect(lista(P.hashDePatrimonio)).toContain('href="#lugar/m1"');
    expect(lista(P.hashDeCuidar)).toContain('href="#/gestion/patrimonio/m1"');
    expect(resolverRuta('#/gestion/patrimonio/m1')).toMatchObject({ ruta: { id: 'cuidarUnPatrimonio' }, parametros: { id: 'm1' } });
  });
});

describe('testimonios', () => {
  it('se lee lo que se vio y el día; lo que no se marcó no se nombra', () => {
    const t = texto(h(LosTestimonios, {
      testimonios: [{ id: 't', fecha_observacion: '2026-10-19', checklist: { grietas: true, maderos: true, muros: false }, nota: 'Hay grietas al norte.' }],
    }));
    expect(t).toBe('«Hay grietas al norte.» Vio grietas y maderas · 19 oct 2026 Son testimonios, no un diagnóstico. No mostramos nombres.');
  });

  it('hace falta un día que ya pasó y contar algo; el servidor acepta lo que se manda', () => {
    expect(P.faltaEnTestimonio('', 'x', '2026-12-27')).toBe('Decí qué día lo viste.');
    expect(P.faltaEnTestimonio('2026-12-28', 'x', '2026-12-27')).toContain('todavía no llegó');
    expect(P.faltaEnTestimonio('2026-12-27', '  ', '2026-12-27')).toBe('Contá qué viste.');
    expect(P.faltaEnTestimonio('2026-12-27', 'Grietas', '2026-12-27')).toBeNull();
    const checklist = P.casillas(['techos', 'grietas']);
    expect(checklist).toEqual({ cornisas: false, grietas: true, maderos: false, muros: false, techos: true });
    expect(PatrimonioObservacionAltaSchema.safeParse({ fecha_observacion: '2026-12-27', nota: 'Grietas', checklist }).success).toBe(true);
  });

  it('a las 22 h de San Juan todavía es el mismo día', () => {
    expect(P.hoyEnSanJuan(new Date('2026-12-28T01:00:00Z'))).toBe('2026-12-27');
  });

  it('el formulario avisa antes que hace falta una cuenta y que se habla del edificio', () => {
    const t = texto(h(DejarTestimonio, { id: 'm1' }));
    for (const dice of ['nunca de personas', 'Hace falta tu cuenta', 'Cornisas', 'Grietas', 'Maderas', 'Muros', 'Techos', 'No marcarla no afirma que esté sano']) expect(t).toContain(dice);
  });
});

describe('cuidar el patrimonio', () => {
  it('manda solo lo que cambió, y el servidor lo acepta con su motivo', () => {
    const antes = P.escritoDe(ficha());
    expect(P.cambiosDe(antes, antes)).toEqual({});
    const cambios = P.cambiosDe(antes, { ...antes, visibilidad: 'restricted', proteccion_norma: ' ' });
    expect(cambios).toEqual({ visibilidad: 'restricted', proteccion_norma: '' });
    expect(PatrimonioCustodiaSchema.safeParse({ ...cambios, motivo: 'Lo pidió el municipio.' }).success).toBe(true);
    expect(PatrimonioCustodiaSchema.safeParse(cambios).success).toBe(false);
  });

  it('viene con lo que ya dice la ficha y avisa qué se lee y qué no', () => {
    const html = renderToStaticMarkup(h(CuidarUno, { ficha: ficha(), alGuardar: () => undefined }));
    expect(html).toMatch(/<option value="provincial_ley" selected="">/);
    expect(html).toMatch(/checked=""[^>]*\/>Solo la zona/);
    for (const dice of ['El punto exacto está en reserva', 'Lo puede leer cualquiera.', 'no se vuelve a mostrar', '0 de 500 letras. Mínimo 10.']) expect(html).toContain(dice);
  });

  it('cada falla en palabras, sin repetir lo que dijo el servidor', () => {
    expect(P.porQueNoSeGuardo({ ok: false, estado: 400, error: 'contiene datos personales identificables (dni)' } as never, 'cambio')).toBe(P.DATOS_DE_PERSONAS);
    for (const estado of [0, 400, 401, 403, 404, 409, 429, 500]) {
      for (const que of ['testimonio', 'cambio'] as const) {
        expect(P.porQueNoSeGuardo({ ok: false, estado, error: 'jwt expirado' } as never, que)).not.toMatch(/jwt/);
      }
    }
  });
});

describe('publicar un aviso', () => {
  const completo: AvisoEscrito = {
    tipo: 'riesgo_climatico', titulo: 'Viento Zonda el sábado', cuerpo: 'Se esperan ráfagas fuertes desde la mañana.', nodo_key: 'san_juan',
    quien: 'Protección Civil', enlace: '', fecha_corte: '2026-12-26', certeza: 'verificado', caduca_en: '2026-12-28',
  };

  it('dice qué falta, uno por vez', () => {
    const falta = (algo: Partial<AvisoEscrito>) => faltaEnElAviso({ ...completo, ...algo }, '2026-12-27');
    expect(faltaEnElAviso(EN_BLANCO)).toBe('El título es muy corto.');
    expect(falta({ cuerpo: 'Viento' })).toBe('Contá un poco más qué pasa.');
    expect(falta({ quien: ' ' })).toBe('Decí quién lo dice. Sin fuente no hay aviso.');
    expect(falta({ enlace: 'javascript:alert(1)' })).toContain('https://');
    expect(falta({ fecha_corte: '' })).toBe('Poné la fecha de la fuente.');
    expect(falta({ certeza: null })).toBe('Elegí qué tan seguro es.');
    expect(falta({ caduca_en: '' })).toBe('Poné hasta cuándo vale.');
    expect(falta({ caduca_en: '2026-12-25' })).toBe('El vencimiento no puede ser antes que la fecha de la fuente.');
    expect(falta({ fecha_corte: '2026-12-28' })).toBe('La fecha de la fuente todavía no llegó.');
    expect(falta({ caduca_en: '2026-12-26' })).toContain('ya no vale');
    expect(falta({})).toBeNull();
    expect(falta({ tipo: 'comunitario', caduca_en: '' })).toBeNull();
    expect(falta({ tipo: 'desmentido', certeza: null, caduca_en: '' })).toBeNull();
  });

  it('lo que se manda lo acepta el servidor, para todo San Juan y para los 19', () => {
    expect(cuerpoDelAviso(completo)).toMatchObject({ fuente_key: 'proteccion-civil', fuente_nombre: 'Protección Civil', nodo_key: 'san_juan' });
    const casos = [completo, { ...completo, tipo: 'comunitario', caduca_en: '', enlace: 'https://ejemplo.gob.ar/x' }, { ...completo, tipo: 'desmentido', certeza: null, caduca_en: '' }] as AvisoEscrito[];
    for (const a of casos) expect(AvisoAltaSchema.safeParse(cuerpoDelAviso(a))).toMatchObject({ success: true });
    expect(cuerpoDelAviso(casos[2]).certeza).toBe('rumor_descartado');
    expect(LUGARES_DE_UN_AVISO).toHaveLength(20);
    expect(claveDeFuente('S.M.N.')).toBe('s-m-n');
  });

  it('antes de publicar se ve cómo queda, y que después no se borra', () => {
    const t = texto(h(EscribirAviso, { inicial: completo, pasoInicial: 'ver' }));
    expect(t).toMatch(/^Así lo van a ver Clima · Todo San Juan Viento Zonda el sábado/);
    for (const dice of ['Fuente: Protección Civil · 26 dic 2026', 'Vale hasta el 28 dic 2026', 'no se borra', 'Publicar el aviso', 'Corregir']) expect(t).toContain(dice);
  });

  it('un desmentido no pregunta qué tan seguro es', () => {
    const t = texto(h(EscribirAviso, { inicial: { ...completo, tipo: 'desmentido' } }));
    expect(t).toContain('siempre va como «rumor descartado»');
    expect(t).toContain('Vale hasta (opcional)');
    expect(t).not.toContain('¿Qué tan seguro es?');
  });

  it('un aviso repetido lo dice', () => {
    expect(porQueNoSePublico({ ok: false, estado: 409, error: 'x' } as never)).toContain('ya está publicado');
  });
});

describe('avisos publicados', () => {
  const aviso = {
    id: 'a1', nodo_key: 'san_juan', titulo: 'Viento Zonda', cuerpo: 'Ráfagas.', tipo: 'riesgo_climatico' as const, estado: 'publicado' as const,
    caduca_en: '2026-12-28', creado_en: '2026-12-26T12:00:00.000Z',
    fuente: { fuente_key: 'proteccion-civil', fuente_nombre: 'Protección Civil', fecha_corte: '2026-12-26', certeza: 'verificado' as const },
  };
  it('la fuente se lee como se escribió, y uno para toda la provincia lo dice', () => {
    const t = texto(h(ElAviso, { aviso }));
    expect(t).toContain('Clima · Todo San Juan');
    expect(t).toContain('Protección Civil');
    expect(t).not.toContain('Ver qué pasa en');
  });
  it('en Inicio, cada uno lleva al aviso entero', () => {
    const html = renderToStaticMarkup(h(LosVigentes, { avisos: [aviso] }));
    expect(html).toContain('href="#/portal/avisos/a1"');
    expect(html).toContain('Clima · Fuente: Protección Civil · Vence el 28 dic 2026');
    expect(html).toContain('no es una alerta oficial');
  });
});
