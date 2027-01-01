/**
 * «Recuperar una cuenta» (8.1, `rol-cuenta`, `#/gestion/cuentas`). Solo administración: sacarle el
 * segundo paso a quien perdió el teléfono y los códigos, con aviso a su correo y 24 horas de espera.
 */
import type { RecuperacionAbierta, RecuperacionEnLista, TipoDeCuenta } from '@delocalsoy/contracts';
import { useEffect, useState, type ReactNode } from 'react';
import { SeccionDeLectura } from '../components/datos/SeccionDeLectura';
import { TituloDePantalla } from '../components/datos/TituloDePantalla';
import { SoloQuienModera } from '../components/gestion/SoloQuienModera';
import { Elegir, Formulario, Marca, Pares, Parrafo } from '../components/murales/Formulario';
import { LeerUno } from '../components/murales/LeerUno';
import { PedirCodigo } from '../components/titulares/PedirCodigo';
import { useEnvio } from '../hooks/useEnvio';
import { useLectura } from '../hooks/useLectura';
import { largoDelMotivo, MINIMO_DEL_MOTIVO } from '../lib/gestion';
import * as R from '../lib/recuperarCuenta';
import { mandar } from '../lib/titulares';

const LISTA = 'cuentas-por-recuperar';
type Quedo = { titulo: string; que: ReactNode };
interface PropsPedido {
  p: RecuperacionAbierta;
  alQuedar: (q: Quedo) => void;
}
const accion = <T,>(p: RecuperacionAbierta, que: string, cuerpo: object) => mandar<T>('POST', `${R.caminoDelPedido(p.id)}/${que}`, cuerpo);

const TRES = [
  ['si', 'Sí'],
  ['no', 'No'],
  ['todavia', 'Todavía no'],
] as const;
const REGISTRADO = <p className="datos-nota">Queda registrado con fecha. No se publica quién lo hizo.</p>;
const AL_SACAR = (
  <>
    <h3>Al sacar el segundo paso</h3>
    <ul className="titular-pasos">
      <li>Se cierran todas sus sesiones.</li>
      <li>Los códigos de repuesto viejos dejan de servir.</li>
      <li>Entra con su contraseña y lo activa de nuevo.</li>
    </ul>
  </>
);

async function cerrarPedido(p: RecuperacionAbierta, motivo: string, envio: ReturnType<typeof useEnvio>, alQuedar: (q: Quedo) => void): Promise<void> {
  if (largoDelMotivo(motivo) < MINIMO_DEL_MOTIVO) return envio.falta(`El motivo necesita al menos ${MINIMO_DEL_MOTIVO} letras.`);
  if ((await envio.enviar(() => accion(p, 'cerrar', { motivo: motivo.trim() }))) === null) return;
  alQuedar({
    titulo: 'Pedido cerrado',
    que: (
      <>
        <p>✓ No se cambió nada.</p>
        <p>Le contestamos que no pudimos comprobar que la cuenta es suya, sin decirle qué falló. Puede pedirlo de nuevo.</p>
      </>
    ),
  });
}

/** Con el aviso ya mandado: algo no cerró, o la cuenta cambió y lo comprobado ya no alcanza. */
function Cerrar({ p, alQuedar }: PropsPedido) {
  const [motivo, setMotivo] = useState('');
  const envio = useEnvio(R.porQueNoLaRecuperacion);
  return (
    <section>
      <h3>Cerrar el pedido</h3>
      <Formulario envio={envio} boton="Cerrar sin cambiar nada" alMandar={() => void cerrarPedido(p, motivo, envio, alQuedar)} pie={REGISTRADO}>
        <Parrafo id="rec-cerrar" titulo="¿Qué no coincide?" ayuda="Lo lee solo el equipo. Sin datos de la persona." valor={motivo} alCambiar={setMotivo} />
      </Formulario>
    </section>
  );
}

