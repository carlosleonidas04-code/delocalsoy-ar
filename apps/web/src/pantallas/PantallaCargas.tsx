/**
 * Cargas de datos (WP-2.13): de qué fuente salió cada carga publicada, de qué
 * fecha es y por dónde pasó. La lista es pública; avanzar una carga es solo de
 * la administración y lo controla el servidor.
 */
import { useMemo, useState } from 'react';
import { FiltroDeLugar, useFiltroDeLugar } from '../components/datos/FiltroDeLugar';
import { SeccionDeADiez } from '../components/datos/SeccionDeADiez';
import { TituloDePantalla } from '../components/datos/TituloDePantalla';
import '../components/datos/datos.css';
import { Esperando } from '../components/Esperando';
import { FallaEnPalabras } from '../components/FallaEnPalabras';
import { AvanzarCarga } from '../components/gestion/AvanzarCarga';
import { FaltaSegundoPaso } from '../components/gestion/FaltaSegundoPaso';
import '../components/gestion/gestion.css';
import { IngresarCuenta } from '../components/IngresarCuenta';
import { useLectura } from '../hooks/useLectura';
import { useQuienEntra } from '../hooks/useQuienEntra';
import { pasoPor, precisionEnPalabras } from '../lib/cargas';
import {
  TODOS_LOS_LUGARES,
  TOPE_CARGAS,
  fechasDeCarga,
  leerCargas,
  leerFuentes,
  type Carga,
  type Fuente,
} from '../lib/datosAbiertos';
import { nombreDepartamento } from '../lib/departamentos';
import { licenciaEnPalabras, nombreDeFuente } from '../lib/fuentesEnPalabras';

const leerElCatalogo = () => leerFuentes();
const leerElLugar = (lugar: string) => leerCargas(lugar);

function UnaCarga({ carga, fuente }: { carga: Carga; fuente: Fuente | undefined }) {
  const { deCuando, consultado } = fechasDeCarga(carga);
  const paso = pasoPor(carga);
  return (
    <>
      <strong>
        {fuente === undefined ? 'Fuente sin nombre cargado' : `${nombreDeFuente(fuente)} · ${fuente.organismo}`}
      </strong>
      <span>
        Lugar: {nombreDepartamento(carga.nodo_key) ?? 'sin dato'} · Licencia: {licenciaEnPalabras(carga.licencia)}
      </span>
      <span>{deCuando}</span>
      <span>{consultado}</span>
      <span>Precisión: {precisionEnPalabras(carga.escala_precision)}</span>
      {paso !== null && <span>Pasó por: {paso}</span>}
      <details className="datos-audita">
        <summary>Detalle para quien audita</summary>
        <p>Código de la carga: {carga.id}</p>
        <p>
          Fuente: {carga.fuente_key} · Tipo de fuente: {fuente?.tipo ?? 'sin dato'}
        </p>
        <p>
          Conjunto de origen: {carga.source_id} · Capa de servicio: {carga.capa_servicio}
        </p>
        <p>
          Sistema de coordenadas: {carga.crs_origen}
          {paso !== null && `, pasado a ${carga.crs_normalizado}`}
        </p>
        <p>Escala y precisión: {carga.escala_precision}</p>
        <p>Transformaciones: {carga.transformaciones ?? 'sin dato'}</p>
      </details>
    </>
  );
}

function Avanzar({ alPublicar }: { alPublicar: () => void }) {
  const { revision, causa, revisar, sinSesion, faltaSegundoPaso, puedeAdministrarIngestas } = useQuienEntra();
  const [ingresando, setIngresando] = useState(false);
  return (
    <section className="datos-seccion" aria-labelledby="cargas-avanzar">
      <h2 id="cargas-avanzar" tabIndex={-1}>
        Avanzar una carga
      </h2>
      {puedeAdministrarIngestas ? (
        <AvanzarCarga alPublicar={alPublicar} />
      ) : revision === 'pendiente' ? (
        <Esperando texto="Viendo si podés avanzar cargas…" onReintentar={revisar} />
      ) : revision === 'falla' ? (
        <FallaEnPalabras causa={causa} tomaElFoco={false} onReintentar={revisar} />
      ) : ingresando ? (
        <IngresarCuenta
          tomaElFoco
          onListo={() => {
            setIngresando(false);
            document.getElementById('cargas-avanzar')?.focus();
            revisar();
          }}
          onCancelar={() => setIngresando(false)}
        />
      ) : (
        <>
          <p>Solo la administración puede avanzar una carga.</p>
          {faltaSegundoPaso && <FaltaSegundoPaso />}
          {sinSesion && (
            <button type="button" className="datos-boton" onClick={() => setIngresando(true)}>
              Ingresar
            </button>
          )}
        </>
      )}
    </section>
  );
}

export interface PropsPantallaCargas {
  /** El departamento elegido arriba, si hay uno: con él arranca el filtro. */
  departamento: string | null;
}

export default function PantallaCargas({ departamento }: PropsPantallaCargas) {
  const [lugar, elegirLugar] = useFiltroDeLugar(departamento);
  const fuentes = useLectura(leerElCatalogo, 'fuentes');
  const cargas = useLectura(leerElLugar, lugar);
  const porClave = useMemo(() => new Map(fuentes.datos?.map((f) => [f.key, f])), [fuentes.datos]);
  const deTodos = lugar === TODOS_LOS_LUGARES;
  // Sin el catálogo no se sabe el nombre de ninguna fuente: es la misma espera y la misma falla.
  const lectura = cargas.estado === 'listo' && fuentes.estado !== 'listo' ? fuentes : cargas;

  return (
    <div className="card pantalla-datos">
      <p>
        <a className="datos-enlace" href="#/gestion">
          Gestión
        </a>
      </p>
      <TituloDePantalla>Cargas de datos</TituloDePantalla>
      <p>Cada carga cuenta de qué fuente viene, de qué fecha son los datos y por qué pasos pasó.</p>
      <p className="datos-nota">Recibida → Revisada técnicamente → Validada en el territorio → Publicada</p>
      <SeccionDeADiez<Carga>
        id="cargas-publicadas"
        titulo="Cargas publicadas"
        lectura={lectura}
        de={lugar}
        espera="Cargando las cargas de datos…"
        vacio={deTodos ? 'Todavía no hay cargas publicadas.' : 'Todavía no hay cargas publicadas de este lugar.'}
        antes={<FiltroDeLugar id="cargas-lugar" lugar={lugar} alElegir={elegirLugar} />}
        fila={(c) => ({ clave: c.id, contenido: <UnaCarga carga={c} fuente={porClave.get(c.fuente_key)} /> })}
      >
        {cargas.datos?.length === 0 && !deTodos && (
          <button
            type="button"
            className="datos-boton"
            onClick={() => {
              elegirLugar(TODOS_LOS_LUGARES);
              document.getElementById('cargas-publicadas')?.focus();
            }}
          >
            Ver todos los lugares
          </button>
        )}
        {cargas.datos?.length === TOPE_CARGAS && (
          <p className="datos-nota">Son las últimas {TOPE_CARGAS}. Puede haber más.</p>
        )}
        <p className="datos-nota">Acá solo aparecen las cargas que ya se publicaron.</p>
      </SeccionDeADiez>
      <Avanzar alPublicar={cargas.reintentar} />
    </div>
  );
}
