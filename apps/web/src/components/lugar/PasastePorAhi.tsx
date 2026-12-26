/**
 * «¿Pasaste por ahí?» (WP-3.4a, F-5): quien pasó cuenta cómo está. Una persona,
 * una respuesta. Si algo falla, lo escrito queda.
 */
import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { useLectura } from '../../hooks/useLectura';
import { useQuienEntra } from '../../hooks/useQuienEntra';
import {
  LARGO_NOTA,
  contarComoEsta,
  cuantosDicenQueSeArreglo,
  leerSeguidos,
  preguntarSiEstaCerca,
  respuestasPara,
  type RespuestaConfirmacion,
} from '../../lib/confirmaciones';
import type { ReporteDetalle } from '../../lib/expediente';
import { useSesion } from '../artefactos/SesionProvider';
import { Esperando } from '../Esperando';
import { FallaEnPalabras, type CausaFalla } from '../FallaEnPalabras';
import { IngresarCuenta } from '../IngresarCuenta';

const YA_CONTASTE = 'Ya contaste cómo está. Gracias.';

function Formulario({ reporte, alVencerse }: { reporte: ReporteDetalle; alVencerse: () => void }) {
  const id = useId();
  const [respuesta, setRespuesta] = useState<RespuestaConfirmacion | null>(null);
  const [conUbicacion, setConUbicacion] = useState(false);
  const [nota, setNota] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [aviso, setAviso] = useState<{ texto: string } | { causa: CausaFalla } | null>(null);
  const [listo, setListo] = useState<string | null>(null);
  const foco = useRef<HTMLParagraphElement>(null);
  const { punto } = reporte;

  useEffect(() => {
    if (listo !== null || (aviso !== null && 'texto' in aviso)) foco.current?.focus();
  }, [listo, aviso]);

  const enviar = async () => {
    if (respuesta === null) {
      setAviso({ texto: 'Elegí cómo está.' });
      return;
    }
    setEnviando(true);
    setAviso(null);
    const pedirla = conUbicacion && punto !== null;
    const estaba_cerca = pedirla ? await preguntarSiEstaCerca(punto) : null;
    const r = await contarComoEsta(reporte.id, { respuesta, estaba_cerca, nota });
    setEnviando(false);
    if (r === 'guardada') {
      setListo(`Gracias. Tu respuesta ya cuenta.${pedirla && estaba_cerca === null ? ' No pudimos saber si estabas cerca: se guardó sin ese dato.' : ''}`);
    } else if (r === 'ya_respondiste') setListo(YA_CONTASTE);
    else if (r === 'datos_personales') setAviso({ texto: 'La nota parece incluir datos personales. Sacalos y probá de nuevo.' });
    else if (r === 'ubicacion_en_la_nota') setAviso({ texto: 'La nota trae una ubicación. Sacala y probá de nuevo: el lugar ya está en el reporte.' });
    else if (r.causa === 'sesionVencida') {
      setAviso({ texto: 'Tu sesión se venció y no se guardó nada. Ingresá de nuevo: lo que escribiste sigue acá.' });
      alVencerse();
    } else setAviso(r);
  };

  if (listo !== null) {
    return (
      <p role="status" ref={foco} tabIndex={-1}>
        {listo}
      </p>
    );
  }
  return (
    <form
      className="reporte-contar"
      noValidate
      onSubmit={(e: FormEvent) => {
        e.preventDefault();
        void enviar();
      }}
    >
      <fieldset>
        <legend>Contanos cómo está.</legend>
        {respuestasPara(reporte.estado).map(([clave, texto]) => (
          <label key={clave} className="reporte-opcion">
            <input type="radio" name={`${id}-respuesta`} value={clave} checked={respuesta === clave} onChange={() => setRespuesta(clave)} />
            {texto}
          </label>
        ))}
      </fieldset>
      {reporte.estado !== 'resolved' && (
        <p className="datos-nota">
          Para decir que se arregló hace falta una foto, y todavía no se pueden subir. Podés decir si sigue igual o si cambió en parte.
        </p>
      )}
      {punto !== null && (
        <>
          <label className="reporte-opcion">
            <input type="checkbox" checked={conUbicacion} aria-describedby={`${id}-ubicacion`} onChange={(e) => setConUbicacion(e.target.checked)} />
            Usar mi ubicación para marcar que estoy cerca
          </label>
          <p id={`${id}-ubicacion`} className="datos-nota">
            Tu ubicación no sale del teléfono: solo guardamos si estabas cerca, sí o no.
          </p>
        </>
      )}
      <label htmlFor={`${id}-nota`}>Contá cómo está (opcional)</label>
      <p id={`${id}-cuidado`} className="datos-nota">
        No pongas nombres, teléfonos ni direcciones de personas. La lee solo quien modera.
      </p>
      <textarea
        id={`${id}-nota`}
        rows={3}
        maxLength={LARGO_NOTA}
        value={nota}
        aria-describedby={`${id}-cuidado`}
        onChange={(e) => setNota(e.target.value)}
      />
      {aviso !== null && 'texto' in aviso && (
        <p role="alert" ref={foco} tabIndex={-1}>
          {aviso.texto}
        </p>
      )}
      {aviso !== null && 'causa' in aviso && <FallaEnPalabras causa={aviso.causa} onReintentar={() => void enviar()} />}
      <button type="submit" className="datos-boton" disabled={enviando}>
        {enviando ? 'Enviando…' : 'Contar cómo está'}
      </button>
    </form>
  );
}

