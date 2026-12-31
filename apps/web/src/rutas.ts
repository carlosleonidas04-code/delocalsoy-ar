/**
 * DELocalSoy.AR — WP-2.1 (Ola 2, D-AR-8, DH 2026-12-23): tabla de rutas del
 * hash-routing. Un solo lugar define la forma del hash (H-2): la tabla RUTAS
 * sustituye a los cuatro patrones que vivían en lib/navegacionIA.ts
 * (RE_DESTINO, RE_NODO, RE_COMERCIO, RE_LUGAR); lib/navegacionIA.ts delega
 * en resolverRuta y conserva su API pública.
 * Reglas vivas: parseo ESTRICTO — un hash no reconocido NUNCA cambia el
 * destino (R15: jamás asume); anti-ranking (las rutas son equivalentes,
 * orden fijo de la tabla, sin métrica ni comparación, R5/ADR-036).
 * Ficha §4 de docs/rediseno/FICHAS_PANTALLAS_OLA2_DESTRABADAS.md y §WP-2.1 de
 * docs/rediseno/ESPECIFICACION_OLA2_CARCASA_MAPA.md. El campo «pantalla» de
 * esa especificación vive en pantallas/ por destino y no acá (WP-2.2): varias
 * filas abren la misma pantalla, con props distintas.
 */

import type { DestinoIA } from './lib/navegacionIA';

/** Id de fila de la tabla (una fila por forma de hash reconocida). */
export type RutaId =
  | 'inicio'
  | 'mapa'
  | 'preguntar'
  | 'mas'
  | 'portal'
  | 'portalParte'
  | 'aviso'
  | 'reportar'
  | 'nodo'
  | 'comparar'
  | 'subnodo'
  | 'comercio'
  | 'esMio'
  | 'quienVende'
  | 'misDatos'
  | 'cuentaCobro'
  | 'pasar'
  | 'recibir'
  | 'lugar'
  | 'donde'
  | 'expediente'
  | 'sumarLugar'
  | 'lugarPublico'
  | 'reporte'
  | 'datos'
  | 'sellos'
  | 'comprobar'
  | 'comprobarCodigo'
  | 'gestion'
  | 'cargas'
  | 'titulares'
  | 'ofertas'
  | 'frenarUnLugar'
  | 'avisosDeContenido'
  | 'cuidarPatrimonio'
  | 'cuidarUnPatrimonio'
  | 'publicarAviso'
  | 'referentes'
  | 'confirmo'
  | 'avisar'
  | 'avisarDe'
  | 'bloquear'
  | 'bloqueados'
  | 'bloquearPersona'
  | 'bloqueadosDe'
  | 'decisiones'
  | 'cuenta'
  | 'comoSeVe'
  | 'ayuda'
  | 'bienvenida'
  | 'bloqueCuenta'
  | 'seccionMas'
  | 'lab'
  | 'demo';

export interface Ruta {
  id: RutaId;
  /** Patrón estricto del hash (anclado a ambos extremos). */
  patron: RegExp;
  /** Destino de la barra al que abre la ruta; null: no abre el producto. */
  destino: DestinoIA | null;
  /** Nombres de los grupos capturados por el patrón, en orden. */
  parametros?: readonly string[];
}

/** Ruta que matcheó, con los grupos ya nombrados. */
export interface RutaResuelta {
  ruta: Ruta;
  parametros: Record<string, string>;
}

/* La tabla, en el orden de §WP-2.1 de ESPECIFICACION_OLA2_CARCASA_MAPA.md.
   La primera fila cubre el arranque sin hash (EV-075/#540) y «#inicio».
   «#nodo/:clave» abre siempre el Mapa (IT-R5): la EXISTENCIA de la clave se
   valida contra el catálogo en App (R15), no el parseo. «#demo» no abre
   producto: fila con destino null, igual que hoy. */
