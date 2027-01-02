/**
 * Las cuentas y los datos con los que se recorre. Se puede correr muchas veces
 * sobre la misma base. Nunca sobre una base con personas: por eso pide que sea local.
 */
import { createHash } from 'node:crypto';
import { prisma } from '@delocalsoy/db';
import { LOS_DE_ANGACO, AVISO, COMERCIO, CON_HISTORIA, COMERCIO_QUE_VENDE, ENLACE_BUENO, idDe, LUGAR, MENSAJE, MURAL, OFERTA, permisoDe, RECLAMO, REPORTE, type Rol } from './entorno';

async function siFalta(existe: Promise<unknown>, crear: () => Promise<unknown>): Promise<void> {
  if ((await existe) === null) await crear();
}

export default async function preparar(): Promise<void> {
  const base = new URL(process.env.DATABASE_URL ?? 'postgresql://sin-definir');
  // Prisma también acepta «?host=», que le gana al de la dirección.
  const deEstaMaquina = ['127.0.0.1', 'localhost'].includes(base.hostname) && !base.searchParams.has('host');
  if (!deEstaMaquina) throw new Error('DATABASE_URL tiene que apuntar a una base de prueba en esta máquina.');
  if ((await prisma.subnodos.count()) === 0) throw new Error('La base no tiene lugares: falta correr db:seed.');

  for (const rol of ['ciudadano', 'moderador', 'admin', 'vende', 'recupera'] as Rol[]) {
    const id = idDe(rol);
    // «x» no es un resumen de contraseña: con estas cuentas no se puede entrar por la pantalla.
    await prisma.usuarios.upsert({ where: { id }, update: { rol: permisoDe(rol) }, create: { id, email: `${id}@example.org`, password_hash: 'x', rol: permisoDe(rol) } });
  }
  await siFalta(prisma.segundo_paso.findUnique({ where: { usuario_id: idDe('vende') } }), () =>
    prisma.segundo_paso.create({ data: { usuario_id: idDe('vende'), clave_cifrada: 'x', activo_en: new Date() } }));

  const huella = createHash('sha256').update(ENLACE_BUENO).digest('hex');
  const vence_en = new Date(Date.now() + 86_400_000);
  await prisma.correos.upsert({
    where: { huella },
    update: { vence_en },
    create: { clase: 'contrasena', usuario_id: idDe('ciudadano'), para: 'recorridos@example.org', huella, vence_en, mandado_en: new Date() },
  });

  const comun = { estado: 'aprobado', nodo_key: 'capital', created_by_hash: 'recorridos' };
  await siFalta(prisma.activos.findUnique({ where: { id: COMERCIO } }), () =>
    prisma.activos.create({
      data: {
        ...comun, id: COMERCIO, tipo: 'local', titulo: 'Panadería de prueba',
        comercio_ficha: { create: { rubro_id: 'food_drink', atributos: { venta_directa: true, delivery: false, pagos: ['efectivo'], accesibilidad: 'unknown' }, habilitacion: { estado: 'sin_dato' }, titularidad: { estado: 'verificada' } } },
        titulares: { create: { usuario_id: idDe('ciudadano'), estado: 'comprobado', metodo: 'cuit', nombre_legal: 'Comercio de prueba', cuit: '30000000007', comprobado_en: new Date() } },
      },
    }));
  await siFalta(prisma.activos.findUnique({ where: { id: COMERCIO_QUE_VENDE } }), () =>
    prisma.activos.create({
      data: {
        ...comun, id: COMERCIO_QUE_VENDE, tipo: 'local', titulo: 'Taller de prueba',
        comercio_ficha: { create: { rubro_id: 'local_production.crafts', atributos: {}, habilitacion: { estado: 'sin_dato' }, titularidad: {} } },
        titulares: {
          create: {
            usuario_id: idDe('vende'), estado: 'comprobado', metodo: 'cuit', nombre_legal: 'Taller de prueba', cuit: '30000000015', domicilio: 'Calle de prueba 100',
            correo_atencion: 'taller@example.org', data_fiscal_url: 'https://qr.afip.gob.ar/?qr=prueba', ok_cuit: true, ok_comercio: true, ok_persona: true, persona_como: 'visita', comprobado_en: new Date(),
          },
        },
      },
    }));
  await siFalta(prisma.comercio_relay.findUnique({ where: { id: MENSAJE } }), () =>
    prisma.comercio_relay.create({ data: { id: MENSAJE, comercio_id: COMERCIO, mensaje: '¿Tienen pan sin sal?', creado_por_hash: 'recorridos-otra', hash: MENSAJE } }));
  await siFalta(prisma.productos.findUnique({ where: { id: OFERTA } }), async () => {
    const titular = await prisma.comercio_titulares.findFirstOrThrow({ where: { activo_id: COMERCIO } });
    return prisma.productos.create({
      data: {
        id: OFERTA, activo_id: COMERCIO, slug: OFERTA, nombre: 'Panera de mimbre', categoria: 'retail', estado: 'aprobado', temporada_meses: [], created_by_hash: 'recorridos',
        tipo: 'producto', formas: ['en_el_local'], arrepentimiento: 'tiene', condicion: 'nuevo', precio_centavos: 1_200_000, precio_sin_impuestos_centavos: 991_736, unidad: 'unidad', a_cargo_de: titular.id,
      },
    });
  });
  for (const { id, nombre } of CON_HISTORIA) {
    await siFalta(prisma.productos.findUnique({ where: { id } }), async () => {
      const titular = await prisma.comercio_titulares.findFirstOrThrow({ where: { activo_id: COMERCIO_QUE_VENDE } });
      await prisma.productos.create({
        data: {
          id, activo_id: COMERCIO_QUE_VENDE, slug: id, nombre, categoria: 'retail', estado: 'aprobado', temporada_meses: [], created_by_hash: 'recorridos',
          tipo: 'producto', formas: ['en_el_local'], arrepentimiento: 'tiene', condicion: 'nuevo', precio_centavos: 1_200_000, precio_sin_impuestos_centavos: 991_736, unidad: 'unidad', a_cargo_de: titular.id,
        },
      });
      await prisma.oferta_precios.updateMany({ where: { producto_id: id }, data: { desde: new Date(Date.now() - 10 * 86_400_000) } });
    });
  }
  // Cuatro panaderías de Angaco, para la portada del mercado: entran de a tres.
  for (const [i, nombre] of LOS_DE_ANGACO.entries()) {
    const id = `recorridos-angaco-${i}`;
    await siFalta(prisma.activos.findUnique({ where: { id } }), () =>
      prisma.activos.create({
        data: {
          ...comun, id, tipo: 'local', titulo: nombre, nodo_key: 'angaco',
          comercio_ficha: { create: { rubro_id: 'food_drink.bakery', atributos: {}, habilitacion: { estado: 'verificada' }, titularidad: { estado: 'verificada' } } },
          titulares: { create: { usuario_id: idDe('vende'), estado: 'comprobado', metodo: 'cuit', nombre_legal: nombre, cuit: '30000000015', comprobado_en: new Date() } },
        },
      }));
    await siFalta(prisma.productos.findUnique({ where: { id: `${id}-pan` } }), async () => {
      const titular = await prisma.comercio_titulares.findFirstOrThrow({ where: { activo_id: id } });
      await prisma.productos.create({
        data: {
          id: `${id}-pan`, activo_id: id, slug: `${id}-pan`, nombre: 'Pan casero', categoria: 'food_drink', estado: 'aprobado', temporada_meses: [], created_by_hash: 'recorridos', tipo: 'comida', formas: ['en_el_local'],
          arrepentimiento: 'no_tiene', sin_arrepentimiento_por: 'se_echa_a_perder', precio_centavos: (i + 2) * 100_000, precio_sin_impuestos_centavos: (i + 2) * 90_000, unidad: 'kilo', hoy: 'disponible', hoy_confirmado_en: new Date(), se_hace_en: 'angaco', a_cargo_de: titular.id,
        },
      });
    });
  }
  await siFalta(prisma.activos.findUnique({ where: { id: LUGAR } }), () =>
    prisma.activos.create({
      data: {
        ...comun, id: LUGAR, tipo: 'inmueble', titulo: 'Biblioteca de prueba',
        procedencia: { source_id: 'vecinos', fuente: 'Vecinos, con revisión', fecha: '2026-12-01' },
        lugar_publico: { create: { que_es: 'cultura', donde: 'Frente a la plaza', hash: LUGAR } },
      },
    }));
  await siFalta(prisma.reportes.findUnique({ where: { id: REPORTE } }), async () => {
    const nodo = await prisma.nodos.findFirstOrThrow({ where: { key: 'capital' } });
    return prisma.reportes.create({
      data: { id: REPORTE, nodo_id: nodo.id, categoria: 'other_problem', descripcion: 'Un cartel caído tapa la vereda', lat: -31.5375, lng: -68.5364, is_synthetic: false, hash: REPORTE },
    });
  });
  await siFalta(prisma.avisos.findUnique({ where: { id: AVISO } }), () =>
    prisma.avisos.create({
      data: { id: AVISO, nodo_key: 'capital', titulo: 'Corte de agua programado', cuerpo: 'El martes a la mañana no hay agua en el centro.', tipo: 'servicio_publico', fuente_key: 'recorridos', fuente_nombre: 'Fuente de prueba', fecha_corte: '2026-12-01', certeza: 'verificado', created_by_hash: 'recorridos', hash: AVISO },
    }));
  await siFalta(prisma.murales.findUnique({ where: { id: MURAL } }), async () => {
    const hoy = new Date();
    const deAca = { nodo_key: 'capital', lat: -31.5375, lng: -68.5364 };
    await prisma.murales.create({
      data: {
        ...deAca, id: MURAL, donde: 'Calle de prueba y Mendoza', nombre: 'El sol de prueba', estado: 'publicado',
        reclamos: {
          create: {
            id: RECLAMO, usuario_id: idDe('ciudadano'), estado: 'comprobado', nombre_artistico: 'Colectivo de prueba', palabras: 'El sol es el de todas las mañanas acá.', pruebas: ['boceto'],
            recibe_mensajes: true, recibe_aportes: true, alias: 'sol.de.prueba', alias_estado: 'comprobado', alias_comprobado_en: hoy, comprobado_en: hoy,
            mensajes: { create: { usuario_id: idDe('admin'), firma: 'alguien de Centro', texto: 'Paso todos los días y me cambia la mañana.' } },
          },
        },
      },
    });
    await prisma.murales.create({ data: { ...deAca, id: `${MURAL}-solo`, donde: 'Pasaje de prueba', estado: 'publicado' } });
    await prisma.murales.create({ data: { ...deAca, id: `${MURAL}-espera`, donde: 'Paredón de prueba', estado: 'espera' } });
  });
  await prisma.$disconnect();
}
