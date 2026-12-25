/**
 * Comprobar un registro (WP-2.18; textos de «Comprobar un registro» en
 * docs/pantallas/FICHAS_PANTALLAS_ROLES.md): seguir algo por su código, saber si
 * un sello sigue igual y cómo está el registro entero. Pública, sin cuenta.
 */
import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { SeccionDeLectura } from '../components/datos/SeccionDeLectura';
import { TituloDePantalla } from '../components/datos/TituloDePantalla';
import '../components/datos/datos.css';
import { useLectura } from '../hooks/useLectura';
import { coberturaSellos } from '../lib/artefactoA4';
import {
  CLASES,
  codigoPosible,
  huellaCompleta,
  leerControl,
  leerHistoria,
  leerHuella,
  pasoEnPalabras,
  type Historia,
  type SelloComprobado,
} from '../lib/comprobar';
import { fechaYHora } from '../lib/fechas';
import { leerTipos } from '../lib/libroSellos';
import { selloEnPalabras } from '../lib/sellosEnPalabras';
import './PantallaComprobar.css';

export type VistaComprobar = 'codigo' | 'huella' | 'registro';
const VISTAS: ReadonlyArray<[VistaComprobar, string]> = [
  ['codigo', 'Con un código'],
  ['huella', 'Con una huella'],
  ['registro', 'Todo el registro'],
];

const leerLosTipos = () => leerTipos();
const leerElControl = () => leerControl();
const leerUnaHistoria = (codigo: string) => leerHistoria(codigo);
const leerUnaHuella = (huella: string) => leerHuella(huella);
const nunca = () => false;
const cuando = (fecha: string) => fechaYHora(fecha) ?? 'sin fecha';

/** Un campo y su botón. El error se anuncia, queda unido al campo y le devuelve el foco. */
function Buscador({
  id,
  etiqueta,
  nota,
  boton,
  inicial = '',
  alBuscar,
}: {
  id: string;
  etiqueta: string;
  nota: string;
  boton: string;
  inicial?: string;
  /** Devuelve qué falta, o null si se pudo buscar. */
  alBuscar: (escrito: string) => string | null;
}) {
  const [escrito, setEscrito] = useState(inicial);
  const [falta, setFalta] = useState<string | null>(null);
  const campo = useRef<HTMLInputElement>(null);
  const enviar = (e: FormEvent) => {
    e.preventDefault();
    const error = alBuscar(escrito);
    setFalta(error);
    if (error !== null) campo.current?.focus();
  };
  return (
    <form onSubmit={enviar} noValidate>
      <label htmlFor={id}>{etiqueta}</label>
      <input
        id={id}
        ref={campo}
        className="comprobar-campo"
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        aria-describedby={`${id}-nota ${id}-falta`}
        aria-invalid={falta !== null}
        value={escrito}
        onChange={(e) => setEscrito(e.target.value)}
      />
      <p id={`${id}-nota`} className="datos-nota">
        {nota}
      </p>
      <p id={`${id}-falta`} role="alert" className="comprobar-falta">
        {falta}
      </p>
      <button type="submit" className="datos-boton">
        {boton}
      </button>
    </form>
  );
}

/** Lo que se encontró, con el foco en su título cuando llega. */
function Resultado({ titulo, children }: { titulo: string; children: ReactNode }) {
  const encabezado = useRef<HTMLHeadingElement>(null);
  useEffect(() => encabezado.current?.focus(), []);
  return (
    <>
      <h3 ref={encabezado} tabIndex={-1}>
        {titulo}
      </h3>
      {children}
    </>
  );
}

