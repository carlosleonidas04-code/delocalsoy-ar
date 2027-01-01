/**
 * Cargar una oferta (5.8, parte B): lo que se escribe en la pantalla, cómo se
 * lee y qué se manda. Qué hace falta lo dice la misma función que usa el
 * servidor (`faltaEnLaOferta`); acá se pone en palabras.
 */
import {
  OFERTA_VACIA,
  OfertaAltaSchema,
  PRECIO_MAXIMO,
  faltaEnLaOferta,
  loQueSaleDelTipo,
  type CamposDelTitular,
  type OfertaEntera,
} from '@delocalsoy/contracts';
import { precio } from './ofertasFrenadas';

export type TipoDeOferta = CamposDelTitular['tipo'];
type Unidad = NonNullable<CamposDelTitular['unidad']>;
type Opciones = ReadonlyArray<readonly [valor: string, texto: string]>;

/** Lo que se escribe: todo texto, como sale del campo. Vacío es «no lo dijo». */
export interface Formulario {
  tipo: TipoDeOferta;
  nombre: string;
  categoria: string;
  descripcion: string;
  precio: string;
  sin_impuestos: string;
  sin_cargo: boolean;
  unidad: string;
  contenido: string;
  medida: string;
  arrepentimiento: string;
  sin_arrepentimiento_por: string;
  condicion: string;
  en_cuotas: boolean;
  cuotas: string;
  cuota: string;
  cft: string;
  formas: string[];
  anticipacion: string;
  grande: boolean;
  hoy: string;
  se_hace_en: string;
  desde: string;
  hasta: string;
  meses: number[];
  /** Comida: «hoy» y «mañana» se vuelven una fecha recién al publicar. */
  para: string;
  pedir_hasta: string;
  contiene: string[];
  /** Trabajo. */
  cobra: string;
  incluye: string[];
  hasta_donde: string;
  es_publico: boolean;
}

export const formularioVacio = (tipo: TipoDeOferta): Formulario => ({
  tipo, nombre: '', categoria: '', descripcion: '', precio: '', sin_impuestos: '', sin_cargo: false, unidad: '', contenido: '', medida: 'g',
  arrepentimiento: '', sin_arrepentimiento_por: '', condicion: '', en_cuotas: false, cuotas: '', cuota: '', cft: '', formas: [], anticipacion: '',
  grande: false, hoy: '', se_hace_en: '', desde: '', hasta: '', meses: [], para: '', pedir_hasta: '', contiene: [], cobra: '', incluye: [],
  hasta_donde: '', es_publico: false,
});

// ── Las opciones de cada pregunta ──

