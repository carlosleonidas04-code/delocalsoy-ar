/**
 * Ruta activa y sus derivados. La única escucha de «hashchange» vive acá
 * (WP-2.1, D-AR-8). WP-2.2: salió de App.tsx sin cambios de comportamiento.
 * - Un hash no reconocido NO cambia el destino (R15: jamás asume).
 * - La clave y el subnodo se validan contra el catálogo canónico (WP-0.6·2,
 *   H-2): si no existen se declara, nunca se muestra otro lugar en su nombre.
 * - WP-2.3a: los lugares se piden solo si la ruta nombra uno; mientras no
 *   llegan no se dice que falte.
 * - En el producto «#lab» lleva a lab.html (WP-2.4); en el laboratorio, no.
 */
import type { ObjetoDeAviso } from '@delocalsoy/contracts';
import { useEffect, useMemo, useState } from 'react';
import type { DestinoIA } from '../lib/navegacionIA';
import { NODO_CANONICO_SLUG } from '../lib/nodoSlugs';
import { useArbolLugares } from '../lib/catalogoLugares';
import type { NodoCanonicoId } from '../lib/departamentosNav';
import type { LugarElegido, VistaExpediente } from '../lib/lugarElegido';
import { nombreDepartamento } from '../lib/departamentos';
import type { QueAbre } from '../lib/porCorreo';
import type { ParteDelPortal } from '../lib/portal';
import type { VistaComprobar } from '../pantallas/PantallaComprobar';
import type { TipoDeOferta } from '../lib/cargarOferta';
import { resolverRuta, type RutaId, type RutaResuelta } from '../rutas';

const DE_UN_COMERCIO: readonly RutaId[] = ['esMio', 'quienVende', 'misDatos', 'cuentaCobro', 'pasar', 'resumen', 'miFicha', 'miVidriera', 'historial', 'misOfertas', 'promociones', 'nuevaPromocion', 'nuevaOferta', 'seguirOferta', 'editarOferta'];

const hashActual = () => (typeof window === 'undefined' ? '' : window.location.hash);

