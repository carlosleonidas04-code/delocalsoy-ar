/**
 * Comprobar titulares (5.7, parte C): que quien vende sea quien dice ser. Los
 * datos de la persona están tapados y abrirlos queda anotado. El número de
 * expediente se escribe para comparar y no se guarda. Quién puede y qué falta
 * lo controla el servidor en cada pedido.
 */
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { COMPROBACIONES } from '@delocalsoy/contracts';
import '../components/datos/datos.css';
import { Paginador } from '../components/datos/Paginador';
import { SeccionDeLectura } from '../components/datos/SeccionDeLectura';
import { TituloDePantalla } from '../components/datos/TituloDePantalla';
import { Esperando } from '../components/Esperando';
import { FallaEnPalabras } from '../components/FallaEnPalabras';
import { FaltaSegundoPaso } from '../components/gestion/FaltaSegundoPaso';
import '../components/gestion/gestion.css';
import { IngresarCuenta } from '../components/IngresarCuenta';
import { Comprobar, type Marca } from '../components/titulares/Comprobar';
import { NoSeGuardo } from '../components/titulares/ConMiCuenta';
import { DecidirCuenta, desdeCuandoEspera } from '../components/titulares/DecidirCuenta';
import { DatosALaVista } from '../components/titulares/DatosALaVista';
import '../components/titulares/titulares.css';
import { useLectura } from '../hooks/useLectura';
import { useQuienEntra } from '../hooks/useQuienEntra';
import { leerCuentasPorRevisar, type CuentaPorRevisar, type PaginaDeCuentas } from '../lib/cuentaCobro';
import { MINIMO_DEL_MOTIVO, YA_SE_DECIDIO, largoDelMotivo } from '../lib/gestion';
import {
  QUE_ES,
  cuandoReclamo,
  enPalabrasDeModeracion,
  leerTitulares,
  lugarDe,
  mandar,
  type DatosDeQuienVende,
  type PaginaDeTitulares,
  type TitularPorRevisar,
} from '../lib/titulares';

type Comprobacion = (typeof COMPROBACIONES)[number];
type Accion = 'comprobar' | 'pedir_correccion' | 'no_comprobar';

const COMO = [
  ['visita', 'En una visita al local'],
  ['videollamada', 'En una videollamada'],
  ['llamada', 'Llamando al teléfono del cartel'],
] as const;

const QUEDO: Record<Accion, { texto: string; despues: string }> = {
  comprobar: { texto: '✓ Titular comprobado.', despues: 'Lo ve en Mi comercio. Si otra persona también lo había reclamado, lee que se comprobó a otra.' },
  pedir_correccion: { texto: '✓ Le pedimos que lo corrija.', despues: 'Lee tu motivo en Mi comercio y puede mandarlo de nuevo.' },
  no_comprobar: { texto: '✓ El reclamo quedó sin confirmar.', despues: 'Lee tu motivo en Mi comercio y puede reclamar de nuevo.' },
};

type FalloALaVista = { texto: string; vencida: boolean };

function LoQueMando({
  t,
  datos,
  alLeer,
  alFallar,
}: {
  t: TitularPorRevisar;
  datos: DatosDeQuienVende | null;
  alLeer: (d: DatosDeQuienVende) => void;
  /** Lo muestra quien la usa: esto va adentro de un formulario. */
  alFallar: (fallo: FalloALaVista | null) => void;
}) {
  const [abriendo, setAbriendo] = useState(false);
  const titulo = useRef<HTMLHeadingElement>(null);
  const abrir = async () => {
    setAbriendo(true);
    alFallar(null);
    const r = await mandar<DatosDeQuienVende & { entro: string }>('GET', `/api/gestion/titulares/${encodeURIComponent(t.reclamo_id)}/datos`);
    setAbriendo(false);
    if (!r.ok) alFallar({ texto: enPalabrasDeModeracion(r), vencida: r.estado === 401 });
    // Lo mandó de nuevo después de cargar la lista: lo que se marque valdría para lo de antes.
    else if (r.datos.entro !== t.entro) alFallar({ texto: YA_SE_DECIDIO, vencida: false });
    else {
      alLeer(r.datos);
      titulo.current?.focus();
    }
  };
  return (
    <section>
      <h3 ref={titulo} tabIndex={-1}>
        Lo que mandó
      </h3>
      {datos === null ? (
        <>
          <p>Son datos de una persona. Al abrirlos queda anotado que los miraste.</p>
          <button type="button" id="titular-ver-datos" className="datos-boton" disabled={abriendo} onClick={() => void abrir()}>
            {abriendo ? 'Abriendo…' : 'Ver los datos'}
          </button>
        </>
      ) : (
        <>
          <DatosALaVista datos={datos} />
          {datos.data_fiscal_url !== null && (
            <p>
              <a className="datos-enlace" href={datos.data_fiscal_url} target="_blank" rel="noopener noreferrer nofollow">
                Ver su Data Fiscal
              </a>
            </p>
          )}
          <p className="datos-nota">El domicilio y el correo los declara el comercio. Fijate solo que estén completos.</p>
        </>
      )}
    </section>
  );
}

