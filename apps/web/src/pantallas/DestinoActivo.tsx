/**
 * La pantalla del destino activo, con su espera y su falla adentro del área de
 * contenido. La usan el producto (App.tsx) y el laboratorio.
 */
import { SesionProvider } from '../components/artefactos/SesionProvider';
import type { DatosTerritorio } from '../hooks/useDatosTerritorio';
import type { EstadoComoSeVe } from '../hooks/useComoSeVe';
import type { DestinoIA } from '../lib/navegacionIA';
import type { MiLugar } from '../hooks/useLugarElegido';
import type { FocoMapa } from '../hooks/useFocoMapa';
import type { RutaProducto } from '../hooks/useRutaProducto';
import type { LugarElegido } from '../lib/lugarElegido';
import {
  PantallaAyuda,
  PantallaBienvenida,
  PantallaCargarOferta,
  PantallaPromociones,
  PantallaCargas,
  PantallaComoSeVe,
  PantallaCorreo,
  PantallaRecuperar,
  PantallaComprobar,
  PantallaCuenta,
  PantallaCuentaCobro,
  PantallaDatos,
  PantallaEsMio,
  PantallaGestion,
  PantallaDondeEsta,
  PantallaInicio,
  PantallaLugar,
  PantallaMapa,
  PantallaMas,
  PantallaMisDatos,
  PantallaMisOfertas,
  PantallaPasar,
  PantallaResumen,
  PantallaMiFicha,
  PantallaMiVidriera,
  PantallaHistorial,
  PantallaPortal,
  PantallaPortalParte,
  PantallaPreguntar,
  PantallaQuienVende,
  PantallaRecibir,
  PantallaReporte,
  PantallaReportar,
  PantallaSellos,
  PantallaOfertas,
  PantallaRecuperarUnaCuenta,
  PantallaFrenarLugar,
  PantallaAvisosDeContenido,
  PantallaBloquear,
  PantallaCuidarPatrimonio,
  PantallaLugarPublico,
  PantallaSumarLugar,
  PantallaMurales,
  PantallaMural,
  PantallaSumarMural,
  PantallaEsMiMural,
  PantallaAvisarMural,
  PantallaMisMurales,
  PantallaComprobarMurales,
  PantallaPublicarAviso,
  PantallaReferentes,
  PantallaAdopcion,
  PantallaTextosPropios,
  PantallaLoQueConfirmo,
  PantallaAvisar,
  PantallaDecisiones,
  PantallaTitulares,
  PantallaMercado,
  PantallaVidriera,
  PantallaRubros,
  PantallaOficios,
  PantallaComercio,
} from '.';
import { LimitePantalla } from './diferida';

export interface PropsDestinoActivo {
  ruta: RutaProducto;
  datos: DatosTerritorio;
  foco: FocoMapa;
  nodoKey: string;
  onElegirNodo: (nodeKey: string) => void;
  /** Lo que eligió la persona; el laboratorio no lo lleva. */
  elegido?: LugarElegido | null;
  onElegirLugar?: (elegido: LugarElegido) => void;
  /** Abre la hoja para elegir el lugar; el laboratorio no la lleva. */
  onAbrirSelector?: () => void;
  /** De dónde salió el lugar elegido; el laboratorio no lo lleva. */
  miLugar?: MiLugar;
  comoSeVe: EstadoComoSeVe;
}

/** Las pantallas que miran quién entró. */
export const CON_CUENTA: readonly DestinoIA[] = ['inicio', 'reportar', 'preguntar', 'mas', 'gestion', 'cargas', 'titulares', 'ofertas', 'recuperarUnaCuenta', 'frenarUnLugar', 'avisosDeContenido', 'cuidarPatrimonio', 'publicarAviso', 'referentes', 'confirmo', 'avisar', 'bloquear', 'decisiones', 'esMio', 'misDatos', 'cuentaCobro', 'pasar', 'resumen', 'miFicha', 'miVidriera', 'misOfertas', 'cargarOferta', 'promociones', 'recibir', 'cuenta', 'reporte', 'lugarPublico', 'sumarLugar', 'mural', 'sumarMural', 'esMiMural', 'avisarMural', 'misMurales', 'comprobarMurales', 'adopcion', 'textosPropios'];

