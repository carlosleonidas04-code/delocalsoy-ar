/** Avisos y un aviso (WP-3.7). Todo sale de una sola lectura: un aviso no tiene ruta propia. */
import { useState } from 'react';
import { useLectura } from '../../hooks/useLectura';
import { TEXTO_NO_ALERTA, type AvisoPublico } from '../../lib/avisos';
import { nombreDepartamento } from '../../lib/departamentos';
import { enlaceWeb } from '../../lib/enlaceWeb';
import { hashDeExpediente } from '../../lib/lugarElegido';
import {
  certezaDeAviso,
  dia,
  fuenteDelAviso,
  GRUPOS_DE_AVISOS,
  grupoDe,
  hashDeAviso,
  hashDelPortal,
  hastaCuando,
  leerAvisos,
  lugarDelAviso,
  tipoDeAviso,
  type GrupoDeAvisos,
} from '../../lib/portal';
import { SeccionDeLectura } from '../datos/SeccionDeLectura';
import { ListaDeEntradas, PantallaDelPortal } from './Piezas';

const leer = () => leerAvisos();
const SIN_AVISOS: Readonly<Record<GrupoDeAvisos, string>> = {
  vigentes: 'No hay avisos vigentes.',
  vencidos: 'No hay avisos vencidos.',
  desmentidos: 'No hay desmentidos.',
};

export function Avisos() {
  const lectura = useLectura(leer, 'avisos');
  const [grupo, setGrupo] = useState<GrupoDeAvisos>('vigentes');
  return (
    <PantallaDelPortal titulo="Avisos">
      <p>Cada aviso dice quién lo da, de cuándo es y hasta cuándo vale.</p>
      <SeccionDeLectura
        id="portal-avisos"
        titulo={GRUPOS_DE_AVISOS.find(([g]) => g === grupo)![1]}
        lectura={lectura}
        espera="Cargando los avisos…"
        vacio=""
        estaVacia={() => false}
        antes={
          <div className="lugar-acciones lugar-filtros" role="group" aria-label="Qué avisos ver">
            {GRUPOS_DE_AVISOS.map(([g, texto]) => (
              <button key={g} type="button" className="datos-boton" aria-pressed={g === grupo} onClick={() => setGrupo(g)}>
                {texto}
              </button>
            ))}
          </div>
        }
        lleno={(avisos) => <DeUnGrupo grupo={grupo} avisos={avisos.filter((a) => grupoDe(a) === grupo)} />}
      />
      <p className="portal-cautela">{TEXTO_NO_ALERTA}</p>
    </PantallaDelPortal>
  );
}

export function DeUnGrupo({ grupo, avisos }: { grupo: GrupoDeAvisos; avisos: readonly AvisoPublico[] }) {
  if (avisos.length === 0) {
    return (
      <>
        <p>{SIN_AVISOS[grupo]}</p>
        {grupo === 'vigentes' && <p>No quiere decir que no pase nada. Seguí siempre la fuente oficial.</p>}
      </>
    );
  }
  return (
    <ListaDeEntradas
      entradas={avisos.map((a) => ({
        a: hashDeAviso(a.id),
        titulo: a.titulo,
        detalle: [
          tipoDeAviso(a.tipo),
          lugarDelAviso(a.nodo_key),
          dia(a.fuente.fecha_corte),
          `Fuente: ${fuenteDelAviso(a)}`,
          hastaCuando(a),
        ]
          .filter((parte) => parte !== null)
          .join(' · '),
      }))}
    />
  );
}

export function UnAviso({ id }: { id: string }) {
  const lectura = useLectura(leer, 'avisos');
  return (
    <PantallaDelPortal titulo="Aviso" vuelve={{ a: hashDelPortal('avisos'), texto: 'Avisos' }}>
      <SeccionDeLectura
        id="portal-aviso"
        titulo={lectura.datos?.find((a) => a.id === id)?.titulo ?? 'El aviso'}
        lectura={lectura}
        espera="Cargando el aviso…"
        vacio="No encontramos este aviso. Puede que la dirección esté incompleta."
        estaVacia={(avisos) => !avisos.some((a) => a.id === id)}
        lleno={(avisos) => <ElAviso aviso={avisos.find((a) => a.id === id)!} />}
      />
    </PantallaDelPortal>
  );
}

export function ElAviso({ aviso }: { aviso: AvisoPublico }) {
  const { fuente } = aviso;
  const enlace = enlaceWeb(fuente.fuente_url);
  const lugar = nombreDepartamento(aviso.nodo_key);
  const vence = aviso.tipo === 'desmentido' || aviso.caduca_en === null ? 'No vence' : (dia(aviso.caduca_en) ?? 'Sin dato');
  return (
    <>
      <p>
        <strong>{[tipoDeAviso(aviso.tipo), lugarDelAviso(aviso.nodo_key)].filter((parte) => parte !== null).join(' · ')}</strong>
      </p>
      {grupoDe(aviso) === 'vencidos' && <p>Este aviso ya venció.</p>}
      <p className="portal-aviso-texto">{aviso.cuerpo}</p>
      <p className="portal-cautela">{TEXTO_NO_ALERTA}</p>
      <h3>De dónde sale</h3>
      <dl className="lugar-pares">
        <div>
          <dt>Fuente</dt>
          <dd>{fuenteDelAviso(aviso)}</dd>
        </div>
        <div>
          <dt>Fecha de la fuente</dt>
          <dd>{dia(fuente.fecha_corte) ?? 'Sin dato'}</dd>
        </div>
        <div>
          <dt>Qué tan seguro es</dt>
          <dd>{certezaDeAviso(fuente.certeza)}</dd>
        </div>
        <div>
          <dt>Vale hasta</dt>
          <dd>{vence}</dd>
        </div>
      </dl>
      {enlace !== undefined && (
        <p>
          <a className="datos-enlace" href={enlace} target="_blank" rel="noopener noreferrer">
            Ir a la fuente oficial (se abre en otra pestaña)
          </a>
        </p>
      )}
      {lugar !== null && (
        <p>
          <a className="datos-enlace" href={hashDeExpediente(aviso.nodo_key, 'pasa')}>
            Ver qué pasa en {lugar}
          </a>
        </p>
      )}
      <p className="datos-nota">
        {aviso.tipo === 'desmentido' ? 'Un desmentido no vence ni se borra.' : 'Cuando vence, el aviso no se borra: pasa a «Vencidos».'}
      </p>
    </>
  );
}
