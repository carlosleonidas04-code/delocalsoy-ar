/**
 * Comprobar murales y artistas (WP-3.10, `#/gestion/murales`): que se vea solo
 * lo que se puede mostrar, y que cada mural sea de quien dice.
 */
import {
  esDeDominioPublico,
  QUE_TIENE_UN_MURAL,
  type AvisoDeMuralPorDecidir,
  type CasoDeMural,
  type CuentaDeMuralPorDecidir,
  type PaginaDeMurales,
  type ReclamoPorDecidir,
  type ReclamosPorDecidir,
  type SugeridoPorDecidir,
} from '@delocalsoy/contracts';
import { useEffect, useState, type ReactNode } from 'react';
import { Paginador } from '../components/datos/Paginador';
import { SeccionDeLectura } from '../components/datos/SeccionDeLectura';
import { TituloDePantalla } from '../components/datos/TituloDePantalla';
import { SoloQuienModera } from '../components/gestion/SoloQuienModera';
import { Elegir, Formulario, Marca, Pares, Parrafo } from '../components/murales/Formulario';
import { FotoConPermiso } from '../components/murales/FotoDeMural';
import { LeerUno } from '../components/murales/LeerUno';
import { Campo } from '../components/titulares/CamposDeQuienVende';
import { NoSeGuardo } from '../components/titulares/ConMiCuenta';
import { useEnvio } from '../hooks/useEnvio';
import { useLectura } from '../hooks/useLectura';
import { largoDelMotivo, MINIMO_DEL_MOTIVO } from '../lib/gestion';
import * as M from '../lib/murales';
import { mandar } from '../lib/titulares';

const LISTA = 'murales-por-comprobar';
type Quedo = [que: string, ahora: string];
interface PropsCaso<T> {
  c: CasoDeMural;
  d: T;
  alDecidir: (q: Quedo) => void;
}

const uno = (c: CasoDeMural): string => `${M.RUTA_DE_GESTION}/${{ sugerido: 'sugeridos', reclamo: 'reclamos', disputa: 'disputas', cuenta: 'cuentas', aviso: 'avisos' }[c.tipo]}/${encodeURIComponent(c.id)}`;
/** Una disputa se lee como los reclamos del mural. */
const caminoParaLeer = (c: CasoDeMural): string => (c.tipo === 'disputa' ? `${M.RUTA_DE_GESTION}/reclamos/${encodeURIComponent(c.id)}` : uno(c));

const SIN_RELACION = 'No tengo relación con quien lo sumó, con quien lo reclama ni con quien lo pintó.';
const FALTA_LA_RELACION = 'Marcá que no tenés relación.';
const faltaElMotivo = (motivo: string): string | null => (largoDelMotivo(motivo) < MINIMO_DEL_MOTIVO ? `El motivo necesita al menos ${MINIMO_DEL_MOTIVO} letras.` : null);
const SI_NO = [
  ['si', 'Sí'],
  ['no', 'No'],
] as const;
type SiNo = 'si' | 'no';
const REGISTRADO = <p className="datos-nota">Queda registrado con fecha. No se publica quién lo hizo.</p>;

function LaFotoQueMando({ id }: { id: string | null }) {
  return (
    <section>
      <h3>La foto que mandó</h3>
      <p className="datos-nota">No se publica. La ves vos y, si aparece, su artista.</p>
      {id === null ? <p>No hay ninguna foto guardada.</p> : <FotoConPermiso id={id} que="la foto que mandaron del mural" />}
    </section>
  );
}

const OtraRevision = ({ texto }: { texto: string | null }) => (texto === null ? null : <p className="titular-motivo">Pidieron que se mire de nuevo: «{texto}»</p>);

// ── Un mural sugerido ──

