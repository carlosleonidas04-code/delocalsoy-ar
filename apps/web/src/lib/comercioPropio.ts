/**
 * Mi comercio · resumen y ficha (5.8, parte D): lo que se lee, qué cambió de la
 * ficha y por qué algo no salió.
 */
import type { CampoDeLaFicha, ComercioAtributos, ResumenDeComercio } from '@delocalsoy/contracts';
import { etiquetaHabilitacionVecino } from './comerciosVitrinaTexto';
import { porQueNoLaCuenta } from './cuentaCobro';
import { fechaCorta } from './fechas';
import { conPermiso } from './gestion';
import { leerCuerpo } from './lectura';
import { hashMisOfertas } from './misOfertas';
import { fecha, hashPromociones } from './promociones';
import { MI_COMERCIO, hashCuentaCobro, leerMisComercios, type Fallo, type MiComercio } from './titulares';

export type { ResumenDeComercio };

export const hashResumen = (id: string): string => `#/mi/comercio/${encodeURIComponent(id)}`;
export const hashMiFicha = (id: string): string => `${hashResumen(id)}/ficha`;

const conSesion = (ruta: string) => fetch(ruta, { headers: conPermiso() });
const comercio = (id: string): string => `/api/comercios/${encodeURIComponent(id)}`;
export const caminoDelContacto = (id: string): string => `${comercio(id)}/contacto`;
export const caminoDeDejar = (id: string): string => `${comercio(id)}/dejar`;
export const caminoDeLaFicha = comercio;

// ── Lo que se lee ──

export interface MiResumen {
  mio: MiComercio | null;
  /** Solo lo lee quien ya se comprobó como titular. */
  resumen: ResumenDeComercio | null;
}
export async function leerResumen(id: string): Promise<MiResumen> {
  const mio = (await leerMisComercios()).data.find((c) => c.comercio_id === id) ?? null;
  const resumen =
    mio?.estado === 'comprobado'
      ? (await leerCuerpo<{ data: ResumenDeComercio }>(`/api/me/comercios/${encodeURIComponent(id)}/resumen`, [], conSesion)).data
      : null;
  return { mio, resumen };
}

/** «1 publicada», «3 publicadas». */
export const cuantas = (n: number, una: string, varias: string): string => `${n} ${n === 1 ? una : varias}`;

interface FilaDelResumen {
  hash: string;
  titulo: string;
  dato: string;
}

/** Lo que espera algo de quien vende. */
export function paraRevisar(r: ResumenDeComercio): FilaDelResumen[] {
  const ofertas = hashMisOfertas(r.comercio_id);
  const filas: FilaDelResumen[] = [];
  const { a_corregir, en_revision, terminadas } = r.ofertas;
  if (a_corregir > 0) filas.push({ hash: ofertas, titulo: cuantas(a_corregir, 'oferta para corregir o completar', 'ofertas para corregir o completar'), dato: 'Abrila para ver qué le falta' });
  if (r.sin_confirmar > 0) filas.push({ hash: ofertas, titulo: cuantas(r.sin_confirmar, 'oferta sin confirmar', 'ofertas sin confirmar'), dato: 'Decí si sigue disponible' });
  if (en_revision > 0) filas.push({ hash: ofertas, titulo: cuantas(en_revision, 'oferta en revisión', 'ofertas en revisión'), dato: 'La mira una persona antes de que se vea' });
  if (terminadas > 0) filas.push({ hash: ofertas, titulo: cuantas(terminadas, 'oferta que terminó', 'ofertas que terminaron'), dato: 'Ya no se ven' });
  if (r.cuenta_cobro === 'no_coincide') filas.push({ hash: hashCuentaCobro(r.comercio_id), titulo: 'Tu cuenta para cobrar no se pudo comprobar', dato: 'Está a nombre de otra persona' });
  return filas;
}

const COBRO: Record<ResumenDeComercio['cuenta_cobro'], string> = {
  sin_cuenta: 'Sin cargar',
  por_comprobar: 'La estamos comprobando',
  comprobada: 'Comprobada',
  no_coincide: 'No la pudimos comprobar',
};
const el = (fecha: string | null): string => (fecha === null ? '' : ` el ${fechaCorta(fecha) ?? 'sin fecha'}`);

