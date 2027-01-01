/** Dónde está un mural y su foto: lo piden «Sumar un mural» y «Es mi mural» (WP-3.10). */
import { useEffect, useRef, useState, type ComponentType } from 'react';
import type { DondeEscrito } from '../../lib/murales';
import type { PropsMapaPunto } from '../artefactos/MapaPunto';
import { Campo } from '../titulares/CamposDeQuienVende';
import { SubirFoto, type Subida } from './SubirFoto';

/** El mapa se pide recién si alguien lo abre, y si no llega se sigue sin el punto. */
function Marcar({ departamento, lugar, centro, escrito, alCambiar }: { departamento: string; lugar: string; centro: { lat: number; lng: number } | null; escrito: DondeEscrito; alCambiar: (c: Partial<DondeEscrito>) => void }) {
  const [abierto, setAbierto] = useState(false);
  const [caido, setCaido] = useState(false);
  const [Mapa, setMapa] = useState<ComponentType<PropsMapaPunto> | null>(null);
  const vivo = useRef(true);
  useEffect(() => {
    vivo.current = true;
    return () => {
      vivo.current = false;
    };
  }, []);
  const abrir = () => {
    setAbierto(true);
    setCaido(false);
    import('../artefactos/MapaPunto').then(
      (m) => vivo.current && setMapa(() => m.MapaPunto),
      () => vivo.current && setCaido(true),
    );
  };
  return (
    <div className="mural-mapa">
      <p className="datos-nota">Si lo marcás en el mapa (opcional), quien lo busca llega más fácil.</p>
      {!abierto && (
        <button type="button" className="datos-boton" onClick={abrir}>
          Marcarlo en el mapa
        </button>
      )}
      {abierto && caido && <p role="status">No pudimos mostrar el mapa. Podés mandarlo igual, sin el punto.</p>}
      {abierto && !caido && Mapa === null && <p role="status">Cargando el mapa…</p>}
      {abierto && !caido && Mapa !== null && (
        <Mapa key={lugar} departamento={departamento} centro={centro} lat={escrito.lat} lng={escrito.lng} alMover={(lat, lng) => alCambiar({ lat, lng })} alCaer={() => setCaido(true)} />
      )}
      {escrito.lat !== '' && (
        <p role="status">
          ✓ Marcado en el mapa.{' '}
          <button type="button" className="datos-boton" onClick={() => alCambiar({ lat: '', lng: '' })}>
            Sacar la marca
          </button>
        </p>
      )}
    </div>
  );
}

export function DondeEstaElMural({
  id,
  departamento,
  lugar,
  centro,
  escrito,
  alCambiar,
  foto,
  alFoto,
  mal,
  boton,
}: {
  id: string;
  departamento: string;
  lugar: string;
  centro: { lat: number; lng: number } | null;
  escrito: DondeEscrito;
  alCambiar: (c: Partial<DondeEscrito>) => void;
  foto: Subida | null;
  alFoto: (f: Subida | null) => void;
  mal: boolean;
  boton: string;
}) {
  return (
    <>
      <Campo id={`${id}-donde`} titulo="¿En qué calle o esquina?" ayuda="La esquina o la cuadra alcanza. Sin números de casa." valor={escrito.donde} alCambiar={(donde) => alCambiar({ donde })} mal={mal} largo={120} />
      <Marcar departamento={departamento} lugar={lugar} centro={centro} escrito={escrito} alCambiar={alCambiar} />
      <h3>Una foto</h3>
      <p className="datos-nota">Sin personas que pasan, sin patentes y sin números de casa. No se publica: la ven la moderación y su artista, si aparece.</p>
      <SubirFoto para="mural" boton={boton} subidas={foto === null ? [] : [foto]} alCambiar={([f]) => alFoto(f ?? null)} />
      <Campo id={`${id}-nombre`} titulo="¿Tiene nombre? (opcional)" ayuda="Si no sabés, dejalo vacío." valor={escrito.nombre} alCambiar={(nombre) => alCambiar({ nombre })} mal={false} largo={80} />
    </>
  );
}
