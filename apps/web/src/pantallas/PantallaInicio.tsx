/**
 * Mi lugar (WP-3.2, F-1, `#inicio`): el lugar de un vistazo y qué se puede hacer
 * hoy. Con cuenta arranca en la zona declarada; sin cuenta, en el último lugar
 * elegido en este teléfono; si no hay ninguno, pide elegirlo.
 */
import { useEffect, useState, type ReactNode } from 'react';
import { useSesion } from '../components/artefactos/SesionProvider';
import { Esperando } from '../components/Esperando';
import { FallaEnPalabras } from '../components/FallaEnPalabras';
import { InicioAvisosPanel } from '../components/InicioAvisosPanel';
import { CaminoDelLugar, EstadoDeLugar, TarjetasDeLugar } from '../components/lugar/PiezasDeLugar';
import { useLectura } from '../hooks/useLectura';
import type { MiLugar } from '../hooks/useLugarElegido';
import { useArbolLugares } from '../lib/catalogoLugares';
import {
  departamentoDe,
  guardarLectura,
  lecturaGuardada,
  leerExpediente,
  olvidarLectura,
  type Expediente,
} from '../lib/expediente';
import { claveDe, hashDeExpediente, type LugarElegido } from '../lib/lugarElegido';
import { leerLugarGuardado } from '../lib/lugarGuardado';
import { puedeHaberSesion } from '../lib/renovarSesion';

const leer = (clave: string) => leerExpediente(clave);

/** Con una sesión abierta, espera a saber si la cuenta tiene una zona. */
function useZonaDeLaCuenta(miLugar: MiLugar | undefined): { esperando: boolean } {
  const { estado, refrescar } = useSesion();
  const haceFalta = miLugar?.origen === 'guardado';
  const [sabida, setSabida] = useState(() => !haceFalta || !puedeHaberSesion());
  useEffect(() => {
    if (sabida) return;
    let vivo = true;
    void refrescar()
      .catch(() => undefined)
      .then(() => vivo && setSabida(true));
    return () => {
      vivo = false;
    };
  }, [sabida, refrescar]);

  const clave = estado.tipo === 'sesion' ? (estado.usuario.residencia_subnodo_key ?? null) : null;
  const laBusca = haceFalta && clave !== null;
  const lista = useArbolLugares(laBusca);
  const zona = laBusca ? (lista.catalogo?.buscarPorClave(clave) ?? null) : null;
  const usarZona = miLugar?.usarZona;
  useEffect(() => {
    if (zona !== null) usarZona?.({ departamento: zona.departamento, lugar: zona });
  }, [zona, usarZona]);

  const falta = laBusca && lista.estado !== 'falla' && (lista.catalogo === null || zona !== null);
  return { esperando: !sabida || falta };
}

function SinLugar({ noExiste, onElegirLugar }: { noExiste: boolean; onElegirLugar?: () => void }) {
  return (
    <div className="card pantalla-datos pantalla-lugar">
      <h1>Elegí tu lugar</h1>
      {noExiste && <p role="alert">No encontramos el lugar que habías elegido.</p>}
      <p>Buscá tu barrio, paraje o departamento. Podés cambiarlo cuando quieras.</p>
      <div className="lugar-acciones">
        {onElegirLugar === undefined ? (
          <a className="btn-confirm" href="#mapa">
            Buscar mi lugar
          </a>
        ) : (
          <button type="button" className="btn-confirm" aria-haspopup="dialog" onClick={onElegirLugar}>
            Buscar mi lugar
          </button>
        )}
      </div>
      <p>
        <a className="datos-enlace" href="#/territorio">
          Ver dónde está la plataforma
        </a>
      </p>
    </div>
  );
}

function UnLugar({ expediente, aviso, onElegirLugar }: { expediente: Expediente; aviso?: ReactNode; onElegirLugar?: () => void }) {
  const { lugar } = expediente;
  const departamento = departamentoDe(expediente);
  return (
    <div className="card pantalla-datos pantalla-lugar">
      <div className="lugar-cabecera">
        <h1>{lugar.nombre}</h1>
        {onElegirLugar !== undefined && (
          <button type="button" className="datos-boton" aria-haspopup="dialog" aria-label="Cambiar lugar" onClick={onElegirLugar}>
            Cambiar
          </button>
        )}
      </div>
      <CaminoDelLugar lugar={lugar} />
      <p>
        <EstadoDeLugar estado={lugar.activacion.estado} />
      </p>
      {aviso}
      <TarjetasDeLugar expediente={expediente} />
      <section className="datos-seccion" aria-labelledby="lugar-hoy">
        <h2 id="lugar-hoy">Qué podés hacer hoy</h2>
        <div className="lugar-acciones">
          <a className="btn-confirm" href="#reportar">
            Reportar algo de acá
          </a>
          <a className="datos-boton" href={hashDeExpediente(lugar.clave, 'pasa')}>
            Ver reportes de acá
          </a>
          <a className="datos-boton" href="#preguntar">
            Preguntar
          </a>
        </div>
      </section>
      <InicioAvisosPanel nodoKey={departamento.clave} departamento={departamento.nombre} />
    </div>
  );
}

export interface PropsPantallaInicio {
  elegido: LugarElegido | null;
  miLugar?: MiLugar;
  /** Abre la hoja para elegir el lugar; el laboratorio no la lleva. */
  onElegirLugar?: () => void;
}

export default function PantallaInicio({ elegido, miLugar, onElegirLugar }: PropsPantallaInicio) {
  const { esperando } = useZonaDeLaCuenta(miLugar);
  const clave = esperando || elegido === null ? null : claveDe(elegido);
  const { estado, datos, falla, reintentar } = useLectura(leer, clave);
  const [noExiste, setNoExiste] = useState(false);
  const olvidar = miLugar?.olvidar;

  useEffect(() => {
    if (clave === null || estado !== 'listo') return;
    if (datos === null) {
      olvidarLectura();
      setNoExiste(true);
      olvidar?.();
      return;
    }
    setNoExiste(false);
    // La zona de una cuenta no queda en el teléfono: puede ser compartido.
    const guardado = leerLugarGuardado();
    if (guardado !== null && claveDe(guardado) === clave) guardarLectura(datos);
  }, [clave, estado, datos, olvidar]);

  if (!esperando && (clave === null || (estado === 'listo' && datos === null))) {
    return <SinLugar noExiste={noExiste || clave !== null} onElegirLugar={onElegirLugar} />;
  }
  if (estado === 'listo' && datos !== null) return <UnLugar expediente={datos} onElegirLugar={onElegirLugar} />;
  if (estado === 'falla') {
    const copia = falla.causa === 'sinConexion' && clave !== null ? lecturaGuardada(clave) : null;
    if (copia !== null) {
      const aviso = (
        <div role="alert" className="lugar-arriba">
          <p>Sin conexión. Esto es lo que había el {copia.fecha}.</p>
          <button type="button" className="datos-boton" onClick={reintentar}>
            Reintentar
          </button>
        </div>
      );
      return <UnLugar expediente={copia.datos} aviso={aviso} onElegirLugar={onElegirLugar} />;
    }
    return (
      <div className="card">
        <FallaEnPalabras
          causa={falla.causa}
          detalle={{ camino: falla.camino, codigo: falla.codigo }}
          tomaElFoco={false}
          onReintentar={reintentar}
        />
      </div>
    );
  }
  return <Esperando texto="Cargando tu lugar…" onReintentar={reintentar} />;
}
