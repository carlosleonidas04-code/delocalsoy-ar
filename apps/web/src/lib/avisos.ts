/**
 * DELocalSoy.AR — Los avisos públicos, tal como los devuelve
 * GET /api/comunicacion/avisos (packages/contracts/src/comunicacion.ts).
 * Cómo se dicen está en lib/portal.ts, y publicar uno, en lib/publicarAviso.ts.
 */
export type TipoAviso = 'riesgo_climatico' | 'aluvional' | 'vial' | 'servicio_publico' | 'comunitario' | 'desmentido';
export type CertezaAviso = 'verificado' | 'reportado' | 'rumor_descartado';

/** La plataforma cuenta lo que dice otro, no da alertas. */
export const TEXTO_NO_ALERTA = 'La plataforma no es una alerta oficial: citá y seguí la fuente oficial (SMN, Hidráulica, Vialidad, municipio).';

export interface AvisoPublico {
  id: string;
  nodo_key: string;
  titulo: string;
  cuerpo: string;
  tipo: TipoAviso;
  /** `caducado` se calcula al leer: el vencido se muestra aparte, no se borra. */
  estado: 'borrador' | 'publicado' | 'caducado';
  fuente: {
    fuente_key: string;
    /** Quién lo dice, como se escribe. Los de antes traen solo la clave. */
    fuente_nombre?: string;
    fuente_url?: string;
    fecha_corte: string;
    certeza: CertezaAviso;
  };
  caduca_en: string | null;
  creado_en: string;
}
