import { describe, expect, it } from 'vitest';
import { porQueNoElPase, revisarPase } from './pases';

describe('el código para pasar un comercio', () => {
  it('se acepta como venga escrito y se dice qué revisar', () => {
    for (const bien of ['PC-3N8WKQ', 'pc 3n8wkq']) expect(revisarPase(bien)).toBeNull();
    for (const mal of ['', 'PC-3N8W', '3N8WKQ', 'PC-3N8WK0']) expect(revisarPase(mal)).toContain('empieza con PC');
  });
  it('por qué no salió se dice por lo que pasó, sin repetir al servidor', () => {
    const fallo = (estado: number, codigo?: string) => porQueNoElPase({ ok: false, estado, error: 'texto del servidor', falta: [], ...(codigo === undefined ? {} : { codigo }) });
    expect(fallo(409, 'pase')).toContain('venció, ya se usó, se anuló');
    expect(fallo(409, 'segundo_paso')).toContain('sigue sirviendo');
    expect(fallo(409, 'ya_reclamado')).toContain('Dejá ese reclamo');
    expect(fallo(401)).toContain('Tu sesión se venció');
    // El de «Es mi comercio» habla del expediente: acá no hay.
    expect(fallo(503)).not.toContain('expediente');
    for (const estado of [0, 400, 403, 404, 409, 429, 500, 503]) expect(fallo(estado)).not.toContain('servidor.');
  });
});
