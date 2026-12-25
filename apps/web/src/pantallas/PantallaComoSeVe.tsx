/**
 * «Cómo se ve» (WP-2.17, `#/como-se-ve`): la letra, los colores y el
 * movimiento, sin cuenta y sin preguntar por qué. Reemplaza la «Apariencia» de
 * Mi cuenta. Cada cambio se aplica al tocarlo a toda la web, y por eso la
 * muestra de arriba no necesita estilos propios.
 */
import { useRef } from 'react';
import { TituloDePantalla } from '../components/datos/TituloDePantalla';
import '../components/datos/datos.css';
import type { EstadoComoSeVe } from '../hooks/useComoSeVe';
import { COMO_VIENE, OPCIONES_LETRA, estaComoViene, type ComoSeVe } from '../lib/comoSeVe';
import { OPCIONES_TEMA } from '../lib/tema';
import './PantallasBasicas.css';

function Elegir<T extends string>({
  nombre,
  titulo,
  opciones,
  elegida,
  onElegir,
}: {
  nombre: string;
  titulo: string;
  opciones: ReadonlyArray<{ valor: T; titulo: string }>;
  elegida: T;
  onElegir: (valor: T) => void;
}) {
  return (
    <fieldset className="basica-opciones">
      <legend>{titulo}</legend>
      <div>
        {opciones.map(({ valor, titulo: rotulo }) => (
          <label key={valor}>
            <input type="radio" name={nombre} checked={valor === elegida} onChange={() => onElegir(valor)} />
            {rotulo}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export default function PantallaComoSeVe({ ajustes, cambiar, guardado }: EstadoComoSeVe) {
  const pantalla = useRef<HTMLDivElement>(null);
  const marca = (clave: 'simples' | 'quieto' | 'subrayados', rotulo: string, nota?: string) => (
    <>
      <label className="basica-marca">
        <input
          type="checkbox"
          checked={ajustes[clave]}
          aria-describedby={nota === undefined ? undefined : `como-se-ve-${clave}`}
          onChange={(e) => cambiar({ [clave]: e.target.checked } as Partial<ComoSeVe>)}
        />
        {rotulo}
      </label>
      {nota !== undefined && (
        <p id={`como-se-ve-${clave}`} className="datos-nota">
          {nota}
        </p>
      )}
    </>
  );
  const cambio = !estaComoViene(ajustes);

  return (
    <div className="card pantalla-datos pantalla-basica" ref={pantalla}>
      <a className="datos-enlace" href="#mas">
        ‹ Más
      </a>
      <TituloDePantalla>Cómo se ve</TituloDePantalla>
      <p>Se guarda en este teléfono. No hace falta una cuenta.</p>

      <section className="basica-muestra" aria-label="Así queda">
        <p className="datos-nota">Así queda</p>
        <p>
          <strong>{ajustes.simples ? 'Arreglan la luz de la calle' : 'Luminaria en gestión'}</strong>
        </p>
        <p>
          {ajustes.simples
            ? 'Avisaste que no andaba. Ya pidieron que la arreglen.'
            : 'Se pidió la reparación al organismo responsable.'}
        </p>
      </section>

      <Elegir
        nombre="letra"
        titulo="Tamaño de la letra"
        opciones={OPCIONES_LETRA}
        elegida={ajustes.letra}
        onElegir={(letra) => cambiar({ letra })}
      />
      <Elegir
        nombre="colores"
        titulo="Colores"
        opciones={OPCIONES_TEMA}
        elegida={ajustes.tema}
        onElegir={(tema) => cambiar({ tema })}
      />

      {marca(
        'simples',
        'Textos más simples',
        'Muestra la versión de lectura fácil donde la hay. Todavía no hay ninguna cargada: por ahora cambia solo la muestra de arriba.',
      )}
      {marca('quieto', 'Menos movimiento', 'Saca las animaciones y el deslizamiento.')}
      {marca('subrayados', 'Subrayar todos los enlaces')}

      <p role="status">
        {!guardado
          ? 'No pudimos guardarlo en este teléfono. Vale hasta que cierres la página.'
          : cambio
            ? '✓ Guardado en este teléfono.'
            : ''}
      </p>
      {cambio && (
        <button
          type="button"
          className="datos-boton"
          onClick={() => {
            cambiar(COMO_VIENE);
            // El botón se va: el foco pasa al título para no perderse.
            pantalla.current?.querySelector('h1')?.focus();
          }}
        >
          Volver a como estaba
        </button>
      )}

      <section aria-labelledby="como-se-ve-lector">
        <h2 id="como-se-ve-lector">Con lector de pantalla o teclado</h2>
        <p>
          Está pensado para usarse con TalkBack, con VoiceOver y con teclado. El mapa tiene siempre una lista al lado.
        </p>
        <p>
          <a className="datos-enlace" href="#mapa">
            Ver el mapa y su lista
          </a>
        </p>
      </section>
    </div>
  );
}
