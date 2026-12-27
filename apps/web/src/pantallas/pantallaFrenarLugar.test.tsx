/** 5.13, parte C: «Frenar los pedidos de un lugar», según lo que contesta el servidor. */
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { FrenarLugarSchema } from '@delocalsoy/contracts';
import { EstadoDeMisComercios } from '../components/titulares/EstadoDeMisComercios';
import { cuantoDuro, fallaDelFrenoDeLugar, leerFrenos, paraQuienCompra, paraQuienVende, queFaltaParaFrenar, type FrenoPuesto, type LosFrenos } from '../lib/frenosDeLugar';
import type { LugarElegido } from '../lib/lugarElegido';
import PantallaFrenarLugar, { FrenoFuera, PonerUnFreno, UnFrenoPuesto } from './PantallaFrenarLugar';

const mundo = vi.hoisted(() => ({ administra: true, datos: null as unknown, claves: [] as (string | null)[] }));
vi.mock('../components/artefactos/SesionProvider', () => ({ useSesion: () => ({ estado: {}, refrescar: async () => {} }) }));
vi.mock('../hooks/useQuienEntra', () => ({
  useQuienEntra: () => ({
    revision: 'lista', causa: 'servidor', revisar: () => {}, refrescar: async () => {},
    sinSesion: false, faltaSegundoPaso: false, puedeModerar: true, puedeAdministrarIngestas: mundo.administra,
  }),
}));
vi.mock('../hooks/useLectura', () => ({
  useLectura: (_: unknown, clave: string | null) => {
    mundo.claves.push(clave);
    return { estado: 'listo', datos: mundo.datos, falla: null, reintentar: () => {} };
  },
}));

const CENTRO = { alcance: 'lugar', clave: 'sj_capital_centro', lugar: 'Centro' } as const;
const puesto = (mas: Partial<FrenoPuesto> = {}): FrenoPuesto => ({
  ...CENTRO, id: 'f1', causa: 'falla', motivo: null, desde: '2026-12-27T13:40:00.000Z', revisar_en: '2099-12-27T14:40:00.000Z', comercios: 15, ...mas,
});
const DONDE: LosFrenos['donde'] = [
  { ...CENTRO, comercios: 15 },
  { alcance: 'departamento', clave: 'capital', lugar: 'Capital', comercios: 40 },
  { alcance: 'todo', clave: 'todo', lugar: '', comercios: 60 },
];
const textoDe = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
const nada = () => {};

