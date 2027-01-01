/** Es mi mural (WP-3.10): quien lo pintó lo reclama y elige qué se muestra. Nada se ve sin su sí. */
import { PRUEBAS, PRUEBAS_MAXIMAS, type MuralesDelLugar, type PruebaDeMural } from '@delocalsoy/contracts';
import { useState } from 'react';
import { TituloDePantalla } from '../components/datos/TituloDePantalla';
import { DondeEstaElMural } from '../components/murales/DondeEstaElMural';
import { Elegir, Formulario, Marca, Parrafo } from '../components/murales/Formulario';
import { LeerUno, NO_ESTA_EL_MURAL } from '../components/murales/LeerUno';
import { SubirFoto, type Subida } from '../components/murales/SubirFoto';
import { PantallaDelPortal } from '../components/portal/Piezas';
import { Campo } from '../components/titulares/CamposDeQuienVende';
import { ConMiCuenta } from '../components/titulares/ConMiCuenta';
import { PedirCodigo } from '../components/titulares/PedirCodigo';
import { useEnvio } from '../hooks/useEnvio';
import { useLectura } from '../hooks/useLectura';
import * as M from '../lib/murales';
import { leerMisComercios, mandar, type Respuesta } from '../lib/titulares';

const NUEVO = '(nuevo)';
type Datos = MuralesDelLugar & { elegido: string | null };
const leer = async (clave: string): Promise<Datos | null> => {
  const [de, cual] = [clave.slice(0, 2), clave.slice(2)];
  if (de === 'l:') {
    const datos = await M.leerMurales(cual);
    return datos && { ...datos, elegido: null };
  }
  const mural = await M.leerMural(cual);
  const datos = mural && (await M.leerMurales(mural.lugar.clave));
  return datos && { ...datos, elegido: cual };
};
const leerSegundoPaso = async (): Promise<boolean> => (await leerMisComercios()).segundo_paso_activo;

/** El nombre y el alias: los pide el reclamo y también «Cambiar el alias». */
export function CamposDeLaCuenta({ nombre, alias, alNombre, alAlias, mal }: { nombre: string; alias: string; alNombre: (v: string) => void; alAlias: (v: string) => void; mal: 'nombre' | 'alias' | null }) {
  return (
    <>
      <Campo id="mural-nombre-completo" titulo="Tu nombre completo" ayuda="No se muestra. Lo usamos para comprobar que la cuenta es tuya, y después lo borramos." valor={nombre} alCambiar={alNombre} mal={mal === 'nombre'} largo={120} />
      <Campo id="mural-alias" titulo="Tu alias para cobrar" ayuda="Tiene que estar a tu nombre. Lo comprobamos antes de mostrarlo." valor={alias} alCambiar={alAlias} mal={mal === 'alias'} largo={20} sinCorregir />
    </>
  );
}
export const faltaEnLaCuenta = (nombre: string, alias: string): { que: 'nombre' | 'alias'; texto: string } | null =>
  nombre.trim().length < 5
    ? { que: 'nombre', texto: 'Escribí tu nombre completo.' }
    : !/^[a-z0-9.-]{6,20}$/i.test(alias.trim())
      ? { que: 'alias', texto: 'Revisá el alias: tiene de 6 a 20 letras, números, puntos o guiones.' }
      : null;

