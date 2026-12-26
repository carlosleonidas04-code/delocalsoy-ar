/** WP-2.9: Mi cuenta, según quién entra, y lo que se dice de cada reporte. */
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as arbol from '../lib/arbolLugares';
import type { ReporteMio } from '../lib/artefactoA1';
import { causaDeCuenta, fraseDePractica, leerMisReportes, nombreDeZona } from '../lib/cuentaEnPalabras';
import { FallaLectura } from '../lib/lectura';
import { ErrorMiCuenta } from '../lib/miCuenta';
import type { UsuarioSesion } from '../lib/sesion';
import { NivelesLugar, ResultadosLugar } from '../components/SelectorLugar';
import PantallaCuenta from './PantallaCuenta';

const mundo = vi.hoisted(() => ({
  estado: {} as object,
  revision: 'lista',
  causa: 'sinConexion',
  reportes: {} as object,
  seguidos: {} as object,
  catalogo: {} as object,
  claves: [] as (string | null)[],
  comercios: {} as object,
}));
vi.mock('../components/artefactos/SesionProvider', () => ({
  useSesion: () => ({ estado: mundo.estado, refrescar: async () => {}, cerrar: () => {} }),
}));
vi.mock('../hooks/useQuienEntra', () => ({
  useQuienEntra: () => ({ revision: mundo.revision, causa: mundo.causa, revisar: () => {}, refrescar: async () => {} }),
}));
vi.mock('../hooks/useLectura', () => ({
  useLectura: (leer: { name: string }, clave: string | null) => {
    mundo.claves.push(clave);
    return { ...(leer.name === 'leerMisComercios' ? mundo.comercios : leer.name === 'leerSeguidos' ? mundo.seguidos : mundo.reportes), reintentar: () => {} };
  },
}));
vi.mock('../lib/catalogoLugares', () => ({ useArbolLugares: () => mundo.catalogo }));

const CLAVE = arbol.LUGARES_A_LA_VISTA.find((l) => l.departamento === 'capital' && l.tipo === 'barrio')!;
const usuario = (algo: Partial<UsuarioSesion> = {}): UsuarioSesion => ({
  id: 'codigo-de-cuenta', email: 'vecina@example.org', rol: 'ciudadano', display_name: null,
  residencia_subnodo_key: null, transito_subnodo_key: null, practica_acreditada: false, ...algo,
});
const conSesion = (algo?: Partial<UsuarioSesion>) => (mundo.estado = { tipo: 'sesion', usuario: usuario(algo) });
const listo = (datos: unknown) => ({ estado: 'listo', datos, falla: null });
const reporte = (n: number, algo: Partial<ReporteMio> = {}) =>
  ({
    id: `reporte-${n}`, nodo_key: 'capital', categoria: 'alumbrado', descripcion: `Farola apagada ${n}`, estado: 'in_progress',
    created_at: '2026-12-13T15:00:00.000Z',
    transiciones: [
      { estado_anterior: 'received', estado_nuevo: 'evaluating', justificacion: 'La estamos mirando.', moderador_hash: 'huella-de-quien-modera', occurred_at: '2026-12-14T15:00:00.000Z' },
      { estado_anterior: 'evaluating', estado_nuevo: 'in_progress', justificacion: 'Se pidió la reparación.', moderador_hash: 'huella-de-quien-modera', occurred_at: '2026-12-15T15:00:00.000Z' },
    ],
    ...algo,
  }) as unknown as ReporteMio;
const dibujar = (bloque: string | null = null) => renderToStaticMarkup(createElement(PantallaCuenta, { bloque }));
const textoDe = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

beforeEach(() => {
  mundo.revision = 'lista';
  mundo.reportes = listo([]);
  mundo.seguidos = listo([]);
  mundo.catalogo = { estado: 'listo', catalogo: arbol, reintentar: () => {} };
  mundo.claves = [];
  conSesion();
});
afterEach(() => vi.unstubAllGlobals());