const QUE_HACEMOS = [
  ['publicar', 'Publicarlo sin foto'],
  ['publicar_con_foto', 'Publicarlo con foto: es de dominio público'],
  ['otra_foto', 'Pedir otra foto'],
  ['no_publicar', 'No se publica'],
] as const;
const QUEDO_EL_SUGERIDO: Record<(typeof QUE_HACEMOS)[number][0], Quedo> = {
  publicar: ['Publicado sin foto.', 'Ya está en la lista, como «Espera a su artista».'],
  publicar_con_foto: ['Publicado con foto.', 'Ya está en la lista y en el mapa, con el nombre de quien lo pintó.'],
  otra_foto: ['Pediste otra foto.', 'Borramos la que había. Cuando mande otra, vuelve a esta lista.'],
  no_publicar: ['No se publica.', 'Quien lo sumó lee el motivo.'],
};

export function DecidirSugerido({ c, d, alDecidir }: PropsCaso<SugeridoPorDecidir>) {
  const [limpia, setLimpia] = useState<SiNo | null>(null);
  const [calle, setCalle] = useState<SiNo | null>(null);
  const [noEsta, setNoEsta] = useState<SiNo | null>(null);
  const [accion, setAccion] = useState<(typeof QUE_HACEMOS)[number][0] | null>(null);
  const [motivo, setMotivo] = useState('');
  const [autor, setAutor] = useState('');
  const [murio, setMurio] = useState('');
  const [sinRelacion, setSinRelacion] = useState(false);
  const envio = useEnvio();
  const publica = accion === 'publicar' || accion === 'publicar_con_foto';
  const conFoto = accion === 'publicar_con_foto';
  const anio = Number(murio);
  const decidir = async () => {
    const falta =
      limpia === null || calle === null || noEsta === null
        ? 'Contestá las tres cosas que hay que mirar.'
        : accion === null
          ? 'Elegí qué hacemos.'
          : publica && [limpia, calle, noEsta].includes('no')
            ? 'Con un «No» no se publica. Pedí otra foto o elegí que no se publica.'
            : conFoto && autor.trim().length < 2
              ? 'Escribí quién lo pintó.'
              : conFoto && (!/^\d{4}$/.test(murio.trim()) || !esDeDominioPublico(anio))
                ? 'Con foto, solo si su autor murió hace más de 70 años. Si no sabés, va sin foto.'
                : ((publica ? null : faltaElMotivo(motivo)) ?? (sinRelacion ? null : FALTA_LA_RELACION));
    if (falta !== null || accion === null) return envio.falta(falta ?? '');
    const r = await envio.enviar(() =>
      mandar('POST', `${uno(c)}/decision`, {
        accion,
        visto: d.visto,
        foto_limpia: limpia === 'si',
        desde_la_calle: calle === 'si',
        no_esta: noEsta === 'si',
        ...(publica ? {} : { motivo: motivo.trim() }),
        ...(conFoto ? { autor: autor.trim(), autor_murio: anio } : {}),
        sin_relacion: true,
      }),
    );
    if (r !== null) alDecidir(QUEDO_EL_SUGERIDO[accion]);
  };
  return (
    <>
      <OtraRevision texto={d.otra_revision} />
      <LaFotoQueMando id={d.foto_id} />
      {d.artista_dicho !== null && <p>Quien lo sumó cree que lo pintó: {d.artista_dicho}</p>}
      {d.lo_reclama && <p>Lo sumó alguien que dice que lo pintó. Publicalo sin foto y después mirá su reclamo.</p>}
      <Formulario envio={envio} boton="Decidir" alMandar={() => void decidir()} pie={REGISTRADO}>
        <Elegir nombre="sug-limpia" titulo="No hay personas que pasan, patentes ni números de casa" ayuda="Si hay, pedí otra foto." opciones={SI_NO} valor={limpia} alElegir={setLimpia} />
        <Elegir nombre="sug-calle" titulo="Se ve desde la calle o desde un lugar público" ayuda="Lo que está adentro de una casa no se suma." opciones={SI_NO} valor={calle} alElegir={setCalle} />
        {d.parecidos.length > 0 && (
          <>
            <h3>Se parecen a este</h3>
            <ul className="titular-pasos">
              {d.parecidos.map((p, i) => (
                <li key={i}>
                  {M.nombreDe(p)} · {p.donde}
                  {p.sacado && <strong> · su artista pidió sacarlo</strong>}
                </li>
              ))}
            </ul>
          </>
        )}
        <Elegir nombre="sug-esta" titulo="No está ya en la lista" ayuda="Tampoco entre los que su artista pidió sacar." opciones={SI_NO} valor={noEsta} alElegir={setNoEsta} />
        <Elegir nombre="sug-accion" titulo="¿Qué hacemos?" ayuda="Con foto solo si su autor murió hace más de 70 años. Si no sabés, sin foto." opciones={QUE_HACEMOS} valor={accion} alElegir={setAccion} />
        {conFoto && (
          <>
            <Campo id="sug-autor" titulo="Quién lo pintó" ayuda="Se muestra en la ficha." valor={autor} alCambiar={setAutor} mal={false} largo={80} />
            <Campo id="sug-murio" titulo="En qué año murió" valor={murio} alCambiar={setMurio} mal={false} largo={4} teclado="numeric" />
          </>
        )}
        {accion !== null && !publica && <Parrafo id="sug-motivo" titulo="Motivo" ayuda={`Lo lee quien lo sumó. Mínimo ${MINIMO_DEL_MOTIVO} letras. Sin datos de personas.`} valor={motivo} alCambiar={setMotivo} />}
        <Marca valor={sinRelacion} alCambiar={setSinRelacion}>
          {SIN_RELACION}
        </Marca>
      </Formulario>
    </>
  );
}

