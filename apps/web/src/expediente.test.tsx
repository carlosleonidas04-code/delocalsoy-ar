/**
 * WP-3.2: Mi lugar, la ficha de cada lugar y dónde está la plataforma. Los
 * textos son los de docs/pantallas/FICHAS_PANTALLAS_EXPEDIENTE_DEL_LUGAR.md.
 */
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { TarjetasDeLugar } from './components/lugar/PiezasDeLugar';
import { QueHay } from './components/lugar/QueHay';
import { QuienLoCuida } from './components/lugar/QuienLoCuida';
import {
  ESTADOS,
  convergenciaEnPalabras,
  corroboracionesEnPalabras,
  fuenteEnPalabras,
  guardarLectura,
  lecturaGuardada,
  leerExpediente,
  leerHijos,
  nombreDeFuente,
  reportesEnPalabras,
  type Expediente,
} from './lib/expediente';
import { DEPARTAMENTOS } from './lib/departamentos';
import { claveDe, hashDeExpediente, type LugarElegido, hashDeReporte } from './lib/lugarElegido';
import { HistorialDelReporte } from './pantallas/PantallaReporte';
import { guardarLugar, leerLugarGuardado } from './lib/lugarGuardado';
import { destinoEnBarra, tituloDeDestino } from './lib/navegacionIA';
import { resolverRuta } from './rutas';

const IGLESIA = { clave: 'iglesia', nombre: 'Iglesia', escalon: 'departamento' as const };
const MALIMAN = { clave: 'sj_iglesia_maliman', nombre: 'Malimán', escalon: 'paraje' as const };
const NADIE = { mapeado: 0, con_fuente: 0, en_activacion: 0, activo: 0 };
const cobertura = { con: 1, de: 3, escalon: 'paraje' as const };
const paraje = (cambios: Partial<Expediente> = {}): Expediente => ({
  lugar: { ...MALIMAN, migas: [IGLESIA], activacion: { estado: 'mapeado', desde: null }, punto: null },
  hay: { estado: 'sin_dato' },
  pasa: { estado: 'con_dato', dato: { abiertos: 0, por_estado: [] }, cobertura, fuentes: [] },
  cuida: { estado: 'sin_dato' },
  hijos: { total: 0, por_estado: NADIE },
  generado_en: '2026-12-19T17:02:00.000Z',
  ...cambios,
});
const tarjetas = (e: Expediente) => renderToStaticMarkup(createElement(TarjetasDeLugar, { expediente: e }));
const respuesta = (status: number, cuerpo: unknown) => async () => new Response(JSON.stringify(cuerpo), { status });

/** Un almacén que se puede llenar o cerrar. */
function almacen(cerrado = false) {
  const guardado = new Map<string, string>();
  const siSePuede = <T,>(hacer: () => T): T => {
    if (cerrado) throw new Error('SecurityError');
    return hacer();
  };
  vi.stubGlobal('window', {
    localStorage: {
      getItem: (k: string) => siSePuede(() => guardado.get(k) ?? null),
      setItem: (k: string, v: string) => siSePuede(() => void guardado.set(k, v)),
      removeItem: (k: string) => siSePuede(() => void guardado.delete(k)),
    },
  });
  return guardado;
}
afterEach(() => vi.unstubAllGlobals());

describe('las direcciones', () => {
  it('cada parte de la ficha tiene la suya, y una parte que no existe no abre nada', () => {
    expect(resolverRuta('#/territorio')?.ruta.id).toBe('donde');
    expect(resolverRuta('#/territorio/capital')?.parametros).toMatchObject({ clave: 'capital', vista: undefined });
    for (const vista of ['hay', 'pasa', 'cuida'] as const) {
      expect(resolverRuta(hashDeExpediente('sj_capital_centro', vista))?.parametros).toEqual({ clave: 'sj_capital_centro', vista });
    }
    for (const mala of ['#/territorio/capital/otra', '#/territorio/Capital', '#/territorio/capital/hay/x', '#/territorio/']) {
      expect(resolverRuta(mala), mala).toBeNull();
    }
  });
  it('en la barra marcan Inicio y Portal, con su nombre en palabras', () => {
    expect([destinoEnBarra('expediente'), destinoEnBarra('donde')]).toEqual(['inicio', 'portal']);
    expect(tituloDeDestino('donde')).toBe('Dónde está la plataforma');
  });
});

