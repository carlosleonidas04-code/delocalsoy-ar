/**
 * El detalle de un reporte (WP-3.5, F-4, `#/senal/:id`): qué pasó con él y por
 * qué. No dice nada de quien lo cargó ni de quien lo moderó: la API no lo manda.
 */
import { EstadoReporteVoz } from '../components/artefactos/MisReportesVecino';
import { TituloDePantalla } from '../components/datos/TituloDePantalla';
import { Esperando } from '../components/Esperando';
import { FallaEnPalabras } from '../components/FallaEnPalabras';
import { PasastePorAhi } from '../components/lugar/PasastePorAhi';
import { CaminoDelLugar } from '../components/lugar/PiezasDeLugar';
import { useLectura } from '../hooks/useLectura';
import { vozEstadoReporte } from '../lib/estadosReporteVecino';
import { OBSERVADO } from '../lib/confirmaciones';
import { corroboracionesEnPalabras, leerReporte, type ReporteDetalle } from '../lib/expediente';
import { fechaCorta } from '../lib/fechas';
import { hashDeExpediente } from '../lib/lugarElegido';
import { pantallaDiferida } from './diferida';
import './PantallaReporte.css';

const MapaDelReporte = pantallaDiferida(() => import('../components/mapa/MapaDelReporte'));

const leer = (id: string) => leerReporte(id);
const fecha = (iso: string) => fechaCorta(iso) ?? 'sin fecha';

/** Del cambio más nuevo al más viejo; al final, el día en que llegó. */
export function HistorialDelReporte({ reporte }: { reporte: ReporteDetalle }) {
  return (
    <ol className="reporte-historial" aria-label="Del cambio más nuevo al más viejo">
      {[
        ...reporte.historial.map((c) => ({ ...c, que: `Pasó a ${vozEstadoReporte(c.a)?.texto ?? 'un estado sin clasificar'}` })),
        ...reporte.revisiones.map((r) => ({ ...r, que: 'Se revisó lo que contó alguien que pasó' })),
      ]
        .sort((x, y) => y.en.localeCompare(x.en))
        .map(({ en, que, justificacion }) => (
          <li key={en}>
            {fecha(en)} · {que}: {justificacion.trim() === '' ? 'sin explicación.' : justificacion}
          </li>
        ))}
      <li>{fecha(reporte.creado_en)} · Recibido.</li>
    </ol>
  );
}

export default function PantallaReporte({ id }: { id: string }) {
  const { estado, datos, falla, reintentar } = useLectura(leer, id);
  if (estado === 'cargando') return <Esperando texto="Cargando el reporte…" onReintentar={reintentar} />;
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
        <TituloDePantalla>No encontramos ese reporte.</TituloDePantalla>
        <p>Puede que el enlace esté incompleto o que el reporte ya no se muestre.</p>
        <p>
          <a className="datos-enlace" href="#inicio">
            Ir al inicio
          </a>
        </p>
      </div>
    );
  }
  const { lugar, punto } = datos;
  return (
    <div className="card pantalla-datos pantalla-lugar">
      <TituloDePantalla key={id}>{datos.categoria ?? 'Sin categoría'}</TituloDePantalla>
      <CaminoDelLugar lugar={lugar} enSuFicha={false} />
      <p>
        <EstadoReporteVoz estado={datos.estado} />
      </p>
      {datos.observado && <p>{OBSERVADO}</p>}
      <p className="datos-nota">
        {lugar.nombre} · {fecha(datos.creado_en)}
      </p>
      {datos.descripcion.trim() !== '' && <p className="reporte-descripcion">{datos.descripcion}</p>}
      {punto !== null && <MapaDelReporte lat={punto.lat} lng={punto.lng} />}
      <section className="datos-seccion" aria-labelledby="reporte-historial">
        <h2 id="reporte-historial">Historial</h2>
        <HistorialDelReporte reporte={datos} />
        <p>
          {corroboracionesEnPalabras(datos.corroboraciones)}. Corroborar suma peso a este reporte, pero no lo verifica.
        </p>
      </section>
      <PasastePorAhi reporte={datos} />
      <p>
        <a className="datos-enlace" href={hashDeExpediente(lugar.clave, 'pasa')}>
          Ver los reportes de {lugar.nombre}
        </a>
      </p>
    </div>
  );
}
