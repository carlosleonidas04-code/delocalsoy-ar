/**
 * WP-2.2: qué se descarga al abrir cada destino. Ninguna pantalla viaja en la
 * primera carga; la guardia es pantallas.test.tsx.
 */
import type { DestinoIA } from '../lib/navegacionIA';
import { pantallaDiferida } from './diferida';

export const PantallaInicio = pantallaDiferida(() => import('./PantallaInicio'));
export const PantallaReporte = pantallaDiferida(() => import('./PantallaReporte'));
export const PantallaLugar = pantallaDiferida(() => import('./PantallaLugar'));
export const PantallaDondeEsta = pantallaDiferida(() => import('./PantallaDondeEsta'));
export const PantallaMapa = pantallaDiferida(() => import('./PantallaMapa'));
export const DetalleNodo = pantallaDiferida(() => import('./DetalleNodo'));
export const PantallaMas = pantallaDiferida(() => import('./PantallaMas'));
export const PantallaDatos = pantallaDiferida(() => import('./PantallaDatos'));
export const PantallaSellos = pantallaDiferida(() => import('./PantallaSellos'));
export const PantallaComprobar = pantallaDiferida(() => import('./PantallaComprobar'));
export const PantallaGestion = pantallaDiferida(() => import('./PantallaGestion'));
export const PantallaCargas = pantallaDiferida(() => import('./PantallaCargas'));
export const PantallaOfertas = pantallaDiferida(() => import('./PantallaOfertas'));
export const PantallaRecuperarUnaCuenta = pantallaDiferida(() => import('./PantallaRecuperarUnaCuenta'));
export const PantallaFrenarLugar = pantallaDiferida(() => import('./PantallaFrenarLugar'));
export const PantallaAvisosDeContenido = pantallaDiferida(() => import('./PantallaAvisosDeContenido'));
export const PantallaLugarPublico = pantallaDiferida(() => import('./PantallaLugarPublico'));
export const PantallaSumarLugar = pantallaDiferida(() => import('./PantallaSumarLugar'));
export const PantallaMurales = pantallaDiferida(() => import('./PantallaMurales'));
export const PantallaMural = pantallaDiferida(() => import('./PantallaMural'));
export const PantallaSumarMural = pantallaDiferida(() => import('./PantallaSumarMural'));
export const PantallaEsMiMural = pantallaDiferida(() => import('./PantallaEsMiMural'));
export const PantallaAvisarMural = pantallaDiferida(() => import('./PantallaAvisarMural'));
export const PantallaMisMurales = pantallaDiferida(() => import('./PantallaMisMurales'));
export const PantallaComprobarMurales = pantallaDiferida(() => import('./PantallaComprobarMurales'));
export const PantallaCuidarPatrimonio = pantallaDiferida(() => import('./PantallaCuidarPatrimonio'));
export const PantallaPublicarAviso = pantallaDiferida(() => import('./PantallaPublicarAviso'));
export const PantallaReferentes = pantallaDiferida(() => import('./PantallaReferentes'));
export const PantallaAdopcion = pantallaDiferida(() => import('./PantallaAdopcion'));
export const PantallaTextosPropios = pantallaDiferida(() => import('./PantallaTextosPropios'));
export const PantallaLoQueConfirmo = pantallaDiferida(() => import('./PantallaLoQueConfirmo'));
export const PantallaDecisiones = pantallaDiferida(() => import('./PantallaDecisiones'));
export const PantallaBloquear = pantallaDiferida(() => import('./PantallaBloquear'));
export const PantallaAvisar = pantallaDiferida(() => import('./PantallaAvisar'));
export const PantallaMercado = pantallaDiferida(() => import('./PantallaMercado'));
export const PantallaVidriera = pantallaDiferida(() => import('./PantallaVidriera'));
export const PantallaRubros = pantallaDiferida(() => import('./PantallaRubros'));
export const PantallaOficios = pantallaDiferida(() => import('./PantallaOficios'));
export const PantallaComercio = pantallaDiferida(() => import('./PantallaComercio'));
export const PantallaTitulares = pantallaDiferida(() => import('./PantallaTitulares'));
export const PantallaEsMio = pantallaDiferida(() => import('./PantallaEsMio'));
export const PantallaQuienVende = pantallaDiferida(() => import('./PantallaQuienVende'));
export const PantallaMisDatos = pantallaDiferida(() => import('./PantallaMisDatos'));
export const PantallaCuentaCobro = pantallaDiferida(() => import('./PantallaCuentaCobro'));
export const PantallaPasar = pantallaDiferida(() => import('./PantallaPasar'));
export const PantallaResumen = pantallaDiferida(() => import('./PantallaResumen'));
export const PantallaMiFicha = pantallaDiferida(() => import('./PantallaMiFicha'));
export const PantallaMiVidriera = pantallaDiferida(() => import('./PantallaMiVidriera'));
export const PantallaHistorial = pantallaDiferida(() => import('./PantallaHistorial'));
export const PantallaMisOfertas = pantallaDiferida(() => import('./PantallaMisOfertas'));
export const PantallaPromociones = pantallaDiferida(() => import('./PantallaPromociones'));
export const PantallaCargarOferta = pantallaDiferida(() => import('./PantallaCargarOferta'));
export const PantallaRecibir = pantallaDiferida(() => import('./PantallaRecibir'));
export const PantallaCuenta = pantallaDiferida(() => import('./PantallaCuenta'));
export const PantallaRecuperar = pantallaDiferida(() => import('./PantallaRecuperar'));
export const PantallaCorreo = pantallaDiferida(() => import('./PantallaCorreo'));
export const PantallaComoSeVe = pantallaDiferida(() => import('./PantallaComoSeVe'));
export const PantallaAyuda = pantallaDiferida(() => import('./PantallaAyuda'));
export const PantallaBienvenida = pantallaDiferida(() => import('./PantallaBienvenida'));
export const PantallaPortal = pantallaDiferida(() => import('./PantallaPortal'));
export const PantallaPortalParte = pantallaDiferida(() => import('./PantallaPortalParte'));
export const PantallaReportar = pantallaDiferida(() =>
  import('../components/artefactos/ReportarDestino').then((m) => ({ default: m.ReportarDestino })),
);
export const PantallaPreguntar = pantallaDiferida(() =>
  import('../components/artefactos/PreguntarDestino').then((m) => ({ default: m.PreguntarDestino })),
);

