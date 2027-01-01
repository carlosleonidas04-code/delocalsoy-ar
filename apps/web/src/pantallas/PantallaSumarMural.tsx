/** Sumar un mural que se vio en el lugar (WP-3.10, `#/murales/:clave/sumar`), y cómo está lo que uno sumó. */
import type { MuralesDelLugar, MuralSumado } from '@delocalsoy/contracts';
import { useEffect, useRef, useState } from 'react';
import { SeccionDeLectura } from '../components/datos/SeccionDeLectura';
import { TituloDePantalla } from '../components/datos/TituloDePantalla';
import { DondeEstaElMural } from '../components/murales/DondeEstaElMural';
import { Formulario, Marca } from '../components/murales/Formulario';
import { LeerUno, NO_ESTA_EL_LUGAR } from '../components/murales/LeerUno';
import { SubirFoto, type Subida } from '../components/murales/SubirFoto';
import { PantallaDelPortal } from '../components/portal/Piezas';
import { Campo } from '../components/titulares/CamposDeQuienVende';
import { ConMiCuenta } from '../components/titulares/ConMiCuenta';
import { useEnvio } from '../hooks/useEnvio';
import { useLectura } from '../hooks/useLectura';
import { useQuienEntra } from '../hooks/useQuienEntra';
import { claveDe, type LugarElegido } from '../lib/lugarElegido';
import * as M from '../lib/murales';
import { mandar } from '../lib/titulares';

const leer = (clave: string) => M.leerMurales(clave);
const leerSumados = () => M.leerSumados();

function OtraFoto({ de, alMandar }: { de: MuralSumado; alMandar: () => void }) {
  const [foto, setFoto] = useState<Subida[]>([]);
  const envio = useEnvio();
  return (
    <Formulario
      envio={envio}
      boton="Mandar esta foto"
      alMandar={async () => {
        if (foto.length === 0) return envio.falta('Sumá una foto del mural.');
        if ((await envio.enviar(() => mandar('POST', `${M.caminoDeUno(de.id)}/foto`, { foto_id: foto[0].id }))) !== null) alMandar();
      }}
    >
      <SubirFoto para="mural" boton="Sumar otra foto" subidas={foto} alCambiar={setFoto} />
    </Formulario>
  );
}

/** Solo con cuenta, y solo si sumó algo. */
export function LoQueSumaste({ vez }: { vez: number }) {
  const { revision, sinSesion, esVisitante } = useQuienEntra();
  const conCuenta = revision !== 'pendiente' && revision !== 'falla' && !sinSesion && !esVisitante;
  const lectura = useLectura(leerSumados, conCuenta ? String(vez) : null);
  const [otra, setOtra] = useState('');
  if (!conCuenta || lectura.estado === 'cargando' || lectura.datos?.length === 0) return null;
  return (
    <SeccionDeLectura
      id="murales-sumados"
      titulo="Lo que sumaste"
      lectura={lectura}
      vacio=""
      estaVacia={(d) => d.length === 0}
      lleno={(d) => (
        <>
          <p role="status">{otra}</p>
          <ul>
            {d.map((m) => (
              <li key={m.id}>
                <strong>{m.estado === 'publicado' ? <a href={M.hashDeMural(m.id)}>{M.nombreDe(m)}</a> : M.nombreDe(m)}</strong>
                <span>
                  {m.donde} · {m.lugar.nombre} · lo sumaste el {M.elDia(m.sumado_en)}
                </span>
                <span>{M.COMO_ESTA_EL_SUMADO[m.estado]}</span>
                {m.motivo !== null && <p className="titular-motivo">Motivo: {m.motivo}</p>}
                {m.estado === 'otra_foto' && (
                  <OtraFoto
                    de={m}
                    alMandar={() => {
                      setOtra('✓ La recibimos. La mira una persona de la moderación.');
                      lectura.reintentar();
                    }}
                  />
                )}
              </li>
            ))}
          </ul>
        </>
      )}
    />
  );
}

interface PropsSumar {
  datos: MuralesDelLugar;
  onElegirLugar?: () => void;
}

