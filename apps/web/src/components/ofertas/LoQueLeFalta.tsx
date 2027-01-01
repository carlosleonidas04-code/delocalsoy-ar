/** Lo que le falta al comercio para publicar, con dónde se resuelve. */
import type { FaltaParaRecibirPedidos } from '@delocalsoy/contracts';
import { FALTA_EN_PALABRAS } from '../../lib/titulares';

export const LoQueLeFalta = ({ falta, comercioId }: { falta: readonly FaltaParaRecibirPedidos[]; comercioId: string }) => (
  <ul>
    {falta.map((clave) => {
      const { texto, enlace, ir } = FALTA_EN_PALABRAS[clave] ?? { texto: 'Algo que todavía no sabemos nombrar.' };
      return (
        <li key={clave}>
          {texto} {enlace !== undefined && <a className="datos-enlace" href={enlace(comercioId)}>{ir}</a>}
        </li>
      );
    })}
  </ul>
);