export function DestinoActivo({
  ruta,
  datos,
  foco,
  nodoKey,
  onElegirNodo,
  elegido = null,
  onElegirLugar,
  onAbrirSelector,
  miLugar,
  comoSeVe,
}: PropsDestinoActivo) {
  const { destino } = ruta;
  const pantalla = (
    <LimitePantalla key={destino} enInicio={destino === 'inicio'}>
      {destino === 'inicio' && <PantallaInicio elegido={elegido} miLugar={miLugar} onElegirLugar={onAbrirSelector} />}
      {ruta.reporteId !== null && destino === 'reporte' && <PantallaReporte id={ruta.reporteId} />}
      {ruta.expediente !== null && destino === 'expediente' && (
        <PantallaLugar {...ruta.expediente} onElegirLugar={onAbrirSelector} />
      )}
      {ruta.lugarPublicoId !== null && destino === 'lugarPublico' && <PantallaLugarPublico key={ruta.lugarPublicoId} id={ruta.lugarPublicoId} />}
      {ruta.sumarEn !== null && destino === 'sumarLugar' && <PantallaSumarLugar key={ruta.sumarEn} clave={ruta.sumarEn} />}
      {ruta.murales.clave !== null && destino === 'murales' && <PantallaMurales clave={ruta.murales.clave} />}
      {ruta.murales.id !== null && destino === 'mural' && <PantallaMural id={ruta.murales.id} />}
      {ruta.murales.clave !== null && destino === 'sumarMural' && <PantallaSumarMural clave={ruta.murales.clave} elegido={elegido} onElegirLugar={onAbrirSelector} />}
      {destino === 'esMiMural' && <PantallaEsMiMural key={ruta.murales.id ?? ruta.murales.clave} clave={ruta.murales.clave} muralId={ruta.murales.id} />}
      {ruta.murales.id !== null && destino === 'avisarMural' && <PantallaAvisarMural id={ruta.murales.id} />}
      {destino === 'misMurales' && <PantallaMisMurales id={ruta.murales.id} />}
      {destino === 'comprobarMurales' && <PantallaComprobarMurales />}
      {destino === 'donde' && <PantallaDondeEsta />}
      {destino === 'mapa' && (
        <PantallaMapa
          datos={datos}
          foco={foco}
          lugar={ruta.rutaNodoKey === null ? elegido : ruta.deLaRuta}
          noExiste={ruta.subInexistente || (ruta.rutaNodoKey !== null && ruta.deLaRuta === null)}
          reintentarLugares={ruta.reintentarLugares}
          abrirComparacion={ruta.abrirComparacion}
          onElegirNodo={onElegirNodo}
        />
      )}
      {destino === 'portal' && <PantallaPortal departamento={elegido?.departamento ?? null} />}
      {destino === 'portalParte' && <PantallaPortalParte {...ruta.portal} departamento={elegido?.departamento ?? null} />}
      {destino === 'reportar' && <PantallaReportar elegido={elegido} onElegirLugar={onElegirLugar} />}
      {destino === 'preguntar' && <PantallaPreguntar nodoKey={nodoKey} />}
      {destino === 'datos' && <PantallaDatos departamento={elegido?.departamento ?? null} />}
      {destino === 'sellos' && <PantallaSellos departamento={elegido?.departamento ?? null} />}
      {destino === 'comprobar' && <PantallaComprobar {...ruta.comprobar} />}
      {destino === 'gestion' && <PantallaGestion />}
      {destino === 'cargas' && <PantallaCargas departamento={elegido?.departamento ?? null} />}
      {destino === 'titulares' && <PantallaTitulares />}
      {destino === 'ofertas' && <PantallaOfertas />}
      {destino === 'recuperarUnaCuenta' && <PantallaRecuperarUnaCuenta />}
      {destino === 'frenarUnLugar' && <PantallaFrenarLugar elegido={elegido} onElegirLugar={onAbrirSelector} />}
      {destino === 'avisosDeContenido' && <PantallaAvisosDeContenido />}
      {destino === 'cuidarPatrimonio' && <PantallaCuidarPatrimonio lugarId={ruta.patrimonioACuidar} />}
      {destino === 'publicarAviso' && <PantallaPublicarAviso />}
      {destino === 'referentes' && <PantallaReferentes />}
      {destino === 'adopcion' && <PantallaAdopcion />}
      {destino === 'textosPropios' && <PantallaTextosPropios />}
      {destino === 'confirmo' && <PantallaLoQueConfirmo />}
      {destino === 'avisar' && <PantallaAvisar sobre={ruta.avisarDe} />}
      {destino === 'bloquear' && <PantallaBloquear {...ruta.bloquear} />}
      {destino === 'decisiones' && <PantallaDecisiones />}
      {destino === 'mercado' && <PantallaMercado elegido={elegido} busqueda={ruta.mercado.busqueda} onElegirLugar={onAbrirSelector} />}
      {destino === 'vidriera' && <PantallaVidriera elegido={elegido} {...ruta.mercado} />}
      {destino === 'rubros' && <PantallaRubros elegido={elegido} />}
      {destino === 'oficios' && <PantallaOficios elegido={elegido} busqueda={ruta.mercado.busqueda} />}
      {destino === 'comercio' && ruta.comercioId !== null && <PantallaComercio key={ruta.comercioId} id={ruta.comercioId} />}
      {destino === 'esMio' && ruta.titularDe !== null && <PantallaEsMio key={ruta.titularDe} comercioId={ruta.titularDe} />}
      {destino === 'quienVende' && ruta.titularDe !== null && <PantallaQuienVende key={ruta.titularDe} comercioId={ruta.titularDe} />}
      {destino === 'misDatos' && ruta.titularDe !== null && <PantallaMisDatos key={ruta.titularDe} comercioId={ruta.titularDe} />}
      {destino === 'cuentaCobro' && ruta.titularDe !== null && <PantallaCuentaCobro key={ruta.titularDe} comercioId={ruta.titularDe} />}
      {destino === 'pasar' && ruta.titularDe !== null && <PantallaPasar key={ruta.titularDe} comercioId={ruta.titularDe} />}
      {destino === 'resumen' && ruta.titularDe !== null && <PantallaResumen key={ruta.titularDe} comercioId={ruta.titularDe} />}
      {destino === 'miFicha' && ruta.titularDe !== null && <PantallaMiFicha key={ruta.titularDe} comercioId={ruta.titularDe} />}
      {destino === 'miVidriera' && ruta.titularDe !== null && <PantallaMiVidriera key={ruta.titularDe} comercioId={ruta.titularDe} />}
      {destino === 'historial' && ruta.titularDe !== null && <PantallaHistorial key={ruta.titularDe} comercioId={ruta.titularDe} />}
      {destino === 'misOfertas' && ruta.titularDe !== null && <PantallaMisOfertas key={ruta.titularDe} comercioId={ruta.titularDe} />}
      {destino === 'promociones' && ruta.titularDe !== null && (
        <PantallaPromociones key={[ruta.titularDe, ...Object.values(ruta.promocion)].join()} comercioId={ruta.titularDe} {...ruta.promocion} />
      )}
      {destino === 'cargarOferta' && ruta.titularDe !== null && (
        <PantallaCargarOferta key={[ruta.titularDe, ...Object.values(ruta.oferta)].join()} comercioId={ruta.titularDe} {...ruta.oferta} />
      )}
      {destino === 'recibir' && <PantallaRecibir />}
      {destino === 'mas' && <PantallaMas nodoKey={nodoKey} ancla={ruta.anclaMas} />}
      {destino === 'cuenta' && <PantallaCuenta bloque={ruta.bloqueCuenta} />}
      {destino === 'recuperar' && <PantallaRecuperar enlace={ruta.claveNueva} />}
      {destino === 'correo' && ruta.correo !== null && <PantallaCorreo key={ruta.correo.enlace} {...ruta.correo} />}
      {destino === 'comoSeVe' && <PantallaComoSeVe {...comoSeVe} />}
      {destino === 'ayuda' && <PantallaAyuda />}
      {destino === 'bienvenida' && <PantallaBienvenida onElegirLugar={onAbrirSelector} />}
    </LimitePantalla>
  );
  // Un solo proveedor por encima de los destinos que usan la cuenta: la
  // sesión no se vuelve a pedir al pasar de uno a otro (hallazgo del 18-dic).
  return CON_CUENTA.includes(destino) ? (
    <SesionProvider>{pantalla}</SesionProvider>
  ) : (
    pantalla
  );
}
