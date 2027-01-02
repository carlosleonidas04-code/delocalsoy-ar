/** «Borrar mi cuenta» (8.4, `ola2-borrar`): qué se va, qué queda y la confirmación en la misma página. */
import { DIAS_PARA_REVISAR_TEXTOS } from '@delocalsoy/contracts';
import { useRef, useState } from 'react';
import { ErrorDeCuenta, revisarBorrado, tieneRol } from '../../lib/cuentaPropia';
import { useLectura } from '../../hooks/useLectura';
import type { UsuarioSesion } from '../../lib/sesion';
import { leerMisComercios } from '../../lib/titulares';
import { causaDeCuenta } from '../../lib/cuentaEnPalabras';
import { TituloDePantalla } from '../datos/TituloDePantalla';
import { FallaEnPalabras, type CausaFalla } from '../FallaEnPalabras';
import { CampoClave } from '../ingreso/CampoClave';
import { descargarCopia } from './descargarCopia';
import { clienteCuentaPropia, idDe, useGuardar } from './useGuardar';

/** Si pidió que revisen sus textos y cuántos quedaron. */
export interface LoPedido {
  pidio: boolean;
  textos: number;
}

export interface PropsBorrarCuenta {
  usuario: UsuarioSesion;
  /** `seguro` es false si la respuesta se perdió y la sesión ya no vale: puede no existir más. */
  alBorrar: (seguro: boolean, pedido: LoPedido) => void;
  alIngresar: () => void;
}

function Descargar({ alIngresar }: { alIngresar: () => void }) {
  const [descarga, setDescarga] = useState<'nada' | 'bajando' | 'lista'>('nada');
  const [falla, setFalla] = useState<CausaFalla | null>(null);
  const descargar = async () => {
    if (descarga === 'bajando') return;
    setFalla(null);
    setDescarga('bajando');
    try {
      await descargarCopia();
      setDescarga('lista');
    } catch (error) {
      setDescarga('nada');
      setFalla(causaDeCuenta(error));
    }
  };
  return (
    <>
      <button type="button" className="crear-cuenta-vecino__boton" aria-disabled={descarga === 'bajando'} onClick={() => void descargar()}>
        {descarga === 'bajando' ? 'Descargando…' : 'Descargar mis datos'}
      </button>
      <p role="status">{descarga === 'lista' && '✓ Se descargó el archivo.'}</p>
      {falla !== null && <FallaEnPalabras causa={falla} onReintentar={() => void descargar()} onIngresar={alIngresar} />}
    </>
  );
}

/** Mientras no se sabe si tiene uno, se dice en condicional: nadie borra sin haberlo leído. */
function SiTenesUnComercio({ cuenta }: { cuenta: string }) {
  const { estado, datos } = useLectura(leerMisComercios, cuenta);
  const suyos = datos?.data.filter((c) => c.estado === 'comprobado') ?? [];
  if (estado === 'listo' && suyos.length === 0) return null;
  return (
    <>
      <h2>{suyos.length > 0 ? 'Tenés un comercio a tu nombre' : 'Si tenés un comercio a tu nombre'}</h2>
      {suyos.length > 0 && <p>{suyos.map((c) => c.titulo).join(', ')}.</p>}
      <p>
        Queda publicado, pero sin titular: nadie puede cambiarlo ni leer sus mensajes hasta que otra persona lo reclame. Tu
        cuenta para cobrar se borra ahora. Tu nombre, tu CUIT, tu domicilio y tu correo de atención se guardan 3 años, por si
        hay un reclamo de una compra, y no se muestran.
      </p>
    </>
  );
}

