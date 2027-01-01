import { DIAS_PARA_PEDIRLA, type DeDonde, type ObjetoDeAviso, type PorQueDeNuevo, type QueSeDecidio } from '@delocalsoy/contracts';
import { hashContenido, type Tx } from '../nucleo/index.js';
import type { CasoFila } from './avisosDeContenido.js';
import { PUESTO, type FrenoDeComercio } from './frenosDePedidos.js';
import { cambiaUnTexto, loQueCambia, type CambioDeOferta, type FrenoFila } from './frenosDeOfertas.js';

/**
 * Las decisiones en contra de quien vende que siguen valiendo, y quién puede
 * mirarlas de nuevo (5.13, parte B). Una decisión deja de valer cuando la oferta
 * se corrige, se saca el freno o se decide otra cosa: ahí ya no hay nada para cambiar.
 */

type Lector = Pick<Tx, 'productos' | 'activos' | 'casos_de_contenido' | 'oferta_frenos' | 'frenos_pedidos'>;

export interface Decision {
  de: DeDonde;
  id: string;
  activo_id: string;
  objeto_tipo: ObjetoDeAviso;
  objeto_id: string;
  que: QueSeDecidio;
  motivo: string | null;
  decidida_en: Date;
  decidida_por: string | null;
  /** Lo que se lee ahora, o lo que se sacó. */
  nombre: string | null;
  categoria: string | null;
  descripcion: string | null;
  /** La frase de la vidriera que se sacó. */
  frase: string | null;
  /** Lo que iba a cambiar, si se decidió sobre una edición. */
  cambio: CambioDeOferta | null;
}

export interface RevisionFila {
  id: string;
  decision_tipo: DeDonde;
  decision_id: string;
  decidida_en: Date;
  decidida_por: string | null;
  que_se_decidio: QueSeDecidio;
  motivo_primero: string | null;
  objeto_tipo: ObjetoDeAviso;
  objeto_id: string;
  activo_id: string;
  usuario_id: string | null;
  por_que: PorQueDeNuevo;
  detalle: string;
  contestar_hasta: Date;
  estado: 'espera' | 'retirada' | 'igual' | 'cambio';
  motivo: string | null;
  contestada_en: Date | null;
  creado_en: Date;
}

type Decidida<T> = T & { decidido_en: Date; decidido_por: string | null };
interface ProductoLeido {
  id: string;
  activo_id: string;
  nombre: string;
  categoria: string | null;
  descripcion: string | null;
  estado: string;
  frenos: Array<Decidida<FrenoFila>>;
}

/** De las filas de una oferta, las que todavía dicen por qué no se ve. */
function valeElFreno(f: FrenoFila, p: ProductoLeido): boolean {
  switch (f.estado) {
    case 'a_corregir':
      return true;
    case 'pausada':
      return p.estado === 'pausado';
    case 'sacada':
      return p.estado === 'archivado';
    case 'no_se_publica': {
      if (p.frenos.some((otro) => ['espera', 'a_corregir'].includes(otro.estado) || (otro.estado === 'no_se_publica' && otro.creado_en > f.creado_en))) return false;
      const c = f.cambio;
      if (c === null) return p.estado === 'rechazado';
      return ['aprobado', 'pausado'].includes(p.estado) && cambiaUnTexto(c, p);
    }
    default:
      return false;
  }
}

interface ComercioLeido {
  id: string;
  descripcion: string | null;
  vidriera: { frase: string | null } | null;
}

function valeElCaso(c: CasoFila, estado: string, comercio: ComercioLeido | undefined): boolean {
  if (c.accion === 'corregir') return c.estado === 'a_corregir';
  if (c.accion !== 'sacar' || c.estado !== 'cerrado') return false;
  if (c.objeto_tipo === 'oferta') return estado === 'archivado';
  if (comercio === undefined) return false;
  // Sin vidriera, quien escribió la frase ya no es el titular.
  return (c.guardado !== null && comercio.descripcion === null) || (c.frase !== null && comercio.vidriera?.frase === null);
}

export const decisionDelFreno = (f: FrenoDeComercio): Decision => ({
  de: 'freno',
  id: f.id,
  activo_id: f.activo_id,
  objeto_tipo: 'comercio',
  objeto_id: f.activo_id,
  que: 'frenado',
  motivo: f.motivo,
  decidida_en: f.puesto_en,
  decidida_por: f.puesto_por,
  nombre: null,
  categoria: null,
  descripcion: null,
  frase: null,
  cambio: null,
});

