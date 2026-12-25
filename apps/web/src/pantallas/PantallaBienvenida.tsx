/**
 * Bienvenida (WP-2.17, `#/bienvenida`): qué es la plataforma, qué no es y por
 * dónde empezar. No pide cuenta, ubicación ni permisos. Textos de
 * docs/pantallas/FICHAS_PANTALLAS_LO_BASICO.md; no nombra lo que todavía no
 * está programado.
 */
import { useState } from 'react';
import { TituloDePantalla } from '../components/datos/TituloDePantalla';
import '../components/datos/datos.css';
import { Telefono } from '../components/Telefono';
import './PantallasBasicas.css';

const PARTES = 3;

export interface PropsPantallaBienvenida {
  /** Abre la hoja para elegir el lugar. */
  onElegirLugar?: () => void;
}

export default function PantallaBienvenida({ onElegirLugar }: PropsPantallaBienvenida) {
  const [parte, setParte] = useState(1);
  const elegirLugar = () => {
    // La hoja se cierra al cambiar de dirección: se abre cuando Inicio ya está.
    if (onElegirLugar !== undefined) window.addEventListener('hashchange', onElegirLugar, { once: true });
    window.location.hash = onElegirLugar === undefined ? '#mapa' : '#inicio';
  };

  return (
    <div className="card pantalla-datos pantalla-basica">
      <p className="datos-nota">
        Parte {parte} de {PARTES}
      </p>
      {/* La clave lo vuelve a armar: cada parte arranca arriba y con el foco en su título. */}
      <TituloDePantalla key={parte}>
        {parte === 1 ? 'Tu lugar, con datos a la vista' : parte === 2 ? 'Qué no es' : '¿Por dónde empezamos?'}
      </TituloDePantalla>

      {parte === 1 && (
        <>
          <p>DELocalSoy.AR junta lo que cuentan los vecinos de San Juan y lo muestra con su fuente.</p>
          <h2>Qué podés hacer</h2>
          <ul>
            <li>Contar un problema de tu cuadra y seguir en qué quedó.</li>
            <li>Ver qué hay, qué pasa y qué se consigue cerca.</li>
          </ul>
        </>
      )}

      {parte === 2 && (
        <>
          <ul>
            <li>
              No es una alerta oficial. En una emergencia, llamá al <Telefono numero="911" /> o al{' '}
              <Telefono numero="100" />.
            </li>
            <li>No es la municipalidad. Le lleva los pedidos y muestra si contesta.</li>
            <li>No vende, no cobra y no pone puntajes a nadie.</li>
          </ul>
          <h2>Tus datos</h2>
          <p>Podés mirar todo sin cuenta. Si te hacés una, el nombre es opcional y en tus reportes no se publica.</p>
        </>
      )}

      {parte === 3 && (
        <>
          <ul className="basica-salidas">
            <li>
              <button type="button" onClick={elegirLugar}>
                <strong>Elegir mi lugar</strong>
                <span>Departamento, distrito y barrio</span>
              </button>
            </li>
            <li>
              <a href="#reportar">
                <strong>Contar un problema</strong>
                <span>Son tres pasos</span>
              </a>
            </li>
            <li>
              <a href="#mercado-proximidad">
                <strong>Ver qué se consigue cerca</strong>
              </a>
            </li>
            <li>
              <a href="#/mi">
                <strong>Crear mi cuenta</strong>
                <span>Hace falta para reportar</span>
              </a>
            </li>
          </ul>
          <h2>Si te cuesta leer la pantalla</h2>
          <p>Podés agrandar la letra o cambiar los colores.</p>
          <p>
            <a className="datos-enlace" href="#/como-se-ve">
              Cambiar cómo se ve
            </a>
          </p>
        </>
      )}

      <div className="basica-pasos">
        {parte < PARTES && (
          <button type="button" className="btn-confirm" onClick={() => setParte(parte + 1)}>
            Seguir
          </button>
        )}
        {parte > 1 && (
          <button type="button" className="datos-boton" onClick={() => setParte(parte - 1)}>
            Volver
          </button>
        )}
        <a className="datos-enlace" href="#inicio">
          {parte < PARTES ? 'Saltear' : 'Ir a Inicio'}
        </a>
      </div>
      <p className="datos-nota">La ves la primera vez. Después está en «Ayuda».</p>
    </div>
  );
}