// ── De quién es ──

/** Las pruebas se abren con un toque: queda anotado quién las miró. */
function LasPruebas({ muralId, r }: { muralId: string; r: ReclamoPorDecidir }) {
  const [fotos, setFotos] = useState<string[] | null>(null);
  const envio = useEnvio();
  const abrir = async () => {
    const leidas = await envio.enviar(() => mandar<{ fotos: string[] }>('GET', `${M.RUTA_DE_GESTION}/reclamos/${encodeURIComponent(muralId)}/pruebas/${encodeURIComponent(r.id)}`));
    if (leidas !== null) setFotos(leidas.fotos);
  };
  return (
    <>
      {fotos === null ? (
        <>
          <p className="datos-nota">Son archivos de una persona. Al abrirlos queda anotado que los miraste.</p>
          <button type="button" className="datos-boton" aria-disabled={envio.enviando} onClick={() => void abrir()}>
            Ver las pruebas
          </button>
        </>
      ) : fotos.length === 0 ? (
        <p>No quedan archivos guardados.</p>
      ) : (
        fotos.map((id, i) => (
          <div key={id} className="mural-mensaje">
            <p className="datos-nota">
              Prueba {i + 1} de {fotos.length}
            </p>
            <FotoConPermiso id={id} que={`la prueba ${i + 1}`} />
          </div>
        ))
      )}
      {envio.fallo !== null && <NoSeGuardo key={envio.fallo.texto} {...envio.fallo} alIngresar={envio.limpiar} />}
    </>
  );
}

/** De quiénes no se muestran las palabras. */
function usePalabras() {
  const [sin, setSin] = useState<string[]>([]);
  return { sin, alCambiar: (id: string, no: boolean) => setSin((antes) => (no ? [...antes, id] : antes.filter((x) => x !== id))) };
}

