import { readFileSync } from 'node:fs';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { DONDE_LO_ESCRIBIO, PARTE_SACADA, sacarDelTexto, TODO_SACADO } from '@delocalsoy/contracts';

// 8.4: pedir, al borrar la cuenta, que una persona revise lo que quedó escrito.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-textos-mas-de-32-caracteres';
process.env.SEGUNDO_PASO_KEY = Buffer.alloc(32, 7).toString('base64');
process.env.TRUST_PROXY = '1';

const { createApp } = await import('./app.js');
const { prisma, recomputeRagIndexForNode } = await import('@delocalsoy/db');
const { hashPassword, signToken } = await import('./lib/auth.js');
const { hoyEnSanJuan, loDe, TEXTOS_QUE_QUEDAN } = await import('./lib/textosPropios.js');
const { enDiasHabiles } = await import('./lib/segundasRevisiones.js');
const { leyendaDelMural } = await import('./lib/murales.js');
const { seudonimo } = await import('./nucleo/index.js');

const dbUp = await prisma.$queryRaw`SELECT 1`.then(() => true).catch(() => false);
const marca = `txt-${Date.now()}`;
const CLAVE = 'la-clave-de-siempre';
const DATOS = { metodo: 'cuit', nombre_legal: 'Ana Quiroga Zeballos', cuit: '27281234566', domicilio: 'Casa 14', correo_atencion: 'ana@example.test' };
let n = 0;
let server: Server;
let base = '';

async function pedir(metodo: string, ruta: string, token: string | null, cuerpo?: unknown): Promise<{ status: number; body: any }> {
  const res = await fetch(base + ruta, {
    method: metodo,
    headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': `10.8.5.${++n % 250}`, ...(token === null ? {} : { Authorization: 'Bearer ' + token }) },
    ...(cuerpo === undefined ? {} : { body: JSON.stringify(cuerpo) }),
  });
  return { status: res.status, body: await res.json().catch(() => null) };
}
async function cuenta(nombre: string, rol = 'ciudadano') {
  const id = `${marca}-${nombre}`;
  await prisma.usuarios.create({ data: { id, email: `${id}@example.test`, password_hash: hashPassword(CLAVE), rol } });
  return { id, yo: seudonimo(id), token: signToken({ id, rol: rol as 'ciudadano', ses: 1 }) };
}
const borrar = (token: string, mas: object = { revisar_textos: true }) => pedir('POST', '/api/me/borrar', token, { password: CLAVE, entiendo: true, ...mas });
const activo = (mas: object) =>
  prisma.activos.create({ data: { tipo: 'local', titulo: 'x', nodo_key: 'jachal', estado: 'aprobado', visibilidad: 'public', created_by_hash: 'x', comercio_ficha: { create: { rubro_id: 'food_drink', atributos: {}, habilitacion: {}, titularidad: { estado: 'sin_reclamo' } } }, ...mas } as never });
const mensaje = (comercio_id: string, yo: string, texto: string) =>
  prisma.comercio_relay.create({ data: { comercio_id, mensaje: texto, creado_por_hash: yo, hash: `${marca}-${++n}` } });

describe('sacarDelTexto', () => {
  it('saca palabras enteras, sin mirar mayúsculas, y dice lo que no encontró', () => {
    expect(sacarDelTexto('Soy Ana. Mañana ANA vuelve, Ana Ana.', ['ana'])).toEqual({
      texto: `Soy ${PARTE_SACADA}. Mañana ${PARTE_SACADA} vuelve, ${PARTE_SACADA} ${PARTE_SACADA}.`,
      noEstan: [],
    });
    expect(sacarDelTexto('Calle San Martín\n 123 (al fondo)', ['San Martín 123', '(al fondo)']).texto).toBe(`Calle ${PARTE_SACADA} ${PARTE_SACADA}`);
    expect(sacarDelTexto('hola', ['chau'])).toEqual({ texto: 'hola', noEstan: ['chau'] });
    // La más larga primero: si no, quedaría el apellido.
    expect(sacarDelTexto('Ana Pérez', ['Ana', 'Ana Pérez'])).toEqual({ texto: PARTE_SACADA, noEstan: [] });
    // Lo que se puso en su lugar no se vuelve a tocar.
    expect(sacarDelTexto('Ana Pérez dejó un dato', ['Ana Pérez', 'dato']).texto).toBe(`${PARTE_SACADA} dejó un ${PARTE_SACADA}`);
  });
});

