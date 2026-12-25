/**
 * Datos abiertos (WP-2.10, ficha §10): de dónde salen los datos, qué cargas ya
 * se publicaron y cómo se controlan. Pública, sin cuenta. Lo técnico va en
 * «Detalle para quien audita».
 */
import { useMemo } from 'react';
import { FiltroDeLugar, useFiltroDeLugar } from '../components/datos/FiltroDeLugar';
import { TituloDePantalla } from '../components/datos/TituloDePantalla';
import { DetalleParaAuditar } from '../components/datos/DetalleParaAuditar';
import { SeccionDeADiez } from '../components/datos/SeccionDeADiez';
import { SeccionDeLectura } from '../components/datos/SeccionDeLectura';
import { useLectura } from '../hooks/useLectura';
import {
  TOPE_CARGAS,
  enlaceDe,
  fechasDeCarga,
  leerCargas,
  leerControles,
  leerFuentes,
  resumenDeControles,
  type Carga,
  type Fuente,
} from '../lib/datosAbiertos';
import { nombreDepartamento } from '../lib/departamentos';
import { fechaLarga } from '../lib/fechas';
import { cautelaEnPalabras, licenciaEnPalabras, nombreDeFuente } from '../lib/fuentesEnPalabras';
import '../components/datos/datos.css';

const leerElCatalogo = () => leerFuentes();
const leerElLugar = (lugar: string) => leerCargas(lugar);
const leerLosControles = () => leerControles();

function UnaFuente({ fuente }: { fuente: Fuente }) {
  const cautela = cautelaEnPalabras(fuente);
  const enlace = enlaceDe(fuente.url);
  const sinEnlace = enlace === null ? ' · Sin enlace público' : '';
  const fecha = fechaLarga(fuente.updated_at);
  const id = `fuente-${fuente.key}`;
  return (
    <>
      <strong id={id}>{nombreDeFuente(fuente)}</strong>
      <span className="datos-nota">{fuente.organismo}</span>
      <span>
        Licencia: {licenciaEnPalabras(fuente.licencia)}
        {sinEnlace}
      </span>
      {cautela !== null && <span>Tené en cuenta: {cautela}</span>}
      <span className="datos-nota">{fecha === null ? 'Sin fecha de revisión' : `Ficha revisada el ${fecha}`}</span>
      {enlace !== null && (
        <a className="datos-enlace" href={enlace} target="_blank" rel="noopener noreferrer" aria-describedby={id}>
          Ver la fuente (se abre en otra pestaña)
        </a>
      )}
    </>
  );
}

function UnaCarga({ carga, fuente }: { carga: Carga; fuente: string }) {
  const { deCuando, consultado } = fechasDeCarga(carga);
  return (
    <>
      <strong>{fuente}</strong>
      <span>
        Lugar: {nombreDepartamento(carga.nodo_key) ?? 'sin dato'} · Licencia: {licenciaEnPalabras(carga.licencia)}
      </span>
      <span className="datos-nota">
        {deCuando} · {consultado}
      </span>
    </>
  );
}

export interface PropsPantallaDatos {
  /** El departamento elegido arriba, si hay uno: con él arranca el filtro. */
  departamento: string | null;
}

export default function PantallaDatos({ departamento }: PropsPantallaDatos) {
  const [lugar, elegirLugar] = useFiltroDeLugar(departamento);

  const fuentes = useLectura(leerElCatalogo, 'fuentes');
  const cargas = useLectura(leerElLugar, lugar);
  const controles = useLectura(leerLosControles, 'controles');
  const nombres = useMemo(
    () => new Map(fuentes.datos?.map((f) => [f.key, nombreDeFuente(f)])),
    [fuentes.datos],
  );

  return (
    <div className="card pantalla-datos">
      <TituloDePantalla>Datos abiertos</TituloDePantalla>
      <p>Acá ves de dónde salen los datos de la plataforma, con qué licencia y de qué fecha.</p>
      <FiltroDeLugar id="datos-lugar" lugar={lugar} alElegir={elegirLugar} />
      <p className="datos-nota">El lugar solo cambia las cargas publicadas.</p>

      <SeccionDeADiez
        id="datos-fuentes"
        titulo="De dónde salen los datos"
        lectura={fuentes}
        vacio="Todavía no hay fuentes registradas."
        fila={(f) => ({ clave: f.key, contenido: <UnaFuente fuente={f} /> })}
      />

      <SeccionDeADiez
        id="datos-cargas"
        titulo="Cargas publicadas"
        lectura={cargas}
        de={lugar}
        vacio="Todavía no hay cargas publicadas para este lugar."
        fila={(c) => ({
          clave: c.id,
          contenido: <UnaCarga carga={c} fuente={nombres.get(c.fuente_key) ?? 'Fuente sin nombre cargado'} />,
        })}
      >
        {cargas.datos?.length === TOPE_CARGAS && (
          <p className="datos-nota">Son las últimas {TOPE_CARGAS}. Puede haber más.</p>
        )}
        <p className="datos-nota">Acá solo aparecen las cargas que ya se publicaron.</p>
      </SeccionDeADiez>

      <SeccionDeLectura
        id="datos-controles"
        titulo="Controles técnicos"
        lectura={controles}
        vacio="Todavía no hay controles registrados."
        estaVacia={(lista) => lista.length === 0}
        lleno={(lista) => (
          <p>
            <strong>{resumenDeControles(lista)}</strong>
          </p>
        )}
      >
        <h3>Cómo se lee cada estado</h3>
        <p>
          Verificado: se comprobó y pasó. Pendiente: todavía no se comprobó. No pasó: se comprobó y no cumplió; lo
          mostramos igual.
        </p>
      </SeccionDeLectura>
      <p>
        <a className="datos-enlace" href="#/datos/auditoria">
          Ver el libro de sellos
        </a>
      </p>

      <DetalleParaAuditar fuentes={fuentes} cargas={cargas} controles={controles} lugar={lugar} />
      <p className="datos-nota">Por ahora no hay descargas desde esta pantalla.</p>
    </div>
  );
}
