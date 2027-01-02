/**
 * Panel de adopción (9.4, Ola 9): las cinco medidas del piloto, sin datos de
 * personas. Solo lectura y solo para quien modera. Sin sello.
 * `docs/pantallas/ESPECIFICACION_PANTALLAS_PANEL_ADOPCION.md`.
 */
import { SoloQuienModera } from '../components/gestion/SoloQuienModera';
import { SeccionDeLectura } from '../components/datos/SeccionDeLectura';
import { useLectura } from '../hooks/useLectura';
import { fechaDelDato } from '../lib/fechas';
import { leerAdopcion, type Cuenta, type PanelDeAdopcion } from '../lib/adopcion';

/** Las cinco medidas, en el orden de la especificación, y qué dice cada número. */
const MEDIDAS: readonly { clave: keyof PanelDeAdopcion['medidas']; nombre: string; hoy: string; nota: string }[] = [
  { clave: 'cuentas', nombre: 'Personas con cuenta', hoy: 'Nuevas hoy', nota: 'Cada semana dice cuántas había al terminar. Incluye a quienes moderan y a los visitantes.' },
  { clave: 'reportes', nombre: 'Reportes hechos', hoy: 'Hoy', nota: 'Cuenta también los que después se descartaron.' },
  { clave: 'corroboradores', nombre: 'Vecinos que corroboraron', hoy: 'Hoy', nota: 'Quien respondió en dos semanas cuenta en las dos, y una sola vez en el total. Si son menos de 5 no se dice cuántos, para que no se sepa quién fue.' },
  { clave: 'avanzaron', nombre: 'Reportes que avanzaron', hoy: 'Hoy', nota: 'Cada uno cuenta en la semana en que alguien lo empezó a mirar.' },
  { clave: 'resueltos', nombre: 'Reportes resueltos', hoy: 'Hoy', nota: 'Cada uno cuenta en la semana en que se resolvió por primera vez.' },
];

/** R15: sin dato no es cero. */
const enPalabras = (n: Cuenta | null): string => (n === null ? 'sin dato' : n === 'menos_de_5' ? 'menos de 5' : String(n));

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
      lleno={(datos) => (
        <>
          <p className="datos-nota">
            Desde el {fechaDelDato(datos.inicio ?? '') ?? 'primer reporte'}, {datos.semanas} {datos.semanas === 1 ? 'semana' : 'semanas'} contando
            esta. Sin datos de personas y sin comparar lugares.
          </p>
          {MEDIDAS.map(({ clave, nombre, hoy, nota }) => {
            const m = datos.medidas[clave];
            return (
              <section key={clave} aria-labelledby={'adopcion-' + clave}>
                <h3 id={'adopcion-' + clave}>{nombre}</h3>
                <p>
                  {hoy}: <strong>{enPalabras(m.hoy)}</strong> · En total: <strong>{enPalabras(m.total)}</strong>
                </p>
                <ul>
                  {m.serie.map((s) => (
                    <li key={s.semana}>
                      <span>
                        Semana {s.semana}
                        {s.semana === datos.semanas && ', sin terminar'}: <strong>{enPalabras(s.valor)}</strong>
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="datos-nota">{nota}</p>
              </section>
            );
          })}
        </>
      )}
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