describe('Frenar los pedidos de un lugar', () => {
  beforeEach(() => {
    mundo.administra = true;
    mundo.claves = [];
    mundo.datos = { data: { donde: DONDE, puestos: [], sacados: [] } };
  });
  const pantalla = (elegido: LugarElegido | null = { departamento: 'capital', lugar: { clave: CENTRO.clave } } as LugarElegido) =>
    renderToStaticMarkup(createElement(PantallaFrenarLugar, { elegido }));

  it('moderar no alcanza: no pide nada', () => {
    mundo.administra = false;
    expect(textoDe(pantalla())).toContain('Esta parte es solo para quienes administran.');
    expect(mundo.claves).toEqual([]);
  });

  it('se elige dónde, por qué y cuándo, sin nada marcado', () => {
    const html = pantalla();
    for (const t of ['No hay ningún lugar frenado.', 'Solo en Centro', 'En todo Capital', 'En todos los lugares', 'Falla de la plataforma', 'Mañana a las 8', 'No se saca solo.']) expect(textoDe(html)).toContain(t);
    expect(html).not.toContain('checked');
    expect(mundo.claves).toEqual(['/api/gestion/frenos?lugar=sj_capital_centro']);
    pantalla(null);
    expect(mundo.claves.at(-1)).toBe('/api/gestion/frenos?lugar=capital');
  });

  it('falta de a una cosa, y el motivo solo con «Otro»', () => {
    const p = { donde: DONDE[0], causa: 'falla', motivo: '', revisar: 'una_hora' } as const;
    expect(queFaltaParaFrenar({ ...p, donde: null })).toBe('Elegí dónde.');
    expect(queFaltaParaFrenar({ ...p, causa: null })).toBe('Elegí por qué.');
    expect(queFaltaParaFrenar({ ...p, causa: 'otro', motivo: 'corto' })).toContain('10 letras');
    expect(queFaltaParaFrenar({ ...p, revisar: null })).toBe('Elegí cuándo lo miramos de nuevo.');
    expect(queFaltaParaFrenar(p)).toBeNull();
    expect(FrenarLugarSchema.safeParse({ alcance: 'todo', clave: 'todo', causa: 'falla', revisar: 'una_hora', codigo: '123456' }).success).toBe(true);
  });

  it('antes de frenar muestra lo que se va a leer, y pide el código', () => {
    const texto = textoDe(
      renderToStaticMarkup(createElement(PonerUnFreno, { opciones: DONDE, inicial: { donde: DONDE[0], causa: 'falla', motivo: '', revisar: 'una_hora' }, pasoInicial: 'revisar', alAbrir: nada, alPoner: nada })),
    );
    for (const t of ['Comercios que venden 15', 'Lo miramos en 1 hora', 'Por ahora no se pueden hacer pedidos en Centro, por una falla de la plataforma.', 'No es por tu comercio', 'Frenar ahora']) expect(texto).toContain(t);
    const otro = { ...DONDE[2], causa: 'otro', motivo: 'Hay un corte de luz' } as const;
    expect(paraQuienCompra(otro)).toBe('Por ahora no se pueden hacer pedidos en todos los lugares. Hay un corte de luz. Podés mirar y pasar por el local. Lo que ya te aceptaron sigue igual.');
    expect(paraQuienVende({ ...DONDE[1], causa: 'engano', motivo: null })).toContain('en Capital, por una sospecha de engaño.');
  });

  it('el puesto: no se saca solo, y a la hora dice que hay que mirarlo', () => {
    const uno = (f: FrenoPuesto) => textoDe(renderToStaticMarkup(createElement(UnFrenoPuesto, { freno: f, alVolver: nada })));
    expect(uno(puesto())).toContain('Los pedidos nuevos están frenados en Centro.');
    expect(uno(puesto())).toContain('Lo probé y anda');
    expect(uno(puesto())).not.toContain('Ya es la hora');
    expect(uno(puesto({ revisar_en: '2026-12-01T00:00:00.000Z' }))).toContain('Ya es la hora de mirarlo.');
    mundo.datos = { data: { donde: DONDE, puestos: [puesto()], sacados: [{ ...puesto({ causa: 'otro', motivo: 'Hubo un corte de luz' }), hasta: '2026-12-27T15:50:00.000Z' }] } };
    const lista = textoDe(pantalla());
    expect(lista).toContain('Centro una falla de la plataforma · desde el 27 dic 2026, 10:40');
    expect(lista).toMatch(/Hubo un corte de luz ?\. Desde el 27 dic 2026, 10:40 ?, 2 horas y 10 minutos/);
  });

  it('al sacarlo nombra el que sigue puesto, y no dice que entran pedidos donde no', () => {
    const TODO = { alcance: 'todo', clave: 'todo', lugar: '' } as const;
    const CAPITAL = { alcance: 'departamento', clave: 'capital', lugar: 'Capital' } as const;
    const al = (f: Partial<FrenoPuesto>, encima: Partial<FrenoPuesto>[] = [], adentro: Partial<FrenoPuesto>[] = [], avisados = 2) =>
      textoDe(
        renderToStaticMarkup(
          createElement(FrenoFuera, {
            f: puesto(f),
            sacado: { desde: '2026-12-27T10:00:00Z', hasta: '2026-12-27T12:00:00Z', avisados, siguen: { encima: encima.map(puesto), adentro: adentro.map(puesto) } },
            alVolver: nada,
          }),
        ),
      );
    expect(al(TODO)).toContain('✓ Ya entran pedidos en todos los lugares.');
    expect(al(TODO, [], [{}])).toContain('✓ Ya entran pedidos en los demás lugares. Centro sigue frenado.');
    expect(al(TODO, [], [{}])).not.toContain('en todos los lugares');
    expect(al(CAPITAL, [], [{}, { lugar: 'Concepción' }])).toContain('✓ Ya entran pedidos en el resto de Capital. Centro y Concepción siguen frenados.');
    expect(al({}, [TODO], [], 0)).toContain('Todavía no entran pedidos en Centro: sigue puesto el freno de todos los lugares.');
    expect(al({ ...CAPITAL, comercios: 0 }, [], [{}], 0)).toContain('Ahí todavía no se puede comprar. Centro sigue frenado.');
    expect(al({}, [TODO], [], 0)).toContain('No avisamos a nadie.');
    expect(al({})).toContain('Avisamos a quienes llevan 2 comercios');
  });

  it('lee la respuesta tal como la manda el servidor', async () => {
    const cuerpo = { success: true, data: { donde: DONDE, puestos: [], sacados: [] } };
    vi.stubGlobal('fetch', async () => new Response(JSON.stringify(cuerpo)));
    vi.stubGlobal('window', { localStorage: { getItem: () => null } });
    await expect(leerFrenos('/api/gestion/frenos?lugar=capital')).resolves.toEqual(cuerpo);
    vi.unstubAllGlobals();
  });

  it('cuánto duró y qué falló, en palabras', () => {
    const desde = '2026-12-27T10:00:00Z';
    expect(cuantoDuro(desde, '2026-12-27T10:00:20Z')).toBe('menos de un minuto');
    expect(cuantoDuro(desde, '2026-12-27T11:01:00Z')).toBe('1 hora y 1 minuto');
    expect(cuantoDuro(desde, '2026-12-29T12:30:00Z')).toBe('2 días y 2 horas');
    const falla = (estado: number, codigo?: string) => fallaDelFrenoDeLugar({ ok: false, estado, error: '', falta: [], codigo });
    expect(falla(403, 'codigo')).toContain('Ese código no es');
    expect(falla(409, 'cambio_concurrente')).toContain('Alguien ya lo frenó');
    expect(falla(409, 'segundo_paso')).toContain('segundo paso');
    expect(falla(400, 'texto')).toContain('lo va a leer cualquiera');
  });

  it('en «Mi comercio» se lee por qué no entran pedidos', () => {
    mundo.datos = {
      data: [{ comercio_id: 'c1', titulo: 'Librería', nodo_key: 'capital', estado: 'comprobado', en_revision: false, correccion_pedida: false, motivo: null, falta_para_publicar: [], falta_para_recibir_pedidos: ['lugar_frenado'], frenos_de_lugar: [puesto()] }],
      segundo_paso_activo: true,
    };
    const texto = textoDe(renderToStaticMarkup(createElement(EstadoDeMisComercios, { alVencerse: nada, alCambiar: nada })));
    expect(texto).toContain('Cortamos los pedidos nuevos en Centro, por una falla de la plataforma. No es por tu comercio');
    expect(texto).toContain('Que se saque el freno de los pedidos de tu lugar.');
  });
});