function SegunLaCuenta({ reporte }: { reporte: ReporteDetalle }) {
  const { revision, causa, revisar } = useQuienEntra();
  const { estado } = useSesion();
  const [ingresando, setIngresando] = useState(false);
  const [vencida, setVencida] = useState(false);
  const usuario = estado.tipo === 'sesion' ? estado.usuario : null;
  // Si no se puede saber, se ofrece igual: el servidor no guarda una segunda respuesta.
  const seguidos = useLectura(leerSeguidos, usuario !== null && usuario.rol !== 'visitante' ? usuario.id : null);
  const [conFormulario, setConFormulario] = useState(false);
  const yaConto = seguidos.datos?.some((r) => r.id === reporte.id && r.relacion.includes('confirmacion')) === true;
  const listoParaContar = usuario !== null && usuario.rol !== 'visitante' && seguidos.estado !== 'cargando';
  // Una vez a la vista no se va: ni al vencerse la sesión ni al volver a preguntar.
  useEffect(() => {
    if (listoParaContar && !yaConto) setConFormulario(true);
  }, [listoParaContar, yaConto]);

  const ingreso = ingresando ? (
    <IngresarCuenta
      tomaElFoco
      onListo={() => {
        setIngresando(false);
        setVencida(false);
        revisar();
      }}
      onCancelar={() => setIngresando(false)}
    />
  ) : (
    <button type="button" className="datos-boton" onClick={() => setIngresando(true)}>
      Ingresar
    </button>
  );

  if (conFormulario) {
    return (
      <>
        <Formulario reporte={reporte} alVencerse={() => setVencida(true)} />
        {vencida && ingreso}
      </>
    );
  }
  if (revision === 'falla') return <FallaEnPalabras causa={causa} tomaElFoco={false} onReintentar={revisar} />;
  if (usuario === null) {
    if (revision === 'pendiente') return <Esperando texto="Cargando tu cuenta…" onReintentar={revisar} />;
    return estado.tipo === 'sin_sesion' ? (
      <>
        <p>Para contar cómo está necesitás entrar con tu cuenta.</p>
        {ingreso}
      </>
    ) : null;
  }
  if (usuario.rol === 'visitante') return <p>Tu cuenta de visitante solo puede mirar. Para contar cómo está necesitás una cuenta de vecino.</p>;
  if (yaConto) return <p>{YA_CONTASTE}</p>;
  return <Esperando texto="Cargando tu cuenta…" onReintentar={seguidos.reintentar} />;
}

export function PasastePorAhi({ reporte }: { reporte: ReporteDetalle }) {
  if (!reporte.admite_confirmar && reporte.se_arreglo === 'pocas') return null;
  return (
    <section className="datos-seccion" aria-labelledby="reporte-pasaste">
      <h2 id="reporte-pasaste">¿Pasaste por ahí?</h2>
      <p>{cuantosDicenQueSeArreglo(reporte.se_arreglo)}</p>
      {reporte.estado === 'resolved' && reporte.se_arreglo === 'pocas' && (
        <p className="datos-nota">Sin confirmaciones no quiere decir que siga sin resolverse.</p>
      )}
      {reporte.admite_confirmar && <SegunLaCuenta reporte={reporte} />}
    </section>
  );
}
