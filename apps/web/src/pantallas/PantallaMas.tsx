/**
 * Más: índice (F6), recorrido (VIG-007), servicio informativo (NC-R5 #142),
 * comercios (MK-1 #243), cuidados, productos ofrecidos, artefactos por rol
 * (#268) y relevamiento en lectura (REF-R10a #670). La cuenta y la apariencia
 * tienen pantalla propia, «Mi cuenta» (WP-2.9).
 * WP-2.2: salió de App.tsx, mismo orden. Pide <SesionProvider> arriba.
 */
import { ArtefactosRoot } from '../components/artefactos/ArtefactosRoot';
import { ComerciosPanel } from '../components/ComerciosPanel';
import { CuidadosPanel } from '../components/CuidadosPanel';
import { MasIndice } from '../components/MasIndice';
import { RelevamientoLecturaPanel } from '../components/relevamiento/RelevamientoLecturaPanel';
import { ServicioInformativoPanel } from '../components/ServicioInformativoPanel';
import { ShowcaseRecorridoPanel } from '../components/ShowcaseRecorridoPanel';
import { defaultDataSource } from '../lib/territorioTypes';
import { LimitePantalla, pantallaDiferida } from './diferida';

const ProductosOfrecidosPanel = pantallaDiferida(() =>
  import('../components/ProductosOfrecidosPanel').then((m) => ({ default: m.ProductosOfrecidosPanel })),
);

export interface PropsPantallaMas {
  nodoKey: string;
  comercioId: string | null;
}

export default function PantallaMas({ nodoKey, comercioId }: PropsPantallaMas) {
  return (
    <>
      <h1 className="sr-only">Más</h1>
      <MasIndice />
      <ShowcaseRecorridoPanel />
      <ServicioInformativoPanel dataSource={defaultDataSource} />
      <ComerciosPanel dataSource={defaultDataSource} comercioId={comercioId} />
      <CuidadosPanel />
      <LimitePantalla>
        <ProductosOfrecidosPanel dataSource={defaultDataSource} />
      </LimitePantalla>
      <ArtefactosRoot />
      <RelevamientoLecturaPanel nodoKey={nodoKey} />
    </>
  );
}
