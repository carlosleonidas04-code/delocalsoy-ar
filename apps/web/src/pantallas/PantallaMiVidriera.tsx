/**
 * Mi vidriera (5.8, parte E): qué se ve primero en la propia ficha. Hasta tres
 * ofertas de las que ya se ven, el toldo y una frase que dura 7 días.
 */
import { VIDRIERA } from '@delocalsoy/contracts';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useSesion } from '../components/artefactos/SesionProvider';
import '../components/datos/datos.css';
import { SeccionDeLectura } from '../components/datos/SeccionDeLectura';
import { TituloDePantalla } from '../components/datos/TituloDePantalla';
import '../components/gestion/gestion.css';
import '../components/ofertas/ofertas.css';
import { UnaDeVarias, Varias } from '../components/ofertas/Preguntas';
import { ElToldo, LaFrase } from '../components/ofertas/Vidriera';
import { Campo } from '../components/titulares/CamposDeQuienVende';
import { ConMiCuenta, NoSeGuardo } from '../components/titulares/ConMiCuenta';
import { useLectura } from '../hooks/useLectura';
import { hashResumen } from '../lib/comercioPropio';
import { fechaCorta } from '../lib/fechas';
import { hashMisOfertas, hashNuevaOferta } from '../lib/misOfertas';
import { hashDeComercio } from '../lib/navegacionIA';
import { hashPromociones } from '../lib/promociones';
import { MI_COMERCIO, hashEsMio } from '../lib/titulares';
import { ENTRAN_TRES, OPCIONES_DE_TOLDO, guardarVidriera, leerMiVidriera, porQueNoLaVidriera, type MiVidriera, type MiVidrieraLeida, type Toldo, type VidrieraEscrita } from '../lib/vidriera';

const escritaDe = (v: MiVidriera): VidrieraEscrita => ({ destacadas: v.destacadas, toldo: v.toldo, frase: v.frase ?? '' });