describe('Mi cuenta, según quién entra', () => {
  it('sin sesión: las tres puertas y cómo se ve, nada de la cuenta', () => {
    mundo.estado = { tipo: 'sin_sesion' };
    const texto = textoDe(dibujar());
    for (const t of ['Ya tengo cuenta', 'Quiero crearla', 'Entrar como visitante', 'Cómo se ve']) expect(texto).toContain(t);
    for (const t of ['Mis reportes', 'Tus datos', 'Cerrar sesión', 'Volver al reporte']) expect(texto).not.toContain(t);
  });

  it('mientras pregunta quién es, no muestra el formulario; si no hay señal o falla el servidor, lo dice', () => {
    mundo.estado = { tipo: 'sin_sesion' };
    mundo.revision = 'pendiente';
    expect(dibujar()).toContain('class="esperando"');
    expect(textoDe(dibujar())).not.toContain('Ya tengo cuenta');
    mundo.revision = 'falla';
    expect(textoDe(dibujar())).toContain('Sin conexión.');
    mundo.causa = 'servidor';
    expect(textoDe(dibujar())).toContain('No pudimos traer la información.');
    mundo.causa = 'sinConexion';
  });

  it('si no se pudo preguntar quién es, no muestra datos que pueden ser viejos y deja salir', () => {
    conSesion();
    mundo.revision = 'falla';
    const texto = textoDe(dibujar());
    for (const t of ['Sin conexión.', 'Reintentar', 'Cerrar sesión']) expect(texto).toContain(t);
    expect(texto).not.toContain('Entraste como');
  });

  it('sin zona: la invita a declararla y ofrece reportar', () => {
    const texto = textoDe(dibujar());
    for (const t of [
      'Entraste como vecina@example.org.', 'Tu cuenta todavía no tiene zona.', 'Todavía no reportaste nada.', 'Reportar algo',
      'Todavía no declaraste dónde vivís.', 'Declarar mi zona', 'Descargar mis datos', 'Segundo paso para entrar',
      'codigo-de-cuenta', 'Acreditación de tu práctica: todavía no.', 'Cerrar sesión en todos los dispositivos',
    ]) expect(texto).toContain(t);
    // Mis reportes y los que sigue.
    expect(mundo.claves).toEqual(['codigo-de-cuenta', 'codigo-de-cuenta']);
  });

  it('con zona: la dice por su nombre, nunca por la clave', () => {
    conSesion({ residencia_subnodo_key: CLAVE.clave, display_name: 'Vecina' });
    const html = dibujar();
    expect(textoDe(html)).toContain(`Sos vecino de ${CLAVE.nombre}, Capital. Lo declaraste vos`);
    expect(textoDe(html)).toContain('Entraste como Vecina.');
    expect(html).toContain('Cambiar mi zona');
    expect(html).not.toContain(CLAVE.clave);
  });

  it('con zona y sin la lista de lugares, la cuenta abre igual', () => {
    conSesion({ residencia_subnodo_key: CLAVE.clave });
    mundo.catalogo = { estado: 'falla', catalogo: null, reintentar: () => {} };
    const html = dibujar();
    expect(textoDe(html)).toContain('Tu zona está declarada, pero ahora no pudimos cargar su nombre.');
    expect(textoDe(html)).toContain('Cambiar mi zona');
    expect(html).not.toContain(CLAVE.clave);
  });

  it('visitante: mira, no declara zona y no tiene reportes', () => {
    conSesion({ rol: 'visitante', display_name: 'De paso', transito_subnodo_key: CLAVE.clave });
    const texto = textoDe(dibujar());
    expect(texto).toContain(`Tu alias es De paso y tu zona de tránsito, ${CLAVE.nombre}, Capital.`);
    expect(texto).toContain('Tu cuenta de visitante solo puede mirar.');
    for (const t of ['Mis reportes', 'mi zona', 'Segundo paso', 'código de cuenta']) expect(texto).not.toContain(t);
    expect(texto).toContain('Descargar mis datos');
    expect(mundo.claves).toEqual([]);
  });

  it('a quien le dieron un rol le dice dónde activar el segundo paso', () => {
    conSesion({ falta_segundo_paso: true });
    expect(textoDe(dibujar())).toContain('Para moderar o administrar, activá el segundo paso .');
    expect(dibujar()).toContain('href="#/mi/segundo-paso"');
  });
});

describe('corregir y borrar', () => {
  beforeEach(() => (mundo.comercios = listo({ data: [] })));

  it('Mi cuenta lleva a las dos, también a una visita', () => {
    for (const rol of ['ciudadano', 'visitante'] as const) {
      conSesion({ rol });
      for (const a of ['corregir', 'borrar']) expect(dibujar()).toContain(`href="#/mi/${a}"`);
    }
  });

  it('sin haber ingresado, las dos llevan a la puerta', () => {
    mundo.estado = { tipo: 'sin_sesion' };
    for (const a of ['corregir', 'borrar']) expect(textoDe(dibujar(a))).toContain('Ya tengo cuenta');
  });

  it('corregir: el correo va tapado y no promete cambiarlo', () => {
    conSesion({ display_name: 'Vecina' });
    const html = dibujar('corregir');
    expect(html).toContain('value="Vecina"');
    expect(textoDe(html)).toContain('Ahora: v•••••@example.org');
    expect(html).not.toContain('vecina@example.org');
    expect(html).toContain('Todavía no se puede cambiar desde acá');
    conSesion({ rol: 'visitante' });
    expect(dibujar('corregir')).not.toContain('La zona donde vivís');
  });

  it('borrar: dice qué se va y qué queda, y pide la contraseña y la casilla', () => {
    const html = dibujar('borrar');
    for (const t of ['no se puede deshacer', 'Qué se borra', 'Qué queda, sin tu nombre', 'Descargar mis datos', 'hasta que se reemplazan', 'Borrar mi cuenta para siempre']) expect(html).toContain(t);
    expect(html).toContain('type="password"');
    expect(html).not.toMatch(/comercio a tu nombre|quitar tu rol/);
  });

  it('con un rol, dice cómo dejarlo y no ofrece borrar', () => {
    conSesion({ falta_segundo_paso: true });
    const html = dibujar('borrar');
    expect(html).toContain('Antes hay que quitar tu rol');
    expect(html).not.toContain('type="password"');
  });

  it('con un comercio, dice qué pasa con él; si no se pudo saber, lo dice igual', () => {
    mundo.comercios = listo({ data: [{ comercio_id: 'c', titulo: 'Panadería La Esquina', estado: 'comprobado' }, { comercio_id: 'd', titulo: 'Kiosco', estado: 'reclamado' }] });
    const texto = textoDe(dibujar('borrar'));
    for (const t of ['Tenés un comercio a tu nombre', 'Panadería La Esquina.', 'sin titular', '3 años']) expect(texto).toContain(t);
    expect(texto).not.toContain('Kiosco');
    mundo.comercios = { estado: 'falla', datos: null, falla: new FallaLectura('servidor', '', '500') };
    expect(dibujar('borrar')).toContain('Si tenés un comercio a tu nombre');
  });
});