/** Lo de todos los días, con cuánto hay en cada pantalla. */
export function loQueHay(r: ResumenDeComercio): FilaDelResumen[] {
  const id = r.comercio_id;
  const { a_la_vista, en_revision, a_corregir } = r.ofertas;
  const { cuantas: promos, termina_la_ultima } = r.promociones;
  return [
    {
      hash: MI_COMERCIO,
      titulo: 'Mensajes de los vecinos',
      dato: r.mensajes.cuantos === 0 ? 'Todavía no hay' : `${cuantas(r.mensajes.cuantos, 'mensaje', 'mensajes')} · el último,${el(r.mensajes.ultimo)}`,
    },
    {
      hash: hashMisOfertas(id),
      titulo: 'Mis ofertas',
      dato: [cuantas(a_la_vista, 'publicada', 'publicadas'), en_revision > 0 && `${en_revision} en revisión`, a_corregir > 0 && `${a_corregir} para corregir`].filter(Boolean).join(' · '),
    },
    { hash: hashPromociones(id), titulo: 'Promociones', dato: promos === 0 ? 'Ninguna en marcha' : `${promos} sin terminar, hasta el ${fecha(termina_la_ultima!)}` },
    { hash: `${hashResumen(id)}/vidriera`, titulo: 'Mi vidriera', dato: 'Elegí qué se ve y la frase de la semana' },
    { hash: hashCuentaCobro(id), titulo: 'Mi cuenta para cobrar', dato: COBRO[r.cuenta_cobro] + el(r.cuenta_comprobada_en) },
    {
      hash: hashMiFicha(id),
      titulo: 'Mi ficha',
      dato: [etiquetaHabilitacionVecino(r.habilitacion.estado), !r.telefono ? 'sin teléfono' : r.muestra_whatsapp ? 'muestra tu WhatsApp' : 'con teléfono, sin mostrarlo'].join(' · '),
    },
  ];
}

export interface Contacto {
  telefono: string | null;
  mostrar_whatsapp: boolean;
}
export interface FichaGuardada {
  descripcion: string | null;
  horario: string | null;
  atributos: Partial<ComercioAtributos>;
  local_a_la_calle: boolean;
  habilitacion: { estado?: string; fecha_verificacion?: string };
}
export interface MiFicha {
  mio: MiComercio | null;
  segundoPaso: boolean;
  /** Null si la ficha todavía no se ve. */
  ficha: FichaGuardada | null;
  contacto: Contacto | null;
}
export async function leerMiFicha(id: string): Promise<MiFicha> {
  const { data, segundo_paso_activo } = await leerMisComercios();
  const mio = data.find((c) => c.comercio_id === id) ?? null;
  if (mio?.estado !== 'comprobado') return { mio, segundoPaso: segundo_paso_activo, ficha: null, contacto: null };
  const [ficha, contacto] = await Promise.all([
    leerCuerpo<{ data: FichaGuardada }>(comercio(id), []).then(
      (r) => r.data,
      (e: { codigo?: string }) => {
        if (e.codigo === '404') return null;
        throw e;
      },
    ),
    leerCuerpo<{ data: Contacto }>(caminoDelContacto(id), [], conSesion).then((r) => r.data),
  ]);
  return { mio, segundoPaso: segundo_paso_activo, ficha, contacto };
}

// ── La ficha, como se escribe ──

export const PAGOS = [
  ['transferencia', 'Transferencia'],
  ['efectivo', 'Efectivo'],
  ['qr', 'QR'],
  ['debito', 'Débito'],
  ['credito', 'Crédito'],
] as const;
export type Pago = (typeof PAGOS)[number][0];
export const RUEDAS = [['si', 'Sí'], ['no', 'No'], ['no_dice', 'Prefiero no decirlo']] as const;

export interface FichaEscrita {
  venta_directa: boolean;
  delivery: boolean;
  pagos: Pago[];
  ruedas: (typeof RUEDAS)[number][0];
  local: 'si' | 'no';
  descripcion: string;
  horario: string;
}
export const escritaDe = (f: FichaGuardada): FichaEscrita => ({
  venta_directa: f.atributos.venta_directa === true,
  delivery: f.atributos.delivery === true,
  pagos: [...(f.atributos.pagos ?? [])],
  ruedas: f.atributos.accesibilidad === 'declarada' || f.atributos.accesibilidad === 'verificada' ? 'si' : f.atributos.accesibilidad === 'no_tiene' ? 'no' : 'no_dice',
  local: f.local_a_la_calle ? 'si' : 'no',
  descripcion: f.descripcion ?? '',
  horario: f.horario ?? '',
});

