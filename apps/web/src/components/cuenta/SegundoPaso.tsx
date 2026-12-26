/**
 * «Activar el segundo paso» (8.1, `ola2-segundopaso`): sumar la cuenta a la
 * aplicación, probar un código y guardar los de repuesto. Con él activo: hacer
 * repuestos nuevos, pasarlo a otro teléfono y, si se puede, quitarlo.
 *
 * Todo lo que cambia algo pide la contraseña otra vez: con el teléfono
 * desbloqueado en otra mano no alcanza.
 */
import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { fechaCorta } from '../../lib/fechas';
import { validarCodigo } from '../../lib/ingresoCuenta';
import {
  claveLegible,
  crearClienteSegundoPaso,
  ErrorSegundoPaso,
  repuestosEnPalabras,
  type ClavePreparada,
  type EstadoSegundoPaso,
} from '../../lib/segundoPaso';
import { CLAVE_TOKEN_SESION } from '../../lib/sesion';
import { hastaCuandoNoSePide, volverAPedirlo } from '../../lib/telefonoReconocido';
import { useSesion } from '../artefactos/SesionProvider';
import { Esperando } from '../Esperando';
import { CampoClave } from '../ingreso/CampoClave';
import '../ingreso/ingreso.css';

/** Qué se hace con la contraseña y un código, estando activo. */
type Cambio = 'repuestos' | 'telefono' | 'quitar';
type Etapa =
  | { tipo: 'inicio' }
  | { tipo: 'contrasena' }
  | { tipo: 'clave' | 'probar'; preparada: ClavePreparada; otroTelefono: boolean }
  | { tipo: 'repuestos'; codigos: string[]; conPasos: boolean }
  | { tipo: 'cambio'; cual: Cambio };

const CAMBIO: Record<Cambio, { titulo: string; nota: string; boton: string }> = {
  repuestos: { titulo: 'Hacer 8 códigos nuevos', nota: 'Los de antes dejan de servir.', boton: 'Hacer 8 nuevos' },
  telefono: {
    titulo: 'Cambié de teléfono',
    nota: 'Vas a sumar la cuenta a la aplicación del teléfono nuevo. La de antes sirve hasta que pruebes un código de la nueva.',
    boton: 'Seguir',
  },
  quitar: { titulo: 'Quitar el segundo paso', nota: 'Se cierran todas tus sesiones y vas a tener que entrar de nuevo.', boton: 'Quitar' },
};

function tituloDe(etapa: Etapa, activo: boolean): string {
  switch (etapa.tipo) {
    case 'contrasena':
      return 'Primero, tu contraseña';
    case 'clave':
      return 'Tu aplicación';
    case 'probar':
      return 'Probalo';
    case 'repuestos':
      return 'Guardá los de repuesto';
    case 'cambio':
      return CAMBIO[etapa.cual].titulo;
    default:
      return activo ? 'Segundo paso activado' : 'Cuidá tu cuenta con un segundo paso';
  }
}

