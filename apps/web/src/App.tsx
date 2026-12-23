/**
 * DELocalSoy.AR — armazón del producto: cabecera, barra, franja de lugar, la
 * pantalla activa y el pie. WP-2.2 (Ola 2, ADR-094): cada pantalla se descarga
 * al abrirla (pantallas/); los datos compartidos, la dirección y el tema viven
 * en hooks/. El laboratorio es otra entrada (lab.html → lab/AppLaboratorio.tsx)
 * y este archivo no lo importa.
 */
import { useEffect, useState } from 'react';
import { FallaEnPalabras, FallaEnPalabrasBoundary, type CausaFalla } from './components/FallaEnPalabras';
import { FranjaTerritorial } from './components/FranjaTerritorial';
import { GmpQuotaBanner } from './components/GmpQuotaBanner';
import { NavDestinos } from './components/NavDestinos';
import { PieProducto } from './components/PieProducto';
import { SyntheticModeWarningBanner } from './components/SyntheticModeWarningBanner';
import { TopBarHeader } from './components/TopBarHeader';
import { sinteticoPorEntorno, useDatosTerritorio } from './hooks/useDatosTerritorio';
import { useFocoMapa } from './hooks/useFocoMapa';
import { useRutaProducto } from './hooks/useRutaProducto';
import { useTema } from './hooks/useTema';
import { tituloDeDestino, type DestinoIA } from './lib/navegacionIA';
import { DetalleNodo } from './pantallas';
import { DestinoActivo } from './pantallas/DestinoActivo';
import { LimitePantalla } from './pantallas/diferida';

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

/** true desde que Google Maps avisa que se agotó la cuota. */
function useCuotaMapasAgotada(): boolean {
  const [agotada, setAgotada] = useState(false);
  useEffect(() => {
    const alAgotarse = () => setAgotada(true);
    window.addEventListener('gmp-quota-exceeded', alAgotarse);
    return () => window.removeEventListener('gmp-quota-exceeded', alAgotarse);
  }, []);
  return agotada;
}

export function App() {
  const [sintetico] = useState(sinteticoPorEntorno);
  const [nodoKey, setNodoKey] = useState('capital');
  const [tema, setTema] = useTema();
  const datos = useDatosTerritorio(sintetico);
  const foco = useFocoMapa();
  const ruta = useRutaProducto(nodoKey, false);
  const cuotaAgotada = useCuotaMapasAgotada();

  return (
    <FallaEnPalabrasBoundary fallback={(causa) => <CarcasaFalla destinoActivo={ruta.destino} causa={causa} />}>
      {cuotaAgotada && <GmpQuotaBanner />}
      {(datos.runtimeMode === 'synthetic' || sintetico) && (
        <SyntheticModeWarningBanner activeDataSourceName={datos.activeDataSource.name} />
      )}
      <TopBarHeader destinoActivo={ruta.destino} />
      <NavDestinos destinoActivo={ruta.destino} />
      <FranjaTerritorial ruta={ruta} onElegirNodo={setNodoKey} />
      <p role="status" aria-live="polite" className="sr-only">
        destino: {tituloDeDestino(ruta.destino)}
      </p>
      <main id="top" className="container">
        <DestinoActivo
          ruta={ruta}
          datos={datos}
          foco={foco}
          nodoKey={nodoKey}
          onElegirNodo={setNodoKey}
          tema={tema}
          onElegirTema={setTema}
        />
        <PieProducto />
        {foco.inspectedNodeKey !== null && (
          <LimitePantalla>
            <DetalleNodo datos={datos} foco={foco} onElegirNodo={setNodoKey} />
          </LimitePantalla>
        )}
      </main>
    </FallaEnPalabrasBoundary>
  );
}