export const RUBROS: Opciones = [
  ['food_drink', 'Alimentación y bebidas'],
  ['retail', 'Comercio'],
  ['culture_leisure', 'Cultura, arte y recreación'],
  ['social_economy', 'Economía social y solidaria'],
  ['education_training', 'Educación y formación'],
  ['spaces_rentals', 'Espacios y alquileres'],
  ['home_technical', 'Hogar y servicios técnicos'],
  ['institutions_organizations', 'Instituciones y organizaciones'],
  ['local_production', 'Producción y emprendimientos'],
  ['health_wellness', 'Salud y bienestar'],
  ['professional_services', 'Servicios profesionales'],
];
export const UNIDADES: Record<Unidad, string> = {
  kilo: 'por kilo', docena: 'la docena', unidad: 'cada una', porcion: 'la porción', litro: 'por litro', metro: 'por metro', hora: 'por hora', trabajo: 'por trabajo',
};
const unidades = (...cuales: Unidad[]): Opciones => cuales.map((u) => [u, UNIDADES[u]] as const);
export const UNIDADES_DE: Record<TipoDeOferta, Opciones> = {
  producto: unidades('kilo', 'docena', 'unidad', 'litro', 'metro', 'hora', 'trabajo'),
  comida: unidades('unidad', 'docena', 'porcion', 'kilo'),
  trabajo: [],
};
export const MEDIDAS: Opciones = [['g', 'gramos'], ['kg', 'kilos'], ['ml', 'mililitros'], ['l', 'litros'], ['cm', 'centímetros'], ['m', 'metros']];
export const FORMAS_DE: Record<TipoDeOferta, Opciones> = {
  producto: [['en_el_local', 'En el local'], ['lo_llevo', 'Lo llevo'], ['por_encargo', 'Por encargo']],
  comida: [['en_el_local', 'La pasan a buscar'], ['lo_llevo', 'La llevo'], ['por_encargo', 'Por encargo']],
  trabajo: [['lo_llevo', 'Voy a tu casa'], ['en_el_local', 'En mi taller o local'], ['por_encargo', 'Por encargo']],
};
export const ANTICIPACION: Opciones = [['0', 'En el día'], ['1', 'Un día'], ['2', 'Dos días'], ['7', 'Una semana']];
export const ARREPENTIRSE: Opciones = [['tiene', 'Tiene 10 días'], ['no_tiene', 'No tiene']];
export const POR_QUE_NO: Opciones = [['se_echa_a_perder', 'Se echa a perder'], ['a_medida', 'Es a medida'], ['personal', 'Es personal o de higiene']];
export const CONDICIONES: Opciones = [['nuevo', 'Nuevo'], ['usado', 'Usado'], ['se_consume', 'Se consume']];
export const GARANTIA: Record<string, string> = {
  nuevo: 'Lleva 6 meses de garantía, por ley.',
  usado: 'Lleva 3 meses de garantía, por ley.',
  se_consume: 'No lleva garantía, porque se consume.',
};
export const HOY_EN_PALABRAS: Record<NonNullable<CamposDelTitular['hoy']>, string> = { disponible: 'Disponible', a_pedido: 'A pedido', no_hay: 'Hoy no hay' };
export const COMO_ESTA_HOY = Object.entries(HOY_EN_PALABRAS) as Array<[NonNullable<CamposDelTitular['hoy']>, string]>;
export const PARA_CUANDO: Opciones = [['hoy', 'Hoy'], ['manana', 'Mañana'], ['siempre', 'Todos los días']];
export const QUE_TIENE: Opciones = [
  ['gluten', 'Trigo, avena, cebada o centeno'],
  ['leche', 'Leche'],
  ['huevo', 'Huevo'],
  ['mani_o_frutos_secos', 'Maní o frutos secos'],
  ['pescado_o_mariscos', 'Pescado o mariscos'],
  ['soja', 'Soja'],
  ['no_se', 'No estoy seguro'],
];
export const COMO_COBRA: Opciones = [['presupuesto', 'Paso presupuesto'], ['hora', 'Por hora'], ['trabajo', 'Por trabajo']];
export const QUE_INCLUYE: Opciones = [['materiales', 'Los materiales'], ['visita', 'La visita para ver el trabajo']];
export const MESES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'] as const;

/** Dónde está el comercio, para «Hasta dónde vas» y «Dónde se hace». */
export interface Donde {
  departamento: { clave: string; nombre: string };
  lugar: { clave: string; nombre: string } | null;
}
export const hastaDonde = ({ departamento, lugar }: Donde): Opciones => [
  ...(lugar === null ? [] : [['su_lugar', `Solo ${lugar.nombre}`] as const]),
  ['su_departamento', `Todo ${departamento.nombre}`],
  ['otros_departamentos', 'Otros departamentos también'],
];
export const dondeSeHace = ({ departamento, lugar }: Donde): Opciones => [
  ...(lugar === null ? [] : [[lugar.clave, `En ${lugar.nombre}`] as const]),
  [departamento.clave, `En ${departamento.nombre}`],
  ['san_juan', 'En otro lugar de San Juan'],
  ['fuera', 'Fuera de San Juan'],
  ['', 'Prefiero no decirlo'],
];

// ── Leer lo escrito ──

