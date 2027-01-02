/**
 * WP-2.2 (Ola 2, ficha §5): ninguna pantalla viaja en la primera carga, todas
 * abren, y una descarga que falló se puede reintentar sin recargar la página.
 */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createElement, type ReactElement } from 'react';
import { renderToPipeableStream, renderToString } from 'react-dom/server';
import { Writable } from 'node:stream';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { DatosTerritorio } from '../hooks/useDatosTerritorio';
import type { FocoMapa } from '../hooks/useFocoMapa';
import type { RutaProducto } from '../hooks/useRutaProducto';
import { COMO_VIENE } from '../lib/comoSeVe';
import type { DestinoIA } from '../lib/navegacionIA';
import { DestinoActivo } from './DestinoActivo';
import { DetalleNodoDiferido } from './DetalleNodoDiferido';
import { pantallaDiferida, reiniciarFallidas } from './diferida';

// Leaflet necesita un navegador: acá alcanza con saber que la pantalla lo pide aparte.
vi.mock('../components/mapa/MapaLugares', () => ({ default: () => null }));

const SRC = resolve(dirname(fileURLToPath(import.meta.url)), '..');

/** Todo lo que se descarga junto con `entrada`: sigue los import fijos, no los import(). */
function cierreEstatico(entrada: string): Set<string> {
  const vistos = new Set<string>();
  const visitar = (archivo: string) => {
    if (vistos.has(archivo)) return;
    vistos.add(archivo);
    const fuente = readFileSync(archivo, 'utf-8');
    for (const m of fuente.matchAll(/^(?:import|export)\s+(?!type\b)(?:[^;'"]*?\sfrom\s+)?['"](\.[^'"]+)['"]/gm)) {
      const base = resolve(dirname(archivo), m[1]);
      const hallado = [base + '.tsx', base + '.ts', base + '/index.ts', base + '/index.tsx'].find((p) => existsSync(p));
      if (hallado) visitar(hallado);
    }
  };
  visitar(resolve(SRC, entrada));
  return new Set([...vistos].map((p) => relative(SRC, p)));
}

/** Espera a que lleguen las pantallas diferidas y devuelve el HTML final. */
function render(elemento: ReactElement): Promise<string> {
  return new Promise((listo, falla) => {
    let html = '';
    let error: unknown = null;
    const salida = new Writable({
      write(trozo, _c, sigue) {
        html += String(trozo);
        sigue();
      },
      final(fin) {
        if (error) falla(error);
        else listo(html);
        fin();
      },
    });
    const { pipe } = renderToPipeableStream(elemento, {
      onAllReady: () => pipe(salida),
      onError: (e) => {
        error = e;
      },
      onShellError: falla,
    });
  });
}

describe('WP-2.2: la primera carga trae el armazón y ninguna pantalla', () => {
  const primeraCarga = cierreEstatico('main.tsx');

  it('el recorrido de imports ve el armazón (si no, la prueba de abajo no probaría nada)', () => {
    for (const archivo of ['App.tsx', 'pantallas/index.ts', 'components/NavDestinos.tsx', 'components/Esperando.tsx']) {
      expect(primeraCarga).toContain(archivo);
    }
  });

  it('ni las pantallas, ni sus paneles, ni el laboratorio', () => {
    const permitidos = [
      'components/artefactos/SesionProvider.tsx',
      'components/Esperando.tsx',
      'components/FallaEnPalabras.tsx',
      'components/FranjaTerritorial.tsx',
      'components/MigasTerritoriales.tsx',
      'components/NavDestinos.tsx',
      'components/PieProducto.tsx',
      'components/SelectorLugar.tsx',
      'components/SyntheticModeWarningBanner.tsx',
      'components/TopBarHeader.tsx',
      'pantallas/DestinoActivo.tsx',
      'pantallas/DetalleNodoDiferido.tsx',
      'pantallas/diferida.tsx',
      'pantallas/index.ts',
    ];
    const deMas = [...primeraCarga].filter((p) => /^(components|pantallas|lab|services)\//.test(p) && !permitidos.includes(p));
    expect(deMas).toEqual([]);
  });

  it('WP-2.3a: trae los departamentos y no el catálogo de lugares', () => {
    expect(primeraCarga).toContain('lib/departamentosNav.ts');
    expect([...primeraCarga].filter((p) => /nodosSubnodosCatalog|arbolLugares|lugaresDatos/.test(p))).toEqual([]);
  });

  // Si una pantalla lo importa de forma fija y no baja, la pantalla entera no abre:
  // en Más eso dejaba sin formulario de cuenta (auditoría del #1130).
  it('WP-2.3a: ninguna pantalla depende del catálogo para abrir', () => {
    const pantallas = ['DestinoActivo', 'PantallaInicio', 'PantallaLugar', 'PantallaDondeEsta', 'PantallaMapa', 'PantallaMas', 'PantallaDatos', 'PantallaComprobar', 'PantallaGestion', 'PantallaCuenta', 'PantallaComoSeVe', 'PantallaAyuda', 'PantallaBienvenida', 'DetalleNodo'].map((p) => `pantallas/${p}.tsx`);
    pantallas.push('components/artefactos/ReportarDestino.tsx', 'components/artefactos/PreguntarDestino.tsx', 'pantallas/PantallaPortal.tsx', 'pantallas/PantallaPortalParte.tsx', 'pantallas/PantallaMisOfertas.tsx', 'pantallas/PantallaCargarOferta.tsx');
    for (const pantalla of pantallas) {
      expect([...cierreEstatico(pantalla)].filter((p) => p.includes('nodosSubnodosCatalog')), pantalla).toEqual([]);
    }
  });

  it('WP-2.5: el Mapa abre aunque la biblioteca de mapas no baje', () => {
    const conMapa = [...cierreEstatico('pantallas/PantallaMapa.tsx')].filter((p) => /MapaLugares|MarcoMapa/.test(p));
    expect(conMapa).toEqual([]);
  });

  it('las pantallas van sin modulepreload: Safari no olvida uno fallido y «Reintentar» no andaría', () => {
    expect(readFileSync(resolve(SRC, '../vite.config.ts'), 'utf-8')).toMatch(/hostType === 'js' \? \[\] : dependencias/);
  });

  it('App.tsx queda por debajo de 300 líneas', () => {
    expect(readFileSync(resolve(SRC, 'App.tsx'), 'utf-8').split('\n').length).toBeLessThan(300);
  });
});

describe('WP-2.2: cada destino abre su pantalla', () => {
  const datos = {
    territoriosItems: [],
    territorios: { status: 'loading' },
    spatialGeometries: [],
    features: [],
    layersByNode: {},
    modeloFederadoEstado: 'cargando',
    modeloFederadoMensaje: null,
  } as unknown as DatosTerritorio;
  const foco = { focusedTerritorioId: null, focusedGeometry: null } as unknown as FocoMapa;
  const nada = () => {};
  afterEach(() => vi.unstubAllGlobals());

  const casos: ReadonlyArray<[DestinoIA, string]> = [
    ['inicio', 'Elegí tu lugar'],
    ['donde', 'donde-departamentos'],
    ['expediente', 'esperando'],
    ['mapa', 'cartografia-entrada'],
    ['reportar', 'reportar-destino'],
    ['preguntar', 'preguntar-destino'],
    ['mas', 'mas-plano-territorio'],
    ['portal', 'Cómo funciona'],
    ['portalParte', 'Tableros públicos'],
    ['datos', 'datos-fuentes'],
    ['sellos', 'sellos-ultimos'],
    ['comprobar', 'comprobar-codigo'],
    ['gestion', 'Gestión'],
    ['cargas', 'cargas-publicadas'],
    ['titulares', 'Comprobar titulares'],
    ['ofertas', 'Ofertas frenadas'],
    ['recuperarUnaCuenta', 'Recuperar una cuenta'],
    ['frenarUnLugar', 'Frenar los pedidos de un lugar'],
    ['avisosDeContenido', 'Avisos y segundas revisiones'],
    ['decisiones', 'Qué se decidió sobre lo tuyo'],
    ['lugarPublico', 'esperando'],
    ['sumarLugar', 'esperando'],
    ['murales', 'esperando'],
    ['mural', 'esperando'],
    ['sumarMural', 'esperando'],
    ['esMiMural', 'esperando'],
    ['avisarMural', 'esperando'],
    ['misMurales', 'Mis murales'],
    ['comprobarMurales', 'Comprobar murales y artistas'],
    ['cuidarPatrimonio', 'Cuidar el patrimonio'],
    ['publicarAviso', 'Publicar un aviso'],
    ['referentes', 'Referentes'],
    ['confirmo', 'Lo que confirmo'],
    ['avisar', 'Lo que avisaste'],
    ['bloquear', 'A quiénes bloqueé'],
    ['mercado', '¿Qué necesitás hoy?'],
    ['vidriera', 'Productos y servicios'],
    ['rubros', 'Los rubros'],
    ['oficios', '¿Qué hay que hacer?'],
    ['comercio', 'esperando'],
    ['esMio', 'Es mi comercio'],
    ['quienVende', 'quien-vende'],
    ['misDatos', 'Mis datos de quien vende'],
    ['cuentaCobro', 'Mi cuenta para cobrar'],
    ['pasar', 'Pasarlo a otra persona'],
    ['resumen', 'Mi comercio'],
    ['miFicha', 'Mi ficha'],
    ['miVidriera', 'Mi vidriera'],
    ['historial', 'Historial de la ficha'],
    ['recibir', 'Recibir un comercio'],
    ['cuenta', '#/como-se-ve'],
    ['comoSeVe', 'como-se-ve-lector'],
    ['ayuda', 'ayuda-emergencia'],
    ['bienvenida', 'Tu lugar, con datos a la vista'],
  ];
  it.each(casos)('%s', async (destino, marca) => {
    // «Más» lee la sesión guardada al dibujarse.
    if (destino === 'mas') {
      vi.stubGlobal('window', { localStorage: { getItem: () => null }, location: { hash: '#mas' } });
    }
    const ruta = { destino, rutaNodoKey: null, expediente: destino === 'expediente' ? { clave: 'capital', vista: 'resumen' } : null, lugarPublicoId: 'l1', sumarEn: 'capital', murales: { clave: 'capital', id: 'm1' }, subInexistente: false, reintentarLugares: null, abrirComparacion: false, comercioId: 'c1', mercado: { que: 'ofertas', busqueda: '' }, portal: { parte: 'tableros', avisoId: null, lugarId: null }, titularDe: 'c1', avisarDe: null, bloquear: { comercioId: null, mensajeId: null, esLista: true }, anclaMas: null, bloqueCuenta: null, comprobar: { vista: 'codigo', codigo: null } } as unknown as RutaProducto;
    const html = await render(
      createElement(DestinoActivo, { ruta, datos, foco, nodoKey: 'capital', onElegirNodo: nada, comoSeVe: { ajustes: COMO_VIENE, cambiar: nada, guardado: true } }),
    );
    expect(html).toContain(marca);
  });
});

describe('WP-2.2: el detalle de un nodo mientras se descarga', () => {
  const detalle = (inspectedNodeKey: string | null) =>
    renderToString(
      createElement(DetalleNodoDiferido, {
        datos: {} as DatosTerritorio,
        foco: { inspectedNodeKey, setInspectedNodeKey: () => {} } as unknown as FocoMapa,
        onElegirNodo: () => {},
      }),
    );

  it('espera en un diálogo que se puede cerrar, no al pie de la página', () => {
    const html = detalle('capital');
    expect(html).toContain('role="dialog"');
    expect(html).toContain('Cerrar');
    expect(html).toContain('class="esperando"');
  });

  it('sin nodo elegido no dibuja nada', () => {
    expect(detalle(null)).toBe('');
  });
});

describe('WP-2.2: reintentar una pantalla que no se pudo descargar', () => {
  it('pide de nuevo solo después de reiniciarFallidas, y no vuelve a pedir la que ya cargó', async () => {
    let pedidos = 0;
    const Prueba = pantallaDiferida(async () => {
      pedidos += 1;
      if (pedidos === 1) throw new Error('Failed to fetch dynamically imported module');
      return { default: ({ texto }: { texto: string }) => createElement('p', null, texto) };
    });
    const pantalla = createElement(Prueba, { texto: 'ya abrió' });

    await expect(render(pantalla)).rejects.toThrow('dynamically imported module');
    await expect(render(pantalla)).rejects.toThrow('dynamically imported module');
    expect(pedidos).toBe(1);

    reiniciarFallidas();
    expect(await render(pantalla)).toContain('ya abrió');
    reiniciarFallidas();
    expect(await render(pantalla)).toContain('ya abrió');
    expect(pedidos).toBe(2);
  });
});