export const RUTAS: readonly Ruta[] = [
  { id: 'inicio', patron: /^(?:#|#inicio)?$/, destino: 'inicio' },
  { id: 'mapa', patron: /^#mapa$/, destino: 'mapa' },
  { id: 'comparar', patron: /^#comparar$/, destino: 'mapa' },
  { id: 'preguntar', patron: /^#preguntar$/, destino: 'preguntar' },
  { id: 'mas', patron: /^#mas$/, destino: 'mas' },
  { id: 'portal', patron: /^#portal$/, destino: 'portal' },
  // Las pantallas del Portal (WP-3.7).
  {
    id: 'portalParte',
    patron: /^#\/portal\/(cubre|tableros|avisos|patrimonio|obras|pedidos|practicas|salud|sismos|transparencia)$/,
    destino: 'portalParte',
    parametros: ['parte'],
  },
  { id: 'aviso', patron: /^#\/portal\/avisos\/([A-Za-z0-9_-]{1,64})$/, destino: 'portalParte', parametros: ['id'] },
  { id: 'reportar', patron: /^#reportar$/, destino: 'reportar' },
  { id: 'nodo', patron: /^#nodo\/([a-z0-9_-]+)$/, destino: 'mapa', parametros: ['nodo'] },
  { id: 'subnodo', patron: /^#nodo\/([a-z0-9_-]+)\/([a-z0-9_-]+)$/, destino: 'mapa', parametros: ['nodo', 'sub'] },
  { id: 'comercio', patron: /^#comercio\/([A-Za-z0-9_-]{1,64})$/, destino: 'mas', parametros: ['id'] },
  // De quién es un comercio (5.7, parte C).
  { id: 'esMio', patron: /^#\/comercio\/([A-Za-z0-9_-]{1,64})\/es-mio$/, destino: 'esMio', parametros: ['id'] },
  { id: 'quienVende', patron: /^#\/comercio\/([A-Za-z0-9_-]{1,64})\/quien-vende$/, destino: 'quienVende', parametros: ['id'] },
  { id: 'misDatos', patron: /^#\/mi\/comercio\/([A-Za-z0-9_-]{1,64})\/datos$/, destino: 'misDatos', parametros: ['id'] },
  { id: 'cuentaCobro', patron: /^#\/mi\/comercio\/([A-Za-z0-9_-]{1,64})\/cobro$/, destino: 'cuentaCobro', parametros: ['id'] },
  { id: 'pasar', patron: /^#\/mi\/comercio\/([A-Za-z0-9_-]{1,64})\/pasar$/, destino: 'pasar', parametros: ['id'] },
  { id: 'recibir', patron: /^#\/mi\/recibir-comercio$/, destino: 'recibir' },
  { id: 'lugar', patron: /^#lugar\/([A-Za-z0-9_-]{1,64})$/, destino: 'portalParte', parametros: ['id'] },
  // «Dónde está la plataforma» y la ficha de cada lugar (WP-3.2). La clave es la de la base.
  { id: 'donde', patron: /^#\/territorio$/, destino: 'donde' },
  { id: 'expediente', patron: /^#\/territorio\/([a-z0-9_]{1,200})(?:\/(hay|pasa|cuida))?$/, destino: 'expediente', parametros: ['clave', 'vista'] },
  // Proponer un lugar que falta y la ficha de uno (WP-3.8).
  { id: 'sumarLugar', patron: /^#\/territorio\/([a-z0-9_]{1,200})\/sumar$/, destino: 'sumarLugar', parametros: ['clave'] },
  { id: 'lugarPublico', patron: /^#\/que-hay\/([A-Za-z0-9_-]{1,64})$/, destino: 'lugarPublico', parametros: ['id'] },
  // El detalle de un reporte (WP-3.5): cualquiera puede compartir su dirección.
  { id: 'reporte', patron: /^#\/senal\/([A-Za-z0-9_-]{1,64})$/, destino: 'reporte', parametros: ['id'] },
  { id: 'datos', patron: /^#\/datos$/, destino: 'datos' },
  { id: 'sellos', patron: /^#\/datos\/auditoria$/, destino: 'sellos' },
  // «#/comprobar» sola abre «Con un código» (WP-2.18).
  { id: 'comprobar', patron: /^#\/comprobar(?:\/(codigo|huella|registro))?$/, destino: 'comprobar', parametros: ['vista'] },
  { id: 'comprobarCodigo', patron: /^#\/comprobar\/codigo\/([A-Za-z0-9_-]{1,64})$/, destino: 'comprobar', parametros: ['codigo'] },
  { id: 'gestion', patron: /^#\/gestion$/, destino: 'gestion' },
  { id: 'cargas', patron: /^#\/gestion\/fuentes$/, destino: 'cargas' },
  { id: 'titulares', patron: /^#\/gestion\/titulares$/, destino: 'titulares' },
  { id: 'ofertas', patron: /^#\/gestion\/ofertas$/, destino: 'ofertas' },
  { id: 'frenarUnLugar', patron: /^#\/gestion\/frenar-un-lugar$/, destino: 'frenarUnLugar' },
  { id: 'avisosDeContenido', patron: /^#\/gestion\/avisos$/, destino: 'avisosDeContenido' },
  { id: 'cuidarPatrimonio', patron: /^#\/gestion\/patrimonio$/, destino: 'cuidarPatrimonio' },
  { id: 'cuidarUnPatrimonio', patron: /^#\/gestion\/patrimonio\/([A-Za-z0-9_-]{1,64})$/, destino: 'cuidarPatrimonio', parametros: ['id'] },
  { id: 'publicarAviso', patron: /^#\/gestion\/publicar-aviso$/, destino: 'publicarAviso' },
  { id: 'referentes', patron: /^#\/gestion\/referentes$/, destino: 'referentes' },
  { id: 'confirmo', patron: /^#\/mi\/confirmo$/, destino: 'confirmo' },
  // Avisar que algo está mal (5.13, parte B). Sola, lo que avisó la cuenta.
  { id: 'avisar', patron: /^#\/avisar$/, destino: 'avisar' },
  { id: 'avisarDe', patron: /^#\/avisar\/(oferta|comercio)\/([A-Za-z0-9_-]{1,64})$/, destino: 'avisar', parametros: ['tipo', 'id'] },
  // Bloquear (5.13, parte D): quien compra, a un comercio; y un comercio, a quien le escribió.
  { id: 'bloquear', patron: /^#\/comercio\/([A-Za-z0-9_-]{1,64})\/bloquear$/, destino: 'bloquear', parametros: ['id'] },
  { id: 'bloqueados', patron: /^#\/mi\/bloqueados$/, destino: 'bloquear' },
  { id: 'bloquearPersona', patron: /^#\/mi\/comercio\/([A-Za-z0-9_-]{1,64})\/bloquear\/([A-Za-z0-9_-]{1,64})$/, destino: 'bloquear', parametros: ['id', 'mensaje'] },
  { id: 'bloqueadosDe', patron: /^#\/mi\/comercio\/([A-Za-z0-9_-]{1,64})\/bloqueados$/, destino: 'bloquear', parametros: ['id'] },
  // Qué se decidió sobre lo de cada comercio, y pedir otra revisión (5.13, parte B).
  { id: 'decisiones', patron: /^#\/mi\/decisiones$/, destino: 'decisiones' },
  { id: 'cuenta', patron: /^#\/mi$/, destino: 'cuenta' },
  { id: 'bloqueCuenta', patron: /^#\/mi\/(reportes|segundo-paso|corregir|borrar)$/, destino: 'cuenta', parametros: ['bloque'] },
  // «#/mi/apariencia» es la dirección de antes (WP-2.15): los enlaces guardados siguen andando.
  { id: 'comoSeVe', patron: /^#\/(?:como-se-ve|mi\/apariencia)$/, destino: 'comoSeVe' },
  { id: 'ayuda', patron: /^#\/ayuda$/, destino: 'ayuda' },
  { id: 'bienvenida', patron: /^#\/bienvenida$/, destino: 'bienvenida' },
  { id: 'seccionMas', patron: /^#(mercado-proximidad|mi-comercio|productos-comercio)$/, destino: 'mas', parametros: ['ancla'] },
  { id: 'lab', patron: /^#lab$/, destino: 'lab' },
  { id: 'demo', patron: /^#demo$/, destino: null },
] as const;

/**
 * Resuelve el hash contra la tabla, en orden. null si ninguna fila matchea
 * (parseo estricto, R15): el llamador NO cambia estado con un hash raro.
 */
export function resolverRuta(hash: string): RutaResuelta | null {
  for (const ruta of RUTAS) {
    const m = ruta.patron.exec(hash);
    if (m === null) continue;
    const parametros: Record<string, string> = {};
    const nombres = ruta.parametros ?? [];
    for (let i = 0; i < nombres.length; i++) parametros[nombres[i]] = m[i + 1];
    return { ruta, parametros };
  }
  return null;
}
