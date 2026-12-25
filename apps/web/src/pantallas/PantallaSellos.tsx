/**
 * Libro de sellos (WP-2.11; textos de «Libro de sellos» en
 * docs/pantallas/FICHAS_PANTALLAS_EXPEDIENTE_DEL_LUGAR.md, WP-2.19): qué registros dejó la plataforma y
 * cuánto de lo que promete registrar ya se usa. Pública y sin datos de personas.
 */
import { useMemo, useRef, useState } from 'react';
import { CopiarHuella } from '../components/datos/CopiarHuella';
import { Paginador } from '../components/datos/Paginador';
import { SeccionDeLectura } from '../components/datos/SeccionDeLectura';
import { TituloDePantalla } from '../components/datos/TituloDePantalla';
import '../components/datos/datos.css';
import { useLectura } from '../hooks/useLectura';
import { coberturaSellos } from '../lib/artefactoA4';
import { DEPARTAMENTOS, nombreDepartamento } from '../lib/departamentos';
import { fechaYHora } from '../lib/fechas';
import {
  SELLOS_POR_PAGINA,
  consultaDeSellos,
  conteoEnPalabras,
  leerSellos,
  leerTipos,
  lugarDelSello,
  type PaginaDeSellos,
  type Sello,
} from '../lib/libroSellos';
import { selloEnPalabras } from '../lib/sellosEnPalabras';

const leerPagina = (consulta: string) => leerSellos(consulta);
const leerLosTipos = () => leerTipos();
const sinNada = (lista: readonly unknown[]) => lista.length === 0;

function UnSello({ sello }: { sello: Sello }) {
  const lugar = nombreDepartamento(lugarDelSello(sello));
  return (
    <>
      <span className="datos-nota">{fechaYHora(sello.occurred_at) ?? 'Sin fecha'}</span>
      <strong>{selloEnPalabras(sello.type)}</strong>
      {lugar !== null && <span>Lugar: {lugar}</span>}
      {sello.hash === null ? (
        <span className="datos-nota">Su huella no se muestra: con ella se podría saber de quién es.</span>
      ) : (
        <details className="datos-huella">
          <summary>
            Huella<span className="sr-only"> de «{selloEnPalabras(sello.type).replace(/\.$/, '')}», {fechaYHora(sello.occurred_at) ?? 'sin fecha'}</span>
          </summary>
          <CopiarHuella huella={sello.hash} />
        </details>
      )}
    </>
  );
}

export interface PropsPantallaSellos {
  /** El departamento elegido arriba, si hay uno: con él arranca el filtro. */
  departamento: string | null;
}

