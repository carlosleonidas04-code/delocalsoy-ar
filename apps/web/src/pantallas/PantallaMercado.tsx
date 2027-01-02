/** Mercado · portada (5.10, parte B, `#/mercado`): decir qué hace falta y ver qué locales lo tienen. */
import { useState } from 'react';
import { Buscar, ComprasCerradas, EsperaOFalla, Grupo, HastaDonde, Oferta, Opcion, Ordenar, SUMAR_COMERCIO, useFocoAlSeguir } from '../components/mercado/Piezas';
import { ListaDeEntradas, PantallaDelPortal } from '../components/portal/Piezas';
import { usePaginas } from '../hooks/usePaginas';
import { leerCuerpo } from '../lib/lectura';
import type { LugarElegido } from '../lib/lugarElegido';
import * as M from '../lib/mercado';
import { hashDeComercio } from '../lib/navegacionIA';
import { MI_COMERCIO } from '../lib/titulares';

export interface PropsDelMercado {
  elegido: LugarElegido | null;
  /** Lo que va después del «?» en la dirección. */
  busqueda: string;
  onElegirLugar?: () => void;
}

/** Cada una pisa a las otras: se busca una sola cosa por vez. */
const QUE_NECESITAS: ReadonlyArray<readonly [string, Pick<M.Eleccion, 'rubro' | 'tipo' | 'promocion'>]> = [
  ['Comida', { rubro: 'food_drink' }],
  ['Un arreglo', { tipo: 'trabajo' }],
  ['Promociones', { promocion: true }],
  ['Ver todo', {}],
];

function Local({ l }: { l: M.LocalEnPortada }) {
  const hash = hashDeComercio(l.id);
  const mas = l.encontradas - l.primeras.length;
  return (
    <li className="mercado-local">
      <h3>{l.titulo}</h3>
      <p>{[l.rubro.label ?? 'Rubro sin dato', M.dondeQueda(l)].join(' · ')}</p>
      <ul className="mercado-lista">
        {l.primeras.map((o) => (
          <Oferta key={o.id} o={o} nivel={4} deSuLocal />
        ))}
      </ul>
      {hash !== null && (
        <a className="datos-enlace" href={hash}>
          Entrar al local<span className="sr-only">: {l.titulo}</span>
          {mas > 0 && ` · ${M.cuantos(mas, 'cosa más', 'cosas más')}`}
        </a>
      )}
    </li>
  );
}

function SinNada({ p, desde }: { p: M.Portada; desde: string | null }) {
  const depto = p.escalones.at(-2);
  return (
    <>
      <h2>Todavía no hay nada en la vidriera.</h2>
      <p>No quiere decir que no se venda ni se haga nada: nadie lo cargó todavía.</p>
      <div className="lugar-acciones">
        <a className="datos-boton" href={SUMAR_COMERCIO}>
          Sumar un comercio o un oficio
        </a>
      </div>
      {depto !== undefined && p.lugar !== null && depto.clave !== p.lugar.clave && depto.en_la_guia > 0 && (
        <section className="datos-seccion" aria-labelledby="mercado-depto">
          <h2 id="mercado-depto">Dato de {M.nombreDe(depto)}</h2>
          <p>
            {M.cuantos(depto.en_la_guia, 'comercio', 'comercios')} y {M.cuantos(depto.ofertas, 'oferta', 'ofertas')}
          </p>
          <p className="datos-nota">
            Son de todo el departamento, no de {M.nombreDe(p.lugar)}.
          </p>
          <a className="datos-enlace" href={M.hashDe('guia', { hasta: depto.clave }, desde)}>
            Ver los de {M.nombreDe(depto)}
          </a>
        </section>
      )}
    </>
  );
}

