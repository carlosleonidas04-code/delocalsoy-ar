/**
 * Ayuda (WP-2.17, `#/ayuda`): las preguntas más comunes, sin cuenta. Cada una
 * se abre y se cierra en el lugar. Una respuesta dice lo mismo que la pantalla
 * que nombra: si cambia una regla, cambian las dos.
 */
import type { ReactNode } from 'react';
import { TituloDePantalla } from '../components/datos/TituloDePantalla';
import '../components/datos/datos.css';
import { Telefono } from '../components/Telefono';
import './PantallasBasicas.css';

function Enlace({ a, children }: { a: string; children: ReactNode }) {
  return (
    <p>
      <a className="datos-enlace" href={a}>
        {children}
      </a>
    </p>
  );
}

const TEMAS: ReadonlyArray<{ id: string; titulo: string; preguntas: ReadonlyArray<[string, ReactNode]> }> = [
  {
    id: 'reportar',
    titulo: 'Contar un problema',
    preguntas: [
      [
        '¿Qué pasa después de que reporto?',
        <>
          <p>
            Se ve enseguida, con el lugar y lo que escribiste. Por eso no pongas nombres ni teléfonos. Después lo revisa
            una persona, y ves cada paso en «Mis reportes».
          </p>
          <Enlace a="#/mi/reportes">Mis reportes</Enlace>
        </>,
      ],
      ['¿Se ve quién reportó?', <p>No. Se ve el problema y el lugar, sin tu nombre.</p>],
      ['¿Por qué lo sacaron?', <p>El motivo está en el reporte, en «Mis reportes».</p>],
    ],
  },
  {
    id: 'cuenta',
    titulo: 'Mi cuenta',
    preguntas: [
      [
        'No puedo entrar',
        <>
          <p>
            Fijate que el correo sea el mismo con el que hiciste la cuenta. Si no te acordás de la contraseña, podés pedir un
            enlace por correo para elegir otra. Si todavía no podemos mandar correos, te lo decimos al pedirlo.
          </p>
          <Enlace a="#/recuperar">Recuperar la contraseña</Enlace>
        </>,
      ],
      [
        '¿Cómo borro mi cuenta?',
        <>
          <p>Desde «Mi cuenta». Es en el momento y no se puede deshacer.</p>
          <Enlace a="#/mi/borrar">Borrar mi cuenta</Enlace>
        </>,
      ],
      [
        '¿Qué guardan de mí?',
        <>
          <p>Lo mínimo, y lo podés descargar desde «Mi cuenta».</p>
          <Enlace a="#/mi">Mi cuenta</Enlace>
        </>,
      ],
    ],
  },
  {
    id: 'comprar',
    titulo: 'Comprar y ofrecer',
    preguntas: [
      ['¿Puedo pagar acá?', <p>No. Se paga en el lugar o como arreglen entre las dos partes.</p>],
      [
        '¿Qué hago si algo salió mal?',
        <p>Hablalo con el comercio. Los pedidos y los reclamos todavía no se hacen desde la plataforma.</p>,
      ],
      [
        '¿Y si una oferta o un comercio tiene algo mal?',
        <>
          <p>Tocá «Avisar que algo está mal» ahí mismo, con o sin cuenta. Lo mira una persona, y no se muestra quién avisó.</p>
          <Enlace a="#/avisar">Lo que avisaste</Enlace>
        </>,
      ],
      [
        '¿Y si no publican algo mío, o lo sacan?',
        <>
          <p>Ahí leés el motivo, y podés pedir una vez que lo miren de nuevo.</p>
          <Enlace a="#/mi/decisiones">Qué se decidió sobre lo tuyo</Enlace>
        </>,
      ],
      ['¿Cuánto cuesta publicar?', <p>Nada. No hay comisión ni avisos pagos.</p>],
    ],
  },
  {
    id: 'datos',
    titulo: 'Los datos',
    preguntas: [
      ['¿Qué quiere decir «sin dato»?', <p>Que nadie lo cargó. No quiere decir que sea cero ni que no exista.</p>],
      [
        '¿Quién dice cada cosa?',
        <>
          <p>Cada dato lleva su fuente y su fecha.</p>
          <Enlace a="#/datos">Datos abiertos</Enlace>
        </>,
      ],
    ],
  },
];

export default function PantallaAyuda() {
  return (
    <div className="card pantalla-datos pantalla-basica">
      <a className="datos-enlace" href="#mas">
        ‹ Más
      </a>
      <TituloDePantalla>Ayuda</TituloDePantalla>
      <p>Las preguntas más comunes. Tocá una para leerla.</p>
      <section aria-labelledby="ayuda-emergencia" className="basica-emergencia">
        <h2 id="ayuda-emergencia">En una emergencia</h2>
        <p>
          Llamá al <Telefono numero="911" /> o al <Telefono numero="100" /> de bomberos. La plataforma no es un servicio
          de emergencias.
        </p>
      </section>
      {TEMAS.map((tema) => (
        <section key={tema.id} aria-labelledby={`ayuda-${tema.id}`}>
          <h2 id={`ayuda-${tema.id}`}>{tema.titulo}</h2>
          {tema.preguntas.map(([pregunta, respuesta]) => (
            <details key={pregunta} className="basica-pregunta">
              <summary>{pregunta}</summary>
              {respuesta}
            </details>
          ))}
        </section>
      ))}
      <section aria-labelledby="ayuda-otra">
        <h2 id="ayuda-otra">No está mi pregunta</h2>
        <p>Preguntale a la plataforma. Contesta con las fuentes a la vista y dice cuando no sabe.</p>
        <Enlace a="#preguntar">Preguntar</Enlace>
        <Enlace a="#/bienvenida">Ver la bienvenida otra vez</Enlace>
        <Enlace a="#/como-se-ve">Cambiar cómo se ve</Enlace>
      </section>
    </div>
  );
}
