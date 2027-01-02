import { createServer, type RequestListener } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, describe, expect, it } from 'vitest';
import { crearLatido } from './latido.js';
import { ajustes, crearVigia, mirar, porNtfy, type Aviso } from './vigia.js';

// 7.6: cuándo se avisa, qué dice y qué pasa si no sale.
const MINUTO = 60_000;
const INICIO = Date.parse('2027-01-01T17:00:00Z'); // 14:00 en San Juan

function probar() {
  const avisos: Aviso[] = [];
  const red = { anda: true };
  const vigia = crearVigia(async (aviso) => {
    if (red.anda) avisos.push(aviso);
    return red.anda;
  });
  let minuto = 0;
  return {
    avisos,
    red,
    /** Una lectura por minuto. Devuelve los títulos que salieron. */
    async pasan(minutos: number, ...fallas: string[]): Promise<string[]> {
      const antes = avisos.length;
      for (let n = 0; n < minutos; n += 1) await vigia(fallas, INICIO + minuto++ * MINUTO);
      return avisos.slice(antes).map((a) => a.titulo);
    },
  };
}

describe('cuándo avisa', () => {
  it('avisa a la segunda lectura mala y una sola vez, y cuando volvió dice cuánto duró', async () => {
    const { avisos, pasan } = probar();
    expect(await pasan(1)).toEqual(['Empecé a mirar DELocalSoy']);
    expect(await pasan(1, 'base')).toEqual([]);
    expect(await pasan(1, 'base')).toEqual(['DELocalSoy tiene una falla']);
    expect(avisos.at(-1)).toMatchObject({ texto: 'La base de datos no contesta. Nadie puede ver ni cargar nada.\nDesde las 14:01.', apura: true });
    expect(await pasan(10, 'base')).toEqual([]);
    expect(await pasan(4)).toEqual([]);
    expect(await pasan(1)).toEqual(['DELocalSoy volvió a andar']);
    expect(avisos.at(-1)).toMatchObject({ texto: 'Estuvo con fallas 12 minutos, desde las 14:01.', apura: false });
    expect(await pasan(60)).toEqual([]);
  });

  it('un reinicio de una lectura no avisa, aunque se repita', async () => {
    const { pasan } = probar();
    await pasan(1);
    for (let n = 0; n < 10; n += 1) expect([...(await pasan(1, 'api')), ...(await pasan(9))]).toEqual([]);
  });

  it('si va y viene, no llena el teléfono', async () => {
    const { pasan } = probar();
    await pasan(1);
    const titulos: string[] = [];
    for (let n = 0; n < 15; n += 1) titulos.push(...(await pasan(2, 'api')), ...(await pasan(2)));
    expect(titulos).toEqual(['DELocalSoy tiene una falla']);
  });

  it('una falla que se suma avisa en el momento; si sigue, repite cada tres horas', async () => {
    const { avisos, pasan } = probar();
    await pasan(1);
    await pasan(2, 'procesador');
    expect(await pasan(2, 'procesador', 'web')).toEqual(['DELocalSoy sigue con fallas']);
    expect(avisos.at(-1)!.texto).toMatch(/worker\) está parado.*\nLa página no abre\.\n/);
    expect(await pasan(179, 'procesador')).toEqual([]);
    expect(await pasan(1, 'procesador')).toEqual(['DELocalSoy sigue con fallas']);
  });

  it('una falla vieja no tapa a otra que se fue y volvió; en menos de tres horas, sin sonar', async () => {
    const { avisos, pasan } = probar();
    await pasan(1);
    await pasan(2, 'tarea_fotos');
    await pasan(5, 'tarea_fotos', 'base');
    await pasan(10, 'tarea_fotos');
    expect(await pasan(2, 'tarea_fotos', 'base')).toEqual(['DELocalSoy sigue con fallas']);
    expect(avisos.at(-1)).toMatchObject({ texto: expect.stringContaining('La base de datos no contesta.'), apura: false });
    await pasan(5, 'tarea_fotos');
    await pasan(180, 'tarea_fotos');
    await pasan(2, 'tarea_fotos', 'base');
    expect(avisos.at(-1)!.apura).toBe(true);
  });

  it('los errores que provoca un extraño no suenan nunca, y otra falla suena a lo sumo cada tres horas', async () => {
    for (const [falla, sonidos] of [['errores', 0], ['api', 3]] as const) {
      const { avisos, pasan } = probar();
      await pasan(1);
      for (let n = 0; n < 24; n += 1) {
        await pasan(10, falla);
        await pasan(10);
      }
      expect(avisos.length, falla).toBeGreaterThan(20);
      expect(avisos.filter((a) => a.apura).length, falla).toBe(sonidos);
    }
  });

  it('errores sueltos cada dos o tres minutos tampoco suenan, ni como algo que falla de a ratos', async () => {
    const { avisos, pasan } = probar();
    await pasan(1);
    for (let n = 0; n < 160; n += 1) {
      await pasan(1, 'errores');
      await pasan(2);
    }
    expect(avisos.map((a) => a.titulo)).toEqual(['Empecé a mirar DELocalSoy']);
  });

  it('una lectura mala y una buena: avisa que falla de a ratos, y no dice que todo anda', async () => {
    const { avisos, pasan } = probar();
    await pasan(1);
    const titulos: string[] = [];
    for (let n = 0; n < 5; n += 1) titulos.push(...(await pasan(1, 'base')), ...(await pasan(1)));
    expect(titulos).toEqual(['DELocalSoy tiene una falla']);
    expect(avisos.at(-1)!.texto).toContain('Hay algo que falla de a ratos: La base de datos no contesta.');
    for (let n = 0; n < 1500; n += 1) titulos.push(...(await pasan(1, 'base')), ...(await pasan(1)));
    expect(new Set(titulos.slice(1))).toEqual(new Set(['DELocalSoy sigue con fallas']));
    expect(titulos.length).toBeLessThan(20);
    expect(await pasan(40)).toEqual(['DELocalSoy volvió a andar']);
  });

  it('si la falla cambia de nombre en cada lectura, avisa igual y no repite', async () => {
    const { pasan } = probar();
    await pasan(1);
    const titulos: string[] = [];
    for (let n = 0; n < 60; n += 1) titulos.push(...(await pasan(1, 'base')), ...(await pasan(1, 'api')));
    expect(titulos[0]).toBe('DELocalSoy tiene una falla');
    expect(titulos.length).toBeLessThanOrEqual(3);
  });

  it('un reinicio con otra falla en curso no avisa', async () => {
    const { pasan } = probar();
    await pasan(1);
    await pasan(3, 'tarea_fotos');
    expect([...(await pasan(1, 'tarea_fotos', 'web')), ...(await pasan(5, 'tarea_fotos'))]).toEqual([]);
  });

  it('el día que tuvo lecturas malas sueltas no dice que todo anda', async () => {
    const { avisos, pasan } = probar();
    await pasan(100);
    await pasan(1, 'api');
    expect(await pasan(1400)).toEqual(['DELocalSoy: ahora anda']);
    expect(avisos.at(-1)!.texto).toContain('hubo una lectura mala suelta');
    expect(await pasan(1440)).toEqual(['DELocalSoy: todo anda']);
  });

  it('sin novedades, una señal de vida por día', async () => {
    const { pasan } = probar();
    expect(await pasan(1 + 3 * 1440)).toEqual(['Empecé a mirar DELocalSoy', ...Array(3).fill('DELocalSoy: todo anda')]);
  });

  it('un aviso que no sale se prueba de nuevo; si falló solo la red del vigía, no dice nada', async () => {
    const { pasan, red } = probar();
    await pasan(1);
    red.anda = false;
    expect(await pasan(5, 'api')).toEqual([]);
    red.anda = true;
    expect(await pasan(1, 'api')).toEqual(['DELocalSoy tiene una falla']);
    await pasan(5);
    red.anda = false;
    await pasan(5, 'api');
    red.anda = true;
    expect(await pasan(20)).toEqual([]);
  });

  it('si arranca con la plataforma caída, avisa la falla', async () => {
    expect(await probar().pasan(3, 'api')).toEqual(['DELocalSoy tiene una falla']);
  });

  it('una tarea sin frase propia igual se entiende', async () => {
    const { avisos, pasan } = probar();
    await pasan(2, 'tarea_cifras');
    expect(avisos[0].texto).toContain('Viene fallando una tarea del procesador: cifras.');
  });
});