export default function PantallaMercado({ elegido, busqueda, onElegirLugar }: PropsDelMercado) {
  const lugar = M.lugarDe(elegido);
  const e = M.leerEleccion(busqueda, lugar);
  const camino = M.camino('portada', lugar, e);
  const { leido, falla, pidiendo, mas, reintentar } = usePaginas<M.Portada>(camino, (seguir) => leerCuerpo(M.camino('portada', lugar, e, seguir), ['data']));
  // De a 3: cada página ocupa el lugar de la anterior.
  const [pagina, setPagina] = useState<{ de: string; n: number }>({ de: camino, n: 0 });
  const n = pagina.de === camino ? pagina.n : 0;
  const { ref, enfocar } = useFocoAlSeguir();
  const ir = (cambio: M.Eleccion) => {
    window.location.hash = M.hashDe('mercado', { ...e, ...cambio }, lugar);
  };
  const p = leido?.primera ?? null;
  const ahi = p?.escalones.find((x) => x.clave === p.en);
  const sinFiltros = e.q === undefined && e.tipo === undefined && M.cuantosPuestos(e) === 0;
  const aca = p?.escalones[0];
  const nadaAca = p !== null && p.lugar !== null && sinFiltros && e.hasta === undefined && aca?.en_la_guia === 0;
  const locales = leido?.paginas[n] ?? [];
  const faltan = ahi === undefined || leido === null ? 0 : ahi.con_ofertas - leido.paginas.slice(0, n + 1).flat().length;
  return (
    <PantallaDelPortal titulo="Mercado" vuelve={{ a: '#mas', texto: 'Más' }}>
      {p !== null && <ComprasCerradas abiertas={p.compras_abiertas} lugar={p.lugar} />}
      {elegido === null && onElegirLugar !== undefined && (
        <p>
          Estás viendo todo San Juan. Si elegís tu lugar, va primero lo de ahí.{' '}
          <button type="button" className="datos-boton" aria-haspopup="dialog" onClick={onElegirLugar}>
            Elegir mi lugar
          </button>
        </p>
      )}
      {nadaAca && p !== null && <SinNada p={p} desde={lugar} />}
      <Grupo titulo="¿Qué necesitás hoy?" grandes>
        {QUE_NECESITAS.map(([texto, que]) => (
          <Opcion key={texto} puesta={e.rubro === que.rubro && e.tipo === que.tipo && e.promocion === que.promocion} alTocar={() => ir({ rubro: undefined, tipo: undefined, promocion: undefined, ...que })}>
            {texto}
          </Opcion>
        ))}
      </Grupo>
      <Grupo titulo="Mostrar solo">
        <Opcion puesta={e.hoy_hay === true} alTocar={() => ir({ hoy_hay: e.hoy_hay ? undefined : true })}>
          Hoy hay
        </Opcion>
      </Grupo>
      {p !== null && <HastaDonde escalones={p.escalones} en={p.en} cuantos={(x) => M.cuantos(x.con_ofertas, 'local', 'locales')} alElegir={(hasta) => ir({ hasta })} />}
      {p !== null && <p className="datos-nota">{M.porQueEmpieza(p, e.hasta !== undefined, 'locales')}</p>}
      <Buscar id="mercado-q" titulo="¿Buscás algo puntual? (opcional)" ejemplo="Pan, arreglos, tomate…" valor={e.q ?? ''} alBuscar={(q) => ir({ q })} />
      <section className="datos-seccion" aria-labelledby="mercado-hay">
        {p === null || ahi === undefined ? (
          <>
            <h2 id="mercado-hay">Los locales</h2>
            <EsperaOFalla falla={falla} espera="Cargando los locales…" alReintentar={reintentar} />
          </>
        ) : (
          <>
            <div role="status">
              <h2 id="mercado-hay" className="mercado-resultados" ref={ref} tabIndex={-1}>
                {M.cuantos(ahi.con_ofertas, 'local', 'locales')} · {M.cuantos(ahi.ofertas, 'cosa', 'cosas')} para ver
              </h2>
            </div>
            {M.seAmplio(p) !== null && <p>{M.seAmplio(p)}</p>}
            {p.parecidas && <p>No había nada escrito así. Buscamos también cosas parecidas.</p>}
            {ahi.ofertas === 0 && !nadaAca && (
              <>
                <p>{sinFiltros ? 'Todavía nadie cargó una oferta en San Juan.' : 'No hay nada con esas opciones, ni en el resto de San Juan.'}</p>
                {!sinFiltros && (
                  <a className="datos-boton mercado-opcion" href={M.MERCADO}>
                    Empezar de nuevo
                  </a>
                )}
              </>
            )}
            {(e.orden === undefined ? M.enGrupos(locales, (l) => M.tituloDelEscalon(l.escalon, p.escalones)) : [{ titulo: '', filas: locales }]).map(({ titulo, filas }) => (
              <div key={titulo}>
                {titulo !== '' && p.lugar !== null && <p className="datos-nota">{titulo}</p>}
                <ul className="mercado-lista">
                  {filas.map((l) => (
                    <Local key={l.id} l={l} />
                  ))}
                </ul>
              </div>
            ))}
            {falla !== null && <EsperaOFalla falla={falla} espera="" alReintentar={() => void mas()} />}
            <div className="lugar-acciones">
              {faltan > 0 && (leido!.paginas.length > n + 1 || leido!.siguiente !== null) && (
                <button
                  type="button"
                  className="datos-boton"
                  aria-disabled={pidiendo}
                  onClick={async () => {
                    if (leido!.paginas.length > n + 1 || (await mas())) {
                      setPagina({ de: camino, n: n + 1 });
                      enfocar();
                    }
                  }}
                >
                  {pidiendo ? 'Un momento…' : faltan === 1 ? 'Ver el local que sigue' : `Ver los ${Math.min(3, faltan)} locales que siguen`}
                </button>
              )}
              {n > 0 && (
                <button
                  type="button"
                  className="datos-boton"
                  onClick={() => {
                    setPagina({ de: camino, n: 0 });
                    enfocar();
                  }}
                >
                  Volver a los primeros
                </button>
              )}
            </div>
          </>
        )}
      </section>
      <Ordenar ordenes={['lugar', 'nuevo', 'precio']} orden={e.orden ?? 'lugar'} que="ofertas" conLugar={lugar !== null} alElegir={(orden) => ir({ orden })} />
      <section className="datos-seccion" aria-labelledby="mercado-otra">
        <h2 id="mercado-otra">¿O buscás otra cosa?</h2>
        <ListaDeEntradas
          entradas={[
            { a: M.hashDe('rubros'), titulo: 'Los 11 rubros', detalle: 'De la A a la Z, con cuántos hay' },
            { a: M.hashDe('oficios'), titulo: 'Oficios y servicios', detalle: 'Quién arregla o hace un trabajo' },
            { a: M.hashDe('vidriera', e, lugar), titulo: 'Ver todo en una lista', detalle: 'Con más filtros, y por cercanía' },
            { a: M.hashDe('guia'), titulo: 'Los comercios', detalle: 'También los que no cargaron ofertas' },
          ]}
        />
      </section>
      {aca !== undefined && aca.ofertas > 0 && p!.lugar !== null && sinFiltros && (
        <section className="datos-seccion" aria-labelledby="mercado-aca">
          <h2 id="mercado-aca">Hecho en San Juan</h2>
          <p>
            {aca.hechas_aca} de {M.cuantos(aca.ofertas, 'oferta', 'ofertas')} de {M.nombreDe(aca)} {aca.hechas_aca === 1 ? 'dice que se hace' : 'dicen que se hacen'} acá. Lo declara cada comercio.
          </p>
        </section>
      )}
      <section className="datos-seccion" aria-labelledby="mercado-pone">
        <h2 id="mercado-pone">Poné tu local</h2>
        <p>Un nombre, un precio, y ya se ve. Sin comisión.</p>
        <div className="lugar-acciones">
          <a className="datos-boton" href={MI_COMERCIO}>
            Abrir mi local
          </a>
          <a className="datos-boton" href={SUMAR_COMERCIO}>
            Sumar un comercio que conocés
          </a>
        </div>
      </section>
    </PantallaDelPortal>
  );
}
