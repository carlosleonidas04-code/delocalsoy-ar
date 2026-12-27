/** «Primero, comprobemos que sos vos»: el código va en el mismo pedido que cambia la cuenta o pasa el comercio. */
import { useState, type FormEvent, type ReactNode } from 'react';
import { porQueNoLaCuenta, revisarCodigo, type TipoDeCodigo } from '../../lib/cuentaCobro';
import type { Fallo, Respuesta } from '../../lib/titulares';
import { Campo } from './CamposDeQuienVende';
import { NoSeGuardo } from './ConMiCuenta';

interface Props<T> {
  boton: string;
  mandar: (codigo: string) => Promise<Respuesta<T>>;
  alGuardar: (datos: T) => void;
  alVolver: () => void;
  /** Qué no se puede hacer sin la aplicación ni los códigos de repuesto. */
  sinCodigos?: string;
  porQue?: (fallo: Fallo) => string;
  children?: ReactNode;
}

const CAMPO = 'cuenta-cobro-codigo';

export function PedirCodigo<T>({
  boton,
  mandar,
  alGuardar,
  alVolver,
  sinCodigos = 'cambiar la cuenta',
  porQue = porQueNoLaCuenta,
  children,
}: Props<T>) {
  const [tipo, setTipo] = useState<TipoDeCodigo>('aplicacion');
  const [codigo, setCodigo] = useState('');
  const [fallo, setFallo] = useState<{ texto: string; vencida: boolean; enElCodigo: boolean } | null>(null);
  const [mandando, setMandando] = useState(false);

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    if (mandando) return;
    const mal = revisarCodigo(codigo, tipo);
    if (mal !== null) {
      setFallo({ texto: mal, vencida: false, enElCodigo: true });
      document.getElementById(CAMPO)?.focus();
      return;
    }
    setFallo(null);
    setMandando(true);
    const r = await mandar(codigo.trim());
    setMandando(false);
    if (r.ok) {
      alGuardar(r.datos);
      return;
    }
    // Cada código sirve una sola vez: el que se mandó no se repite.
    setCodigo('');
    const enElCodigo = r.codigo === 'codigo';
    setFallo({ texto: porQue(r), vencida: r.estado === 401, enElCodigo });
    if (enElCodigo) document.getElementById(CAMPO)?.focus();
  };
  const deRepuesto = tipo === 'repuesto';

  return (
    <>
      <form className="gestion-paso" onSubmit={(e) => void enviar(e)} noValidate>
        {children}
        <p>
          {deRepuesto
            ? 'Escribí uno de los códigos que guardaste al activar el segundo paso. Cada uno sirve una sola vez.'
            : 'Abrí tu aplicación de códigos y poné el que ves ahora.'}
        </p>
        <Campo
          key={tipo}
          id={CAMPO}
          titulo={deRepuesto ? 'Código de repuesto' : 'Código'}
          ayuda={`${deRepuesto ? 'Son 10 letras y números.' : 'Son 6 números.'} No se lo digas a nadie: nunca te lo vamos a pedir.`}
          valor={codigo}
          alCambiar={setCodigo}
          mal={fallo?.enElCodigo === true}
          largo={20}
          completar={deRepuesto ? 'off' : 'one-time-code'}
          teclado={deRepuesto ? undefined : 'numeric'}
          sinCorregir
        />
        <div className="gestion-botones">
          {/* Sin «disabled»: si falla, el foco sigue en el botón. */}
          <button type="submit" className="datos-boton gestion-principal" aria-disabled={mandando}>
            {mandando ? 'Un momento…' : boton}
          </button>
          <button type="button" className="datos-boton" disabled={mandando} onClick={alVolver}>
            Volver
          </button>
        </div>
        <p>
          <button
            type="button"
            className="datos-boton"
            disabled={mandando}
            onClick={() => {
              setTipo(deRepuesto ? 'aplicacion' : 'repuesto');
              setCodigo('');
              setFallo(null);
            }}
          >
            {deRepuesto ? 'Usar el código de la aplicación' : 'Usar un código de repuesto'}
          </button>
        </p>
        <p className="datos-nota">
          ¿No tenés la aplicación ni los códigos de repuesto? Por ahora, sin uno de los dos no se puede {sinCodigos}.
        </p>
      </form>
      {/* Afuera del formulario: el de ingreso no puede ir adentro de otro. */}
      {fallo !== null && <NoSeGuardo key={fallo.texto} texto={fallo.texto} vencida={fallo.vencida} alIngresar={() => setFallo(null)} />}
    </>
  );
}
