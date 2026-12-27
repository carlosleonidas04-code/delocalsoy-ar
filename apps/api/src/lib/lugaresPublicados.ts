import type { LugarQueEs } from '@delocalsoy/contracts';
import { Prisma } from '@delocalsoy/db';

// Lo que se ve en «Qué hay» (WP-3.2) y se puede abrir (WP-3.8): los activos
// aprobados y los elementos publicados de las capas del mapa, sin los de muestra
// ni los de ubicación en reserva (ADR-036). Las dos lecturas parten de acá, así
// que no pueden contar cosas distintas.

const ZONA = 'America/Argentina/San_Juan';

const NOMBRE_DE_ACTIVO: Record<string, string> = {
  inmueble: 'Inmuebles',
  infraestructura: 'Infraestructura',
  servicio: 'Servicios',
  patrimonio: 'Patrimonio',
  local: 'Locales',
  prestador: 'Prestadores',
  experiencia: 'Experiencias',
  observacion: 'Observaciones',
  otro: 'Otros',
};

/** Los que propuso un vecino se agrupan por lo que son. */
const NOMBRE_DE_LUGAR: Record<LugarQueEs, string> = {
  cultura: 'Bibliotecas y cultura',
  deporte: 'Canchas y clubes',
  salud: 'Centros de salud',
  vecinal: 'Centros vecinales',
  educacion: 'Escuelas y jardines',
  plaza: 'Plazas y parques',
  otro: 'Otros lugares de la comunidad',
};

const DE_VECINOS = 'publico:';

export function nombreDelTipo(tipo: string, capa: string | null): string {
  if (capa !== null) return capa;
  if (tipo.startsWith(DE_VECINOS)) return NOMBRE_DE_LUGAR[tipo.slice(DE_VECINOS.length) as LugarQueEs] ?? NOMBRE_DE_LUGAR.otro;
  return NOMBRE_DE_ACTIVO[tipo] ?? tipo;
}

/**
 * Los lugares de un departamento, o de todos, uno por fila. Una cooperativa o un local cargados sin ficha de comercio no abren nada: no son
 * lugares de la comunidad.
 */
export const lugaresPublicados = (nodo: string | null) => Prisma.sql`(
    SELECT a.id, 'activo' AS origen, a.titulo AS nombre, COALESCE(${DE_VECINOS} || lp.que_es, a.tipo) AS tipo, NULL::text AS capa,
           COALESCE(s.key, a.nodo_key) AS clave, a.nodo_key, a.visibilidad = 'generalized' AS protegido,
           CASE WHEN cf.activo_id IS NOT NULL THEN 'comercio' WHEN pa.activo_id IS NOT NULL THEN 'patrimonio'
                WHEN a.tipo NOT IN ('local', 'prestador') THEN 'lugar' END AS abre,
           lp.donde, CASE WHEN lp.activo_id IS NOT NULL THEN a.descripcion END AS detalle,
           a.procedencia->>'fuente' AS fuente, a.procedencia->>'fecha' AS fecha, a.created_at AS desde
      FROM activos a
      LEFT JOIN subnodos s ON s.key = a.subnodo_key AND s.nodo_key = a.nodo_key
      LEFT JOIN lugares_publicos lp ON lp.activo_id = a.id
      LEFT JOIN comercio_ficha cf ON cf.activo_id = a.id
      LEFT JOIN activos_patrimonio pa ON pa.activo_id = a.id
     WHERE a.estado = 'aprobado' AND a.is_synthetic = false AND a.visibilidad <> 'restricted'
       ${nodo === null ? Prisma.empty : Prisma.sql`AND a.nodo_key = ${nodo}`}
    UNION ALL
    SELECT f.id, 'feature', f.titulo, 'capa:' || c.key, c.nombre, n.key, n.key, false, 'lugar', NULL, NULL,
           f.fuente_label, to_char(f.observado_at AT TIME ZONE 'UTC' AT TIME ZONE ${ZONA}, 'YYYY-MM-DD'), f.created_at
      FROM features f JOIN nodos n ON n.id = f.nodo_id JOIN capas c ON c.id = f.capa_id
     WHERE f.is_synthetic = false AND f.estado IN ('declared', 'verified', 'in_execution', 'completed')
       ${nodo === null ? Prisma.empty : Prisma.sql`AND n.key = ${nodo}`})`;

/**
 * La huella frena mandar dos veces lo que todavía espera. Una vez decidido se
 * libera, para que se pueda volver a mandar y alguien lo mire de nuevo.
 */
export const huellaDecidida = (huella: string, id: string): string => (huella.endsWith(`:${id}`) ? huella : `${huella}:${id}`);