export default function PantallaSellos({ departamento }: PropsPantallaSellos) {
  const deArriba = departamento ?? '';
  const [filtro, setFiltro] = useState({ deArriba, lugar: deArriba, tipo: '', pagina: 1 });
  const { lugar, tipo, pagina } =
    filtro.deArriba === deArriba ? filtro : { ...filtro, lugar: deArriba, pagina: 1 };
  const cambiar = (nuevo: Partial<typeof filtro>) =>
    setFiltro({ deArriba, lugar, tipo, pagina: 1, ...nuevo });

  const hayFiltro = lugar !== '' || tipo !== '';

  const sellos = useLectura(leerPagina, consultaDeSellos(lugar, tipo, pagina));
  const tipos = useLectura(leerLosTipos, 'tipos');

  // Lo que no se lista no depende del filtro: se conserva mientras baja otra página.
  const ultima = useRef<PaginaDeSellos | null>(null);
  if (sellos.datos !== null) ultima.current = sellos.datos;
  const soloConteo = ultima.current?.tipos_solo_conteo ?? [];

  const cobertura = useMemo(() => (tipos.datos === null ? null : coberturaSellos(tipos.datos)), [tipos.datos]);
  const paraFiltrar = (cobertura?.documentados ?? [])
    .filter((d) => !soloConteo.includes(d.sello))
    .map((d) => ({ tipo: d.sello, texto: selloEnPalabras(d.sello) }))
    .sort((a, b) => a.texto.localeCompare(b.texto, 'es-AR'));

  const [auditando, setAuditando] = useState(false);
  const sinDocumentar = useRef<HTMLHeadingElement>(null);
  const verCuales = () => {
    setAuditando(true);
    window.setTimeout(() => sinDocumentar.current?.focus(), 0);
  };

  return (
    <div className="card pantalla-datos">
      <TituloDePantalla>Libro de sellos</TituloDePantalla>
      <p>
        Un sello es un registro con fecha de algo que pasó en la plataforma. Los sellos solo se agregan: no se editan ni se borran. Cada uno lleva una huella que lo identifica.
      </p>

      <SeccionDeLectura
        id="sellos-por-tipo"
        titulo="Sellos por tipo"
        lectura={tipos}
        espera="Cargando los sellos…"
        vacio="Todavía no hay sellos."
        estaVacia={sinNada}
        lleno={(lista) => (
          <>
            <ul className="datos-conteo">
              {conteoEnPalabras(lista).map(({ texto, cuantos }) => (
                <li key={texto}>
                  <span>
                    {texto}: {cuantos}
                  </span>
                </li>
              ))}
            </ul>
            {lista.some((t) => t.count > 0 && soloConteo.includes(t.type)) && (
              <p className="datos-nota">
                Las zonas declaradas, las cuentas nuevas y los ingresos solo se cuentan. No se listan, para que nadie
                pueda unir a una persona con lo que hizo.
              </p>
            )}
          </>
        )}
      />

      <SeccionDeLectura
        id="sellos-ultimos"
        titulo="Últimos sellos"
        lectura={sellos}
        espera="Cargando los sellos…"
        vacio="Todavía no hay sellos."
        estaVacia={({ data }) => sinNada(data) && !hayFiltro}
        antes={
          <>
            <label htmlFor="sellos-lugar">Lugar</label>
            <select id="sellos-lugar" value={lugar} onChange={(e) => cambiar({ lugar: e.target.value })}>
              <option value="">Todos</option>
              {DEPARTAMENTOS.map((d) => (
                <option key={d.clave} value={d.clave}>
                  {d.nombre}
                </option>
              ))}
            </select>
            {lugar !== '' && (
              <p className="datos-nota">
                Algunos sellos no dicen de qué lugar son. Para verlos, elegí «Todos».
              </p>
            )}
            <label htmlFor="sellos-tipo">Tipo</label>
            <select id="sellos-tipo" value={tipo} onChange={(e) => cambiar({ tipo: e.target.value })}>
              <option value="">Todos</option>
              {paraFiltrar.map((t) => (
                <option key={t.tipo} value={t.tipo}>
                  {t.texto}
                </option>
              ))}
            </select>
          </>
        }
        lleno={({ data, total }, encabezado) =>
          sinNada(data) ? (
            <>
              <p>No hay sellos con estos filtros.</p>
              <button
                type="button"
                className="datos-boton"
                onClick={() => {
                  encabezado.current?.focus();
                  cambiar({ lugar: '', tipo: '' });
                }}
              >
                Sacar los filtros
              </button>
            </>
          ) : (
            <>
              <ul>
                {data.map((s) => (
                  <li key={s.id}>
                    <UnSello sello={s} />
                  </li>
                ))}
              </ul>
              <Paginador
                titulo="Últimos sellos"
                pagina={pagina}
                porPagina={SELLOS_POR_PAGINA}
                total={total}
                filtrado={hayFiltro}
                onPasar={(nueva) => {
                  encabezado.current?.focus();
                  cambiar({ pagina: nueva });
                }}
              />
            </>
          )
        }
      />

      <p>
        <a className="datos-enlace" href="#/comprobar/huella">
          Comprobar una huella
        </a>
      </p>

      {cobertura !== null && (
        <section className="datos-seccion" aria-labelledby="sellos-cobertura">
          <h2 id="sellos-cobertura">Cobertura</h2>
          <p>
            Documentamos {cobertura.documentados.length + cobertura.sinEventosAun.length} tipos de sellos.{' '}
            {cobertura.documentados.length} ya tienen movimientos y {cobertura.sinEventosAun.length} todavía no.
          </p>
          {cobertura.sinFilaEnMatriz.length > 0 && (
            <>
              <p>
                {cobertura.sinFilaEnMatriz.length === 1
                  ? '1 tipo aparece en el libro sin estar documentado. Lo mostramos igual.'
                  : `${cobertura.sinFilaEnMatriz.length} tipos aparecen en el libro sin estar documentados. Los mostramos igual.`}
              </p>
              <button type="button" className="datos-boton" onClick={verCuales}>
                Ver cuáles
              </button>
            </>
          )}
        </section>
      )}

      <details className="datos-audita" open={auditando} onToggle={(e) => e.target === e.currentTarget && setAuditando(e.currentTarget.open)}>
        <summary>Detalle para quien audita</summary>
        {auditando && (
          <>
            {cobertura !== null && cobertura.sinFilaEnMatriz.length > 0 && (
              <section className="datos-seccion">
                <h3 ref={sinDocumentar} tabIndex={-1}>
                  Tipos sin documentar
                </h3>
                <ul>
                  {cobertura.sinFilaEnMatriz.map((t) => (
                    <li key={t.type}>
                      <strong>{t.type}</strong>
                      <span>{t.count}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {sellos.datos !== null && (
              <section className="datos-seccion">
                <h3>Los sellos de esta página, con su nombre técnico</h3>
                <ul>
                  {sellos.datos.data.map((s) => (
                    <li key={s.id}>
                      <strong>{s.type}</strong>
                      <span>{s.id}</span>
                      <span>{s.occurred_at}</span>
                      {(s.campos_ocultos?.length ?? 0) > 0 && <span>Campos ocultos: {s.campos_ocultos?.join(', ')}</span>}
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {cobertura !== null && (
              <section className="datos-seccion">
                <h3>Tipos documentados</h3>
                <ul>
                  {[...cobertura.documentados, ...cobertura.sinEventosAun.map((f) => ({ ...f, count: 0 }))].map((f) => (
                    <li key={f.sello}>
                      <strong>{f.sello}</strong>
                      <span>
                        {f.count} · {f.dominio}
                      </span>
                      <span>{f.origen}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </>
        )}
      </details>
      <p>
        <a className="datos-enlace" href="#/datos">
          Volver a Datos abiertos
        </a>
      </p>
    </div>
  );
}
