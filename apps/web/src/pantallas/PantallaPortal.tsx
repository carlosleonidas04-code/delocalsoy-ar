/**
 * Portal, la portada (WP-3.7, `#portal`): qué es la plataforma y cómo llegar a
 * todo lo público, sin cuenta. Lo que todavía no existe no se nombra.
 */
import { TituloDePantalla } from '../components/datos/TituloDePantalla';
import { ListaDeEntradas } from '../components/portal/Piezas';
import { useLectura, type Lectura } from '../hooks/useLectura';
import { leerDepartamentos, type TerritorioSanJuan } from '../lib/expediente';
import { hashDeExpediente } from '../lib/lugarElegido';
import { cuantosVigentes, grupoDe, hashDelPortal, leerAvisos } from '../lib/portal';

const departamentos = () => leerDepartamentos();
const avisos = () => leerAvisos();
const enLista = new Intl.ListFormat('es-AR', { type: 'conjunction' });

/** «Hoy cubre Capital, Caucete e Iglesia.»: los que ya tienen datos publicados, los mismos de «Dónde está». */
export function queCubreHoy({ lugares }: Pick<TerritorioSanJuan, 'lugares'>): string {
  const con = lugares.filter((l) => l.estado !== 'mapeado').map((l) => l.nombre);
  if (con.length === 0) return 'Todavía no hay datos publicados de ningún departamento.';
  if (con.length === lugares.length) return `Hoy cubre los ${lugares.length} departamentos.`;
  return `Hoy cubre ${enLista.format(con)}.`;
}

/** Mientras no se sabe la cantidad, la fila dice qué trae: nunca un cero que no es. */
const siSeSabe = <T,>(lectura: Lectura<T>, cuenta: (datos: T) => string, siNo: string): string =>
  lectura.estado === 'listo' ? cuenta(lectura.datos) : siNo;

export default function PantallaPortal({ departamento }: { departamento: string | null }) {
  const dondeEsta = useLectura(departamentos, 'san-juan');
  const losAvisos = useLectura(avisos, 'avisos');
  return (
    <div className="card pantalla-datos pantalla-lugar">
      <TituloDePantalla>Portal</TituloDePantalla>
      <p>La plataforma territorial de San Juan.</p>
      <section className="datos-seccion">
        <h2>Qué es</h2>
        <p>Vecinos y vecinas cuentan lo que ven en su lugar, preguntan y consultan los datos con su fuente a la vista.</p>
        {dondeEsta.estado === 'listo' && <p>{queCubreHoy(dondeEsta.datos)}</p>}
        <div className="lugar-acciones">
          <a className="btn-confirm" href="#reportar">
            Reportar algo
          </a>
          <a className="datos-boton" href={departamento === null ? '#inicio' : hashDeExpediente(departamento)}>
            Mirar mi lugar
          </a>
        </div>
      </section>
      <section className="datos-seccion">
        <h2>Cómo funciona</h2>
        <ol className="portal-pasos">
          <li>Alguien cuenta lo que ve.</li>
          <li>Otras personas dicen si también lo vieron.</li>
          <li>Una persona de moderación lo revisa y anota cada cambio con su motivo.</li>
          <li>Se sigue hasta comprobar que quedó hecho.</li>
        </ol>
        <p>Lo que no tiene fuente se muestra como «sin dato», nunca como cero.</p>
      </section>
      <section className="datos-seccion">
        <h2>Para seguir</h2>
        <ListaDeEntradas
          entradas={[
            { a: '#/ayuda', titulo: 'Ayuda', detalle: 'Las preguntas más comunes' },
            { a: hashDelPortal('cubre'), titulo: 'Qué cubre y qué no', detalle: 'Para saber qué esperar' },
            {
              a: hashDelPortal('avisos'),
              titulo: 'Avisos vigentes',
              detalle: siSeSabe(losAvisos, (todos) => cuantosVigentes(todos.filter((a) => grupoDe(a) === 'vigentes').length), 'Con su fuente y su fecha'),
            },
            {
              a: '#/territorio',
              titulo: 'Dónde está la plataforma',
              detalle: siSeSabe(
                dondeEsta,
                ({ lugares, por_estado }) => `${por_estado.activo} de ${lugares.length} departamentos activos`,
                'El estado de cada departamento',
              ),
            },
            { a: hashDelPortal('tableros'), titulo: 'Tableros públicos', detalle: 'Pedidos, patrimonio, obras y más' },
            { a: '#/datos', titulo: 'Datos abiertos', detalle: 'De dónde sale cada dato' },
            { a: hashDelPortal('transparencia'), titulo: 'Transparencia', detalle: 'Qué queda registrado y cómo comprobarlo' },
          ]}
        />
      </section>
      <p className="portal-cautela">Esto no es una alerta oficial. En una emergencia usá los canales de siempre.</p>
    </div>
  );
}
