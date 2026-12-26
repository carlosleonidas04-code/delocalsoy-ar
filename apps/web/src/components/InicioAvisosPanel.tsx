/**
 * DELocalSoy.AR — Bloque «Avisos» del nodo en Inicio (OP-R4, #726, épica
 * #724 · DL-13). Lee GET /api/comunicacion/avisos?nodo= (público anónimo,
 * mismo patrón de lectura de InicioNodoPanel). El aviso cita la fuente
 * oficial con fecha de corte y caducidad (DL-13.1); los tipos de riesgo
 * llevan SIEMPRE «no es una alerta oficial» (DL-13.2 — la plataforma
 * traduce, jamás alerta); el vencido se expone `Caducado` como TEXTO, no
 * solo color (WCAG 2.2 AA 1.4.1); sin avisos: vacío honesto (R15);
 * aria-live 4.1.3 (patrón EV-122). Sin PII por construcción del shape
 * público (Ley 25.326/ADR-027).
 */

import { useEffect, useState } from 'react';
import {
  crearClienteAvisos,
  ErrorAvisos,
  TEXTO_NO_ALERTA,
  TIPOS_DE_RIESGO,
  type AvisoPublico,
} from '../lib/avisos';
import { PieDeFuente } from './base/PieDeFuente';

/** Cliente de LECTURA PÚBLICA sin sesión (mismo patrón de InicioNodoPanel). */
const cliente = crearClienteAvisos({
  transporte: (ruta, init) => fetch(ruta, init as RequestInit | undefined),
  token: () => null,
});

type EstadoSuperficie = 'cargando' | 'ok' | 'vacias' | 'sinconexion';

const MENSAJES_SUPERFICIE: Record<EstadoSuperficie, string> = {
  cargando: 'Cargando los avisos…',
  ok: '',
  vacias: 'No hay avisos publicados.',
  sinconexion: 'No pudimos traer los avisos.',
};

/** Etiqueta humana por tipo (el código de la clave nunca se muestra — REF-R4). */
const ETIQUETA_TIPO: Record<AvisoPublico['tipo'], string> = {
  riesgo_climatico: 'riesgo climático',
  aluvional: 'aluvional',
  vial: 'vial',
  servicio_publico: 'servicio público',
  comunitario: 'comunitario',
  desmentido: 'desmentido',
};

/** Certeza declarada de la fuente (anti-infodemia, DL-13.4). */
const ETIQUETA_CERTEZA: Record<AvisoPublico['fuente']['certeza'], string> = {
  verificado: 'verificado por la fuente',
  reportado: 'reportado por la fuente',
  rumor_descartado: 'desmentido con fuente',
};

function AvisoTarjeta({ aviso }: { aviso: AvisoPublico }) {
  const esRiesgo = TIPOS_DE_RIESGO.includes(aviso.tipo);
  return (
    <article className="inicio-avisos__aviso">
      <p className="inicio-avisos__titulo">
        <strong>{aviso.titulo}</strong>
      </p>
      <p>{aviso.cuerpo}</p>
      <p className="inicio-avisos__meta">
        tipo: {ETIQUETA_TIPO[aviso.tipo]} · certeza: {ETIQUETA_CERTEZA[aviso.fuente.certeza]}
        {aviso.estado === 'caducado' ? ' · estado: Caducado' : ''}
      </p>
      {/* DL-13.2: SIEMPRE textual para tipos de riesgo — jamás solo un color. */}
      {esRiesgo && <p className="inicio-avisos__noalerta">{TEXTO_NO_ALERTA}</p>}
      <PieDeFuente
        texto={
          'Fuente: ' +
          aviso.fuente.fuente_key +
          ' · fecha de corte: ' +
          (aviso.fuente.fecha_corte === '' ? 'sin fecha declarada' : aviso.fuente.fecha_corte) +
          (aviso.caduca_en === null ? '' : ' · caduca: ' + aviso.caduca_en)
        }
      />
    </article>
  );
}

export interface InicioAvisosPanelProps {
  /** Clave del nodo actual (estado de navegación de App, no sesión). */
  nodoKey: string;
  /** Los avisos son del departamento entero, y se dice (WP-3.2). */
  departamento: string;
}

export function InicioAvisosPanel({ nodoKey, departamento }: InicioAvisosPanelProps) {
  const [avisos, setAvisos] = useState<AvisoPublico[] | null>(null);
  const [estado, setEstado] = useState<EstadoSuperficie>('cargando');

  useEffect(() => {
    let vivo = true;
    setEstado('cargando');
    setAvisos(null);
    cliente
      .listar(nodoKey)
      .then((lista) => {
        if (vivo) {
          setAvisos(lista);
          setEstado(lista.length === 0 ? 'vacias' : 'ok');
        }
      })
      .catch((e: unknown) => {
        if (vivo) {
          setEstado(e instanceof ErrorAvisos && e.codigo === 'datos' ? 'vacias' : 'sinconexion');
        }
      });
    return () => {
      vivo = false;
    };
  }, [nodoKey]);

  return (
    <section className="inicio-avisos" id="inicio-avisos" aria-labelledby="inicio-avisos-titulo">
      <h2 id="inicio-avisos-titulo">Avisos de {departamento}</h2>
      {estado === 'ok' && avisos !== null ? (
        <div className="inicio-avisos__lista">
          {avisos.map((a) => (
            <AvisoTarjeta key={a.id} aviso={a} />
          ))}
        </div>
      ) : (
        <p role={estado === 'cargando' ? 'status' : 'alert'} aria-live="polite">
          {MENSAJES_SUPERFICIE[estado]}
        </p>
      )}
    </section>
  );
}
