/**
 * Panel de adopción (9.4, Ola 9): las cinco medidas del piloto, sin datos de
 * personas. Solo lectura y solo para quien modera. Sin sello.
 * `docs/pantallas/ESPECIFICACION_PANTALLAS_PANEL_ADOPCION.md`.
 */
import { SoloQuienModera } from '../components/gestion/SoloQuienModera';
import { SeccionDeLectura } from '../components/datos/SeccionDeLectura';
import { useLectura } from '../hooks/useLectura';
import { fechaDelDato } from '../lib/fechas';
import { leerAdopcion, type PanelDeAdopcion } from '../lib/adopcion';

/** Las cinco medidas, en llano, en el orden de la especificación. */
const NOMBRES: readonly { clave: keyof PanelDeAdopcion['medidas']; nombre: string }[] = [
  { clave: 'cuentas', nombre: 'Personas con cuenta' },
  { clave: 'reportes', nombre: 'Reportes hechos' },
  { clave: 'corroboradores', nombre: 'Vecinos que corroboraron' },
  { clave: 'avanzaron', nombre: 'Reportes que avanzaron' },
  { clave: 'resueltos', nombre: 'Reportes resueltos' },
];

/** R15: sin dato no es cero. */
const enPalabras = (n: number | null): string => (n === null ? 'sin dato' : String(n));

function ElPanel() {
  const lectura = useLectura(leerAdopcion, 'adopcion');
  return (
    <SeccionDeLectura<PanelDeAdopcion>
      id="adopcion-panel"
      titulo="Las cinco medidas del piloto"
      lectura={lectura}
      espera="Cargando el panel…"
      vacio="Todavía no hay datos: el panel arranca el primer día con un reporte real."
      estaVacia={(datos) => datos.inicio === null}
      lleno={(datos) => {
        // Acá el inicio nunca es null (lo vacío ya se dijo arriba), pero no se adivina (R15).
        const desde = datos.inicio === null ? 'el primer reporte' : (fechaDelDato(datos.inicio) ?? datos.inicio);
        return (
        <>
          <p className="datos-nota">
            Del {desde} hasta hoy: {datos.semanas} {datos.semanas === 1 ? 'semana' : 'semanas'}. Sin datos de personas y sin comparar
            lugares.
          </p>
          {NOMBRES.map(({ clave, nombre }) => {
            const m = datos.medidas[clave];
            return (
              <section key={clave} aria-labelledby={'adopcion-' + clave}>
                <h3 id={'adopcion-' + clave}>{nombre}</h3>
                <p>
                  Hoy: <strong>{enPalabras(m.hoy)}</strong> · Desde el inicio: <strong>{enPalabras(m.total)}</strong>
                </p>
                {m.serie.length > 0 && (
                  <ol className="adopcion-serie">
                    {m.serie.map((s) => (
                      <li key={s.semana}>
                        <span>Semana {s.semana}</span> <strong>{enPalabras(s.valor)}</strong>
                      </li>
                    ))}
                  </ol>
                )}
              </section>
            );
          })}
        </>
      );
      }}
    />
  );
}

export default function PantallaAdopcion() {
  return (
    <SoloQuienModera
      titulo="Panel de adopción"
      para="Las cinco medidas del piloto, sin datos de personas."
      espera="Cargando el panel…"
    >
      {() => <ElPanel />}
    </SoloQuienModera>
  );
}
