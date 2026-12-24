import { describe, expect, it } from 'vitest';
import { enlaceWeb } from './enlaceWeb';
import { POLITICA_CONTENIDO } from '../../politicaContenido';
import { MAPA_BASE } from './mapaBase';

describe('enlaces cargados por personas', () => {
  it('solo abre páginas: http y https', () => {
    expect(enlaceWeb('https://ejemplo.gob.ar/a')).toBe('https://ejemplo.gob.ar/a');
    expect(enlaceWeb(' http://ejemplo.gob.ar ')).toBe('http://ejemplo.gob.ar');
    for (const malo of ['javascript:alert(1)', ' JavaScript:alert(1)', 'java\nscript:alert(1)', 'data:text/html,x', '//ejemplo.ar', '', null, undefined])
      expect(enlaceWeb(malo)).toBeUndefined();
  });
});

describe('política de contenido', () => {
  it('no corre código en línea ni de afuera, y deja pasar el fondo del mapa', () => {
    const regla = (nombre: string) => POLITICA_CONTENIDO.split('; ').find((r) => r.startsWith(nombre + ' '));
    expect(regla('script-src')).toBe("script-src 'self'");
    expect(regla('object-src')).toBe("object-src 'none'");
    expect(regla('img-src')).toContain(new URL(MAPA_BASE.teselas.replace(/[{}]/g, '')).origin);
  });
});