function Comprobar({ p, alQuedar }: PropsPedido) {
  const [correo, setCorreo] = useState<R.Marca | null>(null);
  const [persona, setPersona] = useState<R.Marca | null>(null);
  const [sinRelacion, setSinRelacion] = useState(false);
  const [motivo, setMotivo] = useState('');
  const envio = useEnvio(R.porQueNoLaRecuperacion);
  const noCoincide = correo === 'no' || persona === 'no';
  const avisar = async () => {
    const falta = R.queFalta(p.tipo, { correo, persona }, sinRelacion);
    if (falta !== null) return envio.falta(falta);
    if ((await envio.enviar(() => accion(p, 'avisar', { correo: true, persona: persona === 'si', sin_relacion: true }))) === null) return;
    alQuedar({
      titulo: 'Pedido en espera',
      que: (
        <>
          <p>✓ Le avisamos a su correo. Las 24 horas corren desde que el aviso sale.</p>
          <p>Si no lo pidió, toca «No fui yo» y se cancela solo. La cuenta sigue cerrada con su segundo paso.</p>
        </>
      ),
    });
  };
  const cerrar = () => cerrarPedido(p, motivo, envio, alQuedar);
  return (
    <>
      {p.aviso_perdido && <p>El aviso no salió: puede que el correo de la cuenta ya no exista. Comprobá de nuevo quién lo pide y mandalo otra vez, o cerrá el pedido.</p>}
      <h3>Antes de empezar</h3>
      <ul className="titular-pasos">
        <li>No le pidas la contraseña ni un código. Si te los ofrece, no los leas.</li>
        <li>Usá los datos que ya estaban en la cuenta, no los que te pase ahora.</li>
        <li>Si te apura, frená. Es lo que hace quien quiere entrar a una cuenta ajena.</li>
      </ul>
      <Pares de={[['Correo de la cuenta', p.correo]]} />
      <p className="datos-nota">Queda anotado que lo viste.</p>
      <Formulario envio={envio} boton={noCoincide ? 'Cerrar sin cambiar nada' : 'Avisar y esperar 24 horas'} alMandar={() => void (noCoincide ? cerrar() : avisar())} pie={REGISTRADO}>
        <Elegir nombre="rec-correo" titulo="Contesta desde su correo" ayuda="Escribile al correo que ya estaba en la cuenta y esperá la respuesta." opciones={TRES} valor={correo} alElegir={setCorreo} />
        {p.tipo === 'vecino' ? (
          <p className="datos-nota">Alcanza con el correo: es lo único que tenemos de esta cuenta.</p>
        ) : (
          <>
            <Elegir nombre="rec-persona" titulo="La viste" ayuda="En persona o por videollamada, con su documento. No saques fotos ni lo copies." opciones={TRES} valor={persona} alElegir={setPersona} />
            <p className="datos-nota">{p.tipo === 'modera' ? 'Hacen falta las dos, y después otra persona del equipo.' : 'Hacen falta las dos.'}</p>
          </>
        )}
        {noCoincide ? (
          <Parrafo id="rec-motivo" titulo="¿Qué no coincide?" ayuda="Lo lee solo el equipo. Sin datos de la persona." valor={motivo} alCambiar={setMotivo} />
        ) : (
          <Marca valor={sinRelacion} alCambiar={setSinRelacion}>
            No es alguien de mi familia ni con quien trabaje.
          </Marca>
        )}
      </Formulario>
    </>
  );
}

/** La otra persona del equipo: no puede ser quien comprobó. */
function LaOtraPersona({ p, alQuedar }: PropsPedido) {
  const [sinRelacion, setSinRelacion] = useState(false);
  const envio = useEnvio(R.porQueNoLaRecuperacion);
  if (!p.falta_otra) return null;
  const confirmar = async () => {
    if (!sinRelacion) return envio.falta('Marcá que no es alguien cercano.');
    if ((await envio.enviar(() => accion(p, 'confirmar', { sin_relacion: true }))) !== null) alQuedar({ titulo: 'Confirmado', que: <p>✓ Quedó confirmado. Cuando pasen las 24 horas se puede sacar.</p> });
  };
  return (
    <section>
      <h3>Falta otra persona del equipo</h3>
      <p>Esta cuenta puede moderar. Tiene que confirmarlo alguien que no sea quien lo comprobó.</p>
      {p.la_comprobe ? (
        <p>Lo comprobaste vos: pedile a otra persona que administre que lo abra desde su cuenta.</p>
      ) : (
        <Formulario envio={envio} boton="Confirmar" alMandar={() => void confirmar()} pie={REGISTRADO}>
          <Marca valor={sinRelacion} alCambiar={setSinRelacion}>
            No es alguien de mi familia ni con quien trabaje.
          </Marca>
        </Formulario>
      )}
    </section>
  );
}