function LoQueMando({ muralId, r, titulo, palabras }: { muralId: string; r: ReclamoPorDecidir; titulo: string; palabras: ReturnType<typeof usePalabras> }) {
  return (
    <section className="datos-seccion">
      <h3>{titulo}</h3>
      <OtraRevision texto={r.otra_revision} />
      <Pares
        de={[
          ['Nombre artístico', r.nombre_artistico],
          ['Pruebas', `${M.enFila(r.pruebas.map((p) => M.QUE_PRUEBA[p].corto))}. ${r.cuantas === 1 ? '1 archivo' : `${r.cuantas} archivos`}`],
          ['Pide', M.quePide(r.pide)],
          ...(r.otras_personas === null ? [] : [['También lo pintó', r.otras_personas] as const]),
          ...(r.aclaracion === null ? [] : [['Aclaró', r.aclaracion] as const]),
          ...(r.ya_comprobado ? [['Estado', 'Ya comprobado'] as const] : []),
        ]}
      />
      {r.palabras !== null && (
        <>
          <p className="datos-nota">Estas palabras las va a leer cualquiera en la ficha del mural:</p>
          <p>«{r.palabras}»</p>
          <div className="gestion-paso">
            <Marca valor={palabras.sin.includes(r.id)} alCambiar={(no) => palabras.alCambiar(r.id, no)}>
              No mostrarlas: insultan, piden plata, traen un alias o nombran a otra persona.
            </Marca>
          </div>
        </>
      )}
      <LasPruebas muralId={muralId} r={r} />
    </section>
  );
}

const LA_FOTO_DEL_MURAL = (id: string | null) =>
  id === null ? null : (
    <section>
      <h3>El mural</h3>
      <FotoConPermiso id={id} que="la foto del mural" />
    </section>
  );

export function DecidirReclamo({ c, d, alDecidir }: PropsCaso<ReclamosPorDecidir>) {
  const [pruebas, setPruebas] = useState<'coincide' | 'no_coincide' | 'no_lo_vi' | null>(null);
  const [firma, setFirma] = useState<'coincide' | 'no_coincide' | 'no_tiene' | null>(null);
  const [siNo, setSiNo] = useState<'pedir_mas' | 'no_es' | null>(null);
  const [motivo, setMotivo] = useState('');
  const [sinRelacion, setSinRelacion] = useState(false);
  const envio = useEnvio();
  const palabras = usePalabras();
  const r = d.reclamos[0];
  const confirma = pruebas === 'coincide' && firma !== null && firma !== 'no_coincide';
  const decidir = async () => {
    const accion = confirma ? ('confirmar' as const) : siNo;
    const falta =
      pruebas === null || firma === null
        ? 'Compará las pruebas y la firma.'
        : accion === null
          ? 'Elegí qué hacemos.'
          : ((accion === 'confirmar' ? null : faltaElMotivo(motivo)) ?? (sinRelacion ? null : FALTA_LA_RELACION));
    if (falta !== null || accion === null) return envio.falta(falta ?? '');
    const hecho = await envio.enviar(() =>
      mandar('POST', `${uno(c)}/decision`, { accion, visto: d.visto, pruebas, firma, ...(accion === 'confirmar' ? {} : { motivo: motivo.trim() }), sin_palabras: palabras.sin, sin_relacion: true }),
    );
    if (hecho === null) return;
    alDecidir(
      accion === 'confirmar'
        ? ['Artista confirmado.', r.pide.aportes ? 'El mural ya muestra lo que eligió. La cuenta para aportes se comprueba aparte.' : 'El mural ya muestra lo que eligió.']
        : accion === 'pedir_mas'
          ? ['Le pediste más pruebas.', 'Cuando las mande, vuelve a esta lista.']
          : ['No lo pudimos comprobar.', 'Lee el motivo y puede pedir que lo mire otra persona.'],
    );
  };
  return (
    <>
      {LA_FOTO_DEL_MURAL(d.foto_id)}
      <LoQueMando muralId={c.id} r={r} titulo="Lo que mandó" palabras={palabras} />
      <Formulario
        envio={envio}
        boton={confirma ? 'Confirmar al artista' : 'Decidir'}
        alMandar={() => void decidir()}
        pie={
          <>
            <p className="datos-nota">La cuenta para aportes se comprueba aparte, cuando la carga.</p>
            {REGISTRADO}
          </>
        }
      >
        <Elegir
          nombre="rec-pruebas"
          titulo="Las pruebas son de este mural"
          ayuda="Compará el boceto o las fotos con el mural. Si podés, pasá a verlo."
          opciones={[
            ['coincide', 'Coincide'],
            ['no_coincide', 'No coincide'],
            ['no_lo_vi', 'Todavía no lo vi'],
          ]}
          valor={pruebas}
          alElegir={setPruebas}
        />
        <Elegir
          nombre="rec-firma"
          titulo="La firma o la publicación"
          ayuda="Si firma en el mural o lo publicó antes, tiene que ser el mismo nombre."
          opciones={[
            ['coincide', 'Coincide'],
            ['no_coincide', 'No coincide'],
            ['no_tiene', 'No firma ni lo publicó'],
          ]}
          valor={firma}
          alElegir={setFirma}
        />
        {pruebas !== null && firma !== null && !confirma && (
          <>
            <Elegir
              nombre="rec-accion"
              titulo="¿Qué hacemos?"
              opciones={[
                ['pedir_mas', 'Pedirle más pruebas'],
                ['no_es', 'No se puede comprobar que es suyo'],
              ]}
              valor={siNo}
              alElegir={setSiNo}
            />
            <Parrafo
              id="rec-motivo"
              titulo={siNo === 'no_es' ? 'Motivo' : '¿Qué tiene que sumar?'}
              ayuda={`Lo lee quien reclamó. Sin nombres ni números. Mínimo ${MINIMO_DEL_MOTIVO} letras.`}
              valor={motivo}
              alCambiar={setMotivo}
            />
          </>
        )}
        <Marca valor={sinRelacion} alCambiar={setSinRelacion}>
          {SIN_RELACION}
        </Marca>
      </Formulario>
    </>
  );
}