/** «1500», «1.500», «1.500,50» o «1500.50», en centavos. Null si no se entiende: «1,500» puede ser dos cosas. */
export function enCentavos(escrito: string): number | null {
  const limpio = escrito.replace(/[\s$]/g, '').replace(/^(\d+)\.(\d{1,2})$/, '$1,$2');
  if (!/^(\d{1,3}(\.\d{3})+|\d+)(,\d{1,2})?$/.test(limpio)) return null;
  const [pesos, resto = ''] = limpio.replace(/\./g, '').split(',');
  const centavos = Number(pesos) * 100 + Number(resto.padEnd(2, '0'));
  return centavos >= 1 && centavos <= PRECIO_MAXIMO ? centavos : null;
}
const escrito = (centavos: number | null): string =>
  centavos === null ? '' : String(Math.floor(centavos / 100)) + (centavos % 100 === 0 ? '' : ',' + String(centavos % 100).padStart(2, '0'));

/**
 * «720», «1,5», «1.5», «0,750» o «1.500», que son mil quinientos, como en el
 * precio. Null si no se entiende: «1,500» puede ser dos cosas.
 */
export function enNumero(escrito: string): number | null {
  const texto = escrito.trim();
  if (/^[1-9]\d{0,2}(\.\d{3})+(,\d+)?$/.test(texto)) return Number(texto.replace(/\./g, '').replace(',', '.'));
  if (/^[1-9]\d{0,2},\d{3}$/.test(texto)) return null;
  return /^\d+([.,]\d+)?$/.test(texto) ? Number(texto.replace(',', '.')) : null;
}
/** Con tres decimales lleva un cero más: «1,125» se leería como dudoso. */
const conComa = (n: number): string => String(n).replace('.', ',').replace(/^([1-9]\d{0,2},\d{3})$/, '$10');

/** El día en San Juan, que va tres horas atrás de UTC todo el año. */
export const diaEnSanJuan = (sumar = 0, ahora = Date.now()): string => new Date(ahora - 3 * 3_600_000 + sumar * 86_400_000).toISOString().slice(0, 10);

/** El precio va con «de qué es», salvo que pase presupuesto o no lo haya escrito. */
export const llevaPrecio = (f: Formulario): boolean => !f.sin_cargo && f.precio.trim() !== '' && !(f.tipo === 'trabajo' && f.cobra === 'presupuesto');
export const llevaContenido = (f: Formulario): boolean => llevaPrecio(f) && ['unidad', 'docena'].includes(f.unidad);

export type CampoDeOferta = Exclude<keyof Formulario, 'tipo'>;
export interface QueFaltaEnLaOferta {
  campo: CampoDeOferta;
  texto: string;
}

const PRECIO_MAL = 'Revisá el precio. Escribilo así: 1500 o 1.500,50';
export const PRECIO_AL_LADO = 'Escribilo así: 1500 o 1.500,50';
const NOMBRE: Record<TipoDeOferta, string> = {
  producto: 'El nombre necesita al menos 3 letras.',
  comida: 'Decí qué ofrecés, con al menos 3 letras.',
  trabajo: 'Decí qué ofrecés, con al menos 3 letras.',
};

