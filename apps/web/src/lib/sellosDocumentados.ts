/**
 * DELocalSoy.AR — Los sellos documentados. Cada familia está en su archivo de
 * packages/contracts/sellos/: sumar un sello es sumarlo ahí, y nada más. Que
 * estén todos los que emite la API lo controla matriz-sellos.test.ts.
 */
export interface SelloDocumentado {
  sello: string;
  dominio: string;
  origen: string;
  /** Qué pasó: en pasado, sin siglas y sin nombres de personas. */
  frase: string;
}

const familias = import.meta.glob<SelloDocumentado[]>('../../../../packages/contracts/sellos/*.json', { eager: true, import: 'default' });

/** Por familia y, adentro, por orden alfabético. */
export const SELLOS_DOCUMENTADOS: readonly SelloDocumentado[] = Object.values(familias).flat();