function Armar({ id, titulo, leida }: { id: string; titulo: string; leida: MiVidriera }) {
  const [guardada, setGuardada] = useState(leida);
  const [escrita, setEscrita] = useState(() => escritaDe(leida));
  const [sobra, setSobra] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [hecho, setHecho] = useState('');
  const [fallo, setFallo] = useState<{ texto: string; vencida: boolean } | null>(null);
  const aviso = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (hecho !== '') aviso.current?.focus();
  }, [hecho]);

  const escribir = (c: Partial<VidrieraEscrita>) => {
    setHecho('');
    setFallo(null);
    setSobra(false);
    setEscrita({ ...escrita, ...c });
  };
  const elegir = (ids: string[]) => {
    if (ids.length <= VIDRIERA.destacadas) escribir({ destacadas: ids });
    else setSobra(true);
  };
  const guardar = async (e: FormEvent) => {
    e.preventDefault();
    if (guardando) return;
    setFallo(null);
    setHecho('');
    setGuardando(true);
    const r = await guardarVidriera(id, escrita);
    setGuardando(false);
    if (!r.ok) {
      setFallo({ texto: porQueNoLaVidriera(r), vencida: r.estado === 401 });
      return;
    }
    setGuardada(r.datos);
    setEscrita(escritaDe(r.datos));
    setHecho('✓ Guardada. Ya la ven los vecinos.');
  };

  const { para_elegir, en_revision, frase_oculta, frase_hasta } = guardada;
  const elegidas = escrita.destacadas.flatMap((x) => para_elegir.find((o) => o.id === x) ?? []);
  const verFicha = hashDeComercio(id);
  return (
    <>
      <p ref={aviso} role="status" tabIndex={-1}>
        {hecho}
      </p>
      <p>Así la ven los vecinos en tu ficha.</p>
      <div className="vidriera-muestra">
        <ElToldo color={escrita.toldo}>
          <strong>{titulo}</strong>
        </ElToldo>
        {escrita.frase.trim() !== '' && !frase_oculta && <LaFrase frase={escrita.frase.trim()} />}
        {elegidas.length > 0 && <p>{elegidas.map((o) => o.nombre).join(' · ')}</p>}
      </div>
      <form className="gestion-paso" onSubmit={(e) => void guardar(e)} noValidate>
        {para_elegir.length === 0 ? (
          <p>
            Todavía no tenés ofertas a la vista para elegir. <a href={hashNuevaOferta(id)}>Cargar una oferta</a>
          </p>
        ) : (
          <Varias
            id="mi-vidriera-ofertas"
            titulo="Qué se ve en la vidriera (hasta 3)"
            ayuda="Solo aparecen las que ya ven los vecinos. Salen en el orden en que las marcás."
            mal={sobra}
            opciones={para_elegir.map((o) => [o.id, o.nombre] as const)}
            valores={escrita.destacadas}
            alCambiar={elegir}
          />
        )}
        {sobra && (
          <div className="gestion-falla" role="alert">
            <p>{ENTRAN_TRES}</p>
          </div>
        )}
        <UnaDeVarias id="mi-vidriera-toldo" titulo="Color del toldo" mal={false} opciones={OPCIONES_DE_TOLDO} valor={escrita.toldo} alElegir={(t) => escribir({ toldo: t as Toldo })} />
        {en_revision ? (
          <p>La moderación está mirando lo que dice tu comercio. Mientras tanto la frase {frase_oculta ? 'no se ve ni se puede cambiar' : 'no se puede cambiar'}.</p>
        ) : (
          <Campo
            id="mi-vidriera-frase"
            titulo="Frase de la semana"
            ayuda={`${escrita.frase.length} de ${VIDRIERA.frase_letras} letras. Se saca sola a los ${VIDRIERA.frase_dias} días. Sin teléfonos.${frase_hasta === null ? '' : ` La de ahora se ve hasta el ${fechaCorta(frase_hasta) ?? 'día que vence'}.`}`}
            valor={escrita.frase}
            alCambiar={(frase) => escribir({ frase })}
            mal={false}
            largo={VIDRIERA.frase_letras}
          />
        )}
        <div className="gestion-botones">
          <button type="submit" className="datos-boton gestion-principal" aria-disabled={guardando}>
            {guardando ? 'Guardando…' : 'Guardar mi vidriera'}
          </button>
        </div>
      </form>
      {fallo !== null && <NoSeGuardo key={fallo.texto} {...fallo} alIngresar={() => setFallo(null)} />}
      <p className="datos-nota">Esto cambia solo tu ficha. En las listas del lugar, tu comercio queda donde estaba.</p>
      <p>
        <a className="datos-enlace" href={hashMisOfertas(id)}>
          Mis ofertas
        </a>
      </p>
      <p>
        <a className="datos-enlace" href={hashPromociones(id)}>
          Poner una promoción
        </a>
      </p>
      {verFicha !== null && (
        <p>
          <a className="datos-enlace" href={verFicha}>
            Ver la ficha como la ven los vecinos
          </a>
        </p>
      )}
    </>
  );
}

function Vidriera({ comercioId }: { comercioId: string }) {
  const lectura = useLectura(leerMiVidriera, comercioId);
  const { refrescar } = useSesion();
  const mio = lectura.datos?.mio ?? null;
  return (
    <SeccionDeLectura<MiVidrieraLeida>
      id="mi-vidriera-comercio"
      titulo={mio?.titulo ?? 'Tu comercio'}
      lectura={lectura}
      alVencerse={() => void refrescar().catch(() => lectura.reintentar())}
      espera="Cargando tu vidriera…"
      vacio="Este comercio no está entre los tuyos."
      estaVacia={(d) => d.mio === null}
      lleno={({ mio: c, vidriera }) =>
        vidriera === null ? (
          <>
            <p>Primero hay que comprobar que sos titular. Después armás la vidriera desde acá.</p>
            <p>
              <a className="datos-enlace" href={MI_COMERCIO}>
                Ver cómo va en Mi comercio
              </a>
            </p>
          </>
        ) : (
          <Armar id={comercioId} titulo={c!.titulo} leida={vidriera} />
        )
      }
    >
      {lectura.estado === 'listo' && mio === null && (
        <p>
          <a className="datos-enlace" href={hashEsMio(comercioId)}>
            Es mi comercio
          </a>
        </p>
      )}
    </SeccionDeLectura>
  );
}

export default function PantallaMiVidriera({ comercioId }: { comercioId: string }) {
  return (
    <div className="card pantalla-datos">
      <p>
        <a className="datos-enlace" href={hashResumen(comercioId)}>
          Mi comercio
        </a>
      </p>
      <TituloDePantalla>Mi vidriera</TituloDePantalla>
      <ConMiCuenta para="Para armar tu vidriera necesitás ingresar." volver={MI_COMERCIO}>
        <Vidriera comercioId={comercioId} />
      </ConMiCuenta>
    </div>
  );
}
