// WP-0.6·4 (ficha §2.2 del destrabe de pantallas, DH 20-dic-2026): prueba
// de la tabla de doce causas, los textos de «qué quedó guardado» y la
// deducción de causa. Los textos son los EXACTOS de la ficha: declarados,
// no inventados — mismo patrón que la prueba de «Esperando» (§2.1).

import { describe, expect, it } from 'vitest';
import { CAUSAS_FALLA, deducirCausa, textoGuardado } from './FallaEnPalabras';

describe('FallaEnPalabras — las doce causas de la ficha §2.2 (WP-0.6·4)', () => {
  it('la tabla tiene las doce causas declaradas', () => {
    expect(Object.keys(CAUSAS_FALLA).length).toBe(12);
  });

  it('los textos son los exactos de la ficha (declarados, no inventados)', () => {
    expect(CAUSAS_FALLA.sinConexion).toEqual({
      linea1: ['Sin conexión.'],
      linea3: 'Probá de nuevo cuando tengas señal.',
      boton: 'Reintentar',
    });
    expect(CAUSAS_FALLA.servidor).toEqual({
      linea1: ['No pudimos traer la información.'],
      linea3: 'El problema es nuestro, no tuyo. Probá de nuevo en unos minutos.',
      boton: 'Reintentar',
    });
    expect(CAUSAS_FALLA.ilegible).toEqual({
      linea1: ['Recibimos una respuesta que no pudimos leer.'],
      linea3: 'Probá de nuevo. Si sigue igual, probá más tarde.',
      boton: 'Reintentar',
    });
    expect(CAUSAS_FALLA.demasiadosPedidos).toEqual({
      linea1: ['Hiciste muchos pedidos seguidos.'],
      linea3: 'Esperá un minuto y probá de nuevo.',
      boton: 'Reintentar',
    });
    expect(CAUSAS_FALLA.sesionVencida).toEqual({
      linea1: ['Tu sesión se venció.'],
      linea3: 'Ingresá de nuevo para seguir.',
      boton: 'Ingresar',
    });
    expect(CAUSAS_FALLA.sinPermiso).toEqual({
      linea1: ['Tu cuenta no tiene permiso para esto.'],
      linea3: 'Podés volver al inicio.',
      boton: 'Ir al inicio',
    });
    expect(CAUSAS_FALLA.visitante).toEqual({
      linea1: ['Tu cuenta de visitante solo puede mirar.'],
      linea3: 'Para reportar o publicar necesitás una cuenta de vecino o de ciudadano.',
      boton: 'Ir al inicio',
    });
    expect(CAUSAS_FALLA.noExiste).toEqual({
      linea1: ['No encontramos lo que buscabas.'],
      linea3: 'Puede que ya no exista o que el enlace esté incompleto.',
      boton: 'Ir al inicio',
    });
    expect(CAUSAS_FALLA.yaCambio).toEqual({
      linea1: ['Esto ya cambió mientras lo mirabas.'],
      linea3: 'Actualizá la pantalla para ver cómo está ahora.',
      boton: 'Actualizar',
    });
    expect(CAUSAS_FALLA.noSeAbrio).toEqual({
      linea1: ['No pudimos abrir esta pantalla.'],
      linea3: 'Suele pasar con señal débil. Probá de nuevo.',
      boton: 'Reintentar',
    });
    expect(CAUSAS_FALLA.otra).toEqual({
      linea1: ['Algo salió mal de nuestro lado.'],
      linea3: 'Probá de nuevo. Si sigue igual, probá más tarde.',
      boton: 'Reintentar',
    });
  });

  it('«Lo escrito no sirve»: dos líneas, sin línea 3, botón propio', () => {
    expect(CAUSAS_FALLA.escrituraInvalida.linea1).toEqual([
      'Revisá lo que escribiste.',
      'Falta completar: {campo}.',
    ]);
    expect(CAUSAS_FALLA.escrituraInvalida.linea3).toBeNull();
    expect(CAUSAS_FALLA.escrituraInvalida.boton).toBe('Volver a escribir');
  });

  it('los tres textos de qué quedó guardado son los de la ficha', () => {
    expect(textoGuardado('noLlego')).toBe('No se guardó nada.');
    expect(textoGuardado('llegoYFalloDespues')).toBe('Tu cambio quedó guardado.');
    expect(textoGuardado('llegoYFalloDespues', 'reporte')).toBe('Tu reporte quedó guardado.');
    expect(textoGuardado('seCortoAlEnviar')).toBe(
      'No sabemos si se guardó. Mirá en «Tus reportes» antes de enviarlo de nuevo.',
    );
  });

  it('la deducción de causa desde el resultado es la declarada', () => {
    expect(deducirCausa('sinConexion')).toBe('sinConexion');
    expect(deducirCausa('tiempoAgotado')).toBe('servidor');
    expect(deducirCausa('respuestaIlegible')).toBe('ilegible');
    expect(deducirCausa({ estado: 401 })).toBe('sesionVencida');
    expect(deducirCausa({ estado: 403 })).toBe('sinPermiso');
    expect(deducirCausa({ estado: 404 })).toBe('noExiste');
    expect(deducirCausa({ estado: 409 })).toBe('yaCambio');
    expect(deducirCausa({ estado: 429 })).toBe('demasiadosPedidos');
    expect(deducirCausa({ estado: 500 })).toBe('servidor');
    expect(deducirCausa({ estado: 503 })).toBe('servidor');
    expect(deducirCausa({ estado: 418 })).toBe('otra');
  });

  it('ningún texto visible contiene jerga técnica (criterio del WP-0.6)', () => {
    const todos: string[] = [];
    for (const textos of Object.values(CAUSAS_FALLA)) {
      todos.push(...textos.linea1);
      if (textos.linea3) todos.push(textos.linea3);
      todos.push(textos.boton);
    }
    todos.push(textoGuardado('noLlego'));
    todos.push(textoGuardado('llegoYFalloDespues'));
    todos.push(textoGuardado('seCortoAlEnviar'));
    for (const texto of todos) {
      expect(texto).not.toMatch(/malformad/i);
      expect(texto).not.toMatch(/VITE_/);
      expect(texto).not.toMatch(/DataSource/);
      expect(texto).not.toMatch(/HTTP/);
      expect(texto).not.toMatch(/\b[45]\d\d\b/);
    }
  });
});