function Listo({ tipo, codigo }: { tipo: TipoDeCuenta; codigo: string | null }) {
  return (
    <>
      <p>✓ Listo. Ya puede entrar con su contraseña.</p>
      <p>Le avisamos a su correo.</p>
      {tipo === 'vende' && <p>Es una cuenta que vende. No recibe pedidos nuevos hasta que lo active de nuevo.</p>}
      {codigo !== null && (
        <>
          <h3>Pasale este código</h3>
          <p>
            <strong>{codigo}</strong>
          </p>
          <p>Se lo piden al activar el segundo paso. Dáselo en persona o por teléfono, no por correo.</p>
          <p>Sirve una vez y vence a los 3 días. No lo vas a volver a ver.</p>
          <p>Que active el segundo paso antes de cambiar la contraseña: si la cambia primero, este código deja de servir.</p>
        </>
      )}
    </>
  );
}

function Pedido({ p, alQuedar, alVolver }: PropsPedido & { alVolver: () => void }) {
  const etapa = R.etapaDe(p);
  if (p.propia) return <p>Es tu propia cuenta: la tiene que recuperar otra persona del equipo.</p>;
  if (etapa === 'comprobar' || p.aviso_perdido) return <Comprobar p={p} alQuedar={alQuedar} />;
  if (etapa === 'no_fue') {
    return (
      <>
        <p>La persona dueña de la cuenta contestó «No fui yo».</p>
        <h3>Ya está cancelado</h3>
        <ul className="titular-pasos">
          <li>Se cerraron todas las sesiones.</li>
          <li>Le pedimos que cambie la contraseña.</li>
        </ul>
        <p>No le contestes más a quien lo pidió. Queda anotado.</p>
      </>
    );
  }
  if (R.yaNoAlcanza(p)) {
    return (
      <>
        <h3>Lo que comprobaron ya no alcanza</h3>
        <p>La cuenta empezó a vender o a moderar después del pedido, y ahora además hay que verse. Cerralo y que lo pida de nuevo.</p>
        <Cerrar p={p} alQuedar={alQuedar} />
      </>
    );
  }
  if (etapa === 'lista') {
    return (
      <>
        <h3>Pasaron las 24 horas</h3>
        <Pares
          de={[
            ['Comprobado por', p.ok_persona ? 'correo y en persona' : 'correo'],
            ['Contestó «No fui yo»', 'no'],
          ]}
        />
        <PedirCodigo<{ tipo: TipoDeCuenta; codigo: string | null }>
          boton="Sacar el segundo paso"
          mandar={(codigo) => accion(p, 'sacar', { codigo })}
          alGuardar={(d) => alQuedar({ titulo: 'Listo', que: <Listo {...d} /> })}
          alVolver={alVolver}
          sinCodigos="sacar el de otra persona"
          porQue={R.porQueNoLaRecuperacion}
        >
          {AL_SACAR}
        </PedirCodigo>
        <Cerrar p={p} alQuedar={alQuedar} />
      </>
    );
  }
  return (
    <>
      <h3>{etapa === 'falta_otra' ? 'Pasaron las 24 horas' : 'Esperamos 24 horas'}</h3>
      {etapa === 'sin_salir' ? (
        <p>El aviso a su correo está saliendo. Las 24 horas corren desde que sale.</p>
      ) : (
        <Pares
          de={[
            ['Avisamos a su correo', R.cuando(p.aviso_salio_en!)],
            ['Se puede sacar', R.cuando(p.se_puede_desde!)],
          ]}
        />
      )}
      {etapa !== 'falta_otra' && <p>Si no lo pidió, toca «No fui yo» y se cancela solo. La cuenta sigue cerrada con su segundo paso.</p>}
      <LaOtraPersona p={p} alQuedar={alQuedar} />
      <Cerrar p={p} alQuedar={alQuedar} />
    </>
  );
}

