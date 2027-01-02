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

interface Fila {
  /** Una dirección que abre esta fila y ninguna anterior: rutas.test.ts la abre. */
  ejemplo: string;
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
const TABLA = {
  inicio: { ejemplo: '#inicio', patron: /^(?:#|#inicio)?$/, destino: 'inicio' },
  mapa: { ejemplo: '#mapa', patron: /^#mapa$/, destino: 'mapa' },
  comparar: { ejemplo: '#comparar', patron: /^#comparar$/, destino: 'mapa' },
  preguntar: { ejemplo: '#preguntar', patron: /^#preguntar$/, destino: 'preguntar' },
  mas: { ejemplo: '#mas', patron: /^#mas$/, destino: 'mas' },
  portal: { ejemplo: '#portal', patron: /^#portal$/, destino: 'portal' },
  // Las pantallas del Portal (WP-3.7).
  portalParte: {
    ejemplo: '#/portal/salud',
    patron: /^#\/portal\/(cubre|tableros|avisos|patrimonio|obras|pedidos|practicas|salud|sismos|transparencia)$/,
    destino: 'portalParte',
    parametros: ['parte'],
  },
  aviso: { ejemplo: '#/portal/avisos/a-1', patron: /^#\/portal\/avisos\/([A-Za-z0-9_-]{1,64})$/, destino: 'portalParte', parametros: ['id'] },
  reportar: { ejemplo: '#reportar', patron: /^#reportar$/, destino: 'reportar' },
  nodo: { ejemplo: '#nodo/capital', patron: /^#nodo\/([a-z0-9_-]+)$/, destino: 'mapa', parametros: ['nodo'] },
  subnodo: { ejemplo: '#nodo/capital/centro', patron: /^#nodo\/([a-z0-9_-]+)\/([a-z0-9_-]+)$/, destino: 'mapa', parametros: ['nodo', 'sub'] },
  comercio: { ejemplo: '#comercio/c-1', patron: /^#comercio\/([A-Za-z0-9_-]{1,64})$/, destino: 'comercio', parametros: ['id'] },
  // El mercado (5.10). Lo que se eligió va después del «?»; la ubicación, nunca. «#mercado-proximidad» es la dirección de antes.
  mercado: { ejemplo: '#/mercado?rubro=food_drink', patron: /^(?:#mercado-proximidad|#\/mercado(?:\?([\w=&%+.~*-]{0,900}))?)$/, destino: 'mercado', parametros: ['busqueda'] },
  vidriera: { ejemplo: '#/mercado/ofertas?q=pan', patron: /^#\/mercado\/(ofertas|comercios)(?:\?([\w=&%+.~*-]{0,900}))?$/, destino: 'vidriera', parametros: ['que', 'busqueda'] },
  rubros: { ejemplo: '#/mercado/rubros', patron: /^#\/mercado\/rubros$/, destino: 'rubros' },
  oficios: { ejemplo: '#/mercado/oficios', patron: /^#\/mercado\/oficios(?:\?([\w=&%+.~*-]{0,900}))?$/, destino: 'oficios', parametros: ['busqueda'] },
  // De quién es un comercio (5.7, parte C).
  esMio: { ejemplo: '#/comercio/c-1/es-mio', patron: /^#\/comercio\/([A-Za-z0-9_-]{1,64})\/es-mio$/, destino: 'esMio', parametros: ['id'] },
  quienVende: { ejemplo: '#/comercio/c-1/quien-vende', patron: /^#\/comercio\/([A-Za-z0-9_-]{1,64})\/quien-vende$/, destino: 'quienVende', parametros: ['id'] },
  misDatos: { ejemplo: '#/mi/comercio/c-1/datos', patron: /^#\/mi\/comercio\/([A-Za-z0-9_-]{1,64})\/datos$/, destino: 'misDatos', parametros: ['id'] },
  cuentaCobro: { ejemplo: '#/mi/comercio/c-1/cobro', patron: /^#\/mi\/comercio\/([A-Za-z0-9_-]{1,64})\/cobro$/, destino: 'cuentaCobro', parametros: ['id'] },
  pasar: { ejemplo: '#/mi/comercio/c-1/pasar', patron: /^#\/mi\/comercio\/([A-Za-z0-9_-]{1,64})\/pasar$/, destino: 'pasar', parametros: ['id'] },
  // El resumen y la ficha de un comercio propio, y el historial de cualquiera (5.8, parte D).
  resumen: { ejemplo: '#/mi/comercio/c-1', patron: /^#\/mi\/comercio\/([A-Za-z0-9_-]{1,64})$/, destino: 'resumen', parametros: ['id'] },
  miFicha: { ejemplo: '#/mi/comercio/c-1/ficha', patron: /^#\/mi\/comercio\/([A-Za-z0-9_-]{1,64})\/ficha$/, destino: 'miFicha', parametros: ['id'] },
  miVidriera: { ejemplo: '#/mi/comercio/c-1/vidriera', patron: /^#\/mi\/comercio\/([A-Za-z0-9_-]{1,64})\/vidriera$/, destino: 'miVidriera', parametros: ['id'] },
  historial: { ejemplo: '#/comercio/c-1/historial', patron: /^#\/comercio\/([A-Za-z0-9_-]{1,64})\/historial$/, destino: 'historial', parametros: ['id'] },
  // Las ofertas de un comercio propio (5.8, parte B).
  misOfertas: { ejemplo: '#/mi/comercio/c-1/ofertas', patron: /^#\/mi\/comercio\/([A-Za-z0-9_-]{1,64})\/ofertas$/, destino: 'misOfertas', parametros: ['id'] },
  promociones: { ejemplo: '#/mi/comercio/c-1/promociones', patron: /^#\/mi\/comercio\/([A-Za-z0-9_-]{1,64})\/promociones$/, destino: 'promociones', parametros: ['id'] },
  nuevaPromocion: { ejemplo: '#/mi/comercio/c-1/promociones/nueva/o-1', patron: /^#\/mi\/comercio\/([A-Za-z0-9_-]{1,64})\/promociones\/nueva(?:\/([A-Za-z0-9_-]{1,64}))?$/, destino: 'promociones', parametros: ['id', 'oferta'] },
  nuevaOferta: { ejemplo: '#/mi/comercio/c-1/ofertas/nueva/comida', patron: /^#\/mi\/comercio\/([A-Za-z0-9_-]{1,64})\/ofertas\/nueva(?:\/(producto|comida|trabajo))?$/, destino: 'cargarOferta', parametros: ['id', 'tipo'] },
  seguirOferta: { ejemplo: '#/mi/comercio/c-1/ofertas/borrador/b-1', patron: /^#\/mi\/comercio\/([A-Za-z0-9_-]{1,64})\/ofertas\/borrador\/([A-Za-z0-9_-]{1,64})$/, destino: 'cargarOferta', parametros: ['id', 'borrador'] },
  editarOferta: { ejemplo: '#/mi/comercio/c-1/ofertas/editar/o-1', patron: /^#\/mi\/comercio\/([A-Za-z0-9_-]{1,64})\/ofertas\/editar\/([A-Za-z0-9_-]{1,64})$/, destino: 'cargarOferta', parametros: ['id', 'oferta'] },
  recibir: { ejemplo: '#/mi/recibir-comercio', patron: /^#\/mi\/recibir-comercio$/, destino: 'recibir' },
  lugar: { ejemplo: '#lugar/l-1', patron: /^#lugar\/([A-Za-z0-9_-]{1,64})$/, destino: 'portalParte', parametros: ['id'] },
  // «Dónde está la plataforma» y la ficha de cada lugar (WP-3.2). La clave es la de la base.
  donde: { ejemplo: '#/territorio', patron: /^#\/territorio$/, destino: 'donde' },
  expediente: { ejemplo: '#/territorio/capital/hay', patron: /^#\/territorio\/([a-z0-9_]{1,200})(?:\/(hay|pasa|cuida))?$/, destino: 'expediente', parametros: ['clave', 'vista'] },
  // Proponer un lugar que falta y la ficha de uno (WP-3.8).
  sumarLugar: { ejemplo: '#/territorio/capital/sumar', patron: /^#\/territorio\/([a-z0-9_]{1,200})\/sumar$/, destino: 'sumarLugar', parametros: ['clave'] },
  lugarPublico: { ejemplo: '#/que-hay/l-1', patron: /^#\/que-hay\/([A-Za-z0-9_-]{1,64})$/, destino: 'lugarPublico', parametros: ['id'] },
  // Murales y arte del lugar (WP-3.10).
  murales: { ejemplo: '#/murales/capital', patron: /^#\/murales\/([a-z0-9_]{1,200})$/, destino: 'murales', parametros: ['clave'] },
  sumarMural: { ejemplo: '#/murales/capital/sumar', patron: /^#\/murales\/([a-z0-9_]{1,200})\/sumar$/, destino: 'sumarMural', parametros: ['clave'] },
  pinteUnMural: { ejemplo: '#/murales/capital/es-mio', patron: /^#\/murales\/([a-z0-9_]{1,200})\/es-mio$/, destino: 'esMiMural', parametros: ['clave'] },
  mural: { ejemplo: '#/mural/m-1', patron: /^#\/mural\/([A-Za-z0-9_-]{1,64})$/, destino: 'mural', parametros: ['id'] },
  esMiMural: { ejemplo: '#/mural/m-1/es-mio', patron: /^#\/mural\/([A-Za-z0-9_-]{1,64})\/es-mio$/, destino: 'esMiMural', parametros: ['id'] },
  avisarMural: { ejemplo: '#/mural/m-1/avisar', patron: /^#\/mural\/([A-Za-z0-9_-]{1,64})\/avisar$/, destino: 'avisarMural', parametros: ['id'] },
  misMurales: { ejemplo: '#/mi/murales', patron: /^#\/mi\/murales$/, destino: 'misMurales' },
  miMural: { ejemplo: '#/mi/murales/r-1', patron: /^#\/mi\/murales\/([A-Za-z0-9_-]{1,64})$/, destino: 'misMurales', parametros: ['id'] },
  comprobarMurales: { ejemplo: '#/gestion/murales', patron: /^#\/gestion\/murales$/, destino: 'comprobarMurales' },
  // El detalle de un reporte (WP-3.5): cualquiera puede compartir su dirección.
  reporte: { ejemplo: '#/senal/r-1', patron: /^#\/senal\/([A-Za-z0-9_-]{1,64})$/, destino: 'reporte', parametros: ['id'] },
  datos: { ejemplo: '#/datos', patron: /^#\/datos$/, destino: 'datos' },
  sellos: { ejemplo: '#/datos/auditoria', patron: /^#\/datos\/auditoria$/, destino: 'sellos' },
  // «#/comprobar» sola abre «Con un código» (WP-2.18).
  comprobar: { ejemplo: '#/comprobar/huella', patron: /^#\/comprobar(?:\/(codigo|huella|registro))?$/, destino: 'comprobar', parametros: ['vista'] },
  comprobarCodigo: { ejemplo: '#/comprobar/codigo/x-1', patron: /^#\/comprobar\/codigo\/([A-Za-z0-9_-]{1,64})$/, destino: 'comprobar', parametros: ['codigo'] },
  gestion: { ejemplo: '#/gestion', patron: /^#\/gestion$/, destino: 'gestion' },
  cargas: { ejemplo: '#/gestion/fuentes', patron: /^#\/gestion\/fuentes$/, destino: 'cargas' },
  titulares: { ejemplo: '#/gestion/titulares', patron: /^#\/gestion\/titulares$/, destino: 'titulares' },
  ofertas: { ejemplo: '#/gestion/ofertas', patron: /^#\/gestion\/ofertas$/, destino: 'ofertas' },
  recuperarUnaCuenta: { ejemplo: '#/gestion/cuentas', patron: /^#\/gestion\/cuentas$/, destino: 'recuperarUnaCuenta' },
  frenarUnLugar: { ejemplo: '#/gestion/frenar-un-lugar', patron: /^#\/gestion\/frenar-un-lugar$/, destino: 'frenarUnLugar' },
  avisosDeContenido: { ejemplo: '#/gestion/avisos', patron: /^#\/gestion\/avisos$/, destino: 'avisosDeContenido' },
  cuidarPatrimonio: { ejemplo: '#/gestion/patrimonio', patron: /^#\/gestion\/patrimonio$/, destino: 'cuidarPatrimonio' },
  cuidarUnPatrimonio: { ejemplo: '#/gestion/patrimonio/p-1', patron: /^#\/gestion\/patrimonio\/([A-Za-z0-9_-]{1,64})$/, destino: 'cuidarPatrimonio', parametros: ['id'] },
  publicarAviso: { ejemplo: '#/gestion/publicar-aviso', patron: /^#\/gestion\/publicar-aviso$/, destino: 'publicarAviso' },
  referentes: { ejemplo: '#/gestion/referentes', patron: /^#\/gestion\/referentes$/, destino: 'referentes' },
  // Panel de adopción (9.4, Ola 9): las cinco medidas del piloto, solo moderación.
  textosPropios: { ejemplo: '#/gestion/textos', patron: /^#\/gestion\/textos$/, destino: 'textosPropios' },
  adopcion: { ejemplo: '#/gestion/adopcion', patron: /^#\/gestion\/adopcion$/, destino: 'adopcion' },
  confirmo: { ejemplo: '#/mi/confirmo', patron: /^#\/mi\/confirmo$/, destino: 'confirmo' },
  // Avisar que algo está mal (5.13, parte B). Sola, lo que avisó la cuenta.
  avisar: { ejemplo: '#/avisar', patron: /^#\/avisar$/, destino: 'avisar' },
  avisarDe: { ejemplo: '#/avisar/oferta/o-1', patron: /^#\/avisar\/(oferta|comercio)\/([A-Za-z0-9_-]{1,64})$/, destino: 'avisar', parametros: ['tipo', 'id'] },
  // Bloquear (5.13, parte D): quien compra, a un comercio; y un comercio, a quien le escribió.
  bloquear: { ejemplo: '#/comercio/c-1/bloquear', patron: /^#\/comercio\/([A-Za-z0-9_-]{1,64})\/bloquear$/, destino: 'bloquear', parametros: ['id'] },
  bloqueados: { ejemplo: '#/mi/bloqueados', patron: /^#\/mi\/bloqueados$/, destino: 'bloquear' },
  bloquearPersona: { ejemplo: '#/mi/comercio/c-1/bloquear/m-1', patron: /^#\/mi\/comercio\/([A-Za-z0-9_-]{1,64})\/bloquear\/([A-Za-z0-9_-]{1,64})$/, destino: 'bloquear', parametros: ['id', 'mensaje'] },
  bloqueadosDe: { ejemplo: '#/mi/comercio/c-1/bloqueados', patron: /^#\/mi\/comercio\/([A-Za-z0-9_-]{1,64})\/bloqueados$/, destino: 'bloquear', parametros: ['id'] },
  // Qué se decidió sobre lo de cada comercio, y pedir otra revisión (5.13, parte B).
  decisiones: { ejemplo: '#/mi/decisiones', patron: /^#\/mi\/decisiones$/, destino: 'decisiones' },
  cuenta: { ejemplo: '#/mi', patron: /^#\/mi$/, destino: 'cuenta' },
  bloqueCuenta: { ejemplo: '#/mi/corregir', patron: /^#\/mi\/(reportes|segundo-paso|corregir|borrar)$/, destino: 'cuenta', parametros: ['bloque'] },
  // Lo que se abre desde un correo (8.2 y 8.3). Lo que va después del «#» no llega a ningún servidor.
  recuperar: { ejemplo: '#/recuperar', patron: /^#\/recuperar$/, destino: 'recuperar' },
  claveNueva: { ejemplo: '#/clave-nueva/' + 'a'.repeat(43), patron: /^#\/clave-nueva\/([\w-]{1,64})$/, destino: 'recuperar', parametros: ['enlace'] },
  correo: { ejemplo: '#/correo/confirmar/' + 'a'.repeat(43), patron: /^#\/correo\/(confirmar|cambiar|no-fui-yo)\/([\w-]{1,64})$/, destino: 'correo', parametros: ['que', 'enlace'] },
  // «#/mi/apariencia» es la dirección de antes (WP-2.15): los enlaces guardados siguen andando.
  comoSeVe: { ejemplo: '#/como-se-ve', patron: /^#\/(?:como-se-ve|mi\/apariencia)$/, destino: 'comoSeVe' },
  ayuda: { ejemplo: '#/ayuda', patron: /^#\/ayuda$/, destino: 'ayuda' },
  bienvenida: { ejemplo: '#/bienvenida', patron: /^#\/bienvenida$/, destino: 'bienvenida' },
  seccionMas: { ejemplo: '#mi-comercio', patron: /^#(mi-comercio|productos-comercio|sumar-comercio)$/, destino: 'mas', parametros: ['ancla'] },
  lab: { ejemplo: '#lab', patron: /^#lab$/, destino: 'lab' },
  demo: { ejemplo: '#demo', patron: /^#demo$/, destino: null },
} as const satisfies Record<string, Fila>;

/** Id de fila de la tabla (una fila por forma de hash reconocida). */
export type RutaId = keyof typeof TABLA;

export interface Ruta extends Fila {
  id: RutaId;
}

/** Las filas, en el orden de la tabla. */
export const RUTAS: readonly Ruta[] = (Object.entries(TABLA) as Array<[RutaId, Fila]>).map(([id, fila]) => ({ id, ...fila }));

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
