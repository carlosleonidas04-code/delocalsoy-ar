/**
 * Más: índice (F6), recorrido (VIG-007), servicio informativo (NC-R5 #142),
 * comercios (MK-1 #243), cuidados, productos ofrecidos, artefactos por rol
 * (#268), relevamiento en lectura (REF-R10a #670) y Apariencia (CA-R1 #799).
 * WP-2.2: salió de App.tsx, mismo orden. Pide <SesionProvider> arriba.
 */
import { AparienciaPanel } from '../components/AparienciaPanel';
import { ArtefactosRoot } from '../components/artefactos/ArtefactosRoot';
import { ComerciosPanel } from '../components/ComerciosPanel';
import { CuidadosPanel } from '../components/CuidadosPanel';
import { MasIndice } from '../components/MasIndice';
import { RelevamientoLecturaPanel } from '../components/relevamiento/RelevamientoLecturaPanel';
import { ServicioInformativoPanel } from '../components/ServicioInformativoPanel';
import { ShowcaseRecorridoPanel } from '../components/ShowcaseRecorridoPanel';
import type { ComponentProps } from 'react';
import { defaultDataSource } from '../lib/territorioTypes';
import { LimitePantalla, pantallaDiferida } from './diferida';

const ProductosOfrecidosPanel = pantallaDiferida(() =>
  import('../components/ProductosOfrecidosPanel').then((m) => ({ default: m.ProductosOfrecidosPanel })),
);

export interface PropsPantallaMas extends ComponentProps<typeof AparienciaPanel> {
  nodoKey: string;
  comercioId: string | null;
}

export default function PantallaMas({ nodoKey, comercioId, temaActivo, onElegirTema }: PropsPantallaMas) {
  return (
    <>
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
      <AparienciaPanel temaActivo={temaActivo} onElegirTema={onElegirTema} />
    </>
  );
}