function UnPedido({ de, alVolver }: { de: RecuperacionEnLista; alVolver: () => void }) {
  const [quedo, setQuedo] = useState<Quedo | null>(null);
  return (
    <>
      <p>
        <button type="button" className="datos-boton" onClick={alVolver}>
          Volver a la lista
        </button>
      </p>
      <TituloDePantalla key={quedo?.titulo} nivel={2}>
        {quedo?.titulo ?? (de.estado === 'pedida' ? 'Comprobar quién lo pide' : de.estado === 'no_fui_yo' ? 'No era quien decía' : 'Pedido en espera')}
      </TituloDePantalla>
      <p className="datos-nota">
        {R.nombreDe(de)} · {R.QUE_CUENTA[de.tipo].toLowerCase()}
      </p>
      {quedo !== null ? (
        quedo.que
      ) : (
        <LeerUno<RecuperacionAbierta>
          adentro
          leer={R.leerPedido}
          clave={R.caminoDelPedido(de.id)}
          espera="Abriendo el pedido…"
          noEsta={{ titulo: '', texto: 'Este pedido ya se cerró. Puede que lo haya terminado otra persona del equipo.', vuelve: { a: '#/gestion', texto: 'Gestión' } }}
        >
          {(p) => <Pedido p={p} alQuedar={setQuedo} alVolver={alVolver} />}
        </LeerUno>
      )}
    </>
  );
}

function Lista({ alIngresar }: { alIngresar: () => void }) {
  const [abierto, setAbierto] = useState<RecuperacionEnLista | null>(null);
  const [volvio, setVolvio] = useState(false);
  const lectura = useLectura(R.leerPedidos, R.RUTA_DE_CUENTAS);
  useEffect(() => {
    if (!volvio || abierto !== null || lectura.estado === 'cargando') return;
    document.getElementById(LISTA)?.focus();
    setVolvio(false);
  }, [volvio, abierto, lectura.estado]);
  if (abierto !== null) {
    return (
      <UnPedido
        key={abierto.id}
        de={abierto}
        alVolver={() => {
          setAbierto(null);
          setVolvio(true);
          lectura.reintentar();
        }}
      />
    );
  }
  return (
    <SeccionDeLectura<RecuperacionEnLista[]>
      id={LISTA}
      titulo="Pedidos"
      lectura={lectura}
      alVencerse={alIngresar}
      espera="Cargando los pedidos…"
      vacio="No hay ningún pedido."
      estaVacia={(p) => p.length === 0}
      lleno={(pedidos) => (
        <ul>
          {pedidos.map((p) => (
            <li key={p.id}>
              <button type="button" className="gestion-fila" onClick={() => setAbierto(p)}>
                <span className="datos-nota">
                  {R.QUE_CUENTA[p.tipo]}
                  {p.propia && ' · Es tu cuenta'}
                </span>
                <strong>{R.nombreDe(p)}</strong>
                <span>{R.enQueEsta(p)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    >
      <p className="datos-nota">Son personas que perdieron el teléfono y también los códigos de repuesto. Si solo olvidaron la contraseña, la cambian desde Ingresar.</p>
    </SeccionDeLectura>
  );
}

export default function PantallaRecuperarUnaCuenta() {
  return (
    <SoloQuienModera soloAdministra titulo="Recuperar una cuenta" para="Sacar el segundo paso a quien ya no puede usarlo." espera="Cargando los pedidos…">
      {(alIngresar) => <Lista alIngresar={alIngresar} />}
    </SoloQuienModera>
  );
}
