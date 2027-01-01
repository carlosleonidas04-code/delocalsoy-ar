/** Una oferta entera en palabras, para quien modera: decide sobre lo mismo que va a leer el vecino (5.13 y 5.8). */
import { ANTICIPACION, ARREPENTIRSE, COMO_COBRA, CONDICIONES, FORMAS_DE, HOY_EN_PALABRAS, MEDIDAS, POR_QUE_NO, QUE_INCLUYE, QUE_TIENE, UNIDADES } from './cargarOferta';
import { nombreDepartamento } from './departamentos';
import { precio, type OfertaParaMirar } from './ofertasFrenadas';

const QUE_ES = { producto: 'Un producto', comida: 'Comida', trabajo: 'Un trabajo' };
const HASTA_DONDE: Record<string, string> = { su_lugar: 'Solo su lugar', su_departamento: 'Todo su departamento', otros_departamentos: 'Otros departamentos también' };
const DONDE: Record<string, string> = { san_juan: 'En otro lugar de San Juan', fuera: 'Fuera de San Juan' };

const buscar = (opciones: ReadonlyArray<readonly [string, string]>, valor: unknown): string => opciones.find(([v]) => v === String(valor))?.[1] ?? String(valor);
const todas = (opciones: ReadonlyArray<readonly [string, string]>, valores: unknown): string => (Array.isArray(valores) ? valores.map((v) => buscar(opciones, v)).join(', ') : '');
const nombreDelMes = (mes: number): string => new Date(2000, mes - 1, 1).toLocaleDateString('es-AR', { month: 'long' });
const enDia = (f: unknown): string => (typeof f === 'string' ? f.slice(0, 10).split('-').reverse().join('/') : '');
const conComa = (n: number): string => String(n).replace('.', ',');

/** Cómo se vería si se publica: lo de ahora, con el cambio que espera encima. Lo que no dice no aparece. */
export function comoSeVeria(oferta: OfertaParaMirar): Array<[string, string]> {
  const cambio = oferta.freno?.cambio ?? {};
  const o = { ...oferta, ...cambio };
  const d = (o.detalle ?? {}) as Partial<Record<string, unknown>>;
  const unidad = o.unidad && o.precio_centavos != null ? ` ${UNIDADES[o.unidad]}` : '';
  const meses = Array.isArray(o.temporada_meses) ? (o.temporada_meses as number[]).map(nombreDelMes).join(', ') : '';
  const arrepentirse = o.arrepentimiento ? buscar(ARREPENTIRSE, o.arrepentimiento) : '';
  const renglones: Array<[string, string | null | undefined]> = [
    ['Nombre', o.nombre],
    ['Descripción', o.descripcion],
    ['Precio', o.sin_cargo ? 'sin cargo' : precio(o.precio_centavos ?? null) + unidad],
    ['Sin impuestos nacionales', o.precio_sin_impuestos_centavos == null ? '' : precio(o.precio_sin_impuestos_centavos)],
    ['Trae', o.contenido_cantidad == null ? '' : `${conComa(o.contenido_cantidad)} ${buscar(MEDIDAS, o.contenido_medida)}`],
    ['En cuotas', o.cuotas ? `${o.cuotas.cantidad} de ${precio(o.cuotas.monto_centavos)}, costo financiero ${conComa(o.cuotas.cft_anual)} %` : ''],
    ['Qué es', o.tipo ? QUE_ES[o.tipo] : ''],
    ['Categoría', o.categoria?.replace(/_/g, ' ')],
    ['Cómo cobra', d.cobra === undefined ? '' : buscar(COMO_COBRA, d.cobra)],
    ['Incluye', todas(QUE_INCLUYE, d.incluye)],
    ['Hasta dónde va', HASTA_DONDE[String(d.hasta_donde)]],
    ['Para cuándo', o.tipo === 'comida' ? (d.para_el === null ? 'todos los días' : enDia(d.para_el)) : ''],
    ['Se pide hasta las', typeof d.pedir_hasta === 'string' ? d.pedir_hasta : ''],
    ['Tiene', o.tipo === 'comida' ? todas(QUE_TIENE, d.contiene) || 'sin dato' : ''],
    ['Cómo se consigue', todas(FORMAS_DE[o.tipo ?? 'producto'], o.formas)],
    ['Anticipación', o.anticipacion_dias == null ? '' : ANTICIPACION.some(([v]) => v === String(o.anticipacion_dias)) ? buscar(ANTICIPACION, o.anticipacion_dias) : `${o.anticipacion_dias} días`],
    ['Estado del producto', o.tipo === 'producto' && o.condicion ? buscar(CONDICIONES, o.condicion) : ''],
    ['Si se arrepienten', o.tipo === 'producto' ? [arrepentirse, o.sin_arrepentimiento_por ? buscar(POR_QUE_NO, o.sin_arrepentimiento_por) : ''].filter(Boolean).join(': ') : ''],
    ['Tamaño', o.grande ? 'Grande: no entra en una moto' : ''],
    ['Cómo está hoy', o.hoy ? HOY_EN_PALABRAS[o.hoy] : ''],
    ['Dónde se hace', o.se_hace_en ? (DONDE[o.se_hace_en] ?? nombreDepartamento(o.se_hace_en) ?? o.se_hace_en.replace(/_/g, ' ')) : ''],
    ['Meses', meses || (cambio.temporada_meses ? 'sin dato' : '')],
    ['Desde', enDia(o.vigencia_desde)],
    ['Hasta', enDia(o.vigencia_hasta)],
  ];
  return renglones.filter((r): r is [string, string] => Boolean(r[1]));
}
