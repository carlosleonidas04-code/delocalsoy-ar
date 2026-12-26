import { prisma, type Prisma } from '@delocalsoy/db';
import type { ConfirmacionAltaSchema, ConfirmacionesDeReporte, ReporteSeguido, RevisionDeObservacionSchema } from '@delocalsoy/contracts';
import type { z } from 'zod';
import { registrar } from '../nucleo/index.js';
import { admiteConfirmar } from './territorio.js';

/**
 * «¿Pasaste por ahí?» (WP-3.4a). La ubicación de quien responde no llega nunca
 * al servidor. Los sellos dicen qué se respondió, no quién ni la nota.
 */

/** El cuerpo trae una ubicación, en cualquier nivel y con cualquier nombre usual. */
export function traeUbicacion(cuerpo: unknown): boolean {
  if (typeof cuerpo !== 'object' || cuerpo === null) return false;
  return Object.entries(cuerpo).some(
    ([clave, valor]) => /^(lat|lng|lon|long|latitud|longitud|latitude|longitude|coord.*|ubicacion|location|position|geom.*|punto)$/i.test(clave) || traeUbicacion(valor),
  );
}

/** Lo que corta la transacción: la respuesta ya está decidida. */
class NoSeGuarda extends Error {
  constructor(readonly codigo: 'no_existe' | 'no_admite' | 'requiere_foto' | 'no_observado' | 'hay_otra') {
    super(codigo);
  }
}

export async function confirmarReporte(
  reporteId: string,
  quien: string,
  alta: z.infer<typeof ConfirmacionAltaSchema>,
): Promise<'creada' | 'ya_respondiste' | 'no_existe' | 'no_admite' | 'requiere_foto'> {
  try {
    const r = await registrar({
      escribir: async (tx) => {
        // El reporte queda tomado: no cambia de estado mientras se guarda la respuesta.
        const [reporte] = (await tx.$queryRaw`
          SELECT r.estado, r.created_at, r.created_by_hash, n.key AS nodo_key,
                 (SELECT max(e.occurred_at) FROM events_raw e
                   WHERE e.payload->>'reporte_id' = r.id AND e.type = 'reporte.estado_cambiado') AS cambio
            FROM reportes r JOIN nodos n ON n.id = r.nodo_id
           WHERE r.id = ${reporteId} AND r.is_synthetic = false AND r.estado <> 'descartado'
             FOR UPDATE OF r`) as { estado: string; created_at: Date; created_by_hash: string | null; nodo_key: string; cambio: Date | null }[];
        if (reporte === undefined) throw new NoSeGuarda('no_existe');
        if (!admiteConfirmar(reporte.estado, reporte.cambio ?? reporte.created_at)) throw new NoSeGuarda('no_admite');
        if (alta.respuesta === 'se_arreglo' && reporte.estado !== 'resolved') throw new NoSeGuarda('requiere_foto');
        const fila = await tx.confirmaciones.create({
          data: {
            objeto_tipo: 'reporte',
            objeto_id: reporteId,
            respuesta: alta.respuesta,
            estaba_cerca: alta.estaba_cerca,
            nota: alta.nota || null,
            confirmante_hash: quien,
            es_autor: reporte.created_by_hash === quien,
            creado_en: new Date(),
          },
        });
        return { ...fila, nodo_key: reporte.nodo_key };
      },
      sello: (fila) => ({
        tipo: 'reporte.confirmado',
        // confirmacion_id: dos personas que responden lo mismo a la vez dan sellos distintos.
        payload: { reporte_id: reporteId, nodo_key: fila.nodo_key, respuesta: fila.respuesta, confirmacion_id: fila.id },
        ocurrido: fila.creado_en,
      }),
    });
    return r.estado === 'creado' ? 'creada' : 'ya_respondiste';
  } catch (err) {
    if (err instanceof NoSeGuarda) return err.codigo as 'no_existe' | 'no_admite' | 'requiere_foto';
    throw err;
  }
}

/** Quien modera comprobó lo que dijo el vecino: deja de estar observado y se puede cerrar. */
export async function revisarObservacion(
  reporteId: string,
  moderador: string,
  { observado_desde, justificacion }: z.infer<typeof RevisionDeObservacionSchema>,
): Promise<'revisada' | 'no_existe' | 'no_observado' | 'hay_otra'> {
  try {
    await registrar({
      escribir: async (tx) => {
        // Tomado: no entra otra respuesta mientras se guarda la revisión.
        const [reporte] = (await tx.$queryRaw`
          SELECT n.key AS nodo_key FROM reportes r JOIN nodos n ON n.id = r.nodo_id
           WHERE r.id = ${reporteId} AND r.is_synthetic = false AND r.estado <> 'descartado'
             FOR UPDATE OF r`) as { nodo_key: string }[];
        if (reporte === undefined) throw new NoSeGuarda('no_existe');
        const [fila] = (await tx.$queryRaw`SELECT desde FROM reportes_observados WHERE reporte_id = ${reporteId}`) as { desde: Date }[];
        if (fila === undefined) throw new NoSeGuarda('no_observado');
        if (fila.desde.getTime() !== Date.parse(observado_desde)) throw new NoSeGuarda('hay_otra');
        return reporte;
      },
      sello: ({ nodo_key }) => ({
        tipo: 'reporte.observacion_revisada',
        payload: { reporte_id: reporteId, nodo_key, observado_desde, justificacion, moderador_hash: moderador },
        ocurrido: new Date(),
      }),
    });
    return 'revisada';
  } catch (err) {
    if (err instanceof NoSeGuarda) return err.codigo as 'no_existe' | 'no_observado' | 'hay_otra';
    throw err;
  }
}

