import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { FichaDeComercio } from './PantallaComercio';

const ficha = {
  id: 'c1', titulo: 'Panadería La Esquina', descripcion: null, horario: null, vidriera: null, atributos: { venta_directa: false, delivery: false, pagos: [], accesibilidad: 'unknown' }, nodo_key: 'capital', subnodo_key: null,
  lat: null, lng: null, rubro: { id: 'food_drink', rama: null, label: 'Comida' }, estado: 'aprobado', habilitacion_estado: 'verificada', titularidad_estado: 'verificada', estado_epistemico: 'verified',
} as any;
const oferta = (x: object) => ({ id: 'o1', nombre: 'Pan', tipo: 'comida', precio_centavos: 100_000, sin_cargo: false, unidad: 'kilo', promocion: null, hoy: 'disponible', hoy_confirmado: true, estado_vigencia: 'sin_vigencia', vigencia_desde: null, vigencia_hasta: null, ...x }) as any;
const dibujar = (x: object) => renderToStaticMarkup(createElement(FichaDeComercio, { ficha, ofertas: [oferta(x)] }));

describe('la ficha dice si cada oferta se consigue', () => {
  it.each([
    [{}, 'Disponible'],
    [{ hoy: 'no_hay' }, 'Hoy no hay'],
    [{ hoy_confirmado: false }, 'Disponible, sin confirmar hace 15 días'],
    [{ hoy: null }, 'Sin dato de si hay'],
    [{ estado_vigencia: 'programada', vigencia_desde: '2027-01-22' }, 'Empieza el 22'],
    [{ estado_vigencia: 'vigente', vigencia_hasta: '2027-02-10' }, 'Disponible · Hasta el 10'],
  ])('%j', (x, dice) => expect(dibujar(x)).toContain(dice));
  it('lo que no empezó no dice «Disponible»', () => expect(dibujar({ estado_vigencia: 'programada', vigencia_desde: '2027-01-22' })).not.toContain('Disponible'));
});