describe('mirar y mandar', () => {
  const servidores: Array<() => void> = [];
  afterEach(() => servidores.splice(0).forEach((cerrar) => cerrar()));
  const servir = async (atender: RequestListener): Promise<string> => {
    const servidor = createServer(atender).listen(0, '127.0.0.1');
    await new Promise((listo) => servidor.once('listening', listo));
    servidores.push(() => servidor.close());
    return `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`;
  };
  const contesta = (status: number, cuerpo: string) => servir((_, res) => void res.writeHead(status).end(cuerpo));

  it('lee lo que dice la API, y lo que no entiende es que no contesta', async () => {
    expect(await mirar(await contesta(200, '{"ok":true,"fallas":[]}'), null)).toEqual([]);
    expect(await mirar(await contesta(503, '{"ok":false,"fallas":["base"]}'), null)).toEqual(['base']);
    for (const [status, cuerpo] of [[200, '<h1>Otra página</h1>'], [502, 'Bad Gateway'], [200, '{}'], [200, 'null'], [503, '{"ok":false,"fallas":[]}'], [503, '{"ok":false,"fallas":["Entrá a http://malo"]}']] as const) {
      expect(await mirar(await contesta(status, cuerpo), null), cuerpo).toEqual(['api']);
    }
    expect(await mirar('http://127.0.0.1:9', 'http://127.0.0.1:9')).toEqual(['api', 'web']);
    expect(await mirar(await contesta(200, '{"ok":true}'), await contesta(500, ''))).toEqual(['web']);
  });

  it('el aviso lleva el título, el texto, la prioridad y la clave', async () => {
    let recibido: { titulo: string; prioridad: unknown; clave: unknown; texto: string } | null = null;
    const tema = await servir((req, res) => {
      let texto = '';
      req.on('data', (d) => (texto += d)).on('end', () => {
        const [, titulo] = /^=\?UTF-8\?B\?(.+)\?=$/.exec(String(req.headers.title))!;
        recibido = { titulo: Buffer.from(titulo, 'base64').toString(), prioridad: req.headers.priority, clave: req.headers.authorization, texto };
        res.end('{}');
      });
    });
    expect(await porNtfy(tema, 'tk_prueba')({ titulo: 'Volvió', texto: 'Está sana.', apura: true })).toBe(true);
    expect(recibido).toEqual({ titulo: 'Volvió', prioridad: '5', clave: 'Bearer tk_prueba', texto: 'Está sana.' });
  });

  it('si el servicio de avisos rechaza, redirige o no está, dice que no salió', async () => {
    const aviso = { titulo: 'a', texto: 'b', apura: false };
    const otro = await contesta(200, '');
    for (const tema of [await contesta(429, ''), await servir((_, res) => void res.writeHead(302, { location: otro }).end()), 'http://127.0.0.1:9']) expect(await porNtfy(tema, null)(aviso)).toBe(false);
  });
});

