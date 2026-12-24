/**
 * DELocalSoy.AR — «Detalle para quien audita» de Datos abiertos (WP-2.10,
 * fichas §2.3 y §10): los códigos, las notas originales del catálogo y la lista
 * entera de controles. Cerrado de entrada; las listas se arman al abrirlo.
 */
import { useState } from 'react';
import { estadoDeControl, type Carga, type Control, type Fuente } from '../../lib/datosAbiertos';
import { fechaLarga } from '../../lib/fechas';
import { SeccionDeADiez } from './SeccionDeADiez';
import type { Leida } from './SeccionDeLectura';

export interface PropsDetalleParaAuditar {
  fuentes: Leida<Fuente[]>;
  cargas: Leida<Carga[]>;
  controles: Leida<Control[]>;
  lugar: string;
}

export function DetalleParaAuditar({ fuentes, cargas, controles, lugar }: PropsDetalleParaAuditar) {
  const [abierto, setAbierto] = useState(false);
  return (
    <details
      className="datos-audita"
      onToggle={(e) => e.target === e.currentTarget && setAbierto(e.currentTarget.open)}
    >
      <summary>Detalle para quien audita</summary>
      {abierto && (
        <>
          {fuentes.estado === 'listo' && (
            <SeccionDeADiez
              id="datos-audita-fuentes"
              titulo="Fuentes, como están en el catálogo"
              nivel={3}
              lectura={fuentes}
              vacio="Todavía no hay fuentes registradas."
              fila={(f) => ({
                clave: f.key,
                contenido: (
                  <>
                    <strong>{f.key}</strong>
                    <span>{f.nombre}</span>
                    <span>
                      Tipo: {f.tipo} · Estado: {f.estado}
                    </span>
                    <span>{f.cautela}</span>
                  </>
                ),
              })}
            />
          )}
          {cargas.estado === 'listo' && (
            <SeccionDeADiez
              id="datos-audita-cargas"
              titulo="Cargas publicadas, con su ficha técnica"
              nivel={3}
              lectura={cargas}
              de={lugar}
              vacio="Todavía no hay cargas publicadas para este lugar."
              fila={(c) => ({
                clave: c.id,
                contenido: (
                  <>
                    <strong>{c.source_id}</strong>
                    <span>
                      Fuente: {c.fuente_key} · Código de origen: {c.external_id ?? 'sin dato'}
                    </span>
                    <span>Capa de servicio: {c.capa_servicio}</span>
                    <span>
                      Coordenadas: {c.crs_origen}, pasadas a {c.crs_normalizado}
                    </span>
                    <span>Escala y precisión: {c.escala_precision}</span>
                    <span>Transformaciones: {c.transformaciones ?? 'sin dato'}</span>
                  </>
                ),
              })}
            />
          )}
          {controles.estado === 'listo' && (
            <SeccionDeADiez
              id="datos-audita-controles"
              titulo="Lista de controles"
              nivel={3}
              lectura={controles}
              vacio="Todavía no hay controles registrados."
              fila={(c) => ({
                clave: c.id,
                contenido: (
                  <>
                    <strong>{c.code}</strong>
                    <span>{c.title}</span>
                    <span>
                      {estadoDeControl(c.status)} · {fechaLarga(c.verified_at) ?? 'sin fecha'}
                    </span>
                  </>
                ),
              })}
            />
          )}
        </>
      )}
    </details>
  );
}
