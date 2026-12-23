// WP-0.13 (plan de lanzamiento #1107): dónde abre el mapa de Reportar y de
// dónde sale el fondo. Node pura (sin DOM, sin red).

import { describe, expect, it } from 'vitest';
import { MAPA_BASE, centroDepartamento } from './mapaBase';

const responde = (cuerpo: unknown) => async () => new Response(JSON.stringify(cuerpo));

describe('centroDepartamento', () => {
  const nodos = { data: [{ key: 'caucete', centro_lat: -31.6519, centro_lng: -68.2811 }] };

  it('sale de la API, por la clave del departamento', async () => {
    let ruta = '';
    const centro = await centroDepartamento('caucete', async (r) => {
      ruta = r;
      return new Response(JSON.stringify(nodos));
    });
    expect(ruta).toBe('/api/nodos');
    expect(centro).toEqual({ lat: -31.6519, lng: -68.2811 });
  });

  it('sin dato no se inventa un lugar: el mapa abre en toda la provincia (R15)', async () => {
    expect(await centroDepartamento('jachal', responde(nodos))).toBeNull();
    expect(await centroDepartamento('caucete', responde({ data: [{ key: 'caucete', centro_lat: null, centro_lng: null }] }))).toBeNull();
    expect(await centroDepartamento('caucete', responde({ data: [{ key: 'caucete', centro_lat: 0, centro_lng: 0 }] }))).toBeNull();
    expect(await centroDepartamento('caucete', responde({ error: 'x' }))).toBeNull();
    expect(await centroDepartamento('caucete', async () => new Response('<html>502</html>'))).toBeNull();
    expect(await centroDepartamento('caucete', () => Promise.reject(new TypeError('sin red')))).toBeNull();
  });
});

describe('mapa base', () => {
  it('es el oficial, sin clave, y nombra sus dos fuentes', () => {
    expect(new URL(MAPA_BASE.teselas).host).toBe('wms.ign.gob.ar');
    expect(MAPA_BASE.teselas).not.toMatch(/key|token/i);
    expect(MAPA_BASE.fuentes.map((f) => f.nombre)).toEqual(['Instituto Geográfico Nacional', 'OpenStreetMap']);
  });
});