function Comparar({ reclamoId }: { reclamoId: string }) {
  const [numero, setNumero] = useState('');
  const [dice, setDice] = useState<string | null>(null);
  const [comparando, setComparando] = useState(false);
  const comparar = async () => {
    if (numero.trim().length < 4) {
      setDice('Escribí el número que te dio el municipio.');
      return;
    }
    setComparando(true);
    const r = await mandar<{ igual: boolean }>('POST', `/api/gestion/titulares/${encodeURIComponent(reclamoId)}/comparar`, {
      expediente: numero,
    });
    setComparando(false);
    if (r.ok) setDice(r.datos.igual ? '✓ Es el mismo número.' : 'No es el mismo número.');
    else if (r.estado === 404) setDice('No hay un número guardado para comparar. Pedile que lo mande.');
    else setDice(enPalabrasDeModeracion(r));
  };
  return (
    <div>
      <label htmlFor="titular-numero">Número que te dio el municipio</label>
      <p id="titular-numero-ayuda" className="datos-nota">
        Lo comparamos con la huella guardada. El número no se guarda.
      </p>
      <input
        id="titular-numero"
        className="gestion-campo"
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        maxLength={60}
        value={numero}
        aria-describedby="titular-numero-ayuda"
        onChange={(e) => {
          setNumero(e.target.value);
          setDice(null);
        }}
        onKeyDown={(e) => {
          // Enter compara: no manda la decisión.
          if (e.key !== 'Enter') return;
          e.preventDefault();
          void comparar();
        }}
      />
      <p>
        <button type="button" className="datos-boton" disabled={comparando} onClick={() => void comparar()}>
          {comparando ? 'Comparando…' : 'Comparar'}
        </button>
      </p>
      <p role="status">{dice}</p>
    </div>
  );
}

