/**
 * Mi cuenta (WP-2.9, `#/mi`): lo de la persona en un solo lugar, que antes
 * estaba repartido en Más. Sin sesión, entrar o crear la cuenta. Cómo se
 * ve es del teléfono y tiene su pantalla (WP-2.17).
 */
import { useEffect, useState } from 'react';
import { CrearCuentaVecino } from '../components/artefactos/CrearCuentaVecino';
import { useSesion } from '../components/artefactos/SesionProvider';
import { BorrarCuenta, CuentaBorrada, type LoPedido } from '../components/cuenta/BorrarCuenta';
import { CerrarSesion } from '../components/cuenta/CerrarSesion';
import { CodigoDeCuenta } from '../components/cuenta/CodigoDeCuenta';
import { ConfirmarCorreo, faltaConfirmar } from '../components/cuenta/ConfirmarCorreo';
import { CorregirMisDatos } from '../components/cuenta/CorregirMisDatos';
import { DondeVivis } from '../components/cuenta/DondeVivis';
import { MisReportes } from '../components/cuenta/MisReportes';
import { SegundoPaso } from '../components/cuenta/SegundoPaso';
import { ReportesQueSeguis } from '../components/cuenta/ReportesQueSeguis';
import { TusDatos } from '../components/cuenta/TusDatos';
import '../components/datos/datos.css';
import { TituloDePantalla } from '../components/datos/TituloDePantalla';
import { Esperando } from '../components/Esperando';
import { FallaEnPalabras } from '../components/FallaEnPalabras';
import { FaltaSegundoPaso } from '../components/gestion/FaltaSegundoPaso';
import { IngresarCuenta } from '../components/IngresarCuenta';
import { useLlegarA } from '../hooks/useLlegarA';
import { useQuienEntra } from '../hooks/useQuienEntra';
import { useArbolLugares } from '../lib/catalogoLugares';
import { A_QUIENES_BLOQUEE, LO_QUE_SE_DECIDIO } from '../lib/titulares';
import { LO_QUE_CONFIRMO } from '../lib/referentes';
import { fraseDePerfil, nombreDeZona } from '../lib/cuentaEnPalabras';
import { vaciarTelefono } from '../lib/cuentaPropia';
import { RATE_LIMIT_POR_ROL, RATE_LIMIT_VISITANTE, type UsuarioSesion } from '../lib/sesion';
import './PantallaCuenta.css';

const alTitulo = () => document.querySelector<HTMLElement>('.pantalla-datos h1')?.focus();

/** Entrar, crear la cuenta (que pregunta dónde vivís) o entrar de visita. */
function Puerta({ alEntrar }: { alEntrar: () => void }) {
  const [puerta, setPuerta] = useState<'entrar' | 'alta' | 'visitante'>('entrar');
  return (
    <>
      <p>Podés mirar todo sin cuenta. Para reportar, sumarte o contar cómo está algo, hace falta ingresar.</p>
      {puerta === 'visitante' ? (
        <IngresarCuenta
          nivel={2}
          tomaElFoco
          onOtraPuerta={(modo) => setPuerta(modo === 'crear' ? 'alta' : 'entrar')}
          onListo={alEntrar}
          onCancelar={() => setPuerta('entrar')}
        />
      ) : (
        <CrearCuentaVecino
          key={puerta}
          nivel={2}
          modoInicial={puerta}
          onCuentaLista={alEntrar}
          onVisitante={() => setPuerta('visitante')}
        />
      )}
    </>
  );
}

function LaCuenta({
  usuario,
  refrescar,
  alSalir,
}: {
  usuario: UsuarioSesion;
  refrescar: () => Promise<void>;
  alSalir: (aviso: string) => void;
}) {
  const esVisitante = usuario.rol === 'visitante';
  const clave = (esVisitante ? usuario.transito_subnodo_key : usuario.residencia_subnodo_key) ?? null;
  const { estado, catalogo } = useArbolLugares(clave !== null);
  const zona = clave === null ? null : (catalogo?.buscarPorClave(clave) ?? null);
  const alVencerse = () => alSalir('Tu sesión se venció. Ingresá de nuevo.');

  return (
    <>
      <p>Entraste como {usuario.display_name ?? usuario.email}.</p>
      <p>{fraseDePerfil(usuario, zona === null ? null : nombreDeZona(zona))}</p>
      {usuario.falta_segundo_paso === true && <FaltaSegundoPaso />}
      {faltaConfirmar(usuario) && <ConfirmarCorreo />}
      {!esVisitante && (
        <>
          <MisReportes cuenta={usuario.id} alVencerse={alVencerse} />
          <ReportesQueSeguis cuenta={usuario.id} alVencerse={alVencerse} />
        </>
      )}
      <DondeVivis
        esVisitante={esVisitante}
        tieneZona={clave !== null}
        zona={zona}
        sinNombre={
          estado === 'listo' || estado === 'falla'
            ? 'Tu zona está declarada, pero ahora no pudimos cargar su nombre.'
            : 'Cargando tu zona…'
        }
        alDeclarar={refrescar}
        alVencerse={alVencerse}
      />
      <TusDatos
        cuenta={usuario.id}
        esVisitante={esVisitante}
        alCerrarTodas={() => alSalir('Listo. Cerramos tu sesión en todos los dispositivos.')}
        alVencerse={alVencerse}
      />
      {!esVisitante && <CodigoDeCuenta codigo={usuario.id} acreditada={usuario.practica_acreditada} />}
    </>
  );
}

/** Cada una es una pantalla, y piden haber ingresado. */
const PROPIAS: readonly (string | null)[] = ['segundo-paso', 'corregir', 'borrar'];