describe('leer la ficha', () => {
  it('un lugar que no existe es una respuesta; que no conteste, una falla', async () => {
    expect(await leerExpediente('marte', respuesta(404, { success: false }))).toBeNull();
    await expect(leerExpediente('capital', respuesta(500, {}))).rejects.toMatchObject({ causa: 'servidor' });
    await expect(leerExpediente('capital', async () => Promise.reject(new Error('red')))).rejects.toMatchObject({ causa: 'sinConexion' });
    await expect(leerHijos('marte', 1, respuesta(404, {}))).rejects.toMatchObject({ causa: 'noExiste' });
  });
});

describe('las tres tarjetas', () => {
  it('sin nada: dice que no hay dato y nunca muestra un cero', () => {
    const html = tarjetas(paraje());
    for (const texto of [
      'Sin dato todavía.',
      'Nadie publicó datos de este lugar todavía.',
      'Todavía no hay reportes de este lugar.',
      'Todavía no hay referentes ni mediadores en este lugar.',
      'Los reportes los revisa la moderación de Iglesia.',
    ]) expect(html).toContain(texto);
    expect(html).not.toMatch(/>[^<]*\b0\b/);
  });

  it('con pocos reportes no hay cifra propia, y la del departamento va aparte y con su nombre', () => {
    const superior = {
      lugar: IGLESIA,
      dato: { abiertos: 11, por_estado: [{ estado: 'received' as const, cantidad: 11 }] },
      cobertura,
      fuentes: [],
    };
    const html = tarjetas(paraje({ pasa: { estado: 'insuficiente_datos', nivel_superior: superior } }));
    expect(html).toMatch(/Pocos reportes todavía\.<\/p><div class="lugar-arriba"><p><strong>Dato de Iglesia<\/strong><\/p><p>11 reportes abiertos/);
    expect(html).toContain('Este lugar todavía tiene pocos datos para mostrar una cifra propia.');
    const solo = tarjetas(paraje({ pasa: { estado: 'insuficiente_datos', nivel_superior: null } }));
    expect(solo).toContain('Pocos reportes todavía.');
    expect(solo).not.toContain('Dato de');
  });

  it('con datos: cuántos, de cuántas fuentes, y singular cuando es uno', () => {
    const tipo = { tipo: 'patrimonio', nombre: 'Patrimonio', ejemplos: [], fuentes: [] };
    const ley = { nombre: 'Ley 24.790', fecha_corte: '1997' };
    const con = (cantidad: number, fuentes: (typeof ley)[]) =>
      tarjetas(paraje({ hay: { estado: 'con_dato', dato: { por_tipo: [{ ...tipo, cantidad }] }, cobertura, fuentes } }));
    expect(con(1, [ley])).toContain('1 lugar o servicio · 1 fuente');
    expect(con(1, [ley])).toContain('Fuente: Ley 24.790 · 1997');
    expect(con(14, [ley, { nombre: 'IGN', fecha_corte: '2026-11-30' }])).toContain('14 lugares y servicios · 2 fuentes');
    expect(con(14, [ley, { nombre: 'IGN', fecha_corte: '2026-11-30' }])).toContain('Último dato: 30 de noviembre de 2026');
    expect(con(3, [])).toContain('<p>3 lugares y servicios</p>');
  });

  it('todo resuelto no se confunde con que nunca hubo reportes', () => {
    expect(reportesEnPalabras({ dato: { abiertos: 0, por_estado: [{ estado: 'resolved', cantidad: 6 }] } })).toBe(
      'Ningún reporte abierto. Los que hubo están resueltos.',
    );
    expect(reportesEnPalabras({ dato: { abiertos: 1, por_estado: [{ estado: 'received', cantidad: 1 }] } })).toBe('1 reporte abierto');
  });
});

