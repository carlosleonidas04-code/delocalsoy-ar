import type { Prisma } from '@delocalsoy/db';
import { seudonimo, type Tx } from '../nucleo/index.js';

/**
 * Lo que la persona contó de sí misma, sin contar la cuenta (8.4). Salvo los
 * portafolios y los bloqueos, no tiene vínculo con `usuarios` en la base, solo el seudónimo: si
 * no se lo nombra acá, borrar la cuenta lo deja. La copia de los datos propios lee esta misma lista,
 * para que nada se borre sin haberse podido bajar.
 *
 * No está lo que ya es de todos (reportes, aportes, confirmaciones), que queda
 * sin nombre, ni los libros encadenados (horas), que no se pueden abrir al medio.
 */
export async function leerLoPropio(base: Tx, usuarioId: string) {
  const yo = seudonimo(usuarioId);
  const [apoyos_que_recibo, apoyos_que_pedi, apoyos_que_ofrezco, hogares, capacidades, destrezas, apoyo_laboral, postulaciones, base_comun, mesas, votos, votos_en_urna, portafolios, bloqueos] =
    await Promise.all([
      base.cuidado_perfiles.findMany({ where: { titular_hash: yo } }),
      base.cuidado_demandas.findMany({ where: { created_by_hash: yo } }),
      base.cuidado_ofertas.findMany({ where: { created_by_hash: yo } }),
      base.hogares.findMany({ where: { created_by_hash: yo } }),
      base.capacidad_perfiles.findMany({ where: { titular_hash: yo } }),
      base.destrezas_intercambio.findMany({ where: { titular_hash: yo } }),
      base.apoyo_laborales.findMany({ where: { titular_hash: yo } }),
      base.voluntariado_postulaciones.findMany({ where: { postulante_hash: yo } }),
      base.voluntariado_aceptaciones_abc.findMany({ where: { persona_hash: yo } }),
      base.mesa_postulaciones.findMany({ where: { postulante_hash: yo } }),
      base.participacion_votos.findMany({ where: { votante_hash: yo } }),
      base.decisiones_ratif_votos.findMany({ where: { votante_hash: yo } }),
      base.portafolios.findMany({
        where: { usuario_id: usuarioId },
        include: { evidencias: { select: { tipo: true, ref_tipo: true, ref_key: true, titulo: true, nota: true, procedencia: true, creado_en: true } } },
      }),
      // Solo los que puso: que un comercio lo haya bloqueado no se le dice.
      base.bloqueos.findMany({ where: { usuario_id: usuarioId, lo_puso: 'persona' }, select: { creado_en: true, activo: { select: { titulo: true } } } }),
    ]);
  // Quién acompañó es otra persona: no va. Sí cómo contó que le fue.
  const vinculos_de_apoyo = await base.cuidado_vinculos.findMany({ where: { demanda_id: { in: (apoyos_que_pedi as Array<{ id: string }>).map((d) => d.id) } } });
  const todo = {
    apoyos_que_recibo,
    apoyos_que_pedi,
    vinculos_de_apoyo,
    apoyos_que_ofrezco,
    hogares,
    capacidades,
    destrezas,
    apoyo_laboral,
    postulaciones,
    base_comun,
    mesas,
    votos,
    votos_en_urna,
    portafolios,
    bloqueos,
  };
  // Los seudónimos no le dicen nada a la persona, y el del referente es de otra.
  return Object.fromEntries(
    Object.entries(todo).map(([nombre, filas]) => [
      nombre,
      (filas as Array<Record<string, unknown>>).map((f) => Object.fromEntries(Object.entries(f).filter(([campo]) => campo !== 'hash' && !campo.endsWith('_hash')))),
    ]),
  );
}

/** Adentro de la transacción que borra la cuenta. */
export async function borrarLoPropio(tx: Tx, usuarioId: string, ahora = new Date()): Promise<void> {
  const yo = seudonimo(usuarioId);
  const demandas = (await tx.cuidado_demandas.findMany({ where: { created_by_hash: yo }, select: { id: true } })) as Array<{ id: string }>;
  // El vínculo guarda lo que contó de su cuidado.
  await tx.cuidado_vinculos.deleteMany({ where: { demanda_id: { in: demandas.map((d) => d.id) } } });
  await tx.cuidado_demandas.deleteMany({ where: { created_by_hash: yo } });
  await tx.cuidado_perfiles.deleteMany({ where: { titular_hash: yo } });
  await tx.hogares.deleteMany({ where: { created_by_hash: yo } });
  await tx.capacidad_perfiles.deleteMany({ where: { titular_hash: yo } });
  await tx.destrezas_intercambio.deleteMany({ where: { titular_hash: yo } });
  await tx.apoyo_laborales.deleteMany({ where: { titular_hash: yo } });
  await tx.apoyo_laborales.updateMany({ where: { preparador_hash: yo }, data: { preparador_hash: null } });
  await tx.voluntariado_aceptaciones_abc.deleteMany({ where: { persona_hash: yo } });
  await tx.voluntariado_postulaciones.deleteMany({ where: { postulante_hash: yo, estado: 'postulada' } });
  // Lo que escribió al pedir otra revisión (5.13). La decisión queda; si espera, ya no hay a quién contestarle.
  await tx.segundas_revisiones.deleteMany({ where: { usuario_id: usuarioId } });
  // Una oferta que ya nadie contesta no se muestra.
  await tx.cuidado_ofertas.updateMany({ where: { created_by_hash: yo, estado: { not: 'pausada' } }, data: { estado: 'pausada' } });

  // Deja de contar en lo que sigue abierto. Lo cerrado no cambia de resultado.
  const enCurso = async (filas: Promise<unknown>): Promise<string[]> => ((await filas) as Array<{ id: string }>).map((f) => f.id);
  const id = { id: true } satisfies Prisma.procesos_participacionSelect;
  const procesos = await enCurso(tx.procesos_participacion.findMany({ where: { estado: 'deliberacion_digital' }, select: id }));
  await tx.participacion_votos.deleteMany({ where: { votante_hash: yo, proceso_id: { in: procesos } } });
  const mesas = await enCurso(tx.mesas_redactoras.findMany({ where: { estado: 'convocatoria_abierta' }, select: id }));
  await tx.mesa_postulaciones.deleteMany({ where: { postulante_hash: yo, mesa_id: { in: mesas } } });
  const urnas = await enCurso(tx.decisiones_ratif.findMany({ where: { cierre: { gte: ahora.toISOString().slice(0, 10) } }, select: id }));
  await tx.decisiones_ratif_votos.deleteMany({ where: { votante_hash: yo, decision_id: { in: urnas } } });
}