export function BorrarCuenta({ usuario, alBorrar, alIngresar }: PropsBorrarCuenta) {
  const [contrasena, setContrasena] = useState('');
  const [entiendo, setEntiendo] = useState(false);
  const [revisar, setRevisar] = useState(false);
  const { ocupado, enviar, mensajes } = useGuardar(alIngresar);
  const conRol = tieneRol(usuario);
  const sinRespuesta = useRef(false);
  const borrar = enviar(
    () => revisarBorrado(contrasena, entiendo),
    async () => {
      try {
        const textos = await clienteCuentaPropia.borrar(contrasena, revisar);
        alBorrar(true, { pidio: revisar, textos });
      } catch (error) {
        if (!(error instanceof ErrorDeCuenta)) throw error;
        if (error.corregir !== 'sesion' || !sinRespuesta.current) {
          sinRespuesta.current ||= error.sinRespuesta;
          throw error;
        }
        alBorrar(false, { pidio: revisar, textos: 0 });
      }
      return '';
    },
  );

  return (
    <div className="card pantalla-datos segundo-paso">
      <p>
        <a className="datos-enlace" href="#/mi">
          Mi cuenta
        </a>
      </p>
      <TituloDePantalla>Borrar mi cuenta</TituloDePantalla>
      <p>Es tu derecho (Ley 25.326). Se borra en el momento y no se puede deshacer.</p>
      {conRol && (
        <>
          <h2>Antes hay que quitar tu rol</h2>
          <p>Tu cuenta modera o administra.</p>
          <p>
            Pedile a la administración que te quite esa tarea y volvé acá. Así ningún pendiente queda sin quien lo mire. No te
            pueden negar el borrado.
          </p>
        </>
      )}
      {usuario.rol !== 'visitante' && <SiTenesUnComercio cuenta={usuario.id} />}
      <h2>Qué se borra</h2>
      <ul>
        <li>Tu correo, tu contraseña y tu nombre visible.</li>
        <li>La zona que declaraste.</li>
        <li>Lo que contaste de vos: apoyos que recibís o pediste, tu hogar, lo que sabés hacer y tus postulaciones sin contestar.</li>
        <li>Tus avisos y tus portafolios.</li>
        <li>Lo que escribiste al pedir otra revisión.</li>
        <li>Los borradores y el lugar elegido en este teléfono.</li>
        <li>Tu voto en lo que sigue abierto: dejás de contar.</li>
      </ul>
      <h2>Qué queda, sin tu nombre</h2>
      <ul>
        <li>Tus reportes y lo que publicaste.</li>
        <li>Lo que contaste sobre cómo está un lugar.</li>
        <li>Lo que avisaste que estaba mal en una oferta o un comercio.</li>
        <li>Los mensajes que les mandaste a comercios y lo que le preguntaste al asistente.</li>
        <li>Tus votos en lo que ya cerró, y las horas y tareas que anotaste con otras personas.</li>
        <li>El registro de que eso pasó y cuándo, en el libro de sellos.</li>
      </ul>
      <p>Queda porque otros vecinos se apoyaron en eso. No dice que es tuyo, aunque se puede ver que lo hizo una misma persona.</p>
      <p className="crear-cuenta-vecino__nota">Las copias de seguridad de antes la conservan hasta que se reemplazan.</p>
      {!conRol && (
        <>
          <h2>Antes de irte</h2>
          <Descargar alIngresar={alIngresar} />
          <p className="crear-cuenta-vecino__nota">
            Una copia de los datos de tu cuenta y de los registros de lo que hiciste. Después de borrar, ya no se puede pedir.
          </p>
          <label className="crear-cuenta-vecino__consentimiento" htmlFor={idDe('revisar')}>
            <input id={idDe('revisar')} type="checkbox" checked={revisar} onChange={(e) => setRevisar(e.target.checked)} />
            <span>En algo que escribí puede haber datos míos. Pido que una persona lo revise y los saque.</span>
          </label>
          <form onSubmit={(e) => void borrar(e)} noValidate aria-labelledby="borrar-confirmar">
            <h2 id="borrar-confirmar">Confirmá que sos vos</h2>
            <CampoClave id={idDe('contrasena')} etiqueta="Tu contraseña" valor={contrasena} onCambio={setContrasena} />
            <label className="crear-cuenta-vecino__consentimiento" htmlFor={idDe('entiendo')}>
              <input id={idDe('entiendo')} type="checkbox" checked={entiendo} onChange={(e) => setEntiendo(e.target.checked)} />
              <span>Entiendo que no se puede deshacer.</span>
            </label>
            {mensajes}
            <button type="submit" className="crear-cuenta-vecino__boton crear-cuenta-vecino__boton--primario" aria-disabled={ocupado}>
              {ocupado ? 'Borrando…' : 'Borrar mi cuenta para siempre'}
            </button>
          </form>
        </>
      )}
      <p>
        <a className="datos-enlace" href="#/mi">
          {conRol ? 'Volver a Mi cuenta' : 'No, volver a Mi cuenta'}
        </a>
      </p>
    </div>
  );
}

export function CuentaBorrada({ seguro, pedido }: { seguro: boolean; pedido: LoPedido }) {
  if (!seguro) {
    return (
      <div className="card pantalla-datos segundo-paso">
        <TituloDePantalla>Puede que tu cuenta ya se haya borrado</TituloDePantalla>
        <p>Mandamos el pedido, pero no nos llegó la respuesta, y tu sesión ya no vale.</p>
        <p>Para saberlo, probá ingresar. Si no te deja con tu correo y tu contraseña de siempre, se borró. Si entrás, borrala de nuevo.</p>
        {pedido.pidio && <p>Si se borró, también quedó pedido que una persona revise tus textos.</p>}
        <p>En este teléfono ya no queda nada de tu cuenta.</p>
        <p>
          <a className="datos-enlace" href="#/mi">
            Probar ingresar
          </a>
        </p>
      </div>
    );
  }
  return (
    <div className="card pantalla-datos segundo-paso">
      <TituloDePantalla>Tu cuenta se borró</TituloDePantalla>
      <p>✓ Ya no guardamos tu correo ni tu contraseña.</p>
      <p>Cerramos tu sesión en todos los dispositivos.</p>
      {pedido.pidio && (
        <p>
          {pedido.textos > 0
            ? `Una persona revisora va a mirar tus textos y sacar lo que te identifique, en ${DIAS_PARA_REVISAR_TEXTOS} días hábiles como máximo.`
            : 'No quedó ningún texto tuyo para revisar.'}
        </p>
      )}
      <p>Podés seguir mirando la plataforma sin cuenta, y crear otra cuando quieras.</p>
      <p>
        <a className="datos-enlace" href="#inicio">
          Ir al inicio
        </a>
      </p>
    </div>
  );
}