/** Las que valen de estos comercios. Las de un aviso salen de su caso y no de `oferta_frenos`, donde también quedan. */
export async function decisionesQueValen(base: Lector, activos: string[]): Promise<Decision[]> {
  if (activos.length === 0) return [];
  const casos = (await base.casos_de_contenido.findMany({
    where: { activo_id: { in: activos }, accion: { in: ['sacar', 'corregir'] }, decidido_en: { not: null } },
    orderBy: { decidido_en: 'desc' },
  })) as Array<Decidida<CasoFila>>;
  const [productos, comercios] = (await Promise.all([
    base.productos.findMany({
      where: {
        activo_id: { in: activos },
        OR: [{ frenos: { some: { decidido_en: { not: null } } } }, { id: { in: casos.map((c) => c.objeto_id) } }],
      },
      select: { id: true, activo_id: true, nombre: true, categoria: true, descripcion: true, estado: true, frenos: true },
    }),
    base.activos.findMany({ where: { id: { in: activos } }, select: { id: true, descripcion: true, vidriera: { select: { frase: true } } } }),
  ])) as [ProductoLeido[], ComercioLeido[]];

  const deFrenos = productos.flatMap((p) =>
    p.frenos
      .filter((f) => f.decidido_en !== null && f.causa !== 'avisada' && valeElFreno(f, p))
      .map(
        (f): Decision => ({
          de: 'oferta',
          id: f.id,
          activo_id: p.activo_id,
          objeto_tipo: 'oferta',
          objeto_id: p.id,
          que: f.estado as QueSeDecidio,
          motivo: f.motivo,
          decidida_en: f.decidido_en,
          decidida_por: f.decidido_por,
          nombre: p.nombre,
          categoria: p.categoria,
          descripcion: p.descripcion,
          frase: null,
          cambio: loQueCambia(f.cambio),
        }),
      ),
  );
  const oferta = new Map(productos.map((p) => [p.id, p]));
  const comercio = new Map(comercios.map((c) => [c.id, c]));
  const vistos = new Set<string>();
  const deCasos = casos.flatMap((c): Decision[] => {
    // Vienen de la más nueva a la más vieja: vale la última de cada cosa.
    const clave = c.objeto_tipo + c.objeto_id;
    if (vistos.has(clave)) return [];
    vistos.add(clave);
    const p = oferta.get(c.objeto_id);
    if (c.objeto_tipo === 'oferta' && p === undefined) return [];
    if (!valeElCaso(c, p?.estado ?? '', comercio.get(c.activo_id))) return [];
    return [
      {
        de: 'aviso',
        id: c.id,
        activo_id: c.activo_id,
        objeto_tipo: c.objeto_tipo,
        objeto_id: c.objeto_id,
        que: c.accion === 'corregir' ? 'a_corregir' : 'sacada',
        motivo: c.motivo,
        decidida_en: c.decidido_en,
        decidida_por: c.decidido_por,
        nombre: p?.nombre ?? null,
        categoria: p?.categoria ?? null,
        descripcion: c.guardado,
        frase: c.frase,
        cambio: null,
      },
    ];
  });
  const deComercios = ((await base.frenos_pedidos.findMany({ where: { ...PUESTO, activo_id: { in: activos } } })) as FrenoDeComercio[]).map(decisionDelFreno);
  return [...deComercios, ...deFrenos, ...deCasos];
}

type DeQuien = { de: DeDonde; id: string; decidida_en: Date };
export const claveDe = (d: DeQuien): string => [d.de, d.id, d.decidida_en.getTime()].join('|');
export const claveDeRevision = (r: RevisionFila): string => claveDe({ de: r.decision_tipo, id: r.decision_id, decidida_en: r.decidida_en });

const DIA = 86_400_000;
export const pedirHasta = (d: { decidida_en: Date }): Date => new Date(d.decidida_en.getTime() + DIAS_PARA_PEDIRLA * DIA);

/** La misma hora, tantos días hábiles después. Los sábados y domingos son los de San Juan; los feriados no se descuentan. */
export function enDiasHabiles(desde: Date, dias: number): Date {
  const fecha = new Date(desde);
  for (let faltan = dias; faltan > 0; ) {
    fecha.setTime(fecha.getTime() + DIA);
    const dia = new Date(fecha.getTime() - 3 * 3_600_000).getUTCDay();
    if (dia !== 0 && dia !== 6) faltan--;
  }
  return fecha;
}

/**
 * Hay alguien más que puede decidir sobre este comercio: modera, tiene el segundo
 * paso (sin eso no entra a moderar) y no es su titular. Si no hay nadie, decide
 * la misma persona (decisión de la DH, 24-dic-2026).
 */
const otraPersonaPuede = async (base: Pick<Tx, 'usuarios'>, sin: string[], activoId: string): Promise<boolean> =>
  (await base.usuarios.count({
    where: {
      id: { notIn: sin },
      rol: { in: ['moderador', 'admin'] },
      segundo_paso: { activo_en: { not: null } },
      comercios_reclamados: { none: { activo_id: activoId, estado: 'comprobado' } },
    },
  })) > 0;

/** Quien avisó no decide sobre lo que avisó, si hay alguien que no es parte. Si no hay nadie más, decide: si no, no se resuelve nunca. */
export async function loAvisoYHayOtra(base: Pick<Tx, 'usuarios' | 'avisos_de_contenido'>, quien: string, casoId: string, activoId: string, decidio: string | null = null): Promise<boolean> {
  const avisos = (await base.avisos_de_contenido.findMany({ where: { caso_id: casoId, usuario_id: { not: null } }, select: { usuario_id: true } })) as Array<{ usuario_id: string }>;
  const avisaron = avisos.map((a) => a.usuario_id);
  return avisaron.includes(quien) && otraPersonaPuede(base, [...avisaron, ...(decidio === null ? [] : [decidio])], activoId);
}

/** Por qué no la contesta quien la mira, o null. Con más de una persona que modere, no la contesta quien decidió primero. */
export async function porQueLeTocaAOtra(
  base: Pick<Tx, 'usuarios' | 'avisos_de_contenido'>,
  quien: string,
  r: Pick<RevisionFila, 'activo_id' | 'decidida_por' | 'decision_tipo' | 'decision_id'>,
): Promise<'decidio' | 'aviso' | null> {
  if (r.decidida_por === quien && (await otraPersonaPuede(base, [quien], r.activo_id))) return 'decidio';
  if (r.decision_tipo === 'aviso' && (await loAvisoYHayOtra(base, quien, r.decision_id, r.activo_id, r.decidida_por))) return 'aviso';
  return null;
}

/** Cambia si se contesta, si se retira o si cambia lo que se está mirando. */
export const vistoDeLaRevision = (r: RevisionFila, d: Decision | null): string =>
  hashContenido(JSON.stringify([r.id, r.estado, d && [d.que, d.nombre, d.categoria, d.descripcion, d.frase, d.cambio]])).slice(0, 40);
