/**
 * La ficha de un lugar (WP-3.2, F-2, `#/territorio/:clave`, con `/hay`,
 * `/pasa` y `/cuida`), igual para un departamento, un distrito, un barrio o un paraje.
 * Las partes que todavía no existen no se muestran. Textos de docs/pantallas/FICHAS_PANTALLAS_EXPEDIENTE_DEL_LUGAR.md.
 */
import { TituloDePantalla } from '../components/datos/TituloDePantalla';
import { Esperando } from '../components/Esperando';
import { FallaEnPalabras } from '../components/FallaEnPalabras';
import { LugaresDeAdentro } from '../components/lugar/LugaresDeAdentro';
import { CaminoDelLugar, EstadoDeLugar, TarjetasDeLugar } from '../components/lugar/PiezasDeLugar';
import { QueHay } from '../components/lugar/QueHay';
import { QuePasaAca } from '../components/lugar/QuePasaAca';
import { QuienLoCuida } from '../components/lugar/QuienLoCuida';
import { useLectura } from '../hooks/useLectura';
import { datosDeEstado, leerExpediente, nombreEscalon, type Expediente } from '../lib/expediente';
import { hashDeExpediente, type VistaExpediente } from '../lib/lugarElegido';

const PARTES: ReadonlyArray<[VistaExpediente, string]> = [
  ['resumen', 'Resumen'],
  ['hay', 'Qué hay'],
  ['pasa', 'Qué pasa'],
  ['cuida', 'Quién lo cuida'],
];

const leer = (clave: string) => leerExpediente(clave);

function Resumen({ expediente }: { expediente: Expediente }) {
  const { lugar, hijos } = expediente;
  const { estado } = lugar.activacion;
  return (
    <>
      <p>
        <EstadoDeLugar estado={estado} />
      </p>
      <p>
        {lugar.escalon !== 'departamento' && `${nombreEscalon(lugar.escalon)}. `}
        {datosDeEstado(estado).ayuda}
      </p>
      <TarjetasDeLugar expediente={expediente} reportar />
      <LugaresDeAdentro key={lugar.clave} lugar={lugar} hijos={hijos} />
    </>
  );
}

export interface PropsPantallaLugar {
  clave: string;
  vista: VistaExpediente;
  /** Abre la hoja para elegir otro lugar; el laboratorio no la lleva. */
  onElegirLugar?: () => void;
}

export default function PantallaLugar({ clave, vista, onElegirLugar }: PropsPantallaLugar) {
  const { estado, datos, falla, reintentar } = useLectura(leer, clave);
  if (estado === 'cargando') return <Esperando texto="Cargando el lugar…" onReintentar={reintentar} />;
  if (estado === 'falla') {
    return (
      <div className="card">
        <FallaEnPalabras causa={falla.causa} detalle={{ camino: falla.camino, codigo: falla.codigo }} onReintentar={reintentar} />
      </div>
    );
  }
  if (datos === null) {
    return (
      <div className="card pantalla-datos pantalla-lugar">
        <TituloDePantalla>No encontramos ese lugar.</TituloDePantalla>
        <p>Puede que el enlace esté incompleto.</p>
        {onElegirLugar !== undefined && (
          <button type="button" className="datos-boton" aria-haspopup="dialog" onClick={onElegirLugar}>
            Buscar un lugar
          </button>
        )}
        <p>
          <a className="datos-enlace" href="#/territorio">
            Ver dónde está la plataforma
          </a>
        </p>
      </div>
    );
  }
  return (
    <div className="card pantalla-datos pantalla-lugar">
      {/* La clave lo vuelve a armar: cada parte arranca arriba y con el foco en el título. */}
      <TituloDePantalla key={`${clave}/${vista}`}>{datos.lugar.nombre}</TituloDePantalla>
      <CaminoDelLugar lugar={datos.lugar} />
      <nav className="lugar-partes" aria-label={`Partes de la ficha de ${datos.lugar.nombre}`}>
        {PARTES.map(([parte, texto]) => (
          <a key={parte} href={hashDeExpediente(clave, parte)} aria-current={parte === vista ? 'page' : undefined}>
            {texto}
          </a>
        ))}
      </nav>
      {vista === 'resumen' && <Resumen expediente={datos} />}
      {vista === 'hay' && <QueHay expediente={datos} />}
      {vista === 'pasa' && <QuePasaAca key={clave} expediente={datos} />}
      {vista === 'cuida' && <QuienLoCuida expediente={datos} />}
    </div>
  );
}