describe('la configuración', () => {
  const bien = { VIGIA_API: 'http://10.0.0.2:3001/', VIGIA_AVISOS: 'https://ntfy.sh/tema-secreto' };
  it('alcanza con dos direcciones', () => {
    expect(ajustes(bien)).toEqual({ api: 'http://10.0.0.2:3001', web: null, tema: 'https://ntfy.sh/tema-secreto', clave: null, cadaMs: 60_000 });
  });
  it('dice qué falta sin mostrar los valores', () => {
    expect(ajustes({})).toEqual(['falta VIGIA_API', 'falta VIGIA_AVISOS']);
    expect(ajustes({ ...bien, VIGIA_AVISOS: 'http://ntfy.sh/tema-secreto', VIGIA_INTERVAL_MS: 'x' })).toEqual(['VIGIA_AVISOS tiene que empezar con https://', 'VIGIA_INTERVAL_MS no es un número de milisegundos']);
  });
});

describe('las tareas que vienen fallando', () => {
  it('cuenta la que falla dos veces con diez minutos en el medio, y deja de contarla cuando anda', () => {
    let ahora = 0;
    const latido = crearLatido(() => ahora);
    latido.anotar('correos', false);
    latido.anotar('limpieza', false);
    ahora = 11 * MINUTO;
    expect(latido.conFalla()).toEqual([]);
    latido.anotar('correos', false);
    expect(latido.conFalla()).toEqual(['correos']);
    latido.anotar('correos', true);
    expect(latido.conFalla()).toEqual([]);
  });
});
