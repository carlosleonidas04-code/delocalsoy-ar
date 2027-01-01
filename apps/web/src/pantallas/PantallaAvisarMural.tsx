/** Avisar que algo está mal con un mural (WP-3.10, `#/mural/:id/avisar`), con o sin cuenta. */
import { QUE_TIENE_UN_MURAL, type FichaDeMural, type QueTieneUnMural } from '@delocalsoy/contracts';
import { useState } from 'react';
import { TituloDePantalla } from '../components/datos/TituloDePantalla';
import { Elegir, Formulario, Parrafo } from '../components/murales/Formulario';
import { LeerUno, NO_ESTA_EL_MURAL } from '../components/murales/LeerUno';
import { PantallaDelPortal } from '../components/portal/Piezas';
import { useEnvio } from '../hooks/useEnvio';
import { useQuienEntra } from '../hooks/useQuienEntra';
import { conPermiso, largoDelMotivo, MINIMO_DEL_MOTIVO } from '../lib/gestion';
import * as M from '../lib/murales';
import { mandar, type Respuesta } from '../lib/titulares';

const leer = (id: string) => M.leerMural(id);

/** Lo usan la ficha y el artista, por un mensaje que le mandaron. */
export function QueTiene({
  cuales,
  mandarlo,
  alMandar,
  alVolver,
}: {
  cuales: readonly QueTieneUnMural[];
  mandarlo: (cuerpo: object) => Promise<Respuesta>;
  alMandar: () => void;
  alVolver?: () => void;
}) {
  const [que, setQue] = useState<QueTieneUnMural | null>(null);
  const [detalle, setDetalle] = useState('');
  const envio = useEnvio();
  return (
    <Formulario
      envio={envio}
      boton="Enviar el aviso"
      alVolver={alVolver}
      alMandar={async () => {
        if (que === null) return envio.falta('Elegí qué tiene de malo.');
        if (que === 'otra' && largoDelMotivo(detalle) < MINIMO_DEL_MOTIVO) return envio.falta(`Contá qué pasa, con al menos ${MINIMO_DEL_MOTIVO} letras.`);
        if ((await envio.enviar(() => mandarlo({ que_tiene: que, ...(detalle.trim() === '' ? {} : { detalle: detalle.trim() }) }))) !== null) alMandar();
      }}
      pie={<p className="datos-nota">No se muestra quién avisó.</p>}
    >
      <Elegir nombre="mural-que" titulo="¿Qué tiene de malo?" opciones={cuales.map((c) => [c, QUE_TIENE_UN_MURAL[c]] as const)} valor={que} alElegir={setQue} />
      <Parrafo
        id="mural-detalle"
        titulo={`Contá un poco más${que === 'otra' ? '' : ' (opcional)'}`}
        ayuda="Sin teléfonos, correos ni nombres de personas."
        valor={detalle}
        alCambiar={setDetalle}
      />
    </Formulario>
  );
}

export function Avisar({ mural: m }: { mural: FichaDeMural }) {
  const { revision, sinSesion, esVisitante } = useQuienEntra();
  const conCuenta = !sinSesion && !esVisitante;
  const [mandado, setMandado] = useState(false);
  return (
    <PantallaDelPortal titulo="Avisar que algo está mal" vuelve={{ a: M.hashDeMural(m.id), texto: M.nombreDe(m) }}>
      {mandado ? (
        <>
          <TituloDePantalla key="listo" nivel={2}>✓ Recibimos tu aviso.</TituloDePantalla>
          <p>Lo mira una persona de la moderación. Nada se saca solo por juntar avisos.</p>
          <a className="datos-boton" href={M.hashDeMural(m.id)}>
            Volver al mural
          </a>
        </>
      ) : (
        <>
          <p>
            Sobre <strong>{M.nombreDe(m)}</strong>, en {m.donde}. Podés avisar sin cuenta.
          </p>
          {revision !== 'pendiente' && (
            <QueTiene
              cuales={Object.keys(QUE_TIENE_UN_MURAL) as QueTieneUnMural[]}
              mandarlo={(cuerpo) => mandar('POST', `${M.caminoDeUno(m.id)}/avisos`, cuerpo, undefined, conCuenta ? conPermiso : () => ({}))}
              alMandar={() => setMandado(true)}
            />
          )}
        </>
      )}
    </PantallaDelPortal>
  );
}

export default function PantallaAvisarMural({ id }: { id: string }) {
  return (
    <LeerUno leer={leer} clave={id} espera="Cargando el mural…" noEsta={NO_ESTA_EL_MURAL}>
      {(m) => <Avisar mural={m} />}
    </LeerUno>
  );
}
