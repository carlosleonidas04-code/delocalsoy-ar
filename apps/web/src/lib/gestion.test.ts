/** WP-2.12: qué se pide, qué se ofrece según el estado y cómo se dice cada falla al guardar. */
import { describe, expect, it } from 'vitest';
// La matriz real del servidor: lo que la bandeja ofrece tiene que estar permitido.
import { COMERCIO_TRANSICIONES, REPORTE_TRANSICIONES } from '../../../../packages/contracts/src/index';
import {
  DE_COMERCIO_NUEVO,
  FILTROS,
  caminoDeGestion,
  cuandoEntro,
  estadoEnPalabras,
  guardarDecision,
  largoDelMotivo,
  leerGestion,
  lugarDelPendiente,
  nombreDelTipo,
  opcionesDe,
  type Pendiente,
  type TipoPendiente,
} from './gestion';

const pendiente = (tipo: TipoPendiente, estado: string, mas: Partial<Pendiente> = {}): Pendiente => ({
  tipo, estado, id: 'x/1', titulo: 'Algo', texto: null, nodo_key: 'caucete', lugar: null,
  entro: '2026-12-04T02:00:00.000Z', demostracion: false, comercio: null, evidencia_revisada: null, prueba: null, prueba_enlace: null, nombra: null, tambien: null, ...mas,
});
const textos = (p: Pendiente) => opcionesDe(p).map((o) => o.texto);
const permiso = () => ({ Authorization: 'Bearer t' });
const MOTIVO = '  Se revisó y corresponde.  ';

describe('qué se pide', () => {
  it('cada filtro con sus tipos y su página; Comercios va aparte y busca por nombre', () => {
    expect(caminoDeGestion('todo', 1)).toBe('/api/gestion/pendientes?pagina=1');
    expect(caminoDeGestion('altas', 2)).toBe('/api/gestion/pendientes?pagina=2&tipo=comercio%2Ctitularidad%2Csello');
    expect(caminoDeGestion('comercios', 1, ' pan y más ')).toBe('/api/gestion/comercios?pagina=1&q=pan+y+m%C3%A1s');
    expect(caminoDeGestion('comercios', 1, '  ')).toBe('/api/gestion/comercios?pagina=1');
  });
  it('entre todos los filtros están los ocho tipos, una sola vez', () => {
    const tipos = FILTROS.flatMap((f) => [...f.tipos]);
    expect(tipos).toHaveLength(8);
    expect(new Set(tipos).size).toBe(8);
  });
  it('sin sesión lo dice como sesión vencida, no como lista vacía', async () => {
    await expect(leerGestion('/x', async () => new Response('{}', { status: 401 }))).rejects.toMatchObject({ causa: 'sesionVencida' });
  });
});

describe('cómo se lee una fila', () => {
  it('fecha de San Juan, lugar y estado en palabras', () => {
    expect(cuandoEntro(pendiente('reporte', 'received'))).toBe('Entró 3 dic 2026');
    expect(lugarDelPendiente(pendiente('reporte', 'received', { lugar: 'Villa Independencia' }))).toBe('Villa Independencia, Caucete');
    expect(lugarDelPendiente(pendiente('reporte', 'received'))).toBe('Caucete');
    expect(estadoEnPalabras('reporte', 'evaluating')).toEqual({ glifo: '●●○○', texto: 'En evaluación' });
    expect(estadoEnPalabras('oferta', 'propuesto').texto).toBe('Pendiente de validación');
    expect(estadoEnPalabras('oferta', 'otro').texto).toBe('Estado sin clasificar');
    expect(nombreDelTipo(pendiente('comercio', 'propuesto'))).toBe('Comercio nuevo');
    expect(nombreDelTipo(pendiente('comercio', 'aprobado'))).toBe('Comercio');
  });
});

describe('a qué puede pasar', () => {
  it('reportes y comercios: solo lo que permite la matriz del servidor', () => {
    for (const estado of ['received', 'evaluating', 'in_progress'] as const) {
      expect(opcionesDe(pendiente('reporte', estado)).map((o) => o.clave)).toEqual(REPORTE_TRANSICIONES[estado]);
    }
    expect(DE_COMERCIO_NUEVO.map((o) => o.clave)).toEqual(COMERCIO_TRANSICIONES.propuesto);
    expect(opcionesDe(pendiente('comercio', 'aprobado')).map((o) => o.clave).sort()).toEqual([...COMERCIO_TRANSICIONES.aprobado].sort());
  });
  it('una oportunidad se valida solo si alguien revisó su prueba', () => {
    expect(textos(pendiente('oportunidad', 'detected'))).toEqual(['En revisión', 'No sigue']);
    expect(textos(pendiente('oportunidad', 'under_review', { evidencia_revisada: false }))).toEqual(['Prueba revisada (todavía no se publica)', 'No sigue']);
    expect(textos(pendiente('oportunidad', 'under_review', { evidencia_revisada: true }))).toEqual(['Validada (se publica)', 'No sigue']);
  });
  it('nunca dice «borrar»', () => {
    const casos = [pendiente('oferta', 'propuesto'), pendiente('comercio', 'aprobado'), pendiente('recurso', 'propuesto'), pendiente('sello', 'solicitado'), pendiente('titularidad', 'reclamada'), pendiente('ficha', 'testimonio')];
    for (const p of casos) {
      const opciones = opcionesDe(p);
      expect(opciones.length, p.tipo).toBeGreaterThan(1);
      expect(new Set(opciones.map((o) => o.clave)).size, p.tipo).toBe(opciones.length);
      expect(opciones.map((o) => o.texto + o.queda).join()).not.toMatch(/borr/i);
    }
  });
});