export function SegundoPaso({ alQuitar, alIngresar }: { alQuitar: () => void; /** La sesión venció: a la puerta, y vuelve acá. */ alIngresar: () => void }) {
  const { refrescar } = useSesion();
  const cliente = useMemo(
    () =>
      crearClienteSegundoPaso({
        transporte: (ruta, init) => fetch(ruta, init),
        token: () => window.localStorage.getItem(CLAVE_TOKEN_SESION),
      }),
    [],
  );
  const [estado, setEstado] = useState<EstadoSegundoPaso | null>(null);
  const [etapa, setEtapa] = useState<Etapa>({ tipo: 'inicio' });
  const [contrasena, setContrasena] = useState('');
  const [codigo, setCodigo] = useState('');
  const [permiso, setPermiso] = useState('');
  const [guardados, setGuardados] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState<ErrorSegundoPaso | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [hasta, setHasta] = useState(() => hastaCuandoNoSePide());
  const titulo = useRef<HTMLHeadingElement>(null);

  const intentar = async (accion: () => Promise<void>) => {
    setOcupado(true);
    setError(null);
    setAviso(null);
    try {
      await accion();
    } catch (e) {
      setError(e instanceof ErrorSegundoPaso ? e : new ErrorSegundoPaso('Algo salió mal. Probá de nuevo en un momento.'));
    } finally {
      setOcupado(false);
    }
  };
  const cargar = () => intentar(async () => setEstado(await cliente.ver()));
  useEffect(() => {
    void cargar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cliente]);

  // Cada pantalla arranca arriba y con el foco en su título, también la primera.
  const pantalla = etapa.tipo === 'cambio' ? 'cambio-' + etapa.cual : etapa.tipo;
  const cargado = estado !== null;
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    titulo.current?.focus({ preventScroll: true });
  }, [pantalla, cargado]);

  // Un error lleva el foco a lo que hay que corregir: al esperar, el botón lo perdió.
  const alerta = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (error === null) return;
    const campo = error.corregir === null || error.corregir === 'sesion' ? null : document.getElementById('segundo-paso-' + error.corregir);
    (campo ?? alerta.current)?.focus();
  }, [error]);

  const irA = (nueva: Etapa) => {
    setEtapa(nueva);
    setContrasena('');
    setCodigo('');
    setGuardados(false);
    setError(null);
    setAviso(null);
  };
  const enviar = (accion: () => Promise<void>) => (e: FormEvent) => {
    e.preventDefault();
    void intentar(accion);
  };
  const copiar = (texto: string, listo: string) =>
    void navigator.clipboard.writeText(texto).then(
      () => setAviso(listo),
      () => setAviso('No se pudo copiar: anotalo a mano.'),
    );
  const descargar = (codigos: string[]) => {
    const url = URL.createObjectURL(new Blob([codigos.join('\n') + '\n'], { type: 'text/plain' }));
    const enlace = document.createElement('a');
    enlace.href = url;
    enlace.download = 'codigos-de-repuesto.txt';
    document.body.appendChild(enlace);
    enlace.click();
    enlace.remove();
    URL.revokeObjectURL(url);
    setAviso('✓ Descargados.');
  };

  const preparar = async () => irA({ tipo: 'clave', preparada: await cliente.preparar(contrasena), otroTelefono: false });
  const probar = async () => {
    if (etapa.tipo !== 'probar') return;
    const invalido = validarCodigo(codigo, false);
    if (invalido !== null) throw new ErrorSegundoPaso(invalido, 'codigo');
    const { repuestos, token } = etapa.otroTelefono ? await cliente.activarTelefono(codigo) : await cliente.activar(codigo, permiso);
    window.localStorage.setItem(CLAVE_TOKEN_SESION, token);
    // El pase de este teléfono era de antes: el servidor ya no lo acepta.
    volverAPedirlo();
    setHasta(null);
    irA({ tipo: 'repuestos', codigos: repuestos, conPasos: true });
  };
  const cambiar = async () => {
    if (etapa.tipo !== 'cambio') return;
    if (etapa.cual === 'repuestos') irA({ tipo: 'repuestos', codigos: await cliente.repuestosNuevos(contrasena, codigo), conPasos: false });
    else if (etapa.cual === 'telefono') irA({ tipo: 'clave', preparada: await cliente.prepararTelefono(contrasena, codigo), otroTelefono: true });
    else {
      await cliente.quitar(contrasena, codigo);
      volverAPedirlo();
      alQuitar();
    }
  };
  const terminar = async () => {
    if (!guardados) {
      setError(new ErrorSegundoPaso('Guardalos primero y marcá la casilla.'));
      return;
    }
    irA({ tipo: 'inicio' });
    await cargar();
    await refrescar().catch(() => undefined);
  };

  const boton = (texto: string, alTocar: () => void) => (
    <button type="button" className="crear-cuenta-vecino__boton" onClick={alTocar} disabled={ocupado}>
      {texto}
    </button>
  );
  const principal = (texto: string) => (
    <button type="submit" className="crear-cuenta-vecino__boton crear-cuenta-vecino__boton--primario" disabled={ocupado}>
      {ocupado ? 'Un momento…' : texto}
    </button>
  );
  const alInicio = (texto: string) => boton(texto, () => irA({ tipo: 'inicio' }));
  const paso = (n: number) => <p>Paso {n} de 3</p>;
  const campoCodigo = (etiqueta: string, nota: string, deLaAplicacion: boolean) => (
    <>
      <label htmlFor="segundo-paso-codigo">{etiqueta}</label>
      <input
        id="segundo-paso-codigo"
        type="text"
        inputMode={deLaAplicacion ? 'numeric' : 'text'}
        autoComplete="one-time-code"
        spellCheck={false}
        maxLength={20}
        aria-describedby="segundo-paso-codigo-nota"
        value={codigo}
        onChange={(e) => setCodigo(e.target.value)}
      />
      <p id="segundo-paso-codigo-nota" className="crear-cuenta-vecino__nota">
        {nota}
      </p>
    </>
  );
  const mensajes = (
    <>
      <p role="status">{aviso}</p>
      {error !== null && (
        <p role="alert" ref={alerta} tabIndex={-1}>
          {error.message}
        </p>
      )}
      {error?.corregir === 'sesion' && (
        <button type="button" className="crear-cuenta-vecino__boton crear-cuenta-vecino__boton--primario" onClick={alIngresar}>
          Ingresar de nuevo
        </button>
      )}
    </>
  );

  let cuerpo: ReactNode;
  if (estado === null) {
    cuerpo = error === null ? (
      <Esperando texto="Cargando…" onReintentar={() => void cargar()} />
    ) : (
      <>
        {mensajes}
        {boton('Probar de nuevo', () => void cargar())}
      </>
    );
  } else if (etapa.tipo === 'contrasena') {
    cuerpo = (
      <form onSubmit={enviar(preparar)}>
        <p>Así sabemos que sos vos quien lo está activando.</p>
        <CampoClave id="segundo-paso-contrasena" etiqueta="Tu contraseña" valor={contrasena} onCambio={setContrasena} required />
        {mensajes}
        {principal('Seguir')}
        {alInicio('Ahora no')}
      </form>
    );
  } else if (etapa.tipo === 'clave') {
    const { preparada } = etapa;
    cuerpo = (
      <>
        {paso(1)}
        <h2>Sumá la cuenta a tu aplicación</h2>
        <p>
          <a className="crear-cuenta-vecino__boton crear-cuenta-vecino__boton--primario" href={preparada.enlace}>
            Abrir mi aplicación
          </a>
        </p>
        <h2>Si no se abre</h2>
        <p>Copiá esta clave y pegala en la aplicación.</p>
        <p>
          <code className="ingreso-codigo">{claveLegible(preparada.clave)}</code>
        </p>
        {boton('Copiar la clave', () => copiar(preparada.clave, '✓ Clave copiada.'))}
        <p className="crear-cuenta-vecino__nota">No se la pases a nadie.</p>
        {mensajes}
        <button
          type="button"
          className="crear-cuenta-vecino__boton crear-cuenta-vecino__boton--primario"
          onClick={() => irA({ ...etapa, tipo: 'probar' })}
        >
          Ya la sumé
        </button>
        {alInicio('Cancelar')}
      </>
    );
  } else if (etapa.tipo === 'probar') {
    cuerpo = (
      <form onSubmit={enviar(probar)} noValidate>
        {paso(2)}
        {estado.obligatorio && !etapa.otroTelefono && (
          <>
            <label htmlFor="segundo-paso-permiso">El código que te dieron con el rol</label>
            <input
              id="segundo-paso-permiso"
              type="text"
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              maxLength={40}
              aria-describedby="segundo-paso-permiso-nota"
              value={permiso}
              onChange={(e) => setPermiso(e.target.value)}
            />
            <p id="segundo-paso-permiso-nota" className="crear-cuenta-vecino__nota">
              Son 16 letras y números y dura tres días. Si no lo tenés, pedíselo a quien te dio el rol.
            </p>
          </>
        )}
        {campoCodigo('Los 6 números que ves ahora', 'Si están por cambiar, esperá los próximos.', true)}
        {mensajes}
        {principal('Probar el código')}
        {boton('Volver a la clave', () => irA({ ...etapa, tipo: 'clave' }))}
      </form>
    );
  } else if (etapa.tipo === 'repuestos') {
    const { codigos } = etapa;
    cuerpo = (
      <>
        {etapa.conPasos && paso(3)}
        <h2>Tus 8 códigos de repuesto</h2>
        <p>Sirven si perdés el teléfono. Cada uno, una sola vez.</p>
        {boton('Descargarlos', () => descargar(codigos))}
        {boton('Copiar los 8', () => copiar(codigos.join('\n'), '✓ Copiados.'))}
        <ul className="ingreso-repuestos">
          {codigos.map((c) => (
            <li key={c}>
              <code className="ingreso-codigo">{c}</code>
            </li>
          ))}
        </ul>
        <p>Se muestran una sola vez. Guardalos fuera de este teléfono: anotados en papel, por ejemplo.</p>
        <label className="crear-cuenta-vecino__consentimiento" htmlFor="segundo-paso-guardados">
          <input id="segundo-paso-guardados" type="checkbox" checked={guardados} onChange={(e) => setGuardados(e.target.checked)} />
          Ya los guardé
        </label>
        {mensajes}
        <button type="button" className="crear-cuenta-vecino__boton crear-cuenta-vecino__boton--primario" onClick={() => void terminar()}>
          Terminar
        </button>
      </>
    );
  } else if (etapa.tipo === 'cambio') {
    const { nota, boton: texto } = CAMBIO[etapa.cual];
    cuerpo = (
      <form onSubmit={enviar(cambiar)}>
        <p>{nota}</p>
        <CampoClave id="segundo-paso-contrasena" etiqueta="Tu contraseña" valor={contrasena} onCambio={setContrasena} required />
        {campoCodigo('Código de tu aplicación', 'Son 6 números. Si no la tenés acá, uno de repuesto.', false)}
        {mensajes}
        {principal(texto)}
        {alInicio('Volver')}
      </form>
    );
  } else if (estado.activo) {
    cuerpo = (
      <>
        {estado.desde && <p>Desde el {fechaCorta(estado.desde)}.</p>}
        <p>✓ Tu cuenta pide un código para entrar.</p>
        <h2>Cuándo te lo pedimos</h2>
        <ul>
          <li>Al entrar.</li>
          <li>Antes de cambiar la cuenta para cobrar, si vendés.</li>
          <li>Antes de hacer códigos nuevos o de cambiar de teléfono.</li>
        </ul>
        <h2>Códigos de repuesto</h2>
        <p>{repuestosEnPalabras(estado.repuestos)}</p>
        {boton('Hacer 8 nuevos', () => irA({ tipo: 'cambio', cual: 'repuestos' }))}
        {hasta !== null && (
          <>
            <h2>Este teléfono no lo pide</h2>
            <p>Hasta las {hasta.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit', hour12: false })}.</p>
            {boton('Pedirlo de nuevo acá', () => {
              volverAPedirlo();
              setHasta(null);
              setAviso('✓ La próxima vez te lo pedimos.');
              titulo.current?.focus();
            })}
          </>
        )}
        <h2>Si cambia algo</h2>
        {boton('Cambié de teléfono', () => irA({ tipo: 'cambio', cual: 'telefono' }))}
        {estado.se_puede_quitar ? (
          boton('Quitar el segundo paso', () => irA({ tipo: 'cambio', cual: 'quitar' }))
        ) : (
          <p className="crear-cuenta-vecino__nota">Si vendés, moderás o administrás, no se puede sacar.</p>
        )}
        {mensajes}
      </>
    );
  } else {
    cuerpo = (
      <>
        <p>Protege tu plata y los datos de quienes te compran.</p>
        {estado.obligatorio && (
          <p>
            <strong>Tu cuenta modera o administra.</strong> Hasta que lo actives, entrás como cualquier vecino y no podés
            usar esas herramientas.
          </p>
        )}
        <h2>Cómo funciona</h2>
        <ul>
          <li>Entrás con tu contraseña, como siempre.</li>
          <li>Después ponés 6 números que muestra una aplicación en tu teléfono.</li>
          <li>Si alguien consigue tu contraseña, igual no puede entrar.</li>
        </ul>
        <h2>Qué hace falta</h2>
        <p>
          Una aplicación de códigos. Hay varias gratis en la tienda de tu teléfono: buscá «códigos de autenticación».
        </p>
        <p>Anda sin conexión. No usamos mensajes de texto, porque se pueden robar cambiando el chip.</p>
        <h2>¿Es obligatorio?</h2>
        <p>Sí para quien vende, modera o administra. Para el resto es opcional.</p>
        {mensajes}
        <button
          type="button"
          className="crear-cuenta-vecino__boton crear-cuenta-vecino__boton--primario"
          onClick={() => irA({ tipo: 'contrasena' })}
        >
          Empezar
        </button>
        <p className="crear-cuenta-vecino__nota">Son tres pasos y lleva unos minutos.</p>
      </>
    );
  }

  return (
    <div className="card pantalla-datos segundo-paso">
      <p>
        <a className="datos-enlace" href="#/mi">
          {estado?.activo && etapa.tipo === 'inicio' ? 'Volver a Mi cuenta' : 'Mi cuenta'}
        </a>
      </p>
      <h1 ref={titulo} tabIndex={-1}>
        {tituloDe(etapa, estado?.activo === true)}
      </h1>
      {cuerpo}
    </div>
  );
}
