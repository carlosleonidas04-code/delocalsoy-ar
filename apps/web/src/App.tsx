/**
 * DELocalSoy.AR — armazón del producto: cabecera, barra, franja de lugar, la
 * pantalla activa y el pie. WP-2.2 (Ola 2, ADR-094): cada pantalla se descarga
 * al abrirla (pantallas/); los datos compartidos, la dirección y cómo se ve viven
 * en hooks/. El laboratorio es otra entrada (lab.html → lab/AppLaboratorio.tsx)
 * y este archivo no lo importa.
 */
import { useState } from 'react';
import { FallaEnPalabras, FallaEnPalabrasBoundary, type CausaFalla } from './components/FallaEnPalabras';
import { FranjaTerritorial } from './components/FranjaTerritorial';
import { NavDestinos } from './components/NavDestinos';
import { PieProducto } from './components/PieProducto';
import { SyntheticModeWarningBanner } from './components/SyntheticModeWarningBanner';
import { TopBarHeader } from './components/TopBarHeader';
import { sinteticoPorEntorno, useDatosTerritorio } from './hooks/useDatosTerritorio';
import { useComoSeVe } from './hooks/useComoSeVe';
import { useFocoMapa } from './hooks/useFocoMapa';
import { useLugarElegido } from './hooks/useLugarElegido';
import { tituloDeDestino, type DestinoIA } from './lib/navegacionIA';
import { DestinoActivo } from './pantallas/DestinoActivo';
import { DetalleNodoDiferido } from './pantallas/DetalleNodoDiferido';

// API pública que los componentes ya importan desde '../App'.
export { fetchTerritorios } from './lib/territorioTypes';
export type { FiltroActivo, HealthState, Territorio, TerritoriosState } from './lib/territorioTypes';

/** Último recurso: falló el armazón mismo, no una pantalla (WP-0.6·4). Las salidas recargan. */
function CarcasaFalla({ destinoActivo, causa }: { destinoActivo: DestinoIA; causa: CausaFalla }) {
  return (
    <>
      <TopBarHeader destinoActivo={destinoActivo} />
      <NavDestinos destinoActivo={destinoActivo} />
      <main id="top" className="container">
        <FallaEnPalabras
          causa={causa}
          onReintentar={() => window.location.reload()}
          onIrAlInicio={() => {
            window.location.hash = '#inicio';
            window.location.reload();
          }}
        />
      </main>
    </>
  );
}

export function App() {
  const [sintetico] = useState(sinteticoPorEntorno);
  const comoSeVe = useComoSeVe();
  const [eligiendoLugar, setEligiendoLugar] = useState(false);
  const datos = useDatosTerritorio(sintetico);
  const foco = useFocoMapa();
  const { ruta, nodoKey, elegido, aLaVista, elegirLugar, elegirNodo, miLugar } = useLugarElegido();

  return (
    <FallaEnPalabrasBoundary fallback={(causa) => <CarcasaFalla destinoActivo={ruta.destino} causa={causa} />}>
      {(datos.runtimeMode === 'synthetic' || sintetico) && (
        <SyntheticModeWarningBanner activeDataSourceName={datos.activeDataSource.name} />
      )}
      <TopBarHeader destinoActivo={ruta.destino} />
      <NavDestinos destinoActivo={ruta.destino} />
      <FranjaTerritorial
        ruta={ruta}
        elegido={aLaVista}
        onElegir={elegirLugar}
        abierto={eligiendoLugar}
        onAbrir={setEligiendoLugar}
      />
      <p role="status" aria-live="polite" className="sr-only">
        destino: {tituloDeDestino(ruta.destino)}
      </p>
      <main id="top" className="container">
        <DestinoActivo
          ruta={ruta}
          datos={datos}
          foco={foco}
          nodoKey={nodoKey}
          onElegirNodo={elegirNodo}
          elegido={elegido}
          onElegirLugar={elegirLugar}
          onAbrirSelector={() => setEligiendoLugar(true)}
          miLugar={miLugar}
          comoSeVe={comoSeVe}
        />
        <PieProducto />
        <DetalleNodoDiferido datos={datos} foco={foco} onElegirNodo={elegirNodo} />
      </main>
    </FallaEnPalabrasBoundary>
  );
}
