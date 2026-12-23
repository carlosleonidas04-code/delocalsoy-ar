/** Inicio como puerta del nodo (REF-R6 #639, OP-R1 #724). */
import { InicioNodoPanel } from '../components/InicioNodoPanel';
import { InicioQueEs } from '../components/InicioQueEs';
import type { Territorio } from '../lib/territorioTypes';

export default function PantallaInicio({ nodoKey, territorios }: { nodoKey: string; territorios: Territorio[] }) {
  return (
    <>
      <InicioQueEs />
      <InicioNodoPanel nodoKey={nodoKey} nodo={territorios.find((t) => t.key === nodoKey) ?? null} />
    </>
  );
}
