/**
 * Las pantallas del Portal que no leen nada (WP-3.7): qué cubre, los tableros y
 * la transparencia. Si cambia lo que hace una parte de la plataforma, su renglón
 * de «Qué cubre y qué no» cambia en el mismo pedido de fusión.
 */
import { hashDeExpediente } from '../../lib/lugarElegido';
import { hashDelPortal } from '../../lib/portal';
import { A_TABLEROS, ListaDeEntradas, PantallaDelPortal } from './Piezas';

/** En orden alfabético, y solo lo que ya existe. */
export const QUE_CUBRE: ReadonlyArray<{ parte: string; cubre: string; noCubre: string }> = [
  { parte: 'Avisos', cubre: 'Avisos con fuente y fecha, y los desmentidos.', noCubre: 'El sistema de alerta oficial.' },
  { parte: 'Cuidados', cubre: 'Organizaciones que ofrecen apoyo.', noCubre: 'Urgencias ni diagnósticos.' },
  { parte: 'Mapa', cubre: 'Capas con su fuente y el estado de cada punto.', noCubre: 'Catastro oficial ni límites legales.' },
  {
    parte: 'Mercado',
    cubre: 'Comercios y oficios que cargaron su ficha, y si su habilitación está comprobada.',
    noCubre: 'Pagos, envíos ni stock al instante.',
  },
  {
    parte: 'Reportes',
    cubre: 'Lo que cuentan los vecinos y otras personas corroboran. Corroborado no es verificado.',
    noCubre: 'Emergencias.',
  },
  { parte: 'Salud', cubre: 'Totales oficiales del departamento, cuando el organismo los publica.', noCubre: 'Ninguna persona ni caso individual.' },
];

export function QueCubre() {
  return (
    <PantallaDelPortal titulo="Qué cubre y qué no">
      <p>Lo que falta se dice. No se estima.</p>
      <dl className="portal-cubre">
        {QUE_CUBRE.map(({ parte, cubre, noCubre }) => (
          <div key={parte}>
            <dt>{parte}</dt>
            <dd>
              <strong>Cubre:</strong> {cubre}
            </dd>
            <dd>
              <strong>No cubre:</strong> {noCubre}
            </dd>
          </div>
        ))}
      </dl>
    </PantallaDelPortal>
  );
}

/** Quién cuida el lugar elegido o, si no eligió ninguno, la lista para buscarlo. */
const aQuienCuida = (departamento: string | null): string =>
  departamento === null ? '#/territorio' : hashDeExpediente(departamento, 'cuida');

export function Tableros({ departamento }: { departamento: string | null }) {
  return (
    <PantallaDelPortal titulo={A_TABLEROS.texto}>
      <p>Lo que se sabe de cada tema, con fuente y fecha.</p>
      <ListaDeEntradas
        entradas={[
          { a: aQuienCuida(departamento), titulo: 'Mediadores del barrio', detalle: 'Quiénes median los reportes' },
          { a: hashDelPortal('obras'), titulo: 'Obras y movilidad', detalle: 'Obras, paradas y veredas' },
          { a: hashDelPortal('patrimonio'), titulo: 'Patrimonio', detalle: 'Qué protección tiene cada lugar' },
          { a: hashDelPortal('pedidos'), titulo: 'Pedidos a organismos', detalle: 'Qué se pidió y qué contestaron' },
          { a: hashDelPortal('practicas'), titulo: 'Prácticas universitarias', detalle: 'Proyectos y en qué estado están' },
          { a: hashDelPortal('salud'), titulo: 'Salud', detalle: 'Solo totales oficiales' },
          { a: hashDelPortal('sismos'), titulo: 'Sismos', detalle: 'Mapas oficiales de peligro sísmico' },
        ]}
      />
      <p className="datos-nota">En orden alfabético. Ningún tablero compara lugares ni pone puntajes.</p>
    </PantallaDelPortal>
  );
}

export function Transparencia({ departamento }: { departamento: string | null }) {
  return (
    <PantallaDelPortal titulo="Transparencia">
      <p>Todo lo que se decide acá queda escrito y se puede comprobar.</p>
      <ListaDeEntradas
        entradas={[
          { a: '#/datos/auditoria', titulo: 'Libro de sellos', detalle: 'Cada cosa que pasó, con su fecha' },
          { a: '#/datos', titulo: 'Datos abiertos', detalle: 'Fuentes, licencias y controles' },
          { a: '#/comprobar', titulo: 'Comprobar un registro', detalle: 'Con su código o su huella' },
          { a: aQuienCuida(departamento), titulo: 'Quién cuida cada lugar', detalle: 'Y cómo se elige' },
        ]}
      />
      <section className="datos-seccion">
        <h2>No usamos estrellas</h2>
        <p>No hay puntajes ni listas de mejores: ni para personas, ni para comercios, ni para organismos.</p>
        <p>Lo que vale es lo que se puede comprobar.</p>
      </section>
      <section className="datos-seccion">
        <h2>Qué guardamos de vos</h2>
        <p>Lo mínimo para que funcione. Tu nombre y tu correo no se muestran.</p>
        <p>
          <a className="datos-enlace" href="#/mi">
            Ver mis datos
          </a>
        </p>
      </section>
      <section className="datos-seccion">
        <h2>Quién decide</h2>
        <p>Las reglas las ratifica la dirección de la plataforma. Cada decisión queda publicada con su motivo.</p>
        <p>
          <a className="datos-enlace" href="#lab">
            Ver cómo se construyó, paso por paso
          </a>
        </p>
      </section>
    </PantallaDelPortal>
  );
}