describe('Mis reportes', () => {
  it('de a 10, con el último cambio y toda la historia, sin nada de quien modera', () => {
    mundo.reportes = listo(Array.from({ length: 12 }, (_, i) => reporte(i + 1)));
    const html = dibujar();
    const texto = textoDe(html);
    expect(texto).toContain('Mostrando 1 a 10 de 12');
    expect(html.match(/<summary><strong>/g)).toHaveLength(10);
    expect(texto).toContain('13 dic 2026 · Capital');
    expect(texto).toContain('Último cambio: Se pidió la reparación.');
    expect(texto).toMatch(/14 dic 2026 · Pasó a\s+●●○○ En evaluación\s*:\s*La estamos mirando\./);
    expect(html).not.toMatch(/huella-de-quien-modera|in_progress|evaluating/);
  });

  it('si fallan, lo demás sigue', () => {
    mundo.reportes = { estado: 'falla', datos: null, falla: new FallaLectura('servidor', '/api/reportes/mios', '500') };
    const texto = textoDe(dibujar());
    expect(texto).toContain('No pudimos traer la información.');
    expect(texto).toContain('Dónde vivís');
  });

  it('con la sesión vencida, ofrece ingresar ahí mismo', () => {
    mundo.reportes = { estado: 'falla', datos: null, falla: new FallaLectura('sesionVencida', '/api/reportes/mios', '401') };
    expect(dibujar()).toMatch(/<button[^>]*>Ingresar<\/button>/);
  });

  it('se piden con la sesión, y una vencida se dice como tal', async () => {
    const pedido = vi.fn(async (_ruta: string, _init?: RequestInit) => new Response('{"success":false}', { status: 401 }));
    vi.stubGlobal('fetch', pedido);
    vi.stubGlobal('window', { localStorage: { getItem: () => 'clave-de-sesion' } });
    await expect(leerMisReportes()).rejects.toMatchObject({ causa: 'sesionVencida' });
    expect(pedido).toHaveBeenCalledWith('/api/reportes/mios', { headers: { Authorization: 'Bearer clave-de-sesion' } });
  });
});

describe('la zona', () => {
  const nada = () => {};
  it('se elige un lugar, nunca el departamento entero', () => {
    const niveles = (soloZona: boolean) =>
      renderToStaticMarkup(
        createElement(NivelesLugar, { nivel: { departamento: 'caucete', zona: null }, arbol, elegido: null, aviso: null, soloZona, onNivel: nada, onElegir: nada }),
      );
    expect(niveles(false)).toContain('Todo Caucete');
    expect(niveles(true)).not.toContain('Todo Caucete');
    const buscado = (soloZona: boolean) =>
      renderToStaticMarkup(createElement(ResultadosLugar, { pedido: 'pocito', arbol, elegido: null, soloZona, onElegir: nada }));
    expect(buscado(false)).toContain('>Departamento<');
    expect(buscado(true)).not.toContain('>Departamento<');
  });

  it('cada lugar que se puede elegir se encuentra por su clave', () => {
    for (const l of arbol.LUGARES_A_LA_VISTA) expect(arbol.buscarPorClave(l.clave)).toBe(l);
    expect(arbol.buscarPorClave('no_existe')).toBeNull();
    expect(nombreDeZona({ ...CLAVE, nombre: 'Capital' })).toBe('Capital');
  });

  it.each([
    ['credenciales', 'sesionVencida'],
    ['rol', 'visitante'],
    ['demasiados_intentos', 'demasiadosPedidos'],
    ['sin_conexion', 'sinConexion'],
    ['no_disponible', 'servidor'],
  ] as const)('%s se dice en palabras', (codigo, causa) => {
    expect(causaDeCuenta(new ErrorMiCuenta(codigo, ''))).toBe(causa);
  });
});

it('sin dato de acreditación no dice ni sí ni no', () => {
  expect(fraseDePractica(undefined)).toBe('Acreditación de tu práctica: sin dato.');
  expect(fraseDePractica(true)).toContain('sí');
});