function LaHistoria({ historia }: { historia: Historia | null }) {
  if (historia === null) {
    return (
      <Resultado titulo="No encontramos ese código">
        <p>Fijate que esté bien escrito. Lo que no está publicado tampoco aparece.</p>
      </Resultado>
    );
  }
  const { codigo, clase, titulo, pasos } = historia;
  return (
    <Resultado titulo={titulo === null ? CLASES[clase] : `${CLASES[clase]}: ${titulo}`}>
      <p className="datos-nota">Código {codigo}</p>
      {pasos.length === 0 ? (
        <p>Existe, pero no tiene ningún paso con sello.</p>
      ) : (
        <>
          <ol className="comprobar-pasos">
            {pasos.map((paso, i) => (
              <li key={i}>
                <strong>{pasoEnPalabras(clase, paso)}</strong>
                <span className="datos-nota">
                  {(paso.cuantos ?? 1) > 1 && 'La última, '}
                  {cuando(paso.occurred_at)}
                </span>
                {paso.motivo !== undefined && <span>Motivo: {paso.motivo}</span>}
              </li>
            ))}
          </ol>
          <p>Cada paso tiene su sello. No decimos quién lo hizo.</p>
        </>
      )}
    </Resultado>
  );
}

function PorCodigo({ deLaDireccion }: { deLaDireccion: string | null }) {
  const [codigo, setCodigo] = useState(deLaDireccion);
  const lectura = useLectura(leerUnaHistoria, codigo);
  return (
    <>
      <Buscador
        id="comprobar-codigo"
        etiqueta="Código"
        nota="De un reporte, un comercio o una oportunidad. El de tus reportes está en «Mis reportes»."
        boton="Ver su historia"
        inicial={deLaDireccion ?? ''}
        alBuscar={(escrito) => {
          if (escrito.trim() === '') return 'Escribí un código.';
          const posible = codigoPosible(escrito);
          if (posible === null) return 'Un código lleva solo letras, números y guiones.';
          if (posible === codigo) lectura.reintentar();
          setCodigo(posible);
          return null;
        }}
      />
      {codigo !== null && (
        <SeccionDeLectura<Historia | null>
          id="comprobar-historia"
          titulo="Su historia"
          lectura={lectura}
          espera="Buscando su historia…"
          vacio=""
          estaVacia={nunca}
          lleno={(historia) => <LaHistoria historia={historia} />}
        />
      )}
    </>
  );
}

const CONTROL: Readonly<Record<SelloComprobado['control'], [string, string]>> = {
  coincide: ['✓ La huella coincide', 'No fue modificado desde que se guardó.'],
  no_coincide: ['El sello no está como se guardó', 'Su contenido cambió después. Eso no tendría que pasar.'],
  sin_control: ['Hay un sello con esa huella', 'Es anterior al control: no podemos decir si cambió.'],
};

function LaHuella({ sello }: { sello: SelloComprobado | null }) {
  if (sello === null) {
    return (
      <Resultado titulo="No hay ningún sello público con esa huella">
        <p>Fijate que esté completa.</p>
      </Resultado>
    );
  }
  const [titulo, explicacion] = CONTROL[sello.control];
  return (
    <Resultado titulo={titulo}>
      <p>
        Es un sello del {cuando(sello.occurred_at)}. {selloEnPalabras(sello.type)} {explicacion}
      </p>
    </Resultado>
  );
}

function PorHuella() {
  const [huella, setHuella] = useState<string | null>(null);
  const lectura = useLectura(leerUnaHuella, huella);
  return (
    <>
      <Buscador
        id="comprobar-huella"
        etiqueta="Pegá la huella"
        nota="Es el código largo que acompaña a un sello. Los sellos con datos de una persona no la muestran, así que no se comprueban por acá."
        boton="Comprobar"
        alBuscar={(escrito) => {
          const completa = huellaCompleta(escrito);
          if (completa === null) return 'Falta la huella, o está incompleta.';
          if (completa === huella) lectura.reintentar();
          setHuella(completa);
          return null;
        }}
      />
      {huella !== null && (
        <SeccionDeLectura<SelloComprobado | null>
          id="comprobar-sello"
          titulo="Resultado"
          lectura={lectura}
          espera="Comprobando la huella…"
          vacio=""
          estaVacia={nunca}
          lleno={(sello) => <LaHuella sello={sello} />}
        />
      )}
    </>
  );
}

