/**
 * Publicar un aviso (WP-3.7, parte B), solo quien administra. Antes de publicar
 * se ve cómo queda: un aviso publicado no se edita ni se borra.
 */
import { useState, type FormEvent } from 'react';
import { TituloDePantalla } from '../components/datos/TituloDePantalla';
import { SoloQuienModera } from '../components/gestion/SoloQuienModera';
import '../components/portal/portal.css';
import { NoSeGuardo } from '../components/titulares/ConMiCuenta';
import '../components/titulares/titulares.css';
import { TEXTO_NO_ALERTA, type CertezaAviso, type TipoAviso } from '../lib/avisos';
import { hoyEnSanJuan } from '../lib/patrimonio';
import { dia, hashDelPortal, TIPOS_DE_AVISO } from '../lib/portal';
import {
  cuerpoDelAviso,
  EN_BLANCO,
  faltaEnElAviso,
  largo,
  LUGARES_DE_UN_AVISO,
  porQueNoSePublico,
  puedeNoVencer,
  type AvisoEscrito,
} from '../lib/publicarAviso';
import { mandar } from '../lib/titulares';

const CERTEZAS: readonly (readonly [CertezaAviso, string])[] = [
  ['verificado', 'Verificado por la fuente'],
  ['reportado', 'Reportado, sin confirmar'],
];