export function Reclamar({ datos }: { datos: Datos }) {
  const { lugar, centro, departamento, murales } = datos;
  const [paso, setPaso] = useState<'cual' | 'muestra' | 'codigo' | 'listo'>('cual');
  const sin = murales.filter((m) => !m.dominio_publico && (datos.elegido === null || m.id === datos.elegido));
  // Primero los que esperan; también se puede decir que se pintó uno que ya tiene artista.
  const cuales = [...sin].sort((a, b) => a.artistas.length - b.artistas.length);
  const [cual, setCual] = useState<string | null>(datos.elegido ?? (cuales.length === 0 ? NUEVO : null));
  const [d, setD] = useState(M.DONDE_VACIO);
  const [foto, setFoto] = useState<Subida | null>(null);
  const [pruebas, setPruebas] = useState<PruebaDeMural[]>([]);
  const [fotos, setFotos] = useState<Subida[]>([]);
  const [artistico, setArtistico] = useState('');
  const [otras, setOtras] = useState('');
  const [palabras, setPalabras] = useState('');
  const [muestra, setMuestra] = useState({ foto: false, mensajes: false, aportes: false });
  const [nombre, setNombre] = useState('');
  const [alias, setAlias] = useState('');
  const [loPinte, setLoPinte] = useState(false);
  const segundo = useLectura(leerSegundoPaso, muestra.aportes ? 'segundo' : null);
  const envio = useEnvio();
  const nuevo = cual === NUEVO;

  const reclamar = (codigo?: string): Promise<Respuesta<{ id: string }>> => {
    const punto = M.puntoDe(d);
    return mandar('POST', `${M.RUTA_DE_MURALES}/reclamos`, {
      ...(nuevo
        ? { nuevo: { lugar: lugar.clave, donde: d.donde.trim(), ...(punto === null ? {} : { punto }), nombre: d.nombre.trim(), foto_id: foto!.id, se_ve_desde_la_calle: true } }
        : { mural_id: cual }),
      pruebas,
      fotos: fotos.map((f) => f.id),
      nombre_artistico: artistico.trim(),
      otras_personas: otras.trim(),
      palabras: palabras.trim(),
      muestra_foto: muestra.foto,
      recibe_mensajes: muestra.mensajes,
      ...(codigo === undefined ? {} : { cuenta: { nombre_completo: nombre.trim(), alias: alias.trim(), codigo } }),
      lo_pinte_yo: true,
    });
  };
  const seguir = () => {
    const falta =
      cual === null
        ? 'Elegí cuál es.'
        : ((nuevo ? M.faltaEnDonde(d, foto?.id ?? null) : null) ??
          (pruebas.length === 0
            ? 'Marcá con qué mostrás que es tuyo.'
            : fotos.length === 0
              ? 'Sumá al menos un archivo con la prueba.'
              : artistico.trim().length < 2
                ? 'Escribí el nombre artístico que se va a ver.'
                : null));
    if (falta !== null) return envio.falta(falta);
    envio.limpiar();
    setPaso('muestra');
  };
  const laCuenta = muestra.aportes ? faltaEnLaCuenta(nombre, alias) : null;
  const mandarlo = async () => {
    if (laCuenta !== null) return envio.falta(laCuenta.texto);
    if (muestra.aportes && segundo.datos === false) return envio.falta('Para recibir aportes, primero activá el segundo paso. También podés mandarlo sin aportes y sumarlos después.');
    if (!loPinte) return envio.falta('Marcá que lo pintaste vos, o con las personas que nombraste.');
    envio.limpiar();
    if (muestra.aportes) return setPaso('codigo');
    if ((await envio.enviar(() => reclamar())) !== null) setPaso('listo');
  };

  if (paso === 'listo') {
    return (
      <>
        <TituloDePantalla key="listo" nivel={2}>Lo estamos comprobando</TituloDePantalla>
        <p>✓ Lo mandaste.</p>
        <p>Lo comprueba una persona de la moderación que no tiene relación con vos. Mirá cómo va en «Mis murales».</p>
        <p>Mientras tanto, el mural sigue sin {muestra.aportes ? 'foto y sin aportes' : 'foto'}.</p>
        <a className="datos-boton" href={M.MIS_MURALES}>
          Ir a mis murales
        </a>
      </>
    );
  }
  if (paso === 'codigo') {
    return (
      <>
        <TituloDePantalla key="codigo" nivel={2}>Primero, comprobemos que sos vos</TituloDePantalla>
        <PedirCodigo boton="Mandar para comprobar" mandar={reclamar} alGuardar={() => setPaso('listo')} alVolver={() => setPaso('muestra')} sinCodigos="cargar un alias" porQue={M.porQueNoElMural} />
      </>
    );
  }
  if (paso === 'muestra') {
    return (
      <>
        <TituloDePantalla key="muestra" nivel={2}>Qué se muestra</TituloDePantalla>
        <p>Vos decidís. Nada se ve sin tu sí.</p>
        <Formulario
          envio={envio}
          boton="Mandar para comprobar"
          alMandar={() => void mandarlo()}
          alVolver={() => {
            envio.limpiar();
            setPaso('cual');
          }}
        >
          <fieldset>
            <legend>Qué aceptás</legend>
            <p className="datos-nota">Podés cambiar cada cosa cuando quieras, desde «Mis murales».</p>
            <Marca valor={muestra.foto} alCambiar={(v) => setMuestra({ ...muestra, foto: v })}>
              Que se vea la foto del mural
            </Marca>
            <Marca valor={muestra.mensajes} alCambiar={(v) => setMuestra({ ...muestra, mensajes: v })}>
              Recibir mensajes de quienes lo ven
            </Marca>
            <Marca valor={muestra.aportes} alCambiar={(v) => setMuestra({ ...muestra, aportes: v })}>
              Recibir aportes en plata
            </Marca>
          </fieldset>
          <p className="datos-nota">Los mensajes llegan sin datos de contacto y podés contestar cada uno una vez.</p>
          {muestra.aportes && (
            <>
              <h3>Para recibir aportes</h3>
              <CamposDeLaCuenta nombre={nombre} alias={alias} alNombre={setNombre} alAlias={setAlias} mal={envio.fallo === null ? null : (laCuenta?.que ?? null)} />
              <p>
                {segundo.datos === true ? (
                  <>Segundo paso: activado ✓</>
                ) : segundo.datos === false ? (
                  <>
                    Segundo paso: sin activar. Hace falta para recibir aportes.{' '}
                    <a className="datos-enlace" href="#/mi/segundo-paso" target="_blank" rel="noreferrer">
                      Activarlo en otra pestaña
                    </a>{' '}
                    <button type="button" className="datos-boton" onClick={segundo.reintentar}>
                      Ya lo activé
                    </button>
                  </>
                ) : (
                  'Hace falta el segundo paso para entrar.'
                )}
              </p>
              <p className="datos-nota">Lo que recibas lo declarás vos. La plataforma no cobra nada ni toca la plata.</p>
            </>
          )}
          <Marca valor={loPinte} alCambiar={setLoPinte}>
            Lo pinté yo, o con las personas que nombré
          </Marca>
        </Formulario>
      </>
    );
  }
  return (
    <Formulario envio={envio} boton="Seguir" alMandar={seguir}>
      <Elegir
        nombre="mural-cual"
        titulo="¿Cuál es?"
        opciones={[
          ...cuales.map((m) => [m.id, `${M.nombreDe(m)} · ${m.donde} · ${m.artistas.length === 0 ? 'espera a su artista' : M.deQuienEs(m)}`] as const),
          [NUEVO, `Uno que todavía no está · Lo sumás con este mismo paso, en ${lugar.nombre}`] as const,
        ]}
        valor={cual}
        alElegir={setCual}
      />
      {nuevo && (
        <>
          <DondeEstaElMural
            id="mi-mural"
            departamento={departamento}
            lugar={lugar.clave}
            centro={centro}
            escrito={d}
            alCambiar={(c) => setD((antes) => ({ ...antes, ...c }))}
            foto={foto}
            alFoto={setFoto}
            mal={envio.fallo !== null && d.donde.trim().length < 3}
            boton="Sumar una foto del mural"
          />
          <p className="datos-nota">Solo sumamos lo que se ve desde la calle o desde un lugar público.</p>
        </>
      )}
      <fieldset>
        <legend>Cómo mostrás que es tuyo</legend>
        <p className="datos-nota">Con una prueba alcanza. Mejor si son dos. Las ve solo la moderación.</p>
        {PRUEBAS.map((p) => (
          <Marca key={p} valor={pruebas.includes(p)} alCambiar={(v) => setPruebas(v ? [...pruebas, p] : pruebas.filter((x) => x !== p))}>
            {M.QUE_PRUEBA[p].opcion}
          </Marca>
        ))}
      </fieldset>
      <SubirFoto para="prueba_mural" boton="Sumar los archivos" subidas={fotos} alCambiar={setFotos} hasta={PRUEBAS_MAXIMAS} />
      <p className="datos-nota">Son fotos o capturas, hasta {PRUEBAS_MAXIMAS}. Si otra persona también dice que es suyo, comparamos las pruebas. A ninguna le decimos quién es la otra.</p>
      <h3>Cómo te mostramos</h3>
      <Campo id="mural-artistico" titulo="Nombre artístico" ayuda="Es el que se ve. Puede ser el de un grupo." valor={artistico} alCambiar={setArtistico} mal={envio.fallo !== null && artistico.trim().length < 2} largo={80} />
      <Campo id="mural-otras" titulo="Otras personas que lo pintaron (opcional)" ayuda="Sus nombres artísticos. Cada una se muestra cuando dice acá que también lo pintó." valor={otras} alCambiar={setOtras} mal={false} largo={200} />
      <Parrafo id="mural-palabras" titulo="Unas palabras sobre el mural (opcional)" ayuda="Lo leen quienes pasan. Sin teléfonos ni correos." valor={palabras} alCambiar={setPalabras} largo={300} />
    </Formulario>
  );
}

export default function PantallaEsMiMural({ clave, muralId }: { clave: string | null; muralId: string | null }) {
  return (
    <LeerUno leer={leer} clave={muralId !== null ? `m:${muralId}` : `l:${clave}`} espera="Un momento…" noEsta={NO_ESTA_EL_MURAL}>
      {(datos) => (
        <PantallaDelPortal titulo="Es mi mural" vuelve={{ a: M.hashDeMurales(datos.lugar.clave), texto: 'Murales y arte' }}>
          <p>Lo comprobamos y vos elegís qué se ve.</p>
          <ConMiCuenta para="Ingresá para decir que es tuyo." volver={M.hashDeMurales(datos.lugar.clave)} visitante="Con la cuenta de visitante solo se puede mirar.">
            <Reclamar datos={datos} />
          </ConMiCuenta>
        </PantallaDelPortal>
      )}
    </LeerUno>
  );
}