describe('El detalle de un reporte', () => {
  const reporte = {
    id: 'a1',
    categoria: 'Luminaria averiada',
    descripcion: 'No anda.',
    estado: 'in_progress' as const,
    creado_en: '2026-12-09T15:00:00.000Z',
    lugar: { clave: 'capital', nombre: 'Capital', escalon: 'departamento' as const, migas: [] },
    punto: null,
    historial: [
      { de: 'received', a: 'evaluating', en: '2026-12-10T15:00:00.000Z', justificacion: 'Se está revisando.' },
      { de: 'evaluating', a: 'in_progress', en: '2026-12-11T15:00:00.000Z', justificacion: ' ' },
    ],
    corroboraciones: 'pocas' as const,
    observado: false,
    admite_confirmar: false,
    se_arreglo: 'pocas' as const,
  };
  it('su dirección abre la pantalla y ninguna otra cosa', () => {
    expect(resolverRuta(hashDeReporte('a1-B_2'))).toMatchObject({ ruta: { destino: 'reporte' }, parametros: { id: 'a1-B_2' } });
    for (const mal of ['#/senal', '#/senal/', '#/senal/a/b', '#/senal/a b', `#/senal/${'a'.repeat(65)}`]) expect(resolverRuta(mal), mal).toBeNull();
    expect(destinoEnBarra('reporte')).toBe('inicio');
  });
  it('el historial va del cambio más nuevo al más viejo, con todas las explicaciones', () => {
    const texto = renderToStaticMarkup(createElement(HistorialDelReporte, { reporte })).replace(/<[^>]*>/g, '');
    expect(texto).toMatch(/11 dic.*Pasó a .*En gestión: sin explicación\..*10 dic.*En evaluación: Se está revisando\..*9 dic.*Recibido\.$/);
  });
});

describe('Qué pasa', () => {
  it('las categorías que coinciden, sin cifras, y las corroboraciones desde 5', () => {
    expect(convergenciaEnPalabras(['Arbolado', 'Luminaria', 'Vereda'])).toBe('En este lugar hay reportes abiertos de Arbolado, Luminaria y Vereda.');
    expect(corroboracionesEnPalabras('pocas')).toBe('Pocas corroboraciones');
    expect(corroboracionesEnPalabras(7)).toBe('7 personas lo corroboran');
  });
});

describe('Qué hay', () => {
  const fuente = { nombre: 'Ley de prueba', fecha_corte: null };
  const html = renderToStaticMarkup(
    createElement(QueHay, {
      expediente: paraje({
        hijos: { total: 3, por_estado: { ...NADIE, mapeado: 3 } },
        hay: {
          estado: 'con_dato',
          cobertura,
          fuentes: [fuente],
          dato: {
            por_tipo: [
              {
                tipo: 'patrimonio',
                nombre: 'Patrimonio',
                cantidad: 5,
                fuentes: [fuente],
                ejemplos: [
                  { id: 'l1', nombre: 'Alero', abre: 'lugar', lugar: MALIMAN, protegido: true },
                  { id: 'l2', nombre: 'Molino', abre: null, lugar: MALIMAN, protegido: false },
                ],
              },
            ],
          },
        },
      }),
    }),
  );
  it('cada tipo con su fuente, y dice cuántos faltan mostrar', () => {
    expect(html).toContain('Fuente: Ley de prueba · sin fecha');
    expect(html).toContain('Van los primeros 2 de 5, en orden alfabético.');
    expect(html).toContain('Ver los 5');
    expect(html).toContain('href="#/que-hay/l1"');
    expect(html).not.toContain('#/que-hay/l2');
    expect(html).toContain('/sumar"');
    expect(html).toContain('Hay datos de 1 de 3 parajes de adentro.');
    expect(html).not.toContain('todavía sin datos propios');
  });
  it('de un lugar protegido se dice la zona', () => {
    expect(html.match(/Lugar protegido: mostramos la zona, no el punto exacto\./g)).toHaveLength(1);
  });
  it('a la fuente se le saca la nota de la carga', () => {
    expect(nombreDeFuente('INAES 11.463/170 - tanda 3 Perplexity')).toBe('INAES 11.463/170');
    expect(nombreDeFuente('Ley 24.790 (1997) - Monumento Histórico Nacional')).toBe('Ley 24.790 (1997) - Monumento Histórico Nacional');
    expect(fuenteEnPalabras({ nombre: 'IGN', fecha_corte: '2026-11-30' })).toBe('IGN · al 30 de noviembre de 2026');
  });
});

