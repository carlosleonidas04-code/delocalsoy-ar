/**
 * La pantalla del destino activo, con su espera y su falla adentro del área de
 * contenido. La usan el producto (App.tsx) y el laboratorio.
 */
import { SesionProvider } from '../components/artefactos/SesionProvider';
import type { DatosTerritorio } from '../hooks/useDatosTerritorio';
import type { EstadoComoSeVe } from '../hooks/useComoSeVe';
import type { FocoMapa } from '../hooks/useFocoMapa';
import type { RutaProducto } from '../hooks/useRutaProducto';
import type { LugarElegido } from '../lib/lugarElegido';
import { defaultDataSource } from '../lib/territorioTypes';
import {
  PantallaAyuda,
  PantallaBienvenida,
  PantallaCargas,
  PantallaComoSeVe,
  PantallaComprobar,
  PantallaCuenta,
  PantallaDatos,
  PantallaEsMio,
  PantallaGestion,
  PantallaInicio,
  PantallaMapa,
  PantallaMas,
  PantallaMisDatos,
  PantallaPortal,
  PantallaPreguntar,
  PantallaQuienVende,
  PantallaReportar,
  PantallaSellos,
  PantallaTitulares,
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
  comoSeVe: EstadoComoSeVe;
}

export function DestinoActivo({
  ruta,
  datos,
  foco,
  nodoKey,
  onElegirNodo,
  elegido = null,
  onElegirLugar,
  onAbrirSelector,
  comoSeVe,
}: PropsDestinoActivo) {
  const { destino } = ruta;
  const pantalla = (
    <LimitePantalla key={destino} enInicio={destino === 'inicio'}>
      {destino === 'inicio' && <PantallaInicio nodoKey={nodoKey} territorios={datos.territoriosItems} />}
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
      {destino === 'portal' && <PantallaPortal dataSource={defaultDataSource} lugarId={ruta.lugarId} />}
      {destino === 'reportar' && <PantallaReportar elegido={elegido} onElegirLugar={onElegirLugar} />}
      {destino === 'preguntar' && <PantallaPreguntar nodoKey={nodoKey} />}
      {destino === 'datos' && <PantallaDatos departamento={elegido?.departamento ?? null} />}
      {destino === 'sellos' && <PantallaSellos departamento={elegido?.departamento ?? null} />}
      {destino === 'comprobar' && <PantallaComprobar {...ruta.comprobar} />}
      {destino === 'gestion' && <PantallaGestion />}
      {destino === 'cargas' && <PantallaCargas departamento={elegido?.departamento ?? null} />}
      {destino === 'titulares' && <PantallaTitulares />}
      {destino === 'esMio' && ruta.titularDe !== null && <PantallaEsMio key={ruta.titularDe} comercioId={ruta.titularDe} />}
      {destino === 'quienVende' && ruta.titularDe !== null && <PantallaQuienVende key={ruta.titularDe} comercioId={ruta.titularDe} />}
      {destino === 'misDatos' && ruta.titularDe !== null && <PantallaMisDatos key={ruta.titularDe} comercioId={ruta.titularDe} />}
      {destino === 'mas' && <PantallaMas nodoKey={nodoKey} comercioId={ruta.comercioId} ancla={ruta.anclaMas} />}
      {destino === 'cuenta' && <PantallaCuenta bloque={ruta.bloqueCuenta} />}
      {destino === 'comoSeVe' && <PantallaComoSeVe {...comoSeVe} />}
      {destino === 'ayuda' && <PantallaAyuda />}
      {destino === 'bienvenida' && <PantallaBienvenida onElegirLugar={onAbrirSelector} />}
    </LimitePantalla>
  );
  // Un solo proveedor por encima de los destinos que usan la cuenta: la
  // sesión no se vuelve a pedir al pasar de uno a otro (hallazgo del 18-dic).
  return ['reportar', 'preguntar', 'mas', 'gestion', 'cargas', 'titulares', 'esMio', 'misDatos', 'cuenta'].includes(destino) ? (
    <SesionProvider>{pantalla}</SesionProvider>
  ) : (
    pantalla
  );
}