export function EscribirAviso({ inicial = EN_BLANCO, pasoInicial = 'escribir' }: { inicial?: AvisoEscrito; pasoInicial?: 'escribir' | 'ver' }) {
  const [a, setA] = useState(inicial);
  const [paso, setPaso] = useState<'escribir' | 'corregir' | 'ver' | 'listo'>(pasoInicial);
  const [fallo, setFallo] = useState<{ texto: string; vencida: boolean } | null>(null);
  const [publicando, setPublicando] = useState(false);
  const poner = (algo: Partial<AvisoEscrito>) => setA({ ...a, ...algo });

  if (paso === 'listo') {
    return (
      <div role="status">
        <TituloDePantalla key="listo" nivel={2}>✓ Aviso publicado.</TituloDePantalla>
        <p>Ya se ve en el Portal y en el lugar.</p>
        <div className="gestion-botones">
          <a className="datos-enlace" href={hashDelPortal('avisos')}>
            Ver los avisos
          </a>
          <button
            type="button"
            className="datos-boton"
            onClick={() => {
              setA(EN_BLANCO);
              setPaso('corregir');
            }}
          >
            Publicar otro
          </button>
        </div>
      </div>
    );
  }

  if (paso === 'ver') {
    const publicar = async () => {
      setFallo(null);
      setPublicando(true);
      const r = await mandar('POST', '/api/comunicacion/avisos', cuerpoDelAviso(a));
      setPublicando(false);
      if (r.ok) setPaso('listo');
      else setFallo({ texto: porQueNoSePublico(r), vencida: r.estado === 401 });
    };
    return (
      <>
        <TituloDePantalla key="ver" nivel={2}>Así lo van a ver</TituloDePantalla>
        <div className="titular-motivo">
          <p className="datos-nota">
            {TIPOS_DE_AVISO[a.tipo]} · {LUGARES_DE_UN_AVISO.find(([clave]) => clave === a.nodo_key)?.[1]}
          </p>
          <h3>{a.titulo.trim()}</h3>
          <p className="portal-aviso-texto">{a.cuerpo.trim()}</p>
          <p>
            Fuente: {a.quien.trim()} · {dia(a.fecha_corte)}
          </p>
          <p>{a.tipo === 'desmentido' ? 'Rumor descartado' : CERTEZAS.find(([clave]) => clave === a.certeza)?.[1]}</p>
          {a.caduca_en !== '' && <p>Vale hasta el {dia(a.caduca_en)}</p>}
        </div>
        <p className="portal-cautela">{TEXTO_NO_ALERTA}</p>
        <p>Una vez publicado no se borra. Si estaba mal, se publica un desmentido.</p>
        <form
          onSubmit={(e: FormEvent) => {
            e.preventDefault();
            if (!publicando) void publicar();
          }}
        >
          <div className="gestion-botones">
            <button type="submit" className="datos-boton gestion-principal" aria-disabled={publicando}>
              {publicando ? 'Publicando…' : 'Publicar el aviso'}
            </button>
            <button
              type="button"
              className="datos-boton"
              disabled={publicando}
              onClick={() => {
                setFallo(null);
                setPaso('corregir');
              }}
            >
              Corregir
            </button>
          </div>
        </form>
        {fallo !== null && <NoSeGuardo key={fallo.texto} {...fallo} alIngresar={() => setFallo(null)} />}
      </>
    );
  }

  const desmentido = a.tipo === 'desmentido';
  return (
    <>
      {/* Al volver con «Corregir» o «Publicar otro», el foco no se pierde. */}
      {paso === 'corregir' && <TituloDePantalla key="corregir" nivel={2}>El aviso</TituloDePantalla>}
      <form
        className="gestion-paso"
        noValidate
        onSubmit={(e: FormEvent) => {
          e.preventDefault();
          const falta = faltaEnElAviso(a);
          setFallo(falta === null ? null : { texto: falta, vencida: false });
          if (falta === null) setPaso('ver');
        }}
      >
        <label htmlFor="aviso-tipo">¿De qué es?</label>
        <select id="aviso-tipo" className="gestion-campo" value={a.tipo} onChange={(e) => poner({ tipo: e.target.value as TipoAviso })}>
          {Object.entries(TIPOS_DE_AVISO).map(([clave, texto]) => (
            <option key={clave} value={clave}>
              {texto}
            </option>
          ))}
        </select>
        <label htmlFor="aviso-titulo">Título</label>
        <input id="aviso-titulo" className="gestion-campo" maxLength={180} aria-describedby="aviso-titulo-cuenta" value={a.titulo} onChange={(e) => poner({ titulo: e.target.value })} />
        <p id="aviso-titulo-cuenta" className="datos-nota">{largo(a.titulo)} de 180 letras. Mínimo 8.</p>
        <label htmlFor="aviso-cuerpo">Qué pasa</label>
        <p id="aviso-cuerpo-nota" className="datos-nota">No escribas nombres de personas, teléfonos, correos ni documentos.</p>
        <textarea id="aviso-cuerpo" rows={5} maxLength={4000} aria-describedby="aviso-cuerpo-nota aviso-cuerpo-cuenta" value={a.cuerpo} onChange={(e) => poner({ cuerpo: e.target.value })} />
        <p id="aviso-cuerpo-cuenta" className="datos-nota">{largo(a.cuerpo)} de 4000 letras. Mínimo 20.</p>
        <label htmlFor="aviso-lugar">¿Para qué lugar?</label>
        <select id="aviso-lugar" className="gestion-campo" value={a.nodo_key} onChange={(e) => poner({ nodo_key: e.target.value })}>
          {LUGARES_DE_UN_AVISO.map(([clave, nombre]) => (
            <option key={clave} value={clave}>
              {nombre}
            </option>
          ))}
        </select>
        <label htmlFor="aviso-quien">¿Quién lo dice?</label>
        <p id="aviso-quien-nota" className="datos-nota">El organismo o medio. Ej.: Servicio Meteorológico Nacional.</p>
        <input id="aviso-quien" className="gestion-campo" maxLength={120} aria-describedby="aviso-quien-nota" value={a.quien} onChange={(e) => poner({ quien: e.target.value })} />
        <label htmlFor="aviso-enlace">Enlace a la fuente (opcional)</label>
        <input id="aviso-enlace" type="url" className="gestion-campo" maxLength={500} autoCapitalize="none" value={a.enlace} onChange={(e) => poner({ enlace: e.target.value })} />
        <label htmlFor="aviso-fecha">Fecha de la fuente</label>
        <input id="aviso-fecha" type="date" max={hoyEnSanJuan()} className="gestion-campo" value={a.fecha_corte} onChange={(e) => poner({ fecha_corte: e.target.value })} />
        {desmentido ? (
          <p>Un desmentido siempre va como «rumor descartado».</p>
        ) : (
          <fieldset>
            <legend>¿Qué tan seguro es?</legend>
            {CERTEZAS.map(([clave, texto]) => (
              <label key={clave} className="gestion-opcion">
                <input type="radio" name="aviso-certeza" checked={a.certeza === clave} onChange={() => poner({ certeza: clave })} />
                {texto}
              </label>
            ))}
          </fieldset>
        )}
        <label htmlFor="aviso-vence">{puedeNoVencer(a.tipo) ? 'Vale hasta (opcional)' : 'Vale hasta'}</label>
        <input id="aviso-vence" type="date" min={hoyEnSanJuan()} className="gestion-campo" value={a.caduca_en} onChange={(e) => poner({ caduca_en: e.target.value })} />
        <div className="gestion-botones">
          <button type="submit" className="datos-boton gestion-principal">
            Ver cómo queda
          </button>
        </div>
      </form>
      {fallo !== null && <NoSeGuardo key={fallo.texto} {...fallo} alIngresar={() => setFallo(null)} />}
    </>
  );
}

export default function PantallaPublicarAviso() {
  return (
    <SoloQuienModera
      titulo="Publicar un aviso"
      para="Sin fuente no hay aviso. La plataforma cuenta lo que dice otro, no da alertas."
      espera="Un momento…"
      soloAdministra
    >
      {() => <EscribirAviso />}
    </SoloQuienModera>
  );
}
