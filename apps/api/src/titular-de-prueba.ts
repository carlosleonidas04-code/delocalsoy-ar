/**
 * Para las pruebas de otros temas que necesitan un comercio con titular: reclama
 * y comprueba por las rutas de verdad (5.7), así quedan la fila, el reflejo y
 * los sellos. Lo que es del titular se prueba en titulares.test.ts.
 */
export const CUIT_DE_PRUEBA = '27281234566';

// Se pide al usarla: cada prueba elige antes contra qué base corre.
const laBase = async () => (await import('@delocalsoy/db')).prisma;

const mandar = (url: string, token: string, cuerpo: object) =>
  fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', authorization: 'Bearer ' + token }, body: JSON.stringify(cuerpo) });

export const reclamarDePrueba = (base: string, comercioId: string, token: string, cambios: object = {}): Promise<Response> =>
  mandar(`${base}/api/comercios/${comercioId}/reclamos`, token, {
    metodo: 'cuit',
    nombre_legal: 'Titular de prueba',
    cuit: CUIT_DE_PRUEBA,
    domicilio: 'Calle de prueba 123',
    correo_atencion: 'atencion@example.test',
    declaracion_consentimiento: true,
    ...cambios,
  });

/** Decide sobre el reclamo abierto de ese comercio. `propio`: quien modera es quien reclamó. */
export async function decidirDePrueba(base: string, comercioId: string, tokenModerador: string, cuerpo: object, propio = false): Promise<Response> {
  const fila = await (await laBase()).comercio_titulares.findFirstOrThrow({ where: { activo_id: comercioId, por_revisar_desde: { not: null } } });
  return mandar(`${base}/api/gestion/titulares/${fila.id}/decision`, tokenModerador, {
    entro: (fila.por_revisar_desde as Date).toISOString(),
    ...(propio ? { propio: true } : { sin_relacion: true }),
    ...cuerpo,
  });
}

export async function comprobarDePrueba(base: string, comercioId: string, tokenModerador: string, propio = false): Promise<Response> {
  const prisma = await laBase();
  const { usuario_id } = await prisma.comercio_titulares.findFirstOrThrow({ where: { activo_id: comercioId, por_revisar_desde: { not: null } } });
  const activo = { clave_cifrada: 'x', activo_en: new Date() };
  await prisma.segundo_paso.upsert({ where: { usuario_id: usuario_id as string }, create: { usuario_id: usuario_id as string, ...activo }, update: {} });
  const visto = { ok_cuit: true, ok_comercio: true, ok_persona: true, persona_como: 'visita', motivo: 'Comprobado para una prueba de otro tema.' };
  const r = await decidirDePrueba(base, comercioId, tokenModerador, { accion: 'comprobar', ...visto }, propio);
  // El segundo paso queda como estaba: esa cuenta vuelve a entrar con su contraseña sola.
  await prisma.segundo_paso.deleteMany({ where: { usuario_id: usuario_id as string, clave_cifrada: 'x' } });
  return r;
}

/** Lo que le falta a un comercio de prueba para publicar en el momento (5.8): los datos del titular, su segundo paso y la habilitación. */
export async function listoParaPublicar(comercioId: string): Promise<void> {
  const prisma = await laBase();
  const { usuario_id } = await prisma.comercio_titulares.findFirstOrThrow({ where: { activo_id: comercioId, estado: 'comprobado' } });
  await prisma.comercio_titulares.updateMany({
    where: { activo_id: comercioId, estado: 'comprobado' },
    data: { nombre_legal: 'Titular de prueba', cuit: CUIT_DE_PRUEBA, domicilio: 'Calle de prueba 123', correo_atencion: 'atencion@example.test', ok_cuit: true, ok_comercio: true, ok_persona: true },
  });
  const activo = { clave_cifrada: 'x', activo_en: new Date() };
  await prisma.segundo_paso.upsert({ where: { usuario_id: usuario_id as string }, create: { usuario_id: usuario_id as string, ...activo }, update: activo });
  await prisma.comercio_ficha.update({ where: { activo_id: comercioId }, data: { habilitacion: { estado: 'verificada' } } });
}

/** Lo que una oferta tiene que decir, sin precio. */
export const COMPLETA = { tipo: 'producto', formas: ['en_el_local'], arrepentimiento: 'tiene', condicion: 'nuevo' };
export const ofertaDePrueba = (nombre: string, mas: object = {}) => ({ clave_alta: crypto.randomUUID(), nombre, ...COMPLETA, ...mas });
/** El precio, con lo que va siempre con él. */
export const conPrecio = (precio_centavos: number) => ({ precio_centavos, precio_sin_impuestos_centavos: precio_centavos, unidad: 'unidad' });