export interface PropsPantallaCuenta {
  /** Lo que nombra la dirección: «#/mi/reportes», o una de PROPIAS, que ocupa la pantalla. */
  bloque: string | null;
}

export default function PantallaCuenta({ bloque }: PropsPantallaCuenta) {
  const { revision, causa, revisar, refrescar } = useQuienEntra();
  const { estado, cerrar } = useSesion();
  // Al entrar, la sesión empieza antes de que termine el formulario (falta decir dónde vive).
  const [enLaPuerta, setEnLaPuerta] = useState(false);
  const [aviso, setAviso] = useState('');
  const [borrada, setBorrada] = useState<'no' | 'si' | 'quiza'>('no');
  const [pedido, setPedido] = useState<LoPedido>({ pidio: false, textos: 0 });
  const sinSesion = revision === 'lista' && estado.tipo === 'sin_sesion';
  useEffect(() => {
    if (sinSesion) setEnLaPuerta(true);
  }, [sinSesion]);

  const usuario = estado.tipo === 'sesion' ? estado.usuario : null;
  // Con la cuenta abierta, quien va a una pantalla propia ya salió de la puerta.
  const aUnaPropia = PROPIAS.includes(bloque) && usuario !== null;
  useEffect(() => {
    if (aUnaPropia) setEnLaPuerta(false);
  }, [aUnaPropia]);
  // Lo que se dijo al cerrar la sesión deja de valer cuando se abre otra.
  const haySesion = usuario !== null;
  useEffect(() => {
    if (haySesion) setAviso('');
  }, [haySesion]);
  // Los reportes están recién con la cuenta abierta: si hubo que ingresar, se llega después.
  useLlegarA(bloque === 'reportes' ? 'cuenta-reportes' : null, usuario !== null && revision !== 'falla' && !enLaPuerta);
  const salir = (texto: string) => {
    cerrar();
    if (revision !== 'lista') revisar(); // sin pase no hay qué preguntar: vuelve a la puerta
    setAviso(texto);
    alTitulo();
  };
  const entrar = () => {
    alTitulo();
    setEnLaPuerta(false);
    revisar();
  };

  if (borrada !== 'no' && usuario === null && bloque === 'borrar') return <CuentaBorrada seguro={borrada === 'si'} pedido={pedido} />;
  const abierta = aUnaPropia && revision === 'lista' && !enLaPuerta;
  const alIngresar = () => salir('Tu sesión venció. Ingresá de nuevo para seguir donde estabas.');
  if (abierta && bloque === 'corregir') {
    return <CorregirMisDatos key={usuario.id} usuario={usuario} refrescar={refrescar} alIngresar={alIngresar} />;
  }
  if (abierta && bloque === 'borrar') {
    return (
      <BorrarCuenta
        key={usuario.id}
        usuario={usuario}
        alIngresar={alIngresar}
        alBorrar={(seguro, loPedido) => {
          setPedido(loPedido);
          setBorrada(seguro ? 'si' : 'quiza');
          cerrar();
          vaciarTelefono();
        }}
      />
    );
  }
  if (abierta && bloque === 'segundo-paso' && usuario.rol !== 'visitante') {
    return (
      <SegundoPaso
        alIngresar={alIngresar}
        alQuitar={() => {
          window.location.hash = '#/mi';
          salir('Listo. Quitaste el segundo paso y cerramos todas tus sesiones.');
        }}
      />
    );
  }

  return (
    <div className="card pantalla-datos">
      <TituloDePantalla>Mi cuenta</TituloDePantalla>
      <p role="status">{aviso}</p>
      {enLaPuerta || sinSesion ? (
        <Puerta alEntrar={entrar} />
      ) : revision === 'falla' ? (
        <FallaEnPalabras causa={causa} tomaElFoco={false} onReintentar={revisar} />
      ) : usuario !== null ? (
        <LaCuenta key={usuario.id} usuario={usuario} refrescar={refrescar} alSalir={salir} />
      ) : estado.tipo === 'demo_sintetico' ? (
        <p>Esta es una versión de prueba, con datos de ejemplo: no se puede ingresar ni crear una cuenta.</p>
      ) : (
        <Esperando texto="Cargando tu cuenta…" onReintentar={revisar} />
      )}
      <p>
        <a className="datos-enlace" href="#/como-se-ve">
          Cómo se ve
        </a>
      </p>
      {usuario !== null && !enLaPuerta && (
        <>
          <p>
            <a className="datos-enlace" href="#/avisar">
              Lo que avisaste que está mal
            </a>
          </p>
          <p>
            <a className="datos-enlace" href={A_QUIENES_BLOQUEE}>
              A quiénes bloqueé
            </a>
          </p>
          <p>
            <a className="datos-enlace" href={LO_QUE_SE_DECIDIO}>
              Qué se decidió sobre tus comercios
            </a>
          </p>
          <p>
            <a className="datos-enlace" href={LO_QUE_CONFIRMO}>
              Soy referente de un lugar
            </a>
          </p>
        </>
      )}
      {(usuario !== null || revision === 'falla') && !enLaPuerta && (
        <>
          <CerrarSesion key={usuario?.id} cuenta={usuario?.id ?? null} alCerrar={() => salir('Cerraste tu sesión.')} />
          {usuario !== null && (
            <details className="datos-audita">
              <summary>Detalle para quien audita</summary>
              <p>
                Rol de la cuenta: {usuario.rol} · Límite: {RATE_LIMIT_POR_ROL[usuario.rol] ?? RATE_LIMIT_VISITANTE} pedidos
                por minuto
              </p>
            </details>
          )}
        </>
      )}
    </div>
  );
}
