/**
 * DELocalSoy.AR — «Dos lugares, la misma lectura» (WP-2.5; textos de
 * docs/pantallas/FICHAS_PANTALLAS_EXPEDIENTE_DEL_LUGAR.md, WP-2.19): lo
 * mismo en dos departamentos, sin puntaje, sin proporción y sin orden entre
 * ellos (ADR-036). Llega plegada; con «Comparar» llega abierta.
 */
import { useState } from 'react';
import { DOMAINS, type DomainKey } from '../../data/federatedModel';
import { useLectura } from '../../hooks/useLectura';
import { estadoEnPalabras, leerParaComparar } from '../../lib/datosLugar';
import { Esperando } from '../Esperando';
import { FallaEnPalabras } from '../FallaEnPalabras';

export interface Comparable {
  clave: string;
  nombre: string;
}
const DE_A = 10;
/** Sin lugar elegido se abre con dos que ya tienen datos cargados, como en el dibujo. */
const DE_ENTRADA = ['capital', 'caucete'] as const;

function UnLugar({
  rotulo,
  lugares,
  elegido,
  dominio,
  abierta,
  repetido = false,
  onElegir,
  onFicha,
}: {
  rotulo: string;
  lugares: readonly Comparable[];
  elegido: string;
  dominio: { key: DomainKey; label: string };
  abierta: boolean;
  /** Es el mismo lugar de arriba: se avisa y no se repite la lista. */
  repetido?: boolean;
  onElegir: (clave: string) => void;
  onFicha: (clave: string) => void;
}) {
  const { estado, datos, falla, reintentar } = useLectura(leerParaComparar, abierta && !repetido ? elegido : null);
  const que = `${elegido}/${dominio.key}`;
  const [pedidos, setPedidos] = useState({ que, cuantos: DE_A });
  const cuantos = pedidos.que === que ? pedidos.cuantos : DE_A;
  const id = `comparar-${rotulo.startsWith('Primer') ? 'primero' : 'segundo'}`;
  const capas = datos?.capas.filter((c) => c.dominio === dominio.key) ?? [];
  const registros = datos?.registros.filter((r) => r.domain === dominio.key) ?? [];

  return (
    <section className="dos-lugares__lugar" aria-label={rotulo}>
      <label htmlFor={id}>{rotulo}</label>
      <select id={id} value={elegido} onChange={(e) => onElegir(e.target.value)}>
        {lugares.map((l) => (
          <option key={l.clave} value={l.clave}>{l.nombre}</option>
        ))}
      </select>
      <p role="status">{repetido ? 'Elegiste el mismo lugar dos veces. Cambiá uno de los dos.' : ''}</p>
      {!repetido && (
        <button type="button" className="mapa-boton" onClick={() => onFicha(elegido)}>
          Ficha
        </button>
      )}
      {!repetido && estado === 'cargando' && <Esperando onReintentar={reintentar} />}
      {!repetido && estado === 'falla' && (
        <FallaEnPalabras
          causa={falla.causa}
          detalle={{ camino: falla.camino, codigo: falla.codigo }}
          onReintentar={reintentar}
        />
      )}
      {!repetido && estado === 'listo' && capas.length === 0 && (
        <>
          <p>Este lugar todavía no tiene {dominio.label} cargado.</p>
          <p className="mapa-nota">No quiere decir que no haya: nadie lo cargó.</p>
        </>
      )}
      {!repetido && estado === 'listo' && capas.length > 0 && (
        <>
          <p>
            <strong>
              {registros.length === 0
                ? 'Sin dato'
                : `${registros.length} ${registros.length === 1 ? 'registro' : 'registros'}`}{' '}
              en {capas.length} {capas.length === 1 ? 'capa' : 'capas'}
            </strong>
          </p>
          <p className="mapa-nota">Capas: {capas.map((c) => c.nombre).join(' · ')}</p>
          {registros.length > 0 && (
            <>
              <ul>
                {registros.slice(0, cuantos).map((r) => (
                  <li key={r.id}>
                    <strong>{r.titulo}</strong>
                    <span className="mapa-nota">
                      Fuente: {r.fuente_label ?? 'sin dato'} · {estadoEnPalabras(r)}
                    </span>
                  </li>
                ))}
              </ul>
              <p role="status">
                Mostrando 1 a {Math.min(cuantos, registros.length)} de {registros.length}
              </p>
              {cuantos < registros.length && (
                <button type="button" className="mapa-boton" onClick={() => setPedidos({ que, cuantos: cuantos + DE_A })}>
                  Ver más
                </button>
              )}
            </>
          )}
          <details className="mapa-audita">
            <summary>Detalle para quien audita</summary>
            <ul>
              {capas.map((c) => (
                <li key={c.key}>
                  {c.nombre}: <code>{c.key}</code>, {c.geometria}, {registros.filter((r) => r.layer === c.key).length}{' '}
                  registros
                </li>
              ))}
            </ul>
          </details>
        </>
      )}
    </section>
  );
}

export interface PropsDosLugares {
  lugares: readonly Comparable[];
  /** El departamento elegido en la plataforma, si es uno de los que se comparan. */
  deEntrada: string | null;
  abierta: boolean;
  onAbrir: (abierta: boolean) => void;
  onFicha: (clave: string) => void;
}

export function DosLugares({ lugares, deEntrada, abierta, onAbrir, onFicha }: PropsDosLugares) {
  const [dominio, setDominio] = useState(DOMAINS.find((d) => d.key === 'problems')!);
  const [anuncio, setAnuncio] = useState('');
  const [par, setPar] = useState<[string, string]>(() => {
    const primero = lugares.some((l) => l.clave === deEntrada) ? deEntrada! : DE_ENTRADA[0];
    return [primero, DE_ENTRADA.find((clave) => clave !== primero)!];
  });
  const comun = { dominio, abierta, onFicha };

  return (
    <details
      id="comparacion-federada"
      className="card dos-lugares"
      open={abierta}
      onToggle={(e) => {
        if (e.target === e.currentTarget) onAbrir(e.currentTarget.open);
      }}
    >
      <summary>
        <h2>Dos lugares, la misma lectura</h2>
      </summary>
      <p>
        Elegí qué comparar y dos lugares. Cada lugar usa sus propios nombres: no hay puntajes ni se ordena a nadie.
      </p>
      <h3 id="que-comparar">Qué comparar</h3>
      <div className="dos-lugares__que" role="group" aria-labelledby="que-comparar">
        {DOMAINS.map((d) => (
          <button
            key={d.key}
            type="button"
            className="mapa-boton"
            aria-pressed={d.key === dominio.key}
            onClick={() => {
              setDominio(d);
              setAnuncio(`Mostrando ${d.label}`);
            }}
          >
            {d.label}
            {d.key === dominio.key && <span aria-hidden="true">✓</span>}
          </button>
        ))}
      </div>
      <p className="sr-only" role="status">{anuncio}</p>
      <div className="dos-lugares__par">
        <UnLugar
          {...comun}
          rotulo="Primer lugar"
          lugares={lugares}
          elegido={par[0]}
          onElegir={(clave) => setPar([clave, par[1]])}
        />
        <UnLugar
          {...comun}
          rotulo="Segundo lugar"
          lugares={lugares}
          repetido={par[0] === par[1]}
          elegido={par[1]}
          onElegir={(clave) => setPar([par[0], clave])}
        />
      </div>
    </details>
  );
}