describe('lo que se escribe y queda', () => {
  const ESQUEMA = readFileSync(new URL('../../../packages/db/prisma/schema.prisma', import.meta.url), 'utf8');
  const CON_AUTOR = /^\s+(\w+_hash|usuario_id|sumado_por)\s+String/m;
  const columnasDeTexto = (cuerpo: string): string[] =>
    [...cuerpo.matchAll(/^\s+(\w+)\s+String\??\s/gm)]
      .map((m) => m[1])
      .filter((c) => /descrip|nota|texto|cuerpo|detalle|motivo|titulo|nombre|resumen|justif|mensaje|pregunta|propuesta|respuesta|contenido|palabras|donde|alias|reportado|artista|acta|evidencia|resoluc|comentario|plan_|horario|se_ve|guardado|frase/.test(c))
      .filter((c) => c === 'reportado_por' || !/_(hash|id|key|por|at|en|frase)$/.test(c));
  // Con autor y con texto, pero no se revisan acá.
  const FUERA: Record<string, string> = {
    tiempo_acreditaciones: 'libro encadenado: cambiar una fila rompe las que siguen',
    tiempo_gastos: 'libro encadenado: cambiar una fila rompe las que siguen',
    voluntariado_fondo_movimientos: 'libro de horas',
    comercio_titulares: 'datos legales que se guardan 3 años y no se muestran',
    patrimonio_consentimientos: 'consentimiento firmado',
    recuperaciones: 'se va con la cuenta',
    mural_reclamos: 'se va con la cuenta',
    mural_mensajes: 'se va con la cuenta',
    portafolios: 'se va con la cuenta',
    portafolio_evidencias: 'se va con la cuenta',
    referentes: 'lo escribe la administración; el alias público no es un nombre y queda con la propuesta',
    pedidos: 'lo escribe quien contesta',
    tracks: 'catálogo de estudios',
    competencies: 'catálogo de estudios',
    courses: 'catálogo de estudios',
    perfiles: 'catálogo de estudios',
    learning_paths: 'catálogo de estudios',
    proyectos_pps: 'catálogo de estudios',
    convenio_referencias: 'registro institucional',
    indice_acogida_versiones: 'registro institucional',
    informes_visibilizacion: 'registro institucional',
    fuentes_autorizadas: 'registro institucional',
    fuentes_versiones: 'registro institucional',
  };
  // De esas tablas sí, pero estas columnas son la respuesta de otra persona, una referencia o una lista cerrada.
  const COLUMNAS_FUERA = ['productos.contenido_medida', 'murales.motivo', 'mural_avisos.motivo', 'sellos_ess.resolucion', 'asamblea_metrica_sesiones.resolucion_numero', 'capacidades_asistente.mandato_resolucion', 'alertas_red.acta_resolucion', 'adaptaciones_lectura_facil.contenido_ref', 'confirmaciones.respuesta', 'avisos.fuente_nombre'];

  it('todo modelo con autor y texto está en la lista, se borra con la cuenta o dice por qué no', () => {
    const seBorran = new Set([...readFileSync(new URL('./lib/borrarCuenta.ts', import.meta.url), 'utf8').matchAll(/tx\.(\w+)\.deleteMany/g)].map((m) => m[1]));
    // La postulación que alguien ya contestó queda.
    seBorran.delete('voluntariado_postulaciones');
    const lista = new Set(TEXTOS_QUE_QUEDAN.flatMap((f) => f.campos.map((c) => `${f.tabla}.${c}`)));
    const faltan: string[] = [];
    for (const [, tabla, cuerpo] of ESQUEMA.matchAll(/^model (\w+) \{([\s\S]*?)^\}/gm)) {
      if (!CON_AUTOR.test(cuerpo) || seBorran.has(tabla) || tabla in FUERA) continue;
      for (const campo of columnasDeTexto(cuerpo)) {
        if (!lista.has(`${tabla}.${campo}`) && !COLUMNAS_FUERA.includes(`${tabla}.${campo}`)) faltan.push(`${tabla}.${campo}`);
      }
    }
    // `motivo_resolucion` lo escribe quien contesta la postulación.
    expect(faltan).toEqual(['voluntariado_postulaciones.motivo_resolucion']);
  });

  it('una tabla sin autor que cuelga de una de la lista también está, o dice por qué no', () => {
    const SIN_AUTOR: Record<string, string> = {
      'activos_patrimonio.sensible_nota': 'la escribe quien administra',
      'oferta_frenos.motivo': 'lo escribe la moderación',
      'casos_de_contenido.guardado': 'copia de la descripción: se cambia con ella',
      'casos_de_contenido.frase': 'dura 7 días y no vuelve: la vidriera se borra con el titular',
      'casos_de_contenido.motivo': 'lo escribe la moderación',
      'frenos_pedidos.motivo': 'lo escribe la moderación',
      'frenos_pedidos.motivo_al_sacarlo': 'lo escribe la moderación',
      'comercio_vidrieras.frase': 'se borra al dejar de ser titular',
      'lugares_publicos.motivo': 'lo escribe la moderación',
      'patrimonio_cambios.motivo': 'lo escribe quien administra',
      'referente_respuestas.respuesta': 'lista cerrada',
      'oferta_precios.contenido_medida': 'una medida',
    };
    const lista = new Set(TEXTOS_QUE_QUEDAN.flatMap((f) => f.campos.map((c) => `${f.tabla}.${c}`)));
    const tablas = new Set<string>(TEXTOS_QUE_QUEDAN.map((f) => f.tabla));
    const faltan: string[] = [];
    for (const [, tabla, cuerpo] of ESQUEMA.matchAll(/^model (\w+) \{([\s\S]*?)^\}/gm)) {
      if (CON_AUTOR.test(cuerpo) || ![...cuerpo.matchAll(/^\s+\w+\s+(\w+)\??\s+@relation\(.*fields:/gm)].some((m) => tablas.has(m[1]))) continue;
      for (const campo of columnasDeTexto(cuerpo)) if (!lista.has(`${tabla}.${campo}`) && !(`${tabla}.${campo}` in SIN_AUTOR)) faltan.push(`${tabla}.${campo}`);
    }
    expect(faltan).toEqual([]);
  });
});

describe.skipIf(!dbUp)('pedirlo al borrar la cuenta y revisarlo', () => {
  let mod: Awaited<ReturnType<typeof cuenta>>;
  let vecino: Awaited<ReturnType<typeof cuenta>>;
  const activos: string[] = [];
  beforeAll(async () => {
    server = createApp().listen(0);
    await new Promise((ok) => server.once('listening', ok));
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    await prisma.textos_a_revisar.deleteMany();
    mod = await cuenta('mod', 'moderador');
    vecino = await cuenta('vecino');
  });
  afterAll(async () => {
    await prisma.textos_a_revisar.deleteMany();
    await prisma.accesos_a_datos.deleteMany({ where: { usuario_id: { startsWith: marca } } });
    await prisma.activos.deleteMany({ where: { id: { in: activos } } });
    await prisma.usuarios.deleteMany({ where: { id: { startsWith: marca } } });
    server.close();
  });
  const local = async (mas: object = {}) => {
    const a = await activo(mas);
    activos.push(a.id);
    return a.id as string;
  };
  const lista = async () => (await pedir('GET', '/api/gestion/textos', mod.token)).body;
  const abrir = (id: string) => pedir('GET', `/api/gestion/textos/${id}`, mod.token);
  const revisar = (id: string, cuerpo: object, token: string | null = mod.token) => pedir('POST', `/api/gestion/textos/${id}/revision`, token, cuerpo);

  it('todas las columnas de la lista existen en la base', async () => {
    for (const f of TEXTOS_QUE_QUEDAN) {
      const { tabla, campos, clave = 'id' } = f;
      await (prisma as any)[tabla].findMany({ where: loDe(f, 'nadie'), select: { [clave]: true, ...Object.fromEntries(campos.map((c) => [c, true])) } });
    }
    expect(Object.keys(DONDE_LO_ESCRIBIO).sort()).toEqual([...new Set(TEXTOS_QUE_QUEDAN.map((f) => f.donde))].sort());
  });

  it('sin la casilla no se anota nada, y una casilla rara no borra la cuenta', async () => {
    const c = await cuenta('sin');
    await mensaje(await local(), c.yo, 'hola, soy Beto');
    expect((await borrar(c.token, { revisar_textos: 'si' })).status).toBe(400);
    expect((await borrar(c.token, {})).body.data).toEqual({ borrada: true, textos_a_revisar: 0 });
    expect(await prisma.textos_a_revisar.count()).toBe(0);
  });

  it('con la casilla quedan todos los textos suyos, sin decir de quién son; lo ajeno no', async () => {
    const [c, otra] = [await cuenta('con'), await cuenta('otra')];
    const suyo = await local({ titulo: 'Panadería de Ana', descripcion: 'La atiende Ana Pérez', created_by_hash: c.yo });
    // Otra persona comprobó que es suyo: lo que dice ya es de ella.
    await local({
      titulo: 'Kiosco', descripcion: 'otra cosa', created_by_hash: c.yo,
      titulares: { create: [{ usuario_id: otra.id, estado: 'comprobado', ...DATOS }] },
    });
    const m = await mensaje(suyo, c.yo, 'soy Ana');
    await mensaje(suyo, otra.yo, 'soy otra');
    expect((await pedir('POST', '/api/avisos-de-contenido', c.token, { objeto_tipo: 'comercio', objeto_id: suyo, que_tiene: 'falso', detalle: 'ahí vivo yo' })).status).toBe(201);
    const esperado = hoyEnSanJuan();
    expect((await borrar(c.token)).body.data).toEqual({ borrada: true, textos_a_revisar: 4 });
    const filas = await prisma.textos_a_revisar.findMany();
    expect(filas.map((f: any) => `${f.tabla}.${f.campo}`).sort()).toEqual(['activos.descripcion', 'activos.titulo', 'avisos_de_contenido.detalle', 'comercio_relay.mensaje']);
    expect(filas.some((f: any) => f.fila_id === m.id)).toBe(true);
    const guardado = JSON.stringify(filas);
    for (const dato of [c.id, c.yo, 'Ana']) expect(guardado).not.toContain(dato);
    expect(filas[0].vence_el > esperado).toBe(true);
    expect([enDiasHabiles(new Date(), 5), enDiasHabiles(new Date(Date.now() - 60_000), 5)].map((d) => new Date(d.getTime() - 3 * 3_600_000).toISOString().slice(0, 10))).toContain(filas[0].vence_el);
  });

  it('lo ve solo quien modera, y la lista no trae los textos', async () => {
    const id = (await prisma.textos_a_revisar.findFirstOrThrow()).id;
    for (const [token, estado] of [[null, 401], [vecino.token, 403]] as const) {
      expect((await pedir('GET', '/api/gestion/textos', token)).status).toBe(estado);
      expect((await pedir('GET', `/api/gestion/textos/${id}`, token)).status).toBe(estado);
      expect((await revisar(id, { visto: 'x', que: 'nada' }, token)).status).toBe(estado);
    }
    const l = await lista();
    expect(l.total).toBe(4);
    for (const f of l.data) expect(Object.keys(f).sort()).toEqual(['donde', 'id', 'vence_el', 'vencido']);
    for (const mala of ['0', 'x', '1.5']) expect((await pedir('GET', `/api/gestion/textos?pagina=${mala}`, mod.token)).status).toBe(400);
  });

  it('abrir queda anotado; se saca una parte, todo o nada, y la fila se va', async () => {
    const de = async (tabla: string, campo: string) => prisma.textos_a_revisar.findFirstOrThrow({ where: { tabla, campo } });
    const sellos = () => prisma.events_raw.findMany({ where: { type: 'contenido.texto_propio_revisado' }, orderBy: { occurred_at: 'asc' } });
    const antes = (await sellos()).length;

    const desc = await de('activos', 'descripcion');
    const visto = (await abrir(desc.id)).body.data;
    expect(visto).toMatchObject({ donde: 'lugar', texto: 'La atiende Ana Pérez' });
    expect(await prisma.accesos_a_datos.findMany({ where: { usuario_id: mod.id } })).toMatchObject([{ objeto_tipo: 'texto_propio', objeto_id: desc.id, campos: ['lugar'] }]);
    for (const mal of [{ que: 'parte', partes: [] }, { que: 'nada', partes: ['Ana'] }, { que: 'parte', partes: ['Beto'] }, { que: 'parte', partes: ['A'] }, { que: 'otra' }]) {
      expect((await revisar(desc.id, { visto: visto.visto, ...mal })).status).toBe(400);
    }
    expect((await revisar(desc.id, { visto: 'viejo', que: 'todo' })).status).toBe(409);
    // Dos a la vez: se hace una.
    const dos = await Promise.all([1, 2].map(() => revisar(desc.id, { visto: visto.visto, que: 'parte', partes: ['ana pérez'] })));
    expect(dos.map((r) => r.status).sort()).toEqual([200, 404]);
    expect((await prisma.activos.findUniqueOrThrow({ where: { id: desc.fila_id } })).descripcion).toBe(`La atiende ${PARTE_SACADA}`);

    const titulo = await de('activos', 'titulo');
    expect((await revisar(titulo.id, { visto: (await abrir(titulo.id)).body.data.visto, que: 'nada' })).status).toBe(200);
    expect((await prisma.activos.findUniqueOrThrow({ where: { id: titulo.fila_id } })).titulo).toBe('Panadería de Ana');

    const men = await de('comercio_relay', 'mensaje');
    expect((await revisar(men.id, { visto: (await abrir(men.id)).body.data.visto, que: 'todo' })).status).toBe(200);
    expect((await prisma.comercio_relay.findUniqueOrThrow({ where: { id: men.fila_id } })).mensaje).toBe(TODO_SACADO);

    // Lo borraron mientras esperaba: no queda nada que revisar.
    const aviso = await de('avisos_de_contenido', 'detalle');
    await prisma.avisos_de_contenido.delete({ where: { id: aviso.fila_id } });
    expect((await abrir(aviso.id)).status).toBe(404);
    expect((await lista()).total).toBe(0);

    const nuevos = (await sellos()).slice(antes).map((s: any) => s.payload);
    expect(nuevos).toEqual([{ accion: 'parte' }, { accion: 'nada' }, { accion: 'todo' }]);
  });

  it('el nombre de una oferta se va también de su identificador, y la firma de un reporte queda vacía', async () => {
    const c = await cuenta('vende');
    const suyo = await local({ created_by_hash: 'x' });
    const o = await prisma.productos.create({ data: { activo_id: suyo, slug: 'dulces-de-ana', nombre: 'Dulces de Ana', temporada_meses: [], estado: 'aprobado', created_by_hash: c.yo } as never });
    const nodo = await prisma.nodos.create({ data: { key: marca, nombre: marca, subtitle: '', foco: '', centro_lat: -31, centro_lng: -68, poblacion: 0 } });
    const r = await prisma.reportes.create({ data: { nodo_id: nodo.id, categoria: 'broken_lamp', descripcion: null, reportado_por: 'la Ana', created_by_hash: c.yo, hash: `${marca}-r`, lat: -30.2, lng: -68.7 } as never });
    expect((await borrar(c.token)).body.data.textos_a_revisar).toBe(2);
    for (const f of (await lista()).data) expect((await revisar(f.id, { visto: (await abrir(f.id)).body.data.visto, que: 'parte', partes: ['Ana'] })).status).toBe(200);
    expect(await prisma.productos.findUniqueOrThrow({ where: { id: o.id } })).toMatchObject({ nombre: `Dulces de ${PARTE_SACADA}`, slug: `oferta-${o.id}` });
    expect((await prisma.reportes.findUniqueOrThrow({ where: { id: r.id } })).reportado_por).toBeNull();
    await prisma.reportes.delete({ where: { id: r.id } });
    await prisma.nodos.delete({ where: { id: nodo.id } });
  });

  // Lo que pidió la auditoría del #1237: cada uno, hasta que el texto deja de leerse.
  describe('las copias y lo que no dice de quién es', () => {
    const sacarTodo = async (tabla: string, fila_id: string, que: object = { que: 'todo' }) => {
      const p = await prisma.textos_a_revisar.findFirstOrThrow({ where: { tabla, fila_id } });
      expect((await revisar(p.id, { visto: (await abrir(p.id)).body.data.visto, ...que })).status).toBe(200);
    };
    const anotados = async (fila_id: string) => (await prisma.textos_a_revisar.findMany({ where: { fila_id } })).map((f: any) => `${f.tabla}.${f.campo}`).sort();

    it('el asistente deja de contestarlo', async () => {
      const c = await cuenta('indice');
      const suyo = await local({ titulo: `Almacén ${marca}`, descripcion: 'La atiende Rosalía Paz', created_by_hash: c.yo });
      await recomputeRagIndexForNode('jachal');
      const indice = async () => JSON.stringify(await prisma.rag_index.findMany({ where: { source_id: suyo } }));
      expect(await indice()).toContain('Rosalía Paz');
      await borrar(c.token);
      for (const p of await prisma.textos_a_revisar.findMany({ where: { fila_id: suyo } })) await revisar(p.id, { visto: (await abrir(p.id)).body.data.visto, que: 'todo' });
      expect(await indice()).not.toContain('Rosalía');
      expect(await indice()).toContain(TODO_SACADO);
    });

    it('la descripción y el horario son de quien los escribió, no de quien sumó el comercio', async () => {
      const [sumo, titular] = [await cuenta('sumo'), await cuenta('titular')];
      const id = await local({ created_by_hash: sumo.yo, descripcion: 'de quien lo sumó', titulares: { create: [{ usuario_id: titular.id, estado: 'comprobado', ...DATOS }] } });
      expect((await pedir('PATCH', `/api/comercios/${id}`, titular.token, { descripcion: 'La atiende Rosalía', horario: 'Preguntar por Rosalía' })).status).toBe(200);
      await borrar(titular.token);
      expect(await anotados(id)).toEqual(['activos.descripcion', 'activos_operativa.horario']);
      await sacarTodo('activos', id);
      await sacarTodo('activos_operativa', id);
      expect(JSON.stringify((await pedir('GET', `/api/comercios/${id}`, null)).body)).not.toContain('Rosalía');
      // Quien lo sumó se va después: suyo es el título, nada más.
      await borrar(sumo.token);
      expect(await anotados(id)).toEqual(['activos.titulo']);
    });

    it('dónde queda un lugar propuesto', async () => {
      const c = await cuenta('lugar');
      const id = await local({ created_by_hash: c.yo, tipo: 'espacio_publico', comercio_ficha: undefined, lugar_publico: { create: { que_es: 'plaza', donde: 'Al lado de lo de Rosalía', hash: `${marca}-l` } } });
      await borrar(c.token);
      await sacarTodo('lugares_publicos', id, { que: 'parte', partes: ['Rosalía'] });
      expect((await prisma.lugares_publicos.findUniqueOrThrow({ where: { activo_id: id } })).donde).toBe(`Al lado de lo de ${PARTE_SACADA}`);
    });

    it('los dos comentarios de un voluntariado, cada uno de quien lo escribió', async () => {
      const [persona, organizacion] = [await cuenta('persona'), await cuenta('organizacion')];
      const { id } = await prisma.voluntariado_participaciones.create({
        data: { convocatoria_id: marca, postulacion_id: marca, nodo_key: 'jachal', persona_hash: persona.yo, organizacion_hash: organizacion.yo, comentario_persona: 'me recibió Ana', comentario_organizacion: 'vino Beto', hash: `${marca}-v` },
      });
      await borrar(persona.token);
      expect(await anotados(id)).toEqual(['voluntariado_participaciones.comentario_persona']);
      await sacarTodo('voluntariado_participaciones', id);
      await borrar(organizacion.token);
      expect(await anotados(id)).toEqual(['voluntariado_participaciones.comentario_organizacion']);
      await prisma.voluntariado_participaciones.delete({ where: { id } });
    });

    it('la descripción que un aviso ocultó, antes o después de pedirlo: si vuelve, vuelve sin el dato', async () => {
      for (const cuando of ['antes', 'despues']) {
        const c = await cuenta('oculta-' + cuando);
        const id = await local({ created_by_hash: c.yo, descripcion: 'La atiende Rosalía' });
        const ocultar = async () => {
          await prisma.activos.update({ where: { id }, data: { descripcion: null } });
          await prisma.casos_de_contenido.create({ data: { objeto_tipo: 'comercio', objeto_id: id, activo_id: id, oculto: true, guardado: 'La atiende Rosalía' } });
        };
        if (cuando === 'antes') await ocultar();
        await borrar(c.token);
        if (cuando === 'despues') await ocultar();
        const p = await prisma.textos_a_revisar.findFirstOrThrow({ where: { fila_id: id, campo: 'descripcion' } });
        expect((await revisar(p.id, { visto: (await abrir(p.id)).body.data.visto, que: 'parte', partes: ['Rosalía'] })).status).toBe(200);
        expect((await prisma.casos_de_contenido.findFirstOrThrow({ where: { objeto_id: id } })).guardado).toBe(`La atiende ${PARTE_SACADA}`);
        expect((await prisma.activos.findUniqueOrThrow({ where: { id } })).descripcion).toBeNull();
      }
    });

    it('la foto de un mural repite dónde está: cambian los dos', async () => {
      const c = await cuenta('mural');
      const m = await prisma.murales.create({ data: { nodo_key: 'jachal', donde: 'la casa de Rosalía', estado: 'publicado', sumado_por: c.id } });
      const f = await prisma.fotos.create({ data: { uso: 'mural', mural_id: m.id, que_se_ve: leyendaDelMural(m.donde), ancho: 1, alto: 1, estado: 'puesta' } });
      await borrar(c.token);
      await sacarTodo('murales', m.id, { que: 'parte', partes: ['Rosalía'] });
      expect((await prisma.murales.findUniqueOrThrow({ where: { id: m.id } })).donde).toBe(`la casa de ${PARTE_SACADA}`);
      expect((await prisma.fotos.findUniqueOrThrow({ where: { id: f.id } })).que_se_ve).toBe(`Mural en la casa de ${PARTE_SACADA}`);
      await prisma.fotos.delete({ where: { id: f.id } });
      await prisma.murales.delete({ where: { id: m.id } });
    });
  });
});