/** Lo que dice el servidor, en palabras y con el campo de esta pantalla. */
const DEL_SERVIDOR: Partial<Record<string, QueFaltaEnLaOferta>> = {
  nombre: { campo: 'nombre', texto: 'El nombre va de 3 a 120 letras.' },
  categoria: { campo: 'categoria', texto: 'Elegí el rubro de nuevo.' },
  descripcion: { campo: 'descripcion', texto: 'La descripción tiene hasta 600 letras.' },
  precio_centavos: { campo: 'precio', texto: PRECIO_MAL },
  precio_sin_impuestos_centavos: { campo: 'sin_impuestos', texto: 'Poné el precio sin impuestos nacionales. Lo pide la ley. No puede ser mayor que el final.' },
  unidad: { campo: 'unidad', texto: 'Decí de qué es el precio.' },
  contenido_cantidad: { campo: 'contenido', texto: 'Revisá cuánto trae. Escribilo así: 720, 1.500 o 1,5' },
  arrepentimiento: { campo: 'arrepentimiento', texto: 'Decí si se pueden arrepentir.' },
  sin_arrepentimiento_por: { campo: 'sin_arrepentimiento_por', texto: 'Decí por qué no tiene arrepentimiento.' },
  condicion: { campo: 'condicion', texto: 'Decí si es nuevo, usado o se consume.' },
  cuotas: { campo: 'cuotas', texto: 'Completá las cuotas: de 2 a 36, cuánto sale cada una y el costo financiero.' },
  formas: { campo: 'formas', texto: 'Marcá al menos una forma de conseguirlo.' },
  anticipacion_dias: { campo: 'anticipacion', texto: 'Decí con cuánta anticipación te lo encargan.' },
  vigencia_desde: { campo: 'desde', texto: 'Revisá la fecha «desde».' },
  vigencia_hasta: { campo: 'hasta', texto: 'La fecha «hasta» es anterior a la fecha «desde».' },
};
export const queFaltaSegunElServidor = (campo: string): QueFaltaEnLaOferta =>
  DEL_SERVIDOR[campo] ?? { campo: 'nombre', texto: 'Hay un dato que no podemos guardar así. Revisalos y probá de nuevo.' };

/** En el orden de la pantalla: se dice uno por vez, el de más arriba. */
const ORDEN: readonly CampoDeOferta[] = [
  'nombre', 'categoria', 'cobra', 'precio', 'sin_impuestos', 'unidad', 'contenido', 'para', 'pedir_hasta', 'contiene', 'arrepentimiento', 'sin_arrepentimiento_por',
  'condicion', 'cuotas', 'cuota', 'cft', 'incluye', 'hasta_donde', 'formas', 'anticipacion', 'descripcion', 'hoy', 'se_hace_en', 'desde', 'hasta', 'es_publico',
];

/** Lo que se manda, sin la clave del alta ni la versión. */
export type Cuerpo = OfertaEntera & {
  nombre: string;
  categoria?: string;
  temporada_meses: number[];
  vigencia_desde: string | null;
  vigencia_hasta: string | null;
};

function detalleDe(f: Formulario, ahora: number): OfertaEntera['detalle'] {
  if (f.tipo === 'comida') {
    return {
      para_el: f.para === 'siempre' ? null : diaEnSanJuan(f.para === 'manana' ? 1 : 0, ahora),
      pedir_hasta: f.pedir_hasta,
      contiene: f.contiene,
    } as OfertaEntera['detalle'];
  }
  return f.tipo === 'trabajo' ? ({ cobra: f.cobra, incluye: f.incluye, hasta_donde: f.hasta_donde } as OfertaEntera['detalle']) : null;
}

/** Se arma aunque falten cosas. Lo que la pantalla ya no muestra no se manda. */
function armar(f: Formulario, ahora: number): Cuerpo {
  const conPrecio = llevaPrecio(f);
  const conContenido = llevaContenido(f) && f.contenido.trim() !== '';
  const esProducto = f.tipo === 'producto';
  return {
    ...OFERTA_VACIA,
    nombre: f.nombre.trim(),
    ...(f.tipo === 'comida' ? { categoria: 'food_drink' } : f.categoria === '' ? {} : { categoria: f.categoria }),
    tipo: f.tipo,
    descripcion: f.descripcion.trim() === '' ? null : f.descripcion.trim(),
    sin_cargo: f.sin_cargo,
    precio_centavos: conPrecio ? enCentavos(f.precio) : null,
    precio_sin_impuestos_centavos: conPrecio ? enCentavos(f.sin_impuestos) : null,
    unidad: !conPrecio ? null : ((f.tipo === 'trabajo' ? f.cobra : f.unidad) || null) as Unidad | null,
    contenido_cantidad: conContenido ? enNumero(f.contenido) : null,
    contenido_medida: conContenido ? (f.medida as OfertaEntera['contenido_medida']) : null,
    ...(esProducto
      ? {
          arrepentimiento: (f.arrepentimiento || null) as OfertaEntera['arrepentimiento'],
          sin_arrepentimiento_por: (f.arrepentimiento === 'no_tiene' ? f.sin_arrepentimiento_por || null : null) as OfertaEntera['sin_arrepentimiento_por'],
          condicion: (f.condicion || null) as OfertaEntera['condicion'],
          cuotas: conPrecio && f.en_cuotas ? { cantidad: enNumero(f.cuotas) ?? 0, monto_centavos: enCentavos(f.cuota) ?? 0, cft_anual: enNumero(f.cft) ?? -1 } : null,
          grande: f.grande,
          se_hace_en: f.se_hace_en || null,
        }
      : loQueSaleDelTipo(f.tipo)),
    hoy: (f.hoy || null) as OfertaEntera['hoy'],
    formas: f.formas as OfertaEntera['formas'],
    anticipacion_dias: f.formas.includes('por_encargo') && f.anticipacion !== '' ? Number(f.anticipacion) : null,
    detalle: detalleDe(f, ahora),
    temporada_meses: esProducto ? [...f.meses].sort((a, b) => a - b) : [],
    vigencia_desde: esProducto && f.desde !== '' ? f.desde : null,
    vigencia_hasta: esProducto && f.hasta !== '' ? f.hasta : null,
  };
}