const POR_DESTINO: Partial<Record<DestinoIA, { precargar: () => void }>> = {
  inicio: PantallaInicio,
  expediente: PantallaLugar,
  reporte: PantallaReporte,
  donde: PantallaDondeEsta,
  mapa: PantallaMapa,
  mas: PantallaMas,
  datos: PantallaDatos,
  sellos: PantallaSellos,
  comprobar: PantallaComprobar,
  gestion: PantallaGestion,
  cargas: PantallaCargas,
  titulares: PantallaTitulares,
  ofertas: PantallaOfertas,
  recuperarUnaCuenta: PantallaRecuperarUnaCuenta,
  frenarUnLugar: PantallaFrenarLugar,
  avisosDeContenido: PantallaAvisosDeContenido,
  murales: PantallaMurales,
  mural: PantallaMural,
  sumarMural: PantallaSumarMural,
  esMiMural: PantallaEsMiMural,
  avisarMural: PantallaAvisarMural,
  misMurales: PantallaMisMurales,
  comprobarMurales: PantallaComprobarMurales,
  lugarPublico: PantallaLugarPublico,
  sumarLugar: PantallaSumarLugar,
  cuidarPatrimonio: PantallaCuidarPatrimonio,
  publicarAviso: PantallaPublicarAviso,
  referentes: PantallaReferentes,
  confirmo: PantallaLoQueConfirmo,
  avisar: PantallaAvisar,
  bloquear: PantallaBloquear,
  decisiones: PantallaDecisiones,
  mercado: PantallaMercado,
  vidriera: PantallaVidriera,
  rubros: PantallaRubros,
  oficios: PantallaOficios,
  comercio: PantallaComercio,
  esMio: PantallaEsMio,
  quienVende: PantallaQuienVende,
  misDatos: PantallaMisDatos,
  cuentaCobro: PantallaCuentaCobro,
  pasar: PantallaPasar,
  resumen: PantallaResumen,
  miFicha: PantallaMiFicha,
  miVidriera: PantallaMiVidriera,
  historial: PantallaHistorial,
  misOfertas: PantallaMisOfertas,
  cargarOferta: PantallaCargarOferta,
  promociones: PantallaPromociones,
  recibir: PantallaRecibir,
  cuenta: PantallaCuenta,
  recuperar: PantallaRecuperar,
  correo: PantallaCorreo,
  comoSeVe: PantallaComoSeVe,
  ayuda: PantallaAyuda,
  bienvenida: PantallaBienvenida,
  portal: PantallaPortal,
  portalParte: PantallaPortalParte,
  reportar: PantallaReportar,
  preguntar: PantallaPreguntar,
};

/** Pide la pantalla de la dirección con la que se entró, antes del primer dibujo. */
export function precargarDestino(destino: DestinoIA): void {
  POR_DESTINO[destino]?.precargar();
}