describe('guardar', () => {
  const guardar = async (p: Pendiente, texto: string, status = 200, error = '') => {
    const pedidos: { camino: string; metodo?: string; cuerpo: unknown }[] = [];
    const elegida = opcionesDe(p).find((o) => o.texto === texto)!;
    const resultado = await guardarDecision(elegida, p.id, MOTIVO, p, async (camino, init) => {
      pedidos.push({ camino, metodo: init.method, cuerpo: JSON.parse(String(init.body)) });
      return new Response(JSON.stringify({ error }), { status });
    }, permiso);
    return { resultado, pedidos };
  };
  const motivo = MOTIVO.trim();

  it('cada tipo a su ruta, con el motivo sin espacios y el estado que se miraba', async () => {
    const casos: [Pendiente, string, string, object][] = [
      [pendiente('reporte', 'evaluating'), 'En gestión', '/api/reportes/x%2F1/estado', { estado: 'in_progress', justificacion: motivo, desde: 'evaluating' }],
      [pendiente('oferta', 'propuesto'), 'Publicar', '/api/productos/x%2F1/estado', { estado: 'aprobado', motivo, desde: 'propuesto' }],
      [pendiente('comercio', 'aprobado'), 'Retirar de la vista pública', '/api/comercios/x%2F1/estado', { estado: 'archivado', justificacion: motivo, desde: 'aprobado' }],
      [pendiente('recurso', 'propuesto'), 'No publicar', '/api/activos/x%2F1/estado', { estado: 'rechazado', motivo, desde: 'propuesto' }],
      [pendiente('oportunidad', 'under_review'), 'Prueba revisada (todavía no se publica)', '/api/oportunidades/x%2F1/evidencia', { validationStatus: 'reviewed', motivo, desde: 'under_review' }],
      [pendiente('oportunidad', 'detected'), 'No sigue', '/api/oportunidades/x%2F1/estado', { estado: 'discarded', motivo, desde: 'detected' }],
      [pendiente('sello', 'solicitado'), 'No dar el sello', '/api/mercado/sellos-ess/x%2F1/estado', { estado: 'retirado', resolucion: motivo, desde: 'solicitado' }],
      [pendiente('ficha', 'testimonio'), 'Corroborada en un taller', '/api/fichas-valoracion/x%2F1/estado', { estado: 'corroborada', corroboracion: 'taller_comunitario', motivo, desde: 'testimonio' }],
    ];
    for (const [p, texto, camino, cuerpo] of casos) {
      const { resultado, pedidos } = await guardar(p, texto);
      expect(resultado).toEqual({ ok: true });
      expect(pedidos).toEqual([{ camino, metodo: 'PATCH', cuerpo }]);
    }
    expect((await guardar(pendiente('titularidad', 'reclamada'), 'Confirmar que es titular')).pedidos).toEqual([
      { camino: '/api/comercios/x%2F1/titular', metodo: 'POST', cuerpo: { accion: 'verificar', motivo, entro: '2026-12-04T02:00:00.000Z' } },
    ]);
  });

  it('403, 409 por otra decisión, 409 por mismo estado y datos personales, sin repetir lo escrito', async () => {
    const casos: [number, string, string][] = [
      [403, 'rol insuficiente', 'Tu cuenta no tiene permiso para decidir sobre esto.'],
      [409, 'el estado cambió mientras se decidía (cambio concurrente)', 'Alguien ya decidió esto mientras lo mirabas. Actualizá para ver cómo está.'],
      [409, 'la titularidad no está reclamada', 'Alguien ya decidió esto mientras lo mirabas. Actualizá para ver cómo está.'],
      [409, 'No lo podés marcar como resuelto: lo destrabó tu respuesta. Lo cierra otra persona del equipo.', 'Lo destrabó tu respuesta: lo tiene que cerrar otra persona del equipo.'],
      [409, "el reporte ya está en estado 'evaluating'", 'Ya estaba en ese estado.'],
      [400, 'payload rechazado: contiene datos personales identificables (email)', 'El motivo parece incluir datos personales. Sacalos y probá de nuevo.'],
    ];
    for (const [status, error, texto] of casos) {
      const { resultado } = await guardar(pendiente('reporte', 'received'), 'En evaluación', status, error);
      expect(resultado).toMatchObject({ ok: false, texto });
    }
    for (const status of [400, 401, 404, 429, 500]) {
      const { resultado } = await guardar(pendiente('reporte', 'received'), 'En evaluación', status, 'jwt expirado');
      expect(resultado.ok).toBe(false);
      expect(JSON.stringify(resultado)).not.toMatch(/jwt|corresponde\./);
    }
  });

  it('si se corta la conexión no dice que no se guardó: no se sabe', async () => {
    const [elegida] = opcionesDe(pendiente('recurso', 'propuesto'));
    const resultado = await guardarDecision(elegida, 'x', MOTIVO, pendiente('recurso', 'propuesto'), async () => { throw new TypeError('red'); }, permiso);
    expect(resultado).toMatchObject({ ok: false, que: 'cambio' });
    expect(resultado).toHaveProperty('texto', expect.stringContaining('no sabemos si se guardó'));
  });

  it('un motivo de espacios no cuenta', () => {
    expect(largoDelMotivo('            ')).toBe(0);
    expect(largoDelMotivo('  corto  ')).toBe(5);
  });
});
