/** Murales y arte de un lugar (WP-3.10, `#/murales/:clave`): con su artista, y los que lo esperan. */
import type { MuralEnLista, MuralesDelLugar } from '@delocalsoy/contracts';
import { useState } from 'react';
import { Elegir } from '../components/murales/Formulario';
import { FotoDeMural } from '../components/murales/FotoDeMural';
import { LeerUno, NO_ESTA_EL_LUGAR } from '../components/murales/LeerUno';
import '../components/murales/murales.css';
import { ListaDeEntradas, PantallaDelPortal } from '../components/portal/Piezas';
import { hashDeExpediente } from '../lib/lugarElegido';
import * as M from '../lib/murales';

const leer = (clave: string) => M.leerMurales(clave);

function Fila({ m, metros }: { m: MuralEnLista; metros: number | null }) {
  return (
    <li>
      <a className="mural-fila" href={M.hashDeMural(m.id)}>
        {m.foto_id !== null && <FotoDeMural id={m.foto_id} donde={m.donde} chica />}
        <span>
          <strong>{M.nombreDe(m)}</strong>
          <span>{[m.donde, ...(metros === null ? [] : [M.aCuanto(metros)])].join(' · ')}</span>
          <small>{M.deQuienEs(m)}</small>
        </span>
      </a>
    </li>
  );
}

export function LaLista({ datos }: { datos: MuralesDelLugar }) {
  const { lugar, centro, murales } = datos;
  const [orden, setOrden] = useState<M.Orden>('cerca');
  const [yo, setYo] = useState<M.Punto | null>(null);
  const [dicho, setDicho] = useState('');
  const desde = yo ?? centro;
  const enOrden = M.ordenar(murales, orden, desde);
  const grupos = [
    { id: 'con', titulo: 'Con su artista', de: enOrden.filter(M.tieneArtista), nota: 'Las fotos se ven porque quien lo pintó dijo que sí. Mostrar una obra necesita el permiso de su autor (ley 11.723).' },
    { id: 'esperan', titulo: 'Esperan a su artista', de: enOrden.filter((m) => !M.tieneArtista(m)), nota: 'Los sumaron vecinos. Se ven sin foto hasta que aparezca quien los pintó.' },
  ];
  return (
    <PantallaDelPortal titulo="Murales y arte" vuelve={{ a: hashDeExpediente(lugar.clave, 'hay'), texto: 'Qué hay' }}>
      <p>{lugar.nombre} · lo que pintaron en las paredes del lugar</p>
      {murales.length === 0 ? (
        <p>Todavía nadie sumó un mural de acá. No quiere decir que no haya.</p>
      ) : (
        <>
          <div className="gestion-paso">
            <Elegir
              nombre="murales-orden"
              titulo="Ordenar"
              opciones={[
                ['cerca', 'Más cerca primero'],
                ['nombre', 'Por nombre'],
              ]}
              valor={orden}
              alElegir={setOrden}
            />
          </div>
          {orden === 'cerca' && (
            <>
              <p className="datos-nota">{yo !== null ? 'Medido desde donde estás.' : centro !== null ? `Medido desde el centro de ${lugar.nombre}.` : 'Todavía no sabemos desde dónde medir.'} Los que no están marcados en el mapa van al final.</p>
              {yo === null && (
                <button
                  type="button"
                  className="datos-boton"
                  onClick={async () => {
                    setDicho('Buscando dónde estás…');
                    const punto = await M.dondeEstoy();
                    setYo(punto);
                    setDicho(punto === null ? 'No pudimos saber dónde estás.' : '');
                  }}
                >
                  Medir desde donde estoy
                </button>
              )}
              <p role="status">{dicho}</p>
            </>
          )}
          {grupos.map(
            ({ id, titulo, de, nota }) =>
              de.length > 0 && (
                <section key={id} className="datos-seccion" aria-labelledby={`murales-${id}`}>
                  <h2 id={`murales-${id}`}>{titulo}</h2>
                  <ul className="mural-lista">
                    {de.map((m) => (
                      <Fila key={m.id} m={m} metros={M.metrosHasta(desde, m)} />
                    ))}
                  </ul>
                  <p className="datos-nota">{nota}</p>
                </section>
              ),
          )}
          <p className="datos-nota">No hay puntajes ni «más vistos». Se ordenan por cercanía o por nombre.</p>
        </>
      )}
      <div className="lugar-acciones">
        <a className="datos-boton" href={M.hashDeSumarMural(lugar.clave)}>
          Sumar un mural
        </a>
        <a className="datos-boton" href="#mapa">
          Verlos en el mapa
        </a>
      </div>
      <ListaDeEntradas
        entradas={[
          { a: M.hashDeEsMiMural(lugar.clave), titulo: '¿Pintaste alguno?', detalle: 'Decí que es tuyo y elegí qué se muestra' },
          { a: M.MIS_MURALES, titulo: 'Mis murales', detalle: 'Lo que te dejaron y qué se muestra' },
        ]}
      />
    </PantallaDelPortal>
  );
}

export default function PantallaMurales({ clave }: { clave: string }) {
  return (
    <LeerUno leer={leer} clave={clave} espera="Cargando los murales…" noEsta={NO_ESTA_EL_LUGAR}>
      {(datos) => <LaLista datos={datos} />}
    </LeerUno>
  );
}