export function useRutaProducto(selectedNodeKey: string, modoLab: boolean) {
  const [ruta, setRuta] = useState<RutaResuelta | null>(() => resolverRuta(hashActual()));
  const [destino, setDestino] = useState<DestinoIA>(() => resolverRuta(hashActual())?.ruta.destino ?? 'inicio');

  useEffect(() => {
    const redirigirLab = () => {
      if (!modoLab && window.location.hash === '#lab') window.location.replace('lab.html');
    };
    const alCambiarHash = () => {
      const resuelta = resolverRuta(window.location.hash);
      setRuta(resuelta);
      if (resuelta !== null && resuelta.ruta.destino !== null) setDestino(resuelta.ruta.destino);
      redirigirLab();
    };
    redirigirLab();
    window.addEventListener('hashchange', alCambiarHash);
    return () => window.removeEventListener('hashchange', alCambiarHash);
  }, [modoLab]);

  const id = ruta?.ruta.id;
  const nodo = id === 'nodo' || id === 'subnodo' ? ruta!.parametros.nodo : null;
  const sub = id === 'subnodo' ? ruta!.parametros.sub : null;
  const canonico = nodo === null ? null : NODO_CANONICO_SLUG[nodo] ?? null;
  const pideLugar = canonico !== null && sub !== null;
  // La ficha de un lugar trae su clave y no su dirección (WP-3.2).
  const clave = id === 'expediente' ? ruta!.parametros.clave : null;
  const deptoDeLaClave = clave !== null && nombreDepartamento(clave) !== null;
  const buscaClave = clave !== null && !deptoDeLaClave;
  const lugares = useArbolLugares(pideLugar || buscaClave);
  const lugar = pideLugar ? lugares.catalogo?.buscarPorSlug(nodo!, sub) ?? null : null;
  const existe = canonico !== null;
  const deLaClave = buscaClave ? lugares.catalogo?.buscarPorClave(clave) ?? null : null;
  const deLaRuta = useMemo<LugarElegido | null>(() => {
    if (existe) return { departamento: nodo!, lugar };
    if (deptoDeLaClave) return { departamento: clave!, lugar: null };
    return deLaClave === null ? null : { departamento: deLaClave.departamento, lugar: deLaClave };
  }, [existe, nodo, lugar, deptoDeLaClave, clave, deLaClave]);
  // Sin lugar en la ruta manda el nodo elegido; último recurso declarado: Capital.
  const canonicoActivo: NodoCanonicoId = canonico ?? NODO_CANONICO_SLUG[selectedNodeKey] ?? 'nodo-capital-san-juan';

  return {
    destino,
    setDestino,
    /** Clave de «#nodo/:clave», exista o no en el catálogo. */
    rutaNodoKey: nodo,
    canonicoActivo,
    /** La ficha de un lugar: su clave, exista o no, y qué parte se mira (WP-3.2). */
    expediente: clave === null ? null : { clave, vista: (ruta!.parametros.vista ?? 'resumen') as VistaExpediente },
    /** Dónde se suma un lugar que falta, y el lugar público que se mira (WP-3.8). */
    sumarEn: id === 'sumarLugar' ? ruta!.parametros.clave : null,
    lugarPublicoId: id === 'lugarPublico' ? ruta!.parametros.id : null,
    /** De qué lugar son los murales, y cuál se mira: el mural o, en «Mis murales», el reclamo (WP-3.10). */
    murales: {
      clave: id === 'murales' || id === 'sumarMural' || id === 'pinteUnMural' ? ruta!.parametros.clave : null,
      id: id === 'mural' || id === 'esMiMural' || id === 'avisarMural' || id === 'miMural' ? ruta!.parametros.id : null,
    },
    /** El reporte que nombra la dirección (WP-3.5). */
    reporteId: id === 'reporte' ? ruta!.parametros.id : null,
    /** El lugar que nombra la dirección; mientras la lista no llega, su departamento. */
    deLaRuta,
    subInexistente: pideLugar && lugares.catalogo !== null && lugar === null,
    /** La ruta nombra un lugar y la lista no se pudo descargar: volver a pedirla. */
    reintentarLugares: pideLugar && lugares.estado === 'falla' ? lugares.reintentar : null,
    /** «#comparar»: el Mapa, en la comparación (WP-0.6·7). */
    abrirComparacion: id === 'comparar',
    /** Qué se ve del mercado y qué se eligió (5.10). */
    mercado: { que: id === 'vidriera' && ruta!.parametros.que === 'comercios' ? ('comercios' as const) : ('ofertas' as const), busqueda: (['mercado', 'vidriera', 'oficios'] as const).some((x) => x === id) ? (ruta!.parametros.busqueda ?? '') : '' },
    comercioId: id === 'comercio' ? ruta!.parametros.id : null,
    /** De qué comercio es el titular o los datos que se piden (5.7, parte C). */
    titularDe: id !== undefined && DE_UN_COMERCIO.includes(id) ? ruta!.parametros.id : null,
    /** Qué se carga: una nueva de ese tipo, un borrador o una que ya está (5.8, parte B). */
    oferta: {
      tipo: (id === 'nuevaOferta' ? (ruta!.parametros.tipo ?? null) : null) as TipoDeOferta | null,
      borradorId: id === 'seguirOferta' ? ruta!.parametros.borrador : null,
      ofertaId: id === 'editarOferta' ? ruta!.parametros.oferta : null,
    },
    /** Las promociones, o poner una (5.8, parte C). */
    promocion: { nueva: id === 'nuevaPromocion', ofertaId: id === 'nuevaPromocion' ? (ruta!.parametros.oferta ?? null) : null },
    /** Qué pantalla del Portal es y qué nombra (WP-3.7): «#lugar/:id» es la ficha de Patrimonio. */
    portal: {
      parte: (id === 'portalParte' ? ruta!.parametros.parte : id === 'lugar' ? 'patrimonio' : 'avisos') as ParteDelPortal,
      avisoId: id === 'aviso' ? ruta!.parametros.id : null,
      lugarId: id === 'lugar' ? ruta!.parametros.id : null,
    },
    /** El lugar que se cuida; sin él, la lista para elegirlo (WP-3.7). */
    patrimonioACuidar: id === 'cuidarUnPatrimonio' ? ruta!.parametros.id : null,
    /** De qué se avisa que está mal (5.13, parte B). */
    avisarDe: id === 'avisarDe' ? { tipo: ruta!.parametros.tipo as ObjetoDeAviso, id: ruta!.parametros.id } : null,
    /** A quién se bloquea, o de quién es la lista (5.13, parte D). */
    bloquear: {
      comercioId: id === 'bloquear' || id === 'bloquearPersona' || id === 'bloqueadosDe' ? ruta!.parametros.id : null,
      mensajeId: id === 'bloquearPersona' ? ruta!.parametros.mensaje : null,
      esLista: id === 'bloqueados' || id === 'bloqueadosDe',
    },
    /** La sección de Más que nombra la dirección (WP-2.15). */
    anclaMas: id === 'seccionMas' ? ruta!.parametros.ancla : null,
    /** El bloque de Mi cuenta que nombra la dirección (WP-2.15). */
    /** Cómo comprobar un registro y, si la dirección lo trae, su código (WP-2.18). */
    comprobar: {
      vista: (id === 'comprobar' ? (ruta!.parametros.vista ?? 'codigo') : 'codigo') as VistaComprobar,
      codigo: id === 'comprobarCodigo' ? ruta!.parametros.codigo : null,
    },
    bloqueCuenta: id === 'bloqueCuenta' ? ruta!.parametros.bloque : null,
    /** El enlace que llegó por correo (8.2 y 8.3). */
    claveNueva: id === 'claveNueva' ? ruta!.parametros.enlace : null,
    correo: id === 'correo' ? { que: ruta!.parametros.que as QueAbre, enlace: ruta!.parametros.enlace } : null,
  };
}

export type RutaProducto = ReturnType<typeof useRutaProducto>;
