/** «Dónde vivís» de Mi cuenta (WP-2.9): la zona que declara la persona y cómo cambiarla. */
import { useRef, useState } from 'react';
import { causaDeCuenta, nombreDeZona } from '../../lib/cuentaEnPalabras';
import type { Lugar, LugarElegido } from '../../lib/lugarElegido';
import { FallaEnPalabras, type CausaFalla } from '../FallaEnPalabras';
import { SelectorLugar } from '../SelectorLugar';
import { clienteCuenta } from './clienteCuenta';

export interface PropsDondeVivis {
  esVisitante: boolean;
  tieneZona: boolean;
  /** null si no hay zona o si todavía no se sabe su nombre. */
  zona: Lugar | null;
  /** Lo que se dice cuando hay zona y falta el nombre. */
  sinNombre: string;
  /** Vuelve a pedir la cuenta: la zona nueva ya está guardada. */
  alDeclarar: () => Promise<void>;
  alVencerse: () => void;
}

export function DondeVivis({ esVisitante, tieneZona, zona, sinNombre, alDeclarar, alVencerse }: PropsDondeVivis) {
  const [eligiendo, setEligiendo] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [listo, setListo] = useState(false);
  const [falla, setFalla] = useState<{ causa: CausaFalla; de: LugarElegido } | null>(null);
  const boton = useRef<HTMLButtonElement>(null);

  const declarar = async (elegido: LugarElegido) => {
    if (elegido.lugar === null) return;
    setFalla(null);
    setListo(false);
    setGuardando(true);
    try {
      await clienteCuenta.declararResidencia(elegido.lugar.clave);
      await alDeclarar().catch(() => undefined);
      setListo(true);
    } catch (error) {
      setFalla({ causa: causaDeCuenta(error), de: elegido });
    } finally {
      setGuardando(false);
    }
  };

  return (
    <section className="datos-seccion" aria-labelledby="cuenta-zona">
      <h2 id="cuenta-zona">Dónde vivís</h2>
      {esVisitante ? (
        <p>Tu cuenta de visitante solo puede mirar.</p>
      ) : (
        <>
          <p>{!tieneZona ? 'Todavía no declaraste dónde vivís.' : zona === null ? sinNombre : nombreDeZona(zona)}</p>
          <button
            ref={boton}
            type="button"
            className="datos-boton"
            aria-disabled={guardando}
            onClick={() => !guardando && setEligiendo(true)}
          >
            {guardando ? 'Guardando…' : tieneZona ? 'Cambiar mi zona' : 'Declarar mi zona'}
          </button>
          <p role="status">{listo && '✓ Listo. Tu zona quedó declarada.'}</p>
          {falla?.causa === 'demasiadosPedidos' && (
            <p role="alert">Cambiaste tu zona muchas veces seguidas. Esperá un rato y probá de nuevo.</p>
          )}
          {falla !== null && falla.causa !== 'demasiadosPedidos' && (
            <FallaEnPalabras
              causa={falla.causa}
              onReintentar={() => {
                boton.current?.focus();
                void declarar(falla.de);
              }}
              onIngresar={alVencerse}
            />
          )}
          <p className="datos-nota">La zona la declarás vos. No es tu domicilio y nadie la verifica.</p>
          {eligiendo && (
            <SelectorLugar
              soloZona
              elegido={zona === null ? null : { departamento: zona.departamento, lugar: zona }}
              onElegir={(elegido) => void declarar(elegido)}
              onCerrar={() => {
                setEligiendo(false);
                boton.current?.focus();
              }}
            />
          )}
        </>
      )}
    </section>
  );
}