const mismos = (a: readonly string[], b: readonly string[]): boolean => [...a].sort().join() === [...b].sort().join();

/** Solo lo que cambió: lo demás no se pisa si se cambió desde otro teléfono. Null si no cambió nada. */
export function loQueCambio(antes: FichaGuardada, f: FichaEscrita): object | null {
  const era = escritaDe(antes);
  const cambio: Record<string, unknown> = {};
  const [descripcion, horario] = [f.descripcion.trim(), f.horario.trim()];
  if (descripcion !== era.descripcion) cambio.descripcion = descripcion || null;
  if (horario !== era.horario) cambio.horario = horario || null;
  if (f.local !== era.local) cambio.local_a_la_calle = f.local === 'si';
  if (f.venta_directa !== era.venta_directa || f.delivery !== era.delivery || f.ruedas !== era.ruedas || !mismos(f.pagos, era.pagos)) {
    cambio.atributos = {
      ...antes.atributos,
      venta_directa: f.venta_directa,
      delivery: f.delivery,
      pagos: f.pagos,
      // Si ya estaba comprobado y no se tocó, sigue comprobado.
      accesibilidad: f.ruedas === era.ruedas ? (antes.atributos.accesibilidad ?? 'unknown') : f.ruedas === 'si' ? 'declarada' : f.ruedas === 'no' ? 'no_tiene' : 'unknown',
    };
  }
  return Object.keys(cambio).length === 0 ? null : cambio;
}
/** Cómo queda la ficha después de guardar ese cambio. */
export const conElCambio = (antes: FichaGuardada, cambio: object): FichaGuardada => ({ ...antes, ...cambio });

export const DONDE_MIRAR: Partial<Record<string, CampoDeLaFicha>> = { falta_telefono: 'delivery', en_revision: 'descripcion', la_saco_moderacion: 'descripcion', comercio_frenado: 'descripcion', texto: 'descripcion', sorteo: 'descripcion', texto_horario: 'horario' };

/** Por qué no salió. Nunca repite lo que contestó el servidor. */
export function porQueNoLaFicha(fallo: Fallo): string {
  switch (fallo.codigo) {
    case 'texto':
      return 'No se guardó. Parece que hay un teléfono, un correo, un enlace o una cuenta, o algo que no se puede ofrecer. Sacalo y probá de nuevo.';
    case 'texto_horario':
      return 'No se guardó. Parece que en el horario hay un teléfono, un correo, un enlace o una cuenta. Sacalo y probá de nuevo.';
    case 'sorteo':
      return 'No se puede atar un sorteo a una compra. Sacalo de lo que hace el comercio.';
    case 'falta_telefono':
      return 'Para hacer envíos o mostrar tu WhatsApp, cargá un teléfono.';
    case 'hace_envios':
      return 'Para hacer envíos hace falta un teléfono. Sacá «Hago envíos» y después lo borrás.';
    case 'en_revision':
      return 'La moderación está mirando lo que dice tu comercio. Esperá a que conteste para cambiar la descripción.';
    case 'la_saco_moderacion':
      return 'Esa descripción la sacó la moderación. Escribí otra.';
    case 'comercio_frenado':
      return 'Tu comercio está frenado. Mientras tanto no se puede escribir otra descripción. Lo demás sí se puede cambiar.';
    case 'no_es_titular':
      return 'Ya no figurás como titular de este comercio. Fijate en Mi comercio.';
    default:
      return porQueNoLaCuenta(fallo);
  }
}

// ── El teléfono ──

/** «264 456-7890»: la característica de San Juan, o los diez números juntos si es otra. */
export const telefonoALaVista = (t: string): string => (t.startsWith('264') ? `264 ${t.slice(3, 6)}-${t.slice(6)}` : t);
export const enlaceDeWhatsapp = (t: string): string => `https://wa.me/549${t}`;
