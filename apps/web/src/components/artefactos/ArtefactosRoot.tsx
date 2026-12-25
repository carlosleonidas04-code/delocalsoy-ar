/**
 * DELocalSoy.AR — ArtefactosRoot: montaje único de los artefactos A1–A4
 * (ART-R5, #274, épica #268).
 *
 * Regla M0: App.tsx ya está muy por encima de un componente sano — TODO lo
 * que App.tsx agrega por esta serie es 1 import + 1 mount. El cableado de
 * sesión (ART-R0), los paneles (ART-R1/R2/R3/R4) y los gates por rol viven
 * acá, no en App.tsx.
 *
 * Composición (serie docs/artefactos/ v0.1, PR #267):
 *   <SesionProvider>              ART-R0 (#269): JWT real + degradación honesta a synthetic
 *                                 (montado por App.tsx sobre los destinos desde la revisión
 *                                 del 18-dic-2026, hallazgo 1 — antes vivía acá)
 *     <InstitucionPanel />        INSTITUCION-1 (#628): panel de institución de la
 *                                 plataforma como desarrollo territorial íntegro
 *                                 (decisión DH 2026-11-27; contenido declarado en
 *                                 lib/institucion.ts, 0 rutas nuevas, M0 intacto)
 *     <A1VecinoCiudadano />        ART-R1 (#270): escritura ciudadana y lectura pública
 *     <A2Comerciante />            ART-R4 (#273): comerciante y titular verificado — alta
 *                                 ciudadana, reclamo de titularidad SOLO-hash, habilitación
 *                                 SIIC (ADR-035) e historial F-3 del Mercado de Proximidad
 *                                 (MK-1/MK-2 en main: sin superficie no se simulaba; con
 *                                 superficie se cablea, R15 en ambos sentidos)
 *                                 ARTEFACTOS-ROLES AR2 (#401, épica #399): búsqueda por
 *                                 facetas reales del directorio y camino buscar → ver →
 *                                 reclamar/editar con un click; frontera honesta de la
 *                                 edición (horario declarado NO existe en MK-1 v0.2, R15)
 *     <A3GestorAdmin />            ART-R2 (#271): moderación con justificación (ADR-038)
 *                                 ARTEFACTOS-ROLES AR3 (#402, épica #399): cola
 *                                 unificada de pendientes del gestor — reportes,
 *                                 fichas testimonio, oportunidades y activos
 *                                 propuestos leídos de las superficies REALES,
 *                                 matriz de transiciones y sello esperado
 *                                 visibles ANTES de confirmar
 *     <A4AuditorDatosAbiertos />   ART-R3 (#272): auditoría y datos abiertos (lectura pura)
 *                                 ARTEFACTOS-ROLES AR4 (#403, épica #399): libro
 *                                 contable de sellos — GET /api/sellos y
 *                                 /api/sellos/tipos con cobertura contra la
 *                                 matriz v0.2 (34 sellos), sin escritura
 *
 * Reglas vivas: R15 (el alta pública solo crea 'ciudadano' — ADR-031; la
 * promoción a moderador/admin es operación de sistema, nunca simulada) ·
 * R5 (errores visibles, jamás []) · Ley 25.326/ADR-027 (en el almacen
 * persiste SOLO el token — el email jamás) · techo por rol real
 * (RATE_LIMIT_POR_ROL de sesion.ts: 10/100/500 req/min).
 */
import { GestionPedidosDPV } from './GestionPedidosDPV';
import { ETIQUETA_HERRAMIENTAS_POR_ROL, TITULO_HERRAMIENTAS_POR_ROL } from '../../lib/masIndice';
import A1VecinoCiudadano from './A1VecinoCiudadano';
import A2Comerciante from './A2Comerciante';
import A3GestorAdmin from './A3GestorAdmin';
import A4AuditorDatosAbiertos from './A4AuditorDatosAbiertos';
import InstitucionPanel from './InstitucionPanel';

/* ------------------------------------------------------------------ */
/* Montaje único (regla M0: App.tsx agrega 1 import + 1 mount)          */
/* ------------------------------------------------------------------ */

// Revisión Claude 18-dic (hallazgo 1): el <SesionProvider> vive ahora en App.tsx,
// por encima de TODOS los destinos (#reportar, #preguntar, #mas) — este
// archivo ya no envuelve: montaje único de la sesión, una sola instancia
// por app (R15: sin provider duplicado que bifurque el estado de sesión).
export function ArtefactosRoot() {
return (
    <section id="artefactos" aria-label={ETIQUETA_HERRAMIENTAS_POR_ROL}>
      <h2>{TITULO_HERRAMIENTAS_POR_ROL}</h2>
      <p>
        Paneles por rol sobre los datos reales de la plataforma: vecino, ciudadano y visitante
        (escritura ciudadana y lectura pública), comerciante y titular verificado (mercado
        de proximidad: alta, reclamo de titularidad, habilitación con estados declarados
        e historial), gestor y admin (moderación con justificación pública) y auditoría y
        datos abiertos (el auditor no muta). La titularidad comercial
        es estado de ficha, no rol: la plataforma es la compuerta — nada se simula.
      </p>
      <InstitucionPanel />
      <p>
        Para usar las que piden ingresar, entrá en <a href="#/mi">Mi cuenta</a>.
      </p>
      <A1VecinoCiudadano />
      <A2Comerciante />
      <A3GestorAdmin />
      <GestionPedidosDPV />
      <A4AuditorDatosAbiertos />
    </section>
);
}

export default ArtefactosRoot;