export function DecidirDisputa({ c, d, alDecidir }: PropsCaso<ReclamosPorDecidir>) {
  const [de, setDe] = useState<string | null>(null);
  const [motivo, setMotivo] = useState('');
  const [sinRelacion, setSinRelacion] = useState(false);
  const envio = useEnvio();
  const quien = (r: ReclamoPorDecidir, i: number) => `Quien reclamó el ${M.elDia(r.mandado_en)}${d.reclamos.filter((o) => M.elDia(o.mandado_en) === M.elDia(r.mandado_en)).length > 1 ? ` (${i + 1})` : ''}`;
  const dos = d.reclamos.length === 2;
  const palabras = usePalabras();
  const decidir = async () => {
    const falta = de === null ? 'Elegí de quién es.' : (faltaElMotivo(motivo) ?? (sinRelacion ? null : FALTA_LA_RELACION));
    if (falta !== null || de === null) return envio.falta(falta ?? '');
    const una = de !== 'todas' && de !== 'no_se_sabe';
    const r = await envio.enviar(() => mandar('POST', `${uno(c)}/decision`, { de_quien: una ? 'una' : de, ...(una ? { reclamo_id: de } : {}), visto: d.visto, motivo: motivo.trim(), sin_palabras: palabras.sin, sin_relacion: true }));
    if (r === null) return;
    alDecidir(
      una
        ? ['Decidiste de quién es.', 'Se muestra lo que eligió esa persona. Quien no esté de acuerdo puede pedir que lo mire otra persona.']
        : de === 'todas'
          ? [dos ? 'Lo pintaron las dos personas.' : 'Lo pintaron todas.', 'Se muestran todas y cada una decide sus aportes. La foto se ve si todas dijeron que sí.']
          : ['Todavía no se sabe.', 'Sigue sin foto ni aportes. Les pedimos más pruebas.'],
    );
  };
  return (
    <>
      {LA_FOTO_DEL_MURAL(d.foto_id)}
      {d.reclamos.map((r, i) => (
        <LoQueMando key={r.id} muralId={c.id} r={r} titulo={quien(r, i)} palabras={palabras} />
      ))}
      <Formulario
        envio={envio}
        boton="Decidir"
        alMandar={() => void decidir()}
        pie={
          <>
            <p className="datos-nota">A ninguna le decimos quién es la otra. Quien no esté de acuerdo puede pedir que lo mire otra persona.</p>
            {REGISTRADO}
          </>
        }
      >
        <Elegir
          nombre="dis-quien"
          titulo="¿De quién es?"
          opciones={[
            ...d.reclamos.map((r, i) => [r.id, `${quien(r, i)} · ${r.nombre_artistico}`] as const),
            ['todas', `${dos ? 'Las dos personas' : 'Todas'} · Se muestran todas y cada una decide sus aportes`] as const,
            ['no_se_sabe', 'Todavía no se sabe · Sigue sin foto ni aportes. Les pedimos más pruebas'] as const,
          ]}
          valor={de}
          alElegir={setDe}
        />
        <Parrafo id="dis-motivo" titulo="Motivo" ayuda={`Lo leen todas las personas que lo reclaman. Mínimo ${MINIMO_DEL_MOTIVO} letras. Sin nombres.`} valor={motivo} alCambiar={setMotivo} />
        <Marca valor={sinRelacion} alCambiar={setSinRelacion}>
          {SIN_RELACION}
        </Marca>
      </Formulario>
    </>
  );
}

