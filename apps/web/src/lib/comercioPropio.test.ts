import { describe, expect, it, vi } from 'vitest';
import { conElCambio, enlaceDeWhatsapp, escritaDe, leerMiFicha, loQueCambio, loQueHay, paraRevisar, porQueNoLaFicha, telefonoALaVista, type FichaGuardada, type ResumenDeComercio } from './comercioPropio';

const FICHA: FichaGuardada = {
  descripcion: null,
  horario: 'De 8 a 13',
  atributos: { venta_directa: true, pagos: ['qr', 'efectivo'], accesibilidad: 'verificada', feria_espacio_publico: 'feria_1' },
  local_a_la_calle: false,
  habilitacion: {},
};
const RESUMEN: ResumenDeComercio = {
  comercio_id: 'c-1', titulo: 'Panadería', nodo_key: 'capital', subnodo_key: null,
  mensajes: { cuantos: 1, ultimo: '2026-12-12T12:00:00Z' },
  ofertas: { a_la_vista: 1, en_revision: 0, a_corregir: 0, terminadas: 0, no_se_ven: 2, retiradas: 0 },
  sin_confirmar: 0, promociones: { cuantas: 0, termina_la_ultima: null },
  cuenta_cobro: 'comprobada', cuenta_comprobada_en: '2026-12-12T12:00:00Z', habilitacion: { estado: 'verificada', fecha: null }, telefono: true, muestra_whatsapp: false,
};

describe('mi ficha', () => {
  it('manda solo lo que cambió, y sin tocar nada no manda', () => {
    const f = escritaDe(FICHA);
    expect(loQueCambio(FICHA, f)).toBeNull();
    expect(loQueCambio(FICHA, { ...f, pagos: ['efectivo', 'qr'] })).toBeNull();
    expect(loQueCambio(FICHA, { ...f, horario: ' ', descripcion: ' Pan casero ' })).toEqual({ horario: null, descripcion: 'Pan casero' });
    expect(loQueCambio(FICHA, { ...f, local: 'si' })).toEqual({ local_a_la_calle: true });
  });

  it('lo que se contesta en la pantalla no borra lo que no se ve, y nunca queda como comprobado', () => {
    const f = escritaDe(FICHA);
    expect(loQueCambio(FICHA, { ...f, delivery: true })).toEqual({
      atributos: { venta_directa: true, delivery: true, pagos: ['qr', 'efectivo'], accesibilidad: 'verificada', feria_espacio_publico: 'feria_1' },
    });
    expect(loQueCambio(FICHA, { ...f, ruedas: 'no' })).toMatchObject({ atributos: { accesibilidad: 'no_tiene' } });
    const sin = { ...FICHA, atributos: {} };
    const si = { ...escritaDe(sin), ruedas: 'si' as const };
    expect(loQueCambio(sin, si)).toMatchObject({ atributos: { accesibilidad: 'declarada' } });
    expect(escritaDe(conElCambio(sin, loQueCambio(sin, si)!))).toEqual(si);
  });

  it('dice por qué no salió, sin repetir lo que contestó el servidor', () => {
    const fallo = (estado: number, codigo?: string) => porQueNoLaFicha({ ok: false, estado, codigo, error: 'interno xyz', falta: [] });
    const dichos = [fallo(400, 'texto'), fallo(409, 'falta_telefono'), fallo(409, 'hace_envios'), fallo(409, 'en_revision'), fallo(403, 'la_saco_moderacion'), fallo(403, 'no_es_titular'), fallo(403, 'codigo'), fallo(409, 'cambio'), fallo(500)];
    expect(new Set(dichos).size).toBe(dichos.length);
    expect(dichos.join()).not.toContain('xyz');
  });

  it('el teléfono se lee de corrido y el enlace lleva el 54 y el 9', () => {
    expect([telefonoALaVista('2644567890'), telefonoALaVista('1145678901'), enlaceDeWhatsapp('2644567890')]).toEqual(['264 456-7890', '1145678901', 'https://wa.me/5492644567890']);
  });

  it('sin comprobar no se pide el teléfono; con la ficha sin publicar, sí se puede ver', async () => {
    vi.stubGlobal('window', { localStorage: { getItem: () => 't' } });
    const pedidas: string[] = [];
    const contesta = (estado: string) =>
      vi.stubGlobal('fetch', async (ruta: string) => {
        pedidas.push(ruta);
        if (ruta === '/api/me/comercios') return Response.json({ data: [{ comercio_id: 'c-1', estado }], segundo_paso_activo: true });
        return ruta.endsWith('/contacto') ? Response.json({ data: { telefono: null, mostrar_whatsapp: false } }) : Response.json({}, { status: 404 });
      });
    contesta('reclamado');
    expect((await leerMiFicha('c-1')).contacto).toBeNull();
    expect(pedidas).toEqual(['/api/me/comercios']);
    contesta('comprobado');
    expect(await leerMiFicha('c-1')).toMatchObject({ ficha: null, contacto: { telefono: null }, segundoPaso: true });
    vi.unstubAllGlobals();
  });
});

describe('el resumen', () => {
  it('cuenta lo que hay, y solo pide revisar lo que espera algo', () => {
    expect(paraRevisar(RESUMEN)).toEqual([]);
    const datos = Object.fromEntries(loQueHay(RESUMEN).map((f) => [f.titulo, f.dato]));
    expect(datos).toEqual({
      'Mensajes de los vecinos': '1 mensaje · el último, el 12 dic 2026',
      'Mis ofertas': '1 publicada',
      Promociones: 'Ninguna en marcha',
      'Mi cuenta para cobrar': 'Comprobada el 12 dic 2026',
      'Mi vidriera': 'Elegí qué se ve y la frase de la semana',
      'Mi ficha': 'Habilitación verificada · con teléfono, sin mostrarlo',
    });
    const conCosas = { ...RESUMEN, sin_confirmar: 2, ofertas: { ...RESUMEN.ofertas, a_corregir: 1, en_revision: 3, terminadas: 1 }, cuenta_cobro: 'no_coincide' as const, cuenta_comprobada_en: null };
    expect(paraRevisar(conCosas).map((f) => f.titulo)).toEqual(['1 oferta para corregir o completar', '2 ofertas sin confirmar', '3 ofertas en revisión', '1 oferta que terminó', 'Tu cuenta para cobrar no se pudo comprobar']);
  });
});