describe('Quién lo cuida', () => {
  it('con personas: alias, ámbito, lugar y aval en palabras', () => {
    const html = renderToStaticMarkup(
      createElement(QuienLoCuida, {
        expediente: paraje({
          cuida: {
            estado: 'con_dato',
            cobertura,
            fuentes: [],
            dato: {
              referentes: [{ alias: 'huerta_maliman', ambito: 'habitat', lugar: MALIMAN }],
              mediadores: [{ rol: 'Mediación de asamblea', aval: 'comision_vecinal' }],
            },
          },
        }),
      }),
    );
    expect(html).toContain('<strong>huerta_maliman</strong><span>Hábitat · Malimán</span>');
    expect(html).toContain('✓ Aval vigente de la comisión vecinal');
    expect(html).not.toContain('comision_vecinal');
    expect(html.match(/A confirmar/g)).toHaveLength(5);
  });
  it('sin nadie: dice quién revisa los reportes', () => {
    const html = renderToStaticMarkup(createElement(QuienLoCuida, { expediente: paraje() }));
    expect(html).toContain('Los reportes de acá los revisa la moderación de Iglesia.');
    expect(html).not.toContain('Se muestran con un alias');
  });
});

describe('los estados', () => {
  it('son cuatro, cada uno con su palabra y su explicación', () => {
    for (const campo of ['texto', 'ayuda'] as const) expect(new Set(ESTADOS.map((e) => e[campo])).size).toBe(4);
  });
});

describe('el lugar que recuerda el teléfono', () => {
  const caucete: LugarElegido = { departamento: 'caucete', lugar: null };
  it('se guarda, se lee y se borra', () => {
    almacen();
    expect(leerLugarGuardado()).toBeNull();
    guardarLugar(caucete);
    expect(leerLugarGuardado()).toEqual(caucete);
    guardarLugar(null);
    expect(leerLugarGuardado()).toBeNull();
  });
  it.each(['no es json', 'null', '{}', '{"departamento":"marte","lugar":null}', '{"departamento":"caucete","lugar":{"clave":"x"}}'])(
    'algo guardado que no se entiende es como no tener nada: %s',
    (texto) => {
      almacen().set('delocalsoy.lugar', texto);
      expect(leerLugarGuardado()).toBeNull();
    },
  );
  it('si el navegador no deja guardar, no se rompe nada', () => {
    almacen(true);
    guardarLugar(caucete);
    guardarLectura(paraje());
    expect(leerLugarGuardado()).toBeNull();
    expect(lecturaGuardada(MALIMAN.clave)).toBeNull();
  });
  it('la copia para cuando no hay señal es solo la de ese lugar, y dice de cuándo es', () => {
    almacen();
    guardarLectura(paraje());
    expect(lecturaGuardada(MALIMAN.clave)).toMatchObject({ fecha: '19 dic 2026' });
    expect(lecturaGuardada('iglesia')).toBeNull();
  });
});

describe('la clave de cada lugar de la web', () => {
  it('es la que nombra la API, y entra en la dirección de su ficha', async () => {
    const { LUGARES_A_LA_VISTA } = await import('./lib/arbolLugares');
    expect(LUGARES_A_LA_VISTA.length).toBeGreaterThan(1300);
    const malas = LUGARES_A_LA_VISTA.map((lugar) => claveDe({ departamento: lugar.departamento, lugar }))
      .concat(DEPARTAMENTOS.map((d) => d.clave))
      .filter((clave) => resolverRuta(hashDeExpediente(clave))?.ruta.id !== 'expediente');
    expect(malas).toEqual([]);
  });
});