function Dato({ nombre, valor }: { nombre: string; valor: string }) {
  return (
    <div>
      <dt>{nombre}</dt>
      <dd>{valor}</dd>
    </div>
  );
}
const numero = (n: number) => n.toLocaleString('es-AR');
const deTantos = (n: number, total: number) => `${numero(n)} de ${numero(total)}`;

function TodoElRegistro() {
  const control = useLectura(leerElControl, 'control');
  const tipos = useLectura(leerLosTipos, 'tipos');
  const documentados = useMemo(() => {
    if (tipos.datos === null) return null;
    const { documentados: con, sinEventosAun: sin } = coberturaSellos(tipos.datos);
    return { con: con.length, sin: sin.length };
  }, [tipos.datos]);
  return (
    <>
      <SeccionDeLectura
        id="comprobar-control"
        titulo="Cómo está el registro"
        lectura={control}
        espera="Controlando los sellos…"
        vacio="Todavía no hay sellos."
        estaVacia={({ guardados }) => guardados === 0}
        lleno={({ guardados, controlados, no_coinciden, controlado_en }) => (
          <>
            <dl className="comprobar-datos">
              <Dato nombre="Sellos guardados" valor={numero(guardados)} />
              {controlados < guardados && (
                <Dato nombre="Anteriores al control" valor={deTantos(guardados - controlados, guardados)} />
              )}
              <Dato nombre="No están como se guardaron" valor={deTantos(no_coinciden, controlados)} />
              <Dato nombre="Último control" valor={cuando(controlado_en)} />
            </dl>
            <p className="datos-nota">
              Al guardar un sello anotamos una suma de su contenido. El control la vuelve a hacer y compara. No alcanza
              para saber si falta un sello.
            </p>
          </>
        )}
      />
      <SeccionDeLectura
        id="comprobar-tipos"
        titulo="Tipos de sello"
        lectura={tipos}
        espera="Cargando los tipos de sello…"
        vacio="Todavía no hay sellos."
        estaVacia={() => documentados === null}
        lleno={() =>
          documentados !== null && (
            <>
              <dl className="comprobar-datos">
                <Dato nombre="Con movimientos" valor={deTantos(documentados.con, documentados.con + documentados.sin)} />
                <Dato
                  nombre="Todavía sin movimientos"
                  valor={deTantos(documentados.sin, documentados.con + documentados.sin)}
                />
              </dl>
              <p className="datos-nota">Sin movimientos quiere decir que esa función todavía no se usó.</p>
            </>
          )
        }
      />
      <section className="datos-seccion" aria-labelledby="comprobar-decisiones">
        <h2 id="comprobar-decisiones">Decisiones publicadas</h2>
        <p>Cada cambio de la plataforma tiene un número, qué se cambió y quién lo aprobó.</p>
        <p>
          <a className="datos-enlace" href="#lab">
            Ver transparencia
          </a>
        </p>
      </section>
    </>
  );
}

export interface PropsPantallaComprobar {
  vista: VistaComprobar;
  /** El código que trae la dirección, si trae uno. */
  codigo: string | null;
}

export default function PantallaComprobar({ vista, codigo }: PropsPantallaComprobar) {
  return (
    <div className="card pantalla-datos">
      <TituloDePantalla>Comprobar un registro</TituloDePantalla>
      <p>Cualquiera puede hacerlo. No hace falta tener un rol.</p>
      <nav className="comprobar-vistas" aria-label="Cómo comprobar">
        {VISTAS.map(([id, texto]) => (
          <a key={id} href={`#/comprobar/${id}`} aria-current={id === vista ? 'page' : undefined}>
            {texto}
          </a>
        ))}
      </nav>
      {vista === 'codigo' && <PorCodigo key={codigo} deLaDireccion={codigo} />}
      {vista === 'huella' && <PorHuella />}
      {vista === 'registro' && <TodoElRegistro />}
      <p>
        <a className="datos-enlace" href="#/datos/auditoria">
          Ver el Libro de sellos
        </a>
      </p>
    </div>
  );
}
