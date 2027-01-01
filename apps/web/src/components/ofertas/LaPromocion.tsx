import { fecha, type PromocionALaVista } from '../../lib/promociones';
import { precio } from '../../lib/ofertasFrenadas';
import { hashQuienVende } from '../../lib/titulares';

/**
 * La promoción de una oferta, como la lee cualquiera: el precio de antes, hasta
 * cuándo, quién la pone y la frase de la resolución 446/2025, artículo 1.
 */
export function LaPromocion({ p, comercio, base = '' }: { p: PromocionALaVista; comercio: { id: string | null; titulo: string | null }; /** Desde otra página, dónde está la principal. */ base?: string }) {
  return (
    <div className="oferta-promocion">
      <p>
        {p.forma === 'precio' ? (
          <>
            Antes <s>{precio(p.precio_antes_centavos)}</s>
          </>
        ) : (
          <strong>
            Llevás {p.lleva} y pagás {p.paga}
          </strong>
        )}
        {' · hasta el '}
        {fecha(p.hasta)}
      </p>
      <p>
        La promoción la pone {comercio.titulo ?? 'el comercio'}, del {fecha(p.desde)} al {fecha(p.hasta)}
        {p.limite === null ? '' : `, ${p.limite}`}.
      </p>
      {comercio.id !== null && (
        <p>
          PARA MÁS INFORMACIÓN O LIMITACIONES APLICABLES CONSULTE EN <a href={base + hashQuienVende(comercio.id)}>LOS DATOS DE QUIEN VENDE</a>.
        </p>
      )}
    </div>
  );
}