/** Lo primero que falta o no está bien, o lo que se manda. */
export function revisarOferta(f: Formulario, ahora = Date.now()): { falta: QueFaltaEnLaOferta } | { cuerpo: Cuerpo } {
  const falta: QueFaltaEnLaOferta[] = [];
  const pedir = (bien: boolean, campo: CampoDeOferta, texto: string) => {
    if (!bien) falta.push({ campo, texto });
  };
  const conPrecio = llevaPrecio(f);
  pedir(f.nombre.trim().length >= 3, 'nombre', NOMBRE[f.tipo]);
  pedir(!conPrecio || enCentavos(f.precio) !== null, 'precio', PRECIO_MAL);
  pedir(!conPrecio || f.sin_impuestos.trim() !== '', 'sin_impuestos', 'Poné el precio sin impuestos nacionales. Lo pide la ley.');
  pedir(!conPrecio || enCentavos(f.sin_impuestos) !== null, 'sin_impuestos', PRECIO_MAL);
  pedir((enCentavos(f.sin_impuestos) ?? 0) <= (enCentavos(f.precio) ?? 0) || !conPrecio, 'sin_impuestos', 'El precio sin impuestos no puede ser mayor que el final.');
  pedir(!llevaContenido(f) || f.contenido.trim() === '' || (enNumero(f.contenido) ?? 0) > 0, 'contenido', DEL_SERVIDOR.contenido_cantidad!.texto);
  if (f.tipo === 'comida') {
    pedir(f.para !== '', 'para', 'Decí para cuándo es.');
    pedir(f.pedir_hasta !== '', 'pedir_hasta', 'Decí hasta qué hora se puede pedir.');
    pedir(f.es_publico, 'es_publico', 'Marcá que lo que contás es público.');
  }
  if (f.tipo === 'trabajo') {
    pedir(f.cobra !== '', 'cobra', 'Decí cómo cobrás.');
    pedir(f.hasta_donde !== '', 'hasta_donde', 'Decí hasta dónde vas.');
  }
  if (f.tipo === 'producto' && conPrecio && f.en_cuotas) {
    const cuantas = enNumero(f.cuotas);
    pedir(cuantas !== null && Number.isInteger(cuantas) && cuantas >= 2 && cuantas <= 36, 'cuotas', 'Las cuotas van de 2 a 36.');
    pedir(enCentavos(f.cuota) !== null, 'cuota', 'Revisá cuánto sale cada cuota. Escribilo así: 1500 o 1.500,50');
    pedir(enNumero(f.cft) !== null, 'cft', 'Poné el costo financiero total, así: 45 o 45,5. Si es sin interés, poné 0.');
  }
  const cuerpo = armar(f, ahora);
  pedir(cuerpo.vigencia_desde === null || cuerpo.vigencia_hasta === null || cuerpo.vigencia_hasta >= cuerpo.vigencia_desde, 'hasta', DEL_SERVIDOR.vigencia_hasta!.texto);
  falta.push(...faltaEnLaOferta(cuerpo).filter((x) => x.campo !== 'detalle').map((x) => queFaltaSegunElServidor(x.campo)));
  if (falta.length > 0) {
    // `sort` no cambia el orden de las que empatan: gana la que se pidió primero.
    return { falta: falta.sort((a, b) => ORDEN.indexOf(a.campo) - ORDEN.indexOf(b.campo))[0] };
  }
  const r = OfertaAltaSchema.safeParse({ ...cuerpo, clave_alta: '00000000-0000-4000-8000-000000000000' });
  return r.success ? { cuerpo } : { falta: queFaltaSegunElServidor(String(r.error.issues[0]?.path[0] ?? '')) };
}

