/**
 * La cuenta para cobrar de un comercio, para quien modera (5.7, parte D): se
 * mira en un banco o billetera a nombre de quién está, sin mandar plata. Los
 * datos están tapados y abrirlos queda anotado.
 */
import { useRef, useState, type FormEvent } from 'react';
import { enGrupos, nombreDelTipo, type CuentaAbierta, type CuentaPorRevisar } from '../../lib/cuentaCobro';
import { fechaCorta } from '../../lib/fechas';
import { MINIMO_DEL_MOTIVO, YA_SE_DECIDIO, largoDelMotivo } from '../../lib/gestion';
import { cuitConGuiones, enPalabrasDeModeracion, lugarDe, mandar } from '../../lib/titulares';
import { TituloDePantalla } from '../datos/TituloDePantalla';
import { Comprobar, type Marca } from './Comprobar';
import { NoSeGuardo } from './ConMiCuenta';

const QUEDO = {
  coincide: {
    texto: '✓ La cuenta es del titular.',
    despues: 'Se muestra solo en los pedidos que acepte. Si reemplaza a otra, recién a las 24 horas de cargarla.',
  },
  no_coincide: { texto: '✓ Le avisamos que no coincide.', despues: 'La cuenta se borró y no se muestra a nadie. Puede cargar otra.' },
} as const;

export function DecidirCuenta({ c, alVolver }: { c: CuentaPorRevisar; alVolver: () => void }) {
  const [datos, setDatos] = useState<CuentaAbierta | null>(null);
  const [marca, setMarca] = useState<Marca>(null);
  const [motivo, setMotivo] = useState('');
  const [sinRelacion, setSinRelacion] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const [fallo, setFallo] = useState<{ texto: string; vencida: boolean } | null>(null);
  const [quedo, setQuedo] = useState<keyof typeof QUEDO | null>(null);
  const comparar = useRef<HTMLHeadingElement>(null);
  const camino = `/api/gestion/cuentas-cobro/${encodeURIComponent(c.cuenta_id)}`;

  if (quedo !== null) {
    return (
      <>
        <TituloDePantalla key="listo" nivel={2}>
          Listo
        </TituloDePantalla>
        <p>{c.comercio}</p>
        <p>{QUEDO[quedo].texto}</p>
        <p>{QUEDO[quedo].despues}</p>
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

  const abrir = async () => {
    setOcupado(true);
    setFallo(null);
    const r = await mandar<CuentaAbierta>('GET', `${camino}/datos`);
    setOcupado(false);
    if (!r.ok) setFallo({ texto: enPalabrasDeModeracion(r), vencida: r.estado === 401 });
    // Cambió después de cargar la lista: se vuelve a empezar.
    else if (r.datos.entro !== c.entro) setFallo({ texto: YA_SE_DECIDIO, vencida: false });
    else {
      setDatos(r.datos);
      comparar.current?.focus();
    }
  };

  const queFalta = (): string | null => {
    if (datos === null) return 'Primero mirá los datos que mandó.';
    if (marca === null) return 'Falta comparar la cuenta.';
    if (c.propio) return largoDelMotivo(motivo) < MINIMO_DEL_MOTIVO ? `El motivo necesita al menos ${MINIMO_DEL_MOTIVO} letras.` : null;
    return sinRelacion ? null : 'Marcá que no tenés relación.';
  };

  const decidir = async (e: FormEvent) => {
    e.preventDefault();
    const falta = queFalta();
    if (falta !== null) {
      setFallo({ texto: falta, vencida: false });
      return;
    }
    const accion = marca ? 'coincide' : 'no_coincide';
    setFallo(null);
    setOcupado(true);
    const r = await mandar('POST', `${camino}/decision`, {
      accion,
      entro: c.entro,
      ...(c.propio ? { propio: true, motivo: motivo.trim() } : { sin_relacion: true }),
    });
    setOcupado(false);
    if (r.ok) setQuedo(accion);
    else setFallo({ texto: enPalabrasDeModeracion(r), vencida: r.estado === 401 });
  };

  return (
    <>
      <button type="button" className="datos-boton" onClick={alVolver}>
        Volver a la lista
      </button>
      <TituloDePantalla key="decidir" nivel={2}>
        {c.comercio}
      </TituloDePantalla>
      <p className="datos-nota">
        Cuenta para cobrar · {desdeCuandoEspera(c)} · {lugarDe(c.nodo_key)}
      </p>
      <form className="gestion-paso" noValidate onSubmit={(e) => void decidir(e)}>
        <section>
          <h3 ref={comparar} tabIndex={-1}>
            Lo que hay que comparar
          </h3>
          {datos === null ? (
            <>
              <p>Son datos de una persona. Al abrirlos queda anotado que los miraste.</p>
              <button type="button" className="datos-boton" disabled={ocupado} onClick={() => void abrir()}>
                Ver los datos
              </button>
            </>
          ) : (
            <dl className="titular-datos">
              <div>
                <dt>Titular comprobado</dt>
                <dd>{datos.nombre_legal}</dd>
              </div>
              <div>
                <dt>Su CUIT</dt>
                <dd>{cuitConGuiones(datos.cuit)}</dd>
              </div>
              <div>
                <dt>Cuenta cargada · {nombreDelTipo(datos.tipo)}</dt>
                <dd>{enGrupos(datos)}</dd>
              </div>
            </dl>
          )}
        </section>
        <Comprobar
          id="cuenta"
          titulo="La cuenta es del titular"
          ayuda="Ponela en tu banco o billetera, como para transferir. Vas a ver a nombre de quién está: tienen que coincidir el nombre y el CUIT. No mandes plata."
          valor={marca}
          alMarcar={(m) => {
            setMarca(m);
            setFallo(null); // «Falta comparar la cuenta» ya no vale
          }}
        />
        {c.propio ? (
          <>
            <p>También reclamaste este comercio. Podés decidir igual, y en el registro queda dicho que es el tuyo.</p>
            <label htmlFor="cuenta-motivo">Motivo</label>
            <p id="cuenta-motivo-ayuda" className="datos-nota">
              Queda en el registro. Sin nombres ni números. Mínimo {MINIMO_DEL_MOTIVO} letras.
            </p>
            <textarea
              id="cuenta-motivo"
              rows={3}
              maxLength={500}
              value={motivo}
              aria-describedby="cuenta-motivo-ayuda"
              onChange={(e) => setMotivo(e.target.value)}
            />
          </>
        ) : (
          <label className="gestion-opcion">
            <input type="checkbox" checked={sinRelacion} onChange={(e) => setSinRelacion(e.target.checked)} />
            No tengo relación con este comercio ni con uno que compita.
          </label>
        )}
        <div className="gestion-botones">
          <button type="submit" className="datos-boton gestion-principal" disabled={ocupado}>
            {ocupado ? 'Un momento…' : marca === false ? 'Avisar que no coincide' : 'Mostrarla en sus pedidos'}
          </button>
        </div>
        <p className="datos-nota">Queda registrado con fecha. No se publica quién lo hizo.</p>
      </form>
      {/* Afuera del formulario: el de ingreso no puede ir adentro de otro. */}
      {fallo !== null && <NoSeGuardo key={fallo.texto} {...fallo} alIngresar={() => setFallo(null)} />}
    </>
  );
}

/** Si el titular se comprobó después de cargarla, `entro` es ese día: por eso no dice «la cargó». */
export const desdeCuandoEspera = (c: CuentaPorRevisar): string => `Espera desde el ${fechaCorta(c.entro) ?? 'sin fecha'}`;