// ── La cuenta para aportes ──

export function DecidirCuenta({ c, d, alDecidir }: PropsCaso<CuentaDeMuralPorDecidir>) {
  const [marca, setMarca] = useState<'coincide' | 'no_coincide' | 'no_lo_vi' | null>(null);
  const [sinRelacion, setSinRelacion] = useState(false);
  const envio = useEnvio();
  const decidir = async () => {
    if (marca === null || marca === 'no_lo_vi') return envio.falta('Primero mirá a nombre de quién está la cuenta.');
    if (!sinRelacion) return envio.falta(FALTA_LA_RELACION);
    if ((await envio.enviar(() => mandar('POST', `${uno(c)}/decision`, { accion: marca, visto: d.visto, sin_relacion: true }))) === null) return;
    alDecidir(
      marca === 'coincide'
        ? ['Cuenta comprobada.', 'El alias se muestra en la ficha. Si reemplaza a otro, recién a las 24 horas. Borramos el nombre completo.']
        : ['La cuenta no coincide.', 'El alias no se muestra. Le pedimos que cargue otro y borramos el nombre completo.'],
    );
  };
  return (
    <>
      <h3>Lo que hay que comparar</h3>
      <Pares
        de={[
          ['Artista comprobado', d.nombre_completo],
          ['Cuenta cargada', d.alias],
        ]}
      />
      <p>Poné el alias en tu banco o billetera, como para transferir. Vas a ver a nombre de quién está. No mandes plata.</p>
      <Formulario envio={envio} boton={marca === 'no_coincide' ? 'Pedirle otro alias' : 'Mostrar el alias'} alMandar={() => void decidir()} pie={REGISTRADO}>
        <Elegir
          nombre="cue-marca"
          titulo="La cuenta es del artista"
          ayuda="Tiene que coincidir el nombre."
          opciones={[
            ['coincide', 'Coincide'],
            ['no_coincide', 'No coincide'],
            ['no_lo_vi', 'Todavía no lo vi'],
          ]}
          valor={marca}
          alElegir={setMarca}
        />
        <Marca valor={sinRelacion} alCambiar={setSinRelacion}>
          {SIN_RELACION}
        </Marca>
      </Formulario>
    </>
  );
}

// ── Un aviso ──

