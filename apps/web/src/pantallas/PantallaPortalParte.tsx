/**
 * Cada parte del Portal (WP-3.7, `#/portal/…`). Obras, pedidos y
 * prácticas muestran el tablero de antes hasta que llegue su paquete (4.4, 4.3
 * y 5.23): nada de lo que se veía se pierde.
 */
import type { ReactNode } from 'react';
import { CorredoresPanel } from '../components/CorredoresPanel';
import { InfraestructuraMovilidadPanel } from '../components/InfraestructuraMovilidadPanel';
import { PedidosDPVPanel } from '../components/PedidosDPVPanel';
import { PpsPanel } from '../components/PpsPanel';
import { Avisos, UnAviso } from '../components/portal/Avisos';
import { Patrimonio, UnLugar } from '../components/portal/Patrimonio';
import { A_TABLEROS, PantallaDelPortal } from '../components/portal/Piezas';
import { Salud, Sismos } from '../components/portal/SaludYSismos';
import { QueCubre, Tableros, Transparencia } from '../components/portal/TextosFijos';
import type { ParteDelPortal } from '../lib/portal';

export interface PropsPortalParte {
  parte: ParteDelPortal;
  /** El aviso que nombra la dirección. */
  avisoId: string | null;
  /** El lugar con ficha patrimonial que nombra «#lugar/:id». */
  lugarId: string | null;
  departamento: string | null;
}

export default function PantallaPortalParte({ parte, avisoId, lugarId, departamento }: PropsPortalParte) {
  const partes: Record<ParteDelPortal, () => ReactNode> = {
    cubre: () => <QueCubre />,
    tableros: () => <Tableros departamento={departamento} />,
    avisos: () => (avisoId === null ? <Avisos /> : <UnAviso key={avisoId} id={avisoId} />),
    salud: () => <Salud departamento={departamento} />,
    sismos: () => <Sismos />,
    transparencia: () => <Transparencia departamento={departamento} />,
    patrimonio: () => (lugarId === null ? <Patrimonio /> : <UnLugar key={lugarId} id={lugarId} />),
    obras: () => (
      <PantallaDelPortal titulo="Obras y movilidad" vuelve={A_TABLEROS}>
        <p>Contamos lo que hay. Una obra anunciada no es una obra hecha.</p>
        <InfraestructuraMovilidadPanel />
        <h2>Por dónde se mueve la gente en Capital</h2>
        <p>Es una propuesta de diseño, no una red oficial. Cada parte dice si es una hipótesis o un dato oficial.</p>
        <CorredoresPanel />
      </PantallaDelPortal>
    ),
    pedidos: () => (
      <PantallaDelPortal titulo="Pedidos a organismos" vuelve={A_TABLEROS}>
        <PedidosDPVPanel />
      </PantallaDelPortal>
    ),
    practicas: () => (
      <PantallaDelPortal titulo="Prácticas universitarias" vuelve={A_TABLEROS}>
        <p>Proyectos de estudiantes y en qué estado están. Del más nuevo al más viejo: mostramos el estado, no una nota.</p>
        <PpsPanel />
      </PantallaDelPortal>
    ),
  };
  return <div key={parte}>{partes[parte]()}</div>;
}
