/** Apagar los mensajes de los vecinos, o volver a prenderlos (5.13, parte D). */
import { useState } from 'react';
import { porQueNoSeBloqueo } from '../../lib/bloqueos';
import { mandar } from '../../lib/titulares';
import { NoSeGuardo } from './ConMiCuenta';

export function RecibirMensajes({ comercioId, titulo, recibia }: { comercioId: string; titulo: string; recibia: boolean }) {
  const [recibe, setRecibe] = useState(recibia);
  const [guardando, setGuardando] = useState(false);
  const [cambio, setCambio] = useState(false);
  const [fallo, setFallo] = useState<{ texto: string; vencida: boolean } | null>(null);
  const cambiar = async () => {
    setFallo(null);
    setCambio(false);
    setGuardando(true);
    const r = await mandar<{ recibe: boolean }>('PATCH', `/api/comercios/${encodeURIComponent(comercioId)}/recibe-mensajes`, { recibe: !recibe });
    setGuardando(false);
    if (r.ok) {
      setRecibe(r.datos.recibe);
      setCambio(true);
    } else setFallo({ texto: porQueNoSeBloqueo(r), vencida: r.estado === 401 });
  };
  return (
    <>
      <div>
        <p role="status" className="vitrina-comercios__nota">
          {cambio && '✓ '}
          {recibe ? 'Los vecinos te pueden escribir.' : 'Por ahora no recibís mensajes. Los que ya te mandaron siguen acá.'}
        </p>
        <button type="submit" className="vitrina-comercios__boton" aria-disabled={guardando} onClick={() => !guardando && void cambiar()}>
          {guardando ? 'Guardando…' : recibe ? 'Dejar de recibir mensajes' : 'Volver a recibir mensajes'}
          <span className="sr-only"> en {titulo}</span>
        </button>
      </div>
      {fallo !== null && <NoSeGuardo key={fallo.texto} {...fallo} alIngresar={() => setFallo(null)} />}
    </>
  );
}