export function DecidirAviso({ c, d, alDecidir }: PropsCaso<AvisoDeMuralPorDecidir>) {
  const [accion, setAccion] = useState<'dejar' | 'sacar' | null>(null);
  const [motivo, setMotivo] = useState('');
  const [sinRelacion, setSinRelacion] = useState(false);
  const envio = useEnvio();
  const deMensaje = d.mensaje !== null;
  const decidir = async () => {
    const falta = accion === null ? 'Elegí qué hacemos.' : (faltaElMotivo(motivo) ?? (sinRelacion ? null : FALTA_LA_RELACION));
    if (falta !== null) return envio.falta(falta);
    if ((await envio.enviar(() => mandar('POST', `${uno(c)}/decision`, { accion, visto: d.visto, motivo: motivo.trim(), sin_relacion: true }))) === null) return;
    alDecidir(accion === 'dejar' ? ['Queda como está.', 'El aviso se cierra.'] : deMensaje ? ['Mensaje borrado.', 'Quien lo escribió sigue sin poder escribirle.'] : ['Mural sacado.', 'Ya no se ve en la lista ni en el mapa.']);
  };
  return (
    <>
      <h3>Qué avisaron</h3>
      <ul className="titular-pasos">
        {d.que_tiene.map((q) => (
          <li key={q}>{QUE_TIENE_UN_MURAL[q]}</li>
        ))}
        {d.detalles.map((t, i) => (
          <li key={i}>«{t}»</li>
        ))}
      </ul>
      {deMensaje ? (
        <>
          <h3>El mensaje que le mandaron al artista</h3>
          <blockquote className="mural-dicho">«{d.mensaje}»</blockquote>
        </>
      ) : (
        <p>
          <a className="datos-enlace" href={M.hashDeMural(d.mural_id)} target="_blank" rel="noreferrer">
            Ver la ficha como la ve cualquiera
          </a>
        </p>
      )}
      <Formulario envio={envio} boton="Decidir" alMandar={() => void decidir()} pie={REGISTRADO}>
        <Elegir
          nombre="avi-accion"
          titulo="¿Qué hacemos?"
          opciones={[
            ['dejar', 'Dejarlo como está'],
            ['sacar', deMensaje ? 'Borrar el mensaje' : 'Sacarlo de la lista'],
          ]}
          valor={accion}
          alElegir={setAccion}
        />
        <Parrafo id="avi-motivo" titulo="Motivo" ayuda={`Mínimo ${MINIMO_DEL_MOTIVO} letras. Sin datos de personas.`} valor={motivo} alCambiar={setMotivo} />
        <Marca valor={sinRelacion} alCambiar={setSinRelacion}>
          {SIN_RELACION}
        </Marca>
      </Formulario>
    </>
  );
}

// ── La lista ──

const entro = (c: CasoDeMural): string =>
  `${{ sugerido: 'Lo sumaron', reclamo: 'Reclamó', disputa: 'Desde', cuenta: 'La cargó', aviso: 'Avisaron' }[c.tipo]} el ${M.elDia(c.entro)} · ${c.donde} · ${c.lugar.nombre}`;

