// WP-0.10 (plan de lanzamiento #1107): lo que la API iba a rechazar se avisa
// en el paso donde se corrige, y un envío que falla se explica en palabras,
// con salida. Recorrido de la alfa con la API real (22-dic-2026): «Luz rota»
// llegaba hasta el final, creaba la cuenta y terminaba en «datos inválidos».
// Node pura (sin DOM, sin red).

import { ReporteAltaSchema } from '@delocalsoy/contracts';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { crearClienteA1, ErrorA1 } from '../../lib/artefactoA1';
import { CrearCuentaVecino } from './CrearCuentaVecino';
import { DESCRIPCION_MAXIMA, DESCRIPCION_MINIMA, faltaEnPaso1, fallaDeEnvio } from './envioReporte';
import { SesionProvider } from './SesionProvider';

const completo = { departamento: 'caucete', categoria: 'broken_lamp', descripcion: 'La luz de la esquina no anda' };

describe('faltaEnPaso1 — dice qué falta, de a una cosa y en orden', () => {
  it('completo → null', () => {
    expect(faltaEnPaso1(completo)).toBeNull();
  });

  it('departamento, categoría y descripción', () => {
    expect(faltaEnPaso1({ departamento: '', categoria: '', descripcion: '' })).toBe('Elegí el departamento para poder seguir.');
    expect(faltaEnPaso1({ ...completo, categoria: '' })).toBe('Elegí la categoría para poder seguir.');
    expect(faltaEnPaso1({ ...completo, descripcion: '   ' })).toBe('Contanos qué pasó para poder seguir.');
  });

  it('un texto que la API rechazaría no pasa al paso 2', () => {
    expect(faltaEnPaso1({ ...completo, descripcion: 'Luz rota' })).toBe('Contanos un poco más: hacen falta al menos 10 letras.');
    expect(faltaEnPaso1({ ...completo, descripcion: '  Luz rota        ' })).not.toBeNull(); // los espacios no cuentan
  });

  it('los límites son los del contrato', () => {
    const alta = (largo: number) =>
      ReporteAltaSchema.safeParse({ nodo_key: 'caucete', categoria: 'broken_lamp', descripcion: 'x'.repeat(largo), lat: -31.65, lng: -68.28 }).success;
    expect([alta(DESCRIPCION_MINIMA - 1), alta(DESCRIPCION_MINIMA)]).toEqual([false, true]);
    expect([alta(DESCRIPCION_MAXIMA), alta(DESCRIPCION_MAXIMA + 1)]).toEqual([true, false]);
  });
});

describe('fallaDeEnvio — qué pasó y qué quedó guardado', () => {
  /** Envía contra una respuesta de prueba y devuelve la falla que vería la persona. */
  async function falla(respuesta: { status: number; cuerpo?: unknown } | 'sin red') {
    const cliente = crearClienteA1({
      token: () => 'token-de-prueba',
      transporte: async () => {
        if (respuesta === 'sin red') throw new TypeError('Failed to fetch');
        return {
          ok: false,
          status: respuesta.status,
          json: async () => {
            if (respuesta.cuerpo === undefined) throw new SyntaxError('no es JSON');
            return respuesta.cuerpo;
          },
        };
      },
    });
    try {
      await cliente.crearReporte({ nodo_key: 'caucete', categoria: 'broken_lamp', descripcion: completo.descripcion, lat: -31.65, lng: -68.28 });
    } catch (e) {
      return fallaDeEnvio(e);
    }
    throw new Error('se esperaba una falla');
  }

  it('sesión vencida: no se guardó y se ofrece ingresar', async () => {
    expect(await falla({ status: 401, cuerpo: { success: false, error: 'token vencido' } })).toEqual({ causa: 'sesionVencida', guardado: 'noLlego' });
  });

  it('dato personal en el texto: causa propia, sin el mensaje de la API', async () => {
    const error = 'payload rechazado: contiene datos personales identificables (ADR-020 cond. 1, Ley 25.326)';
    expect(await falla({ status: 400, cuerpo: { success: false, error } })).toEqual({ causa: 'datoPersonal' });
  });

  it('sin permiso, categoría que ya no está y otros datos rechazados: no se guardó', async () => {
    expect(await falla({ status: 403, cuerpo: { success: false, error: 'rol sin permiso' } })).toEqual({ causa: 'sinPermiso', guardado: 'noLlego' });
    expect(await falla({ status: 400, cuerpo: { success: false, error: 'categoría inexistente en el vocabulario del nodo' } })).toEqual({
      causa: 'escrituraInvalida', guardado: 'noLlego', campoFaltante: 'la categoría del problema',
    });
    expect(await falla({ status: 400, cuerpo: { success: false } })).toEqual({ causa: 'escrituraInvalida', guardado: 'noLlego' });
  });

  it('muchos pedidos: no llegó; corte, servidor caído o respuesta ilegible: no se sabe', async () => {
    expect(await falla({ status: 429, cuerpo: { success: false } })).toEqual({ causa: 'demasiadosPedidos', guardado: 'noLlego' });
    expect(await falla('sin red')).toEqual({ causa: 'sinConexion', guardado: 'seCortoAlEnviar' });
    expect(await falla({ status: 503, cuerpo: { success: false } })).toEqual({ causa: 'servidor', guardado: 'seCortoAlEnviar' });
    expect(await falla({ status: 502 })).toEqual({ causa: 'ilegible', guardado: 'seCortoAlEnviar' });
  });

  it('un error que no es de la plataforma no se muestra tal cual', () => {
    expect(fallaDeEnvio(new TypeError('x is not a function'))).toEqual({ causa: 'otra', guardado: 'seCortoAlEnviar' });
    expect(fallaDeEnvio(new ErrorA1('no_disponible', 'HTTP 418'))).toEqual({ causa: 'otra', guardado: 'seCortoAlEnviar' });
  });
});

describe('la cuenta desde el reporte', () => {
  const pantalla = (modoInicial?: 'alta' | 'entrar') =>
    renderToStaticMarkup(
      createElement(SesionProvider, null, createElement(CrearCuentaVecino, { modoInicial, onCuentaLista: () => {}, onCancelar: () => {} }))
    );

  it('al crearla, dice el largo de la contraseña antes de enviar', () => {
    expect(pantalla()).toContain('Crear tu cuenta de vecino');
    expect(pantalla()).toContain('Al menos 8 letras, números o signos.');
  });

  it('con la sesión vencida abre en «Ya tengo cuenta»', () => {
    expect(pantalla('entrar')).toContain('Entrar con tu cuenta');
    expect(pantalla('entrar')).not.toContain('Al menos 8 letras');
  });
});