/** Lo escrito queda al cambiar de lugar: el formulario no se desarma. */
function Escrito({ datos: { lugar, centro, departamento }, onElegirLugar, alVolver, alMandar }: PropsSumar & { alVolver: () => void; alMandar: () => void }) {
  const [d, setD] = useState(M.DONDE_VACIO);
  const [foto, setFoto] = useState<Subida | null>(null);
  const [artista, setArtista] = useState('');
  const [seVe, setSeVe] = useState(false);
  const envio = useEnvio();
  const enOtroLugar = useRef(lugar.clave);
  useEffect(() => {
    if (enOtroLugar.current === lugar.clave) return;
    enOtroLugar.current = lugar.clave;
    // El punto era del lugar de antes.
    setD((antes) => ({ ...antes, lat: '', lng: '' }));
  }, [lugar.clave]);
  const mandarlo = async () => {
    const falta = M.faltaEnDonde(d, foto?.id ?? null) ?? (seVe ? null : 'Marcá que se ve desde la calle o desde un lugar público. Lo que está adentro de una casa no se suma.');
    if (falta !== null) return envio.falta(falta);
    const punto = M.puntoDe(d);
    const r = await envio.enviar(() =>
      mandar('POST', M.RUTA_DE_MURALES, {
        lugar: lugar.clave,
        donde: d.donde.trim(),
        ...(punto === null ? {} : { punto }),
        nombre: d.nombre.trim(),
        artista: artista.trim(),
        foto_id: foto!.id,
        se_ve_desde_la_calle: true,
      }),
    );
    if (r !== null) alMandar();
  };
  return (
    <>
      <TituloDePantalla key="escribir" nivel={2}>Un mural que viste</TituloDePantalla>
      <p>Lo mira una persona antes de que se vea.</p>
      <p>
        Dónde: <strong>{lugar.nombre}</strong>{' '}
        {onElegirLugar !== undefined && (
          <button type="button" className="datos-boton" onClick={onElegirLugar}>
            Cambiar
          </button>
        )}
      </p>
      <Formulario envio={envio} boton="Mandar" alMandar={() => void mandarlo()} alVolver={alVolver}>
        <DondeEstaElMural
          id="sumar-mural"
          departamento={departamento}
          lugar={lugar.clave}
          centro={centro}
          escrito={d}
          alCambiar={(c) => setD((antes) => ({ ...antes, ...c }))}
          foto={foto}
          alFoto={setFoto}
          mal={envio.fallo !== null && d.donde.trim().length < 3}
          boton="Sumar una foto"
        />
        <Campo id="sumar-mural-artista" titulo="¿Sabés quién lo pintó? (opcional)" ayuda="Su nombre artístico, si lo firma. Sin teléfonos ni redes." valor={artista} alCambiar={setArtista} mal={false} largo={80} />
        <Marca valor={seVe} alCambiar={setSeVe}>
          Se ve desde la calle o desde un lugar público
        </Marca>
      </Formulario>
    </>
  );
}

export function Sumar(props: PropsSumar) {
  const { lugar } = props.datos;
  const [paso, setPaso] = useState<'pregunta' | 'escribir' | 'listo'>('pregunta');
  const [vez, setVez] = useState(0);
  return (
    <PantallaDelPortal titulo="Sumar un mural" vuelve={{ a: M.hashDeMurales(lugar.clave), texto: 'Murales y arte' }}>
      <p>Algo pintado en una pared del lugar.</p>
      {paso === 'pregunta' && (
        <>
          <h2>¿Lo pintaste vos?</h2>
          <p>Si es tuyo, lo reclamás y elegís qué se muestra. Si lo viste en el barrio, lo sumás y se ve sin foto hasta que aparezca su artista.</p>
          <div className="lugar-acciones">
            <a className="datos-boton" href={M.hashDeEsMiMural(lugar.clave)}>
              Sí, lo pinté yo
            </a>
            <button type="button" className="datos-boton" onClick={() => setPaso('escribir')}>
              No, lo vi en el barrio
            </button>
          </div>
          <LoQueSumaste vez={vez} />
        </>
      )}
      {paso === 'escribir' && (
        <ConMiCuenta para="Ingresá para sumar un mural. Tu nombre no se muestra." volver={M.hashDeMurales(lugar.clave)} visitante="Con la cuenta de visitante solo se puede mirar.">
          <Escrito {...props} alVolver={() => setPaso('pregunta')} alMandar={() => setPaso('listo')} />
        </ConMiCuenta>
      )}
      {paso === 'listo' && (
        <>
          <TituloDePantalla key="listo" nivel={2}>✓ Lo recibimos.</TituloDePantalla>
          <p>Lo mira una persona de la moderación. Si está bien, aparece en la lista sin foto, como «Espera a su artista».</p>
          <p>Si sabés quién lo pintó, contale que puede reclamarlo acá. Así elige si se ve la foto y si recibe aportes.</p>
          <div className="lugar-acciones">
            <a className="datos-boton" href={M.hashDeMurales(lugar.clave)}>
              Volver a murales
            </a>
            <button
              type="button"
              className="datos-boton"
              onClick={() => {
                setVez((v) => v + 1);
                setPaso('pregunta');
              }}
            >
              Ver cómo está lo que sumaste
            </button>
          </div>
        </>
      )}
    </PantallaDelPortal>
  );
}

/** Al elegir otro lugar en la hoja, la dirección lo sigue. */
function useSeguirElLugar(elegido: LugarElegido | null, hash: (clave: string) => string) {
  const ahora = elegido === null ? null : claveDe(elegido);
  const antes = useRef(ahora);
  useEffect(() => {
    if (ahora === antes.current) return;
    antes.current = ahora;
    if (ahora !== null) window.location.replace(hash(ahora));
  }, [ahora, hash]);
}

export default function PantallaSumarMural({ clave, elegido, onElegirLugar }: { clave: string; elegido: LugarElegido | null; onElegirLugar?: () => void }) {
  useSeguirElLugar(elegido, M.hashDeSumarMural);
  // El de antes sigue a la vista mientras llega el nuevo: así no se pierde lo escrito.
  const [primera] = useState(clave);
  const otra = useLectura(leer, clave === primera ? null : clave);
  const [nuevo, setNuevo] = useState<MuralesDelLugar | null>(null);
  useEffect(() => {
    if (otra.datos !== null) setNuevo(otra.datos);
  }, [otra.datos]);
  return (
    <LeerUno leer={leer} clave={primera} espera="Un momento…" noEsta={NO_ESTA_EL_LUGAR}>
      {(datos) => <Sumar datos={clave === primera ? datos : (nuevo ?? datos)} onElegirLugar={onElegirLugar} />}
    </LeerUno>
  );
}