function UnCaso({ c, alVolver }: { c: CasoDeMural; alVolver: () => void }) {
  const [quedo, setQuedo] = useState<Quedo | null>(null);
  if (quedo !== null) {
    return (
      <>
        <TituloDePantalla key="listo" nivel={2}>✓ {quedo[0]}</TituloDePantalla>
        <p>{quedo[1]}</p>
        <div className="gestion-botones">
          <button type="button" className="datos-boton" onClick={alVolver}>
            Ver lo que sigue
          </button>
          <a className="datos-enlace" href="#/gestion">
            Volver a Gestión
          </a>
        </div>
      </>
    );
  }
  const Caso = { sugerido: DecidirSugerido, reclamo: DecidirReclamo, disputa: DecidirDisputa, cuenta: DecidirCuenta, aviso: DecidirAviso }[c.tipo] as (p: PropsCaso<unknown>) => ReactNode;
  return (
    <>
      <button type="button" className="datos-boton" onClick={alVolver}>
        Volver a la lista
      </button>
      <TituloDePantalla key="caso" nivel={2}>{M.nombreDe(c)}</TituloDePantalla>
      <p className="datos-nota">
        {M.QUE_CASO[c.tipo]} · {entro(c)}
      </p>
      {c.es_parte ? (
        <p>
          <strong>Lo sumaste o lo reclamás vos, así que lo mira otra persona.</strong>
        </p>
      ) : (
        <LeerUno<unknown>
          adentro
          leer={M.leerConSesion}
          clave={caminoParaLeer(c)}
          espera="Abriendo el caso…"
          noEsta={{ titulo: '', texto: 'Esto ya no espera una decisión. Puede que otra persona lo haya decidido.', vuelve: { a: '#/gestion', texto: 'Gestión' } }}
        >
          {(d) => <Caso c={c} d={d} alDecidir={setQuedo} />}
        </LeerUno>
      )}
    </>
  );
}

function Lista({ alIngresar }: { alIngresar: () => void }) {
  const [pagina, setPagina] = useState(1);
  const [abierto, setAbierto] = useState<CasoDeMural | null>(null);
  const [volvio, setVolvio] = useState(false);
  const lectura = useLectura(M.leerCasos, `${M.RUTA_DE_GESTION}?pagina=${pagina}`);
  // Se decidió lo último de la última página: se muestra la anterior.
  useEffect(() => {
    if (lectura.datos?.data.length === 0 && pagina > 1) setPagina(pagina - 1);
  }, [lectura.datos, pagina]);
  useEffect(() => {
    if (!volvio || abierto !== null || lectura.estado === 'cargando') return;
    document.getElementById(LISTA)?.focus();
    setVolvio(false);
  }, [volvio, abierto, lectura.estado]);
  if (abierto !== null) {
    return (
      <UnCaso
        key={abierto.tipo + abierto.id}
        c={abierto}
        alVolver={() => {
          setAbierto(null);
          setVolvio(true);
          lectura.reintentar();
        }}
      />
    );
  }
  return (
    <SeccionDeLectura<PaginaDeMurales>
      id={LISTA}
      titulo="Para comprobar"
      lectura={lectura}
      alVencerse={alIngresar}
      espera="Cargando los casos…"
      vacio="No queda nada para comprobar."
      estaVacia={({ data }) => data.length === 0}
      lleno={({ data, total, por_pagina }, encabezado) => (
        <>
          <ul>
            {data.map((c) => (
              <li key={c.tipo + c.id}>
                <button type="button" className="gestion-fila" onClick={() => setAbierto(c)}>
                  <span className="datos-nota">
                    {M.QUE_CASO[c.tipo]}
                    {c.es_parte && ' · Le toca a otra persona'}
                  </span>
                  <strong>{M.nombreDe(c)}</strong>
                  <span>{entro(c)}</span>
                </button>
              </li>
            ))}
          </ul>
          <Paginador
            titulo="Para comprobar"
            pagina={pagina}
            porPagina={por_pagina}
            total={total}
            onPasar={(nueva) => {
              encabezado.current?.focus();
              setPagina(nueva);
            }}
          />
          <p className="datos-nota">Del más viejo al más nuevo. No juzgamos si es arte o si es lindo: no se publica lo que discrimine o ataque a alguien.</p>
        </>
      )}
    />
  );
}

export default function PantallaComprobarMurales() {
  return (
    <SoloQuienModera titulo="Comprobar murales y artistas" para="Que se vea solo lo que se puede mostrar, y que cada mural sea de quien dice." espera="Cargando los casos…">
      {(alIngresar) => <Lista alIngresar={alIngresar} />}
    </SoloQuienModera>
  );
}