// ── Editar una que ya está ──

/** Una oferta como la lee quien la escribió. */
export type OfertaParaEditar = OfertaEntera & {
  nombre: string;
  categoria: string | null;
  temporada_meses: unknown;
  vigencia_desde: string | null;
  vigencia_hasta: string | null;
};

const mesesDe = (v: unknown): number[] => (Array.isArray(v) ? v.filter((m): m is number => Number.isInteger(m) && m >= 1 && m <= 12) : []);

/** Con el cambio que espera encima, si lo hay: es lo último que escribió. */
export function formularioDe(o: OfertaParaEditar, tipo: TipoDeOferta, ahora = Date.now()): Formulario {
  const d = (o.detalle ?? {}) as Partial<Record<string, unknown>>;
  const para = o.tipo !== 'comida' ? '' : d.para_el === null ? 'siempre' : d.para_el === diaEnSanJuan(0, ahora) ? 'hoy' : d.para_el === diaEnSanJuan(1, ahora) ? 'manana' : '';
  return {
    ...formularioVacio(tipo),
    nombre: o.nombre,
    categoria: o.categoria ?? '',
    descripcion: o.descripcion ?? '',
    precio: escrito(o.precio_centavos),
    sin_impuestos: escrito(o.precio_sin_impuestos_centavos),
    sin_cargo: o.sin_cargo,
    unidad: o.unidad ?? '',
    contenido: o.contenido_cantidad === null ? '' : conComa(o.contenido_cantidad),
    medida: o.contenido_medida ?? 'g',
    arrepentimiento: o.arrepentimiento ?? '',
    sin_arrepentimiento_por: o.sin_arrepentimiento_por ?? '',
    condicion: o.condicion ?? '',
    en_cuotas: o.cuotas !== null,
    cuotas: o.cuotas === null ? '' : String(o.cuotas.cantidad),
    cuota: escrito(o.cuotas?.monto_centavos ?? null),
    cft: o.cuotas === null ? '' : conComa(o.cuotas.cft_anual),
    formas: [...o.formas],
    anticipacion: o.anticipacion_dias === null ? '' : String(o.anticipacion_dias),
    grande: o.grande,
    hoy: o.hoy ?? '',
    se_hace_en: o.se_hace_en ?? '',
    desde: o.vigencia_desde ?? '',
    hasta: o.vigencia_hasta ?? '',
    meses: mesesDe(o.temporada_meses),
    para,
    pedir_hasta: typeof d.pedir_hasta === 'string' ? d.pedir_hasta : '',
    contiene: Array.isArray(d.contiene) ? d.contiene.map(String) : [],
    cobra: typeof d.cobra === 'string' ? d.cobra : '',
    incluye: Array.isArray(d.incluye) ? d.incluye.map(String) : [],
    hasta_donde: typeof d.hasta_donde === 'string' ? d.hasta_donde : '',
    // Ya lo dijo al publicarla.
    es_publico: o.tipo === 'comida',
  };
}