export async function observadoDesde(reporteId: string): Promise<Date | null> {
  const [fila] = (await prisma.$queryRaw`SELECT desde FROM reportes_observados WHERE reporte_id = ${reporteId}`) as { desde: Date }[];
  return fila?.desde ?? null;
}

/** Para quien modera: todas las respuestas, de la más nueva a la más vieja. */
export async function leerConfirmaciones(reporteId: string): Promise<ConfirmacionesDeReporte> {
  const [desde, filas] = await Promise.all([
    observadoDesde(reporteId),
    prisma.confirmaciones.findMany({
      where: { objeto_tipo: 'reporte', objeto_id: reporteId },
      select: { respuesta: true, creado_en: true, estaba_cerca: true, nota: true, es_autor: true },
      orderBy: [{ creado_en: 'desc' }, { id: 'asc' }],
    }) as Promise<Pick<Prisma.confirmacionesGetPayload<object>, 'respuesta' | 'creado_en' | 'estaba_cerca' | 'nota' | 'es_autor'>[]>,
  ]);
  return {
    observado_desde: desde?.toISOString() ?? null,
    confirmaciones: filas.map(({ creado_en, respuesta, ...f }) => ({
      ...f,
      respuesta: respuesta as ConfirmacionesDeReporte['confirmaciones'][number]['respuesta'],
      en: creado_en.toISOString(),
    })),
  };
}

/**
 * Lo que la persona reportó, corroboró o contó, del cambio más nuevo al más
 * viejo. Uno descartado lo ve solo quien lo reportó: no es público (ADR-038).
 */
export async function leerSeguidos(quien: string): Promise<ReporteSeguido[]> {
  const filas = (await prisma.$queryRaw`
    WITH seguidos AS (
      SELECT id AS reporte_id, 'reporte' AS relacion FROM reportes WHERE created_by_hash = ${quien}
      UNION
      SELECT payload->>'reporte_id', 'corroboracion' FROM events_raw WHERE type = 'reporte.corroborado' AND payload->>'reportante_hash' = ${quien}
      UNION
      SELECT objeto_id, 'confirmacion' FROM confirmaciones WHERE objeto_tipo = 'reporte' AND confirmante_hash = ${quien}
    ), juntos AS (
      SELECT reporte_id, array_agg(relacion ORDER BY relacion DESC) AS relacion FROM seguidos GROUP BY reporte_id
    )
    SELECT r.id, c.label AS categoria, r.estado, j.relacion, u.clave, u.nombre, u.escalon,
           EXISTS (SELECT 1 FROM reportes_observados o WHERE o.reporte_id = r.id) AS observado,
           ultimo.a, ultimo.en, ultimo.justificacion
      FROM juntos j
      JOIN reportes r ON r.id = j.reporte_id
      JOIN nodos n ON n.id = r.nodo_id
      LEFT JOIN subnodos s ON s.key = r.subnodo_key AND s.nodo_key = n.key
      JOIN unidades_territoriales u ON u.clave = COALESCE(s.key, n.key)
      LEFT JOIN categorias c ON c.nodo_id = n.id AND c.code = r.categoria
      LEFT JOIN LATERAL (
        SELECT e.payload->>'estado_nuevo' AS a, e.occurred_at AS en, e.payload->>'justificacion' AS justificacion
          FROM events_raw e
         WHERE e.payload->>'reporte_id' = r.id AND e.type = 'reporte.estado_cambiado'
         ORDER BY e.occurred_at DESC LIMIT 1
      ) ultimo ON true
     WHERE r.estado <> 'descartado' OR 'reporte' = ANY(j.relacion)
     ORDER BY COALESCE(ultimo.en, r.created_at) DESC, r.id
     LIMIT 200`) as {
    id: string; categoria: string | null; estado: ReporteSeguido['estado']; relacion: ReporteSeguido['relacion'];
    clave: string; nombre: string; escalon: ReporteSeguido['lugar']['escalon']; observado: boolean;
    a: string | null; en: Date | null; justificacion: string | null;
  }[];
  return filas.map((f) => ({
    id: f.id,
    categoria: f.categoria,
    estado: f.estado,
    observado: f.observado,
    lugar: { clave: f.clave, nombre: f.nombre, escalon: f.escalon },
    ultimo_cambio: f.en === null ? null : { a: f.a ?? '', en: f.en.toISOString(), justificacion: f.justificacion ?? '' },
    relacion: f.relacion,
  }));
}