function Decidir({ t, alVolver }: { t: TitularPorRevisar; alVolver: () => void }) {
  const [datos, setDatos] = useState<DatosDeQuienVende | null>(null);
  const [marcas, setMarcas] = useState<Record<Comprobacion, Marca>>({ ok_cuit: t.ok_cuit, ok_comercio: t.ok_comercio, ok_persona: null });
  const [como, setComo] = useState<(typeof COMO)[number][0] | null>(null);
  const [motivo, setMotivo] = useState('');
  const [sinRelacion, setSinRelacion] = useState(false);
  const [fallo, setFallo] = useState<{ texto: string; vencida: boolean } | null>(null);
  const [leFalta, setLeFalta] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [quedo, setQuedo] = useState<Accion | null>(null);
  const yaEsTitular = t.que_es === 'cambio_de_datos';

  if (quedo !== null) {
    return (
      <>
        <TituloDePantalla key="listo" nivel={2}>Listo</TituloDePantalla>
        <p>{t.comercio}</p>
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

  const marcar = (c: Comprobacion) => (m: Marca) => setMarcas((antes) => ({ ...antes, [c]: m }));
  const algoNoCoincide = COMPROBACIONES.some((c) => marcas[c] === false);
  const pideCorregir = algoNoCoincide || leFalta;
  const conMotivo = pideCorregir || t.propio;
  // Lo que hay que corregir no va si al final se confirma: ahí solo cuenta el motivo de quien es parte.
  const llevaMotivo = (accion: Accion) => t.propio || accion !== 'comprobar';

  const queFalta = (accion: Accion): string | null => {
    if (datos === null) return 'Primero mirá los datos que mandó.';
    if (accion === 'comprobar' && !COMPROBACIONES.every((c) => marcas[c] === true)) return 'Faltan comprobaciones.';
    if (accion === 'comprobar' && como === null) return 'Decí cómo comprobaste que es quien dice ser.';
    if (llevaMotivo(accion) && largoDelMotivo(motivo) < MINIMO_DEL_MOTIVO) return `El motivo necesita al menos ${MINIMO_DEL_MOTIVO} letras.`;
    return t.propio || sinRelacion ? null : 'Marcá que no tenés relación.';
  };

  const decidir = async (accion: Accion) => {
    const falta = queFalta(accion);
    if (falta !== null) {
      setFallo({ texto: falta, vencida: false });
      return;
    }
    setFallo(null);
    setGuardando(true);
    const vistas = Object.fromEntries(COMPROBACIONES.filter((c) => marcas[c] !== null).map((c) => [c, marcas[c]]));
    const r = await mandar('POST', `/api/gestion/titulares/${encodeURIComponent(t.reclamo_id)}/decision`, {
      accion,
      entro: t.entro,
      ...vistas,
      ...(marcas.ok_persona === true && como !== null ? { persona_como: como } : {}),
      ...(llevaMotivo(accion) ? { motivo: motivo.trim() } : {}),
      ...(t.propio ? { propio: true } : { sin_relacion: true }),
    });
    setGuardando(false);
    if (r.ok) {
      setQuedo(accion);
      return;
    }
    if (r.falta.length > 0) setLeFalta(true);
    setFallo({ texto: enPalabrasDeModeracion(r), vencida: r.estado === 401 });
  };

  return (
    <>
      <button type="button" className="datos-boton" onClick={alVolver}>
        Volver a la lista
      </button>
      <TituloDePantalla nivel={2}>{t.comercio}</TituloDePantalla>
      <p className="datos-nota">
        {QUE_ES[t.que_es]} · {cuandoReclamo(t)} · {lugarDe(t.nodo_key, t.lugar)}
      </p>
      {t.que_es === 'dos_personas' && (
        <p>
          Cada reclamo se mira por separado. Si confirmás a esta persona, los otros se cierran. A ninguna le digas quién es la
          otra.
        </p>
      )}
      {t.que_es === 'cambio_de_titular' && (
        <p>
          {t.con_codigo
            ? 'Quien es titular se lo está pasando. El comercio no publica ni recibe pedidos hasta que decidas.'
            : 'Ya vende con otro titular, y sigue vendiendo hasta que decidas.'}{' '}
          Si confirmás a esta persona, la anterior deja de serlo.
        </p>
      )}
      {yaEsTitular && (
        <p>Ya es titular y cambió su nombre, su CUIT o algo que le pediste. No publica ni recibe pedidos hasta que termines.</p>
      )}
      <form
        className="gestion-paso"
        noValidate
        onSubmit={(e: FormEvent) => {
          e.preventDefault();
          void decidir(pideCorregir ? 'pedir_correccion' : 'comprobar');
        }}
      >
        <LoQueMando
          t={t}
          datos={datos}
          alFallar={setFallo}
          alLeer={(d) => {
            setDatos(d);
            setFallo(null); // «Primero mirá los datos» ya no vale
          }}
        />
        <Comprobar
          id="ok_cuit"
          titulo="El CUIT es suyo"
          ayuda="Buscalo en la constancia de ARCA. Tiene que estar activo y a ese nombre."
          valor={marcas.ok_cuit}
          alMarcar={marcar('ok_cuit')}
        />
        <Comprobar
          id="ok_comercio"
          titulo="El comercio es suyo"
          ayuda={
            t.con_codigo
              ? 'Se lo pasó quien es titular hoy, con un código. Fijate que la constancia o la habilitación ya nombren a esta persona, o preguntale a quien lo pasa.'
              : t.metodo === 'expediente'
              ? 'Pedile al municipio el número de expediente de la habilitación y comparalo.'
              : 'Eligió comprobarlo con el CUIT: fijate que la constancia o la habilitación nombren a este comercio.'
          }
          valor={marcas.ok_comercio}
          alMarcar={marcar('ok_comercio')}
        >
          {t.metodo === 'expediente' && <Comparar reclamoId={t.reclamo_id} />}
        </Comprobar>
        <Comprobar
          id="ok_persona"
          titulo="Es quien dice ser"
          ayuda="Llamá al teléfono del cartel, o pasá por el local, y preguntá por el titular. No uses un teléfono que te haya pasado quien reclama."
          valor={marcas.ok_persona}
          alMarcar={marcar('ok_persona')}
        />
        {marcas.ok_persona === true && (
          <fieldset>
            <legend>¿Cómo lo comprobaste?</legend>
            {COMO.map(([clave, texto]) => (
              <label key={clave} className="gestion-opcion">
                <input type="radio" name="titular-como" checked={como === clave} onChange={() => setComo(clave)} />
                {texto}
              </label>
            ))}
          </fieldset>
        )}
        {conMotivo && (
          <>
            <label htmlFor="titular-motivo">{pideCorregir ? '¿Qué tiene que corregir?' : 'Motivo'}</label>
            <p id="titular-motivo-ayuda" className="datos-nota">
              Lo lee quien reclamó. Sin nombres ni números. Mínimo {MINIMO_DEL_MOTIVO} letras.
            </p>
            <textarea
              id="titular-motivo"
              rows={3}
              maxLength={500}
              value={motivo}
              aria-describedby="titular-motivo-ayuda"
              onChange={(e) => setMotivo(e.target.value)}
            />
          </>
        )}
        {t.propio ? (
          <p>También reclamaste este comercio. Podés decidir igual, y en el registro queda dicho que es el tuyo.</p>
        ) : (
          <label className="gestion-opcion">
            <input type="checkbox" checked={sinRelacion} onChange={(e) => setSinRelacion(e.target.checked)} />
            No tengo relación con ninguna de las partes ni con un comercio que compita.
          </label>
        )}
        <div className="gestion-botones">
          <button type="submit" className="datos-boton gestion-principal" disabled={guardando}>
            {guardando ? 'Guardando…' : pideCorregir ? 'Pedir que lo corrija' : 'Confirmar al titular'}
          </button>
          {leFalta && !algoNoCoincide && (
            <button type="button" className="datos-boton" disabled={guardando} onClick={() => void decidir('comprobar')}>
              Probar de nuevo confirmarlo
            </button>
          )}
          {algoNoCoincide && !yaEsTitular && (
            <button type="button" className="datos-boton" disabled={guardando} onClick={() => void decidir('no_comprobar')}>
              No confirmar este reclamo
            </button>
          )}
        </div>
        <p className="datos-nota">Queda registrado con fecha. No se publica quién lo hizo.</p>
      </form>
      {/* Afuera del formulario: el de ingreso no puede ir adentro de otro. */}
      {fallo !== null && <NoSeGuardo key={fallo.texto} {...fallo} alIngresar={() => setFallo(null)} />}
    </>
  );
}

const LISTA_DE_CUENTAS = 'cuentas-lista';

function Lista({ alIngresar }: { alIngresar: () => void }) {
  const [abierto, setAbierto] = useState<{ titular: TitularPorRevisar } | { cuenta: CuentaPorRevisar } | null>(null);
  const [volvioA, setVolvioA] = useState<string | null>(null);
  const [pagina, setPagina] = useState(1);
  const [paginaDeCuentas, setPaginaDeCuentas] = useState(1);
  const lectura = useLectura(leerTitulares, `/api/gestion/titulares?pagina=${pagina}`);
  const cuentas = useLectura(leerCuentasPorRevisar, `/api/gestion/cuentas-cobro?pagina=${paginaDeCuentas}`);
  const reintentar = () => {
    lectura.reintentar();
    cuentas.reintentar();
  };

  // Se decidió lo último de la última página: se muestra la anterior.
  useEffect(() => {
    if (lectura.datos?.data.length === 0 && pagina > 1) setPagina(pagina - 1);
  }, [lectura.datos, pagina]);
  useEffect(() => {
    if (cuentas.datos?.data.length === 0 && paginaDeCuentas > 1) setPaginaDeCuentas(paginaDeCuentas - 1);
  }, [cuentas.datos, paginaDeCuentas]);
  // Las dos listas: si llega primero la de arriba, corre a la otra de lugar.
  const esperando = lectura.estado === 'cargando' || cuentas.estado === 'cargando';
  useEffect(() => {
    if (volvioA === null || abierto !== null || esperando) return;
    document.getElementById(volvioA)?.focus();
    setVolvioA(null);
  }, [volvioA, abierto, esperando]);

  const volverA = (lista: string) => () => {
    setAbierto(null);
    setVolvioA(lista);
    reintentar();
  };
  if (abierto !== null && 'titular' in abierto) {
    return <Decidir key={abierto.titular.reclamo_id} t={abierto.titular} alVolver={volverA('titulares-lista')} />;
  }
  if (abierto !== null) return <DecidirCuenta key={abierto.cuenta.cuenta_id} c={abierto.cuenta} alVolver={volverA(LISTA_DE_CUENTAS)} />;
  if (lectura.falla?.causa === 'sesionVencida' || cuentas.falla?.causa === 'sesionVencida') {
    return (
      <IngresarCuenta
        motivo="Tu sesión se venció. Ingresá de nuevo para seguir."
        tomaElFoco
        onListo={() => {
          reintentar();
          alIngresar();
        }}
        onCancelar={() => {
          window.location.hash = '#mas';
        }}
      />
    );
  }
  return (
    <>
      <SeccionDeLectura<PaginaDeTitulares>
        id="titulares-lista"
        titulo="Por comprobar · del más viejo al más nuevo"
        lectura={lectura}
        espera="Cargando los reclamos…"
        vacio="No hay nadie esperando. Todos los reclamos ya tienen respuesta."
        estaVacia={({ data }) => data.length === 0}
        lleno={({ data, total, por_pagina }, encabezado) => (
          <>
            <ul>
              {data.map((t) => (
                <li key={t.reclamo_id}>
                  <button type="button" className="gestion-fila" onClick={() => setAbierto({ titular: t })}>
                    <span className="datos-nota">{QUE_ES[t.que_es]}</span>
                    <strong>{t.comercio}</strong>
                    <span>
                      {cuandoReclamo(t)} · {lugarDe(t.nodo_key, t.lugar)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            <Paginador
              titulo="Por comprobar"
              pagina={pagina}
              porPagina={por_pagina}
              total={total}
              onPasar={(nueva) => {
                encabezado.current?.focus();
                setPagina(nueva);
              }}
            />
            <p className="datos-nota">
              Mientras esperan, la ficha se ve. Un reclamo nuevo no frena a un comercio que ya tiene titular.
            </p>
          </>
        )}
      />
      <SeccionDeLectura<PaginaDeCuentas>
        id={LISTA_DE_CUENTAS}
        titulo="Cuentas para cobrar"
        lectura={cuentas}
        espera="Cargando las cuentas…"
        vacio="No hay ninguna cuenta esperando."
        estaVacia={({ data }) => data.length === 0}
        lleno={({ data, total, por_pagina }, encabezado) => (
          <>
            <ul>
              {data.map((c) => (
                <li key={c.cuenta_id}>
                  <button type="button" className="gestion-fila" onClick={() => setAbierto({ cuenta: c })}>
                    <strong>{c.comercio}</strong>
                    <span>
                      {desdeCuandoEspera(c)} · {lugarDe(c.nodo_key)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            <Paginador
              titulo="Cuentas para cobrar"
              pagina={paginaDeCuentas}
              porPagina={por_pagina}
              total={total}
              onPasar={(nueva) => {
                encabezado.current?.focus();
                setPaginaDeCuentas(nueva);
              }}
            />
            <p className="datos-nota">Mientras esperan no se muestran a nadie, y se cobra en efectivo.</p>
          </>
        )}
      />
    </>
  );
}

export default function PantallaTitulares() {
  const { revision, causa, revisar, refrescar, sinSesion, faltaSegundoPaso, puedeModerar } = useQuienEntra();
  const alTitulo = () => document.querySelector<HTMLElement>('.pantalla-datos h1')?.focus();
  return (
    <div className="card pantalla-datos">
      <p>
        <a className="datos-enlace" href="#/gestion">
          Gestión
        </a>
      </p>
      <TituloDePantalla>Comprobar titulares</TituloDePantalla>
      <p>Que quien vende sea quien dice ser.</p>
      {puedeModerar ? (
        <Lista
          alIngresar={() => {
            alTitulo();
            void refrescar().catch(() => undefined);
          }}
        />
      ) : revision === 'pendiente' ? (
        <Esperando texto="Cargando los reclamos…" onReintentar={revisar} />
      ) : revision === 'falla' ? (
        <FallaEnPalabras causa={causa} onReintentar={revisar} />
      ) : (
        <>
          <p>Esta parte es solo para quienes moderan.</p>
          {faltaSegundoPaso && <FaltaSegundoPaso />}
          {sinSesion && (
            <IngresarCuenta
              onListo={() => {
                alTitulo();
                revisar();
              }}
              onCancelar={() => {
                window.location.hash = '#mas';
              }}
            />
          )}
        </>
      )}
    </div>
  );
}