/** Para comparar: la base no guarda el orden de las claves, y en una lista el orden no dice nada. */
const parejo = (v: unknown): string => {
  if (Array.isArray(v)) return `[${v.map(parejo).sort().join()}]`;
  if (typeof v === 'object' && v !== null) return `{${Object.entries(v).map(([c, x]) => `${c}:${parejo(x)}`).sort().join()}}`;
  return JSON.stringify(v ?? null);
};

/** En qué difiere lo escrito de como está. */
export const enQueDifiere = (cuerpo: Cuerpo, antes: OfertaParaEditar): Partial<Cuerpo> =>
  Object.fromEntries(
    Object.entries(cuerpo).filter(([c, v]) => parejo(v) !== parejo(c === 'temporada_meses' ? mesesDe(antes.temporada_meses) : antes[c as keyof OfertaParaEditar])),
  ) as Partial<Cuerpo>;

/**
 * Solo lo que cambió. Si no cambió nada va el nombre, que es como decir «sigue
 * así»: confirma la oferta y, si no se veía, la vuelve a pasar por el control.
 */
export function loQueCambio(cuerpo: Cuerpo, antes: OfertaParaEditar): Partial<Cuerpo> {
  const cambio = enQueDifiere(cuerpo, antes);
  return Object.keys(cambio).length === 0 ? { nombre: cuerpo.nombre } : cambio;
}

// ── En palabras ──

export type ConPrecio = Pick<OfertaEntera, 'tipo' | 'precio_centavos' | 'sin_cargo' | 'unidad'>;

export function precioEnPalabras(o: ConPrecio): string {
  if (o.sin_cargo) return 'Sin cargo';
  if (o.precio_centavos === null) return o.tipo === 'trabajo' ? 'A convenir' : 'Precio a consultar';
  return [precio(o.precio_centavos), o.unidad === null ? '' : UNIDADES[o.unidad]].join(' ').trim();
}

/** Lo que se ve al lado del precio mientras se escribe. */
export function seVaAVer(f: Formulario): string {
  if (f.sin_cargo) return 'Se va a ver: Sin cargo';
  if (f.precio.trim() === '') return '';
  const centavos = enCentavos(f.precio);
  return centavos === null ? PRECIO_AL_LADO : `Se va a ver: ${precio(centavos)}`;
}

/** Cuánto trae, al lado del campo: «1.500» y «1,5» se leen distinto. */
export function seVaAMedir(f: Formulario): string {
  if (f.contenido.trim() === '') return '';
  const n = enNumero(f.contenido);
  const medida = MEDIDAS.find(([m]) => m === f.medida)?.[1] ?? f.medida;
  return n === null || n <= 0 ? DEL_SERVIDOR.contenido_cantidad!.texto : `Se va a ver: ${n.toLocaleString('es-AR', { useGrouping: true, maximumFractionDigits: 20 })} ${medida}`;
}

/** «Así se va a ver», a medida que se completa. */
export function asiSeVaAVer(f: Formulario): { nombre: string; renglon: string } {
  const { precio_centavos, sin_cargo, unidad } = armar(f, Date.now());
  const pasaPresupuesto = f.tipo === 'trabajo' && f.cobra === 'presupuesto' && !f.sin_cargo;
  const cuanto = pasaPresupuesto ? 'Pasa presupuesto' : precioEnPalabras({ tipo: f.tipo, precio_centavos, sin_cargo, unidad });
  const resto =
    f.tipo === 'producto'
      ? (HOY_EN_PALABRAS[f.hoy as keyof typeof HOY_EN_PALABRAS] ?? 'Sin dato de disponibilidad')
      : f.tipo === 'comida'
        ? [PARA_CUANDO.find(([v]) => v === f.para)?.[1], f.pedir_hasta === '' ? '' : `se pide hasta las ${f.pedir_hasta}`].filter(Boolean).join(', ')
        : '';
  return { nombre: f.nombre.trim() || (f.tipo === 'producto' ? 'Nombre de la oferta' : 'Tu oferta'), renglon: [cuanto, resto].filter(Boolean).join(' · ') };
}
