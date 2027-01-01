import { AVISOS, type ClaseDeAviso, type DefinicionDeAviso, type ObjetoDeUnAviso } from '@delocalsoy/contracts';
import type { Tx } from '../nucleo/index.js';

/**
 * La única forma de avisar (5.19, §5). Se llama adentro de `escribir`, en
 * registrar(): si el hecho no se guarda, el aviso tampoco. No recibe texto, así
 * que no hay dónde poner un dato. `hecho` es el código de lo que lo causó.
 */
export async function avisar(
  tx: Tx,
  a: { para: Array<string | null>; clase: ClaseDeAviso; objeto: { tipo: ObjetoDeUnAviso; id: string }; hecho: string },
): Promise<void> {
  const { grupo, se_apaga }: DefinicionDeAviso = AVISOS[a.clase];
  let para = [...new Set(a.para)].filter((id): id is string => id !== null);
  if (se_apaga && para.length > 0) {
    const apagados = await tx.avisos_preferencias.findMany({
      where: { usuario_id: { in: para }, grupo, prendido: false },
      select: { usuario_id: true },
    });
    const sin = new Set(apagados.map((p) => p.usuario_id));
    para = para.filter((id) => !sin.has(id));
  }
  await tx.avisos_propios.createMany({
    data: para.map((usuario_id) => ({
      usuario_id,
      clase: a.clase,
      objeto_tipo: a.objeto.tipo,
      objeto_id: a.objeto.id,
      hecho: a.hecho,
    })),
    skipDuplicates: true,
  });
}
