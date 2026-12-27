/** Salud y Sismos (WP-3.7): lo que publicó cada organismo, con su fecha, o «Sin dato». */
import { useState } from 'react';
import { useLectura } from '../../hooks/useLectura';
import type { AmenazaNodo } from '../../lib/amenazas';
import { nombreDepartamento } from '../../lib/departamentos';
import { dia, leerSalud, leerSismos, quienLoDice, totalDeSalud } from '../../lib/portal';
import type { NodoSalud } from '../../lib/saludUrbana';
import { SeccionDeLectura } from '../datos/SeccionDeLectura';
import { A_TABLEROS, PantallaDelPortal } from './Piezas';

const salud = () => leerSalud();
const sismos = () => leerSismos();

/** Solo departamentos con nombre, en orden alfabético. */
const conNombre = <T extends { nodo_key: string }>(nodos: readonly T[]): Array<T & { nombre: string }> =>
  nodos
    .flatMap((n) => {
      const nombre = nombreDepartamento(n.nodo_key);
      return nombre === null ? [] : [{ ...n, nombre }];
    })
    .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es-AR'));

export function Salud({ departamento }: { departamento: string | null }) {
  const lectura = useLectura(salud, 'salud');
  return (
    <PantallaDelPortal titulo="Salud" vuelve={A_TABLEROS}>
      <p>Solo totales oficiales. Nunca una persona ni un caso.</p>
      <SeccionDeLectura
        id="portal-salud"
        titulo="Totales por departamento"
        lectura={lectura}
        vacio="Todavía no hay ningún departamento con totales de salud."
        estaVacia={({ nodos }) => conNombre(nodos).length === 0}
        lleno={({ nodos }) => <TotalesDeSalud nodos={nodos} departamento={departamento} />}
      />
      <section className="datos-seccion">
        <h2>Quién publica cada dato</h2>
        <p>Los números los publica el organismo de salud. La plataforma los copia con su fecha y no los calcula.</p>
        <p>
          <a className="datos-enlace" href="#/datos">
            Ver las fuentes
          </a>
        </p>
      </section>
      <p className="portal-cautela">Si te sentís mal, no uses la plataforma: andá a un centro de salud o llamá a emergencias.</p>
    </PantallaDelPortal>
  );
}

export function TotalesDeSalud({ nodos, departamento }: { nodos: readonly NodoSalud[]; departamento: string | null }) {
  const lugares = conNombre(nodos);
  const [elegido, setElegido] = useState<string | null>(departamento);
  const lugar = lugares.find((l) => l.nodo_key === elegido) ?? lugares[0];
  return (
    <>
      <label htmlFor="portal-salud-lugar">Departamento</label>
      <select id="portal-salud-lugar" value={lugar.nodo_key} onChange={(e) => setElegido(e.target.value)}>
        {lugares.map((l) => (
          <option key={l.nodo_key} value={l.nodo_key}>
            {l.nombre}
          </option>
        ))}
      </select>
      <dl className="lugar-pares portal-pares">
        {lugar.pares.map((par) => {
          const { cifra, nota } = totalDeSalud(par);
          return (
            <div key={par.indicador}>
              <dt>{par.nombre}</dt>
              <dd>{cifra}</dd>
              <dd className="datos-nota">{nota}</dd>
            </div>
          );
        })}
      </dl>
    </>
  );
}

export function Sismos() {
  const lectura = useLectura(sismos, 'sismos');
  return (
    <PantallaDelPortal titulo="Sismos" vuelve={A_TABLEROS}>
      <p>Mapas oficiales de peligro sísmico. No dicen si tu casa es segura.</p>
      <SeccionDeLectura
        id="portal-sismos"
        titulo="Mapas"
        lectura={lectura}
        vacio=""
        estaVacia={() => false}
        lleno={({ nodos }) => <MapasDeSismos nodos={nodos} />}
      />
      <p>
        <a className="datos-enlace" href="#mapa">
          Ver en el mapa
        </a>
      </p>
      <p className="portal-cautela">Durante un sismo y después, seguí a Protección Civil y a los canales oficiales.</p>
    </PantallaDelPortal>
  );
}

/** Las fallas y el tipo de suelo no tienen fuente todavía: se dice y no se estima. */
export function MapasDeSismos({ nodos }: { nodos: readonly AmenazaNodo[] }) {
  const publicados = conNombre(nodos.filter((n) => n.ingesta !== null));
  return (
    <dl className="lugar-pares portal-pares">
      {publicados.map(({ nodo_key, nombre, ingesta }) => {
        const corte = dia(ingesta!.fecha_corte);
        return (
          <div key={nodo_key}>
            <dt>Zonas de peligro sísmico, {nombre}</dt>
            <dd>Publicado</dd>
            <dd className="datos-nota">
              Fuente: {quienLoDice(ingesta!.fuente_key)} · {corte === null ? 'sin fecha' : `al ${corte}`}
              {ingesta!.escala_precision !== '' && ` · Escala: ${ingesta!.escala_precision}`}
              {ingesta!.licencia !== null && ` · Licencia: ${ingesta!.licencia}`}
            </dd>
          </div>
        );
      })}
      {[...(publicados.length === 0 ? ['Zonas de peligro sísmico'] : []), 'Fallas conocidas', 'Tipo de suelo'].map((mapa) => (
        <div key={mapa}>
          <dt>{mapa}</dt>
          <dd>Sin cargar</dd>
          <dd className="datos-nota">No es un cero: falta el dato</dd>
        </div>
      ))}
    </dl>
  );
}
