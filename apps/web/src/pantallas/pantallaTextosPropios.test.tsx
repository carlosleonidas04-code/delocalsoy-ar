/** 8.4: pedir, al borrar la cuenta, que revisen lo escrito, y la lista donde se revisa. */
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { CuentaBorrada } from '../components/cuenta/BorrarCuenta';
import { comoVaAQuedar, dondeEsta, fallaDelTexto, hastaCuando, partesDe, queFaltaParaRevisar, type PaginaDeTextos } from '../lib/textosPropios';
import PantallaTextosPropios, { RevisarUnTexto } from './PantallaTextosPropios';

const mundo = vi.hoisted(() => ({ puedeModerar: true, datos: null as unknown }));
vi.mock('../hooks/useQuienEntra', () => ({
  useQuienEntra: () => ({ revision: 'lista', causa: 'servidor', revisar: () => {}, refrescar: async () => {}, sinSesion: false, faltaSegundoPaso: false, puedeModerar: mundo.puedeModerar }),
}));
vi.mock('../components/artefactos/SesionProvider', () => ({ useSesion: () => ({ estado: {}, refrescar: async () => {} }) }));
vi.mock('../hooks/useLectura', () => ({ useLectura: () => ({ estado: 'listo', datos: mundo.datos, falla: null, reintentar: () => {} }) }));
const textoDe = (el: ReturnType<typeof createElement>) => renderToStaticMarkup(el).replace(/<[^>]+>/g, '');

describe('textos para revisar', () => {
  it('la lista dice dónde está y hasta cuándo, sin el texto; quien no modera no la ve', () => {
    mundo.datos = {
      data: [
        { id: '1', donde: 'mensaje_a_comercio', vence_el: '2027-01-08', vencido: false },
        { id: '2', donde: 'reporte', vence_el: '2026-12-30', vencido: true },
      ],
      total: 2, por_pagina: 10,
    } satisfies PaginaDeTextos;
    const t = textoDe(createElement(PantallaTextosPropios));
    expect(t).toContain('Un mensaje a un comercioHasta el 8 de enero de 2027');
    expect(t).toContain('Un reportePasó el plazo: era hasta el 30 de diciembre de 2026');
    mundo.puedeModerar = false;
    expect(textoDe(createElement(PantallaTextosPropios))).toContain('Esta parte es solo para quienes moderan.');
    mundo.puedeModerar = true;
  });

  it('al abrir uno se ve el texto y las tres opciones, y avisa que no se puede deshacer', () => {
    const t = textoDe(createElement(RevisarUnTexto, { t: { id: '1', donde: 'reporte', texto: 'Llamen a Ana', visto: 'v' }, alVolver: () => {} }));
    for (const algo of ['Llamen a Ana', 'dejarlo como está', 'Sacar una parte', 'Sacar todo el texto', 'No se puede deshacer.']) expect(t).toContain(algo);
  });

  it('antes de mandar dice qué falta, y muestra cómo va a quedar', () => {
    const texto = 'Llamen a Ana al 264 555';
    expect(partesDe(' Ana \n\nAna\n264 555')).toEqual(['Ana', '264 555']);
    expect(queFaltaParaRevisar(null, texto, '')).toMatch(/Elegí/);
    expect(queFaltaParaRevisar('parte', texto, ' ')).toMatch(/Escribí/);
    expect(queFaltaParaRevisar('parte', texto, 'A')).toMatch(/al menos 2/);
    expect(queFaltaParaRevisar('parte', texto, 'Beto')).toMatch(/«Beto» no está escrito así/);
    expect(queFaltaParaRevisar('parte', texto, 'x'.repeat(201))).toMatch(/muy largo/);
    expect(queFaltaParaRevisar('parte', texto, Array.from({ length: 11 }, (_, i) => `d${i}`).join('\n'))).toMatch(/más de 10/);
    for (const que of ['nada', 'todo'] as const) expect(queFaltaParaRevisar(que, texto, '')).toBeNull();
    expect(queFaltaParaRevisar('parte', texto, 'Ana\n264 555')).toBeNull();
    expect(comoVaAQuedar(texto, 'Ana\n264 555')).toBe('Llamen a [dato sacado] al [dato sacado]');
    expect(comoVaAQuedar(texto, 'Beto')).toBeNull();
    expect(dondeEsta('algo nuevo' as never)).toBe('Otra cosa que escribió en la plataforma');
    expect(hastaCuando({ id: '1', donde: 'reporte', vence_el: '2027-01-08', vencido: false })).toBe('Hasta el 8 de enero de 2027');
    expect(fallaDelTexto({ ok: false, estado: 409, error: '', falta: [] })).toMatch(/Volvé a la lista/);
  });
});

describe('al terminar de borrar la cuenta', () => {
  const final = (seguro: boolean, pidio: boolean, textos: number) => textoDe(createElement(CuentaBorrada, { seguro, pedido: { pidio, textos } }));
  const FRASE = 'Una persona revisora va a mirar tus textos y sacar lo que te identifique, en 5 días hábiles como máximo.';
  it('dice que los van a mirar solo si lo pidió y quedó alguno', () => {
    expect(final(true, true, 3)).toContain(FRASE);
    expect(final(true, true, 0)).toContain('No quedó ningún texto tuyo para revisar.');
    expect(final(true, false, 0)).not.toMatch(/textos?\b/);
    expect(final(false, true, 0)).toContain('Si se borró, también quedó pedido');
  });
});
