import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { notaIngestas } from './servicioInformativo';
import { notaCount } from './showcaseRecorrido';
import {
  ANCLA_TERRITORIAL_BLOQUE,
  descripcionAccesibleBloque,
  ETIQUETAS_ESTADO_BLOQUE,
  METADATOS_BLOQUE,
  procedenciaBloque,
  SUPERFICIES_BLOQUE,
  type BloqueAtlasUI,
} from './atlasTerritorial';
import {
  DECLARACION,
  ESTADO_ACTO,
  ETIQUETAS_ESTADO_VACIO,
  FASES_SIGUIENTES,
  FUNDAMENTO_EPICAS,
  REGLAS_INNEGOCIABLES,
  VACIOS_HONESTOS,
} from './institucion';

/**
 * WP-0.6·3 (H-5, ficha §3.2 del rediseño): ninguna sigla de ingeniería a la
 * vista en los ocho destinos. Esta prueba COMPLETA la guardia parcial de
 * lib/productoSinJerga.test.ts (OP-R1, #725/#733): aquella mira 7 cadenas
 * prohibidas sobre constantes puras; esta recorre los SIETE DESTINOS
 * (Inicio, Mapa, Preguntar, Reportar, Más, Portal y Transparencia/#lab)
 * extrayendo los textos que realmente se ven: literales de string y nodos
 * de texto JSX (sin comentarios, sin expresiones, sin identificadores de
 * contrato) más los catálogos visibles con DATOS DE PRUEBA.
 *
 * Regla de reemplazo ratificada (ficha §3.2): se dice lo que la persona
 * entiende, no la sigla expandida; la referencia técnica se mueve al
 * plegable cerrado «Detalle para quien audita» (§2.3), y esta prueba NO
 * cuenta el texto de un plegable cerrado.
 *
 * El PATRÓN y la LISTA DE EXCEPCIONES viven en esta prueba, cada excepción
 * con su razón. Superficies que hoy quedan fuera del gate, con razón y
 * aviso dado en el PR del WP-0.6·3:
 *
 *  - Transparencia (#lab): superficie de auditoría (montaje de la
 *    plataforma, stages, laboratorios): su función ES la traza (§2.3); su
 *    limpieza se declara slice posterior.
 *  - SyntheticModeWarningBanner + etiquetas del modo de prueba: las
 *    reescribe el WP-0.6·6 (§3.4), misma semana, misma ola.
 *  - artefactoA1.ts…artefactoA4.ts (Herramientas por rol): documentación de
 *    contrato por capacidad para quien gestiona, modera o audita; su
 *    precisión técnica es la traza. Limpieza: slice posterior.
 *  - lib/fuenteCapas.ts: su campo `fuente` (camino del contrato) no se
 *    renderiza en ningún destino; es metadato de contrato.
 *  - Nombres de organismos y programas oficiales (DPV, INPRES, PPS, INAES,
 *    RUPEPYS, SIIC, REFES/DEIS): nombres propios, no jerga de ingeniería.
 *  - Los campos `registro`, `traza`, ANCLAS_INSTITUCION y
 *    DETALLE_AUDITA_ATLAS viven SOLO dentro del plegable cerrado y no se
 *    escanean (por eso institucion.ts y atlasTerritorial.ts se verifican
 *    por sus catálogos visibles, no por su fuente completa).
 */

const PATRON_SIGLAS: RegExp = new RegExp(
  [
    '\\b(?:ADR|EV|RFC|LIC|PIZ|VIG|OP|IT|WP|MVP|DL|ECO|MONTAR)[-\\u2011]?(?:R)?\\d+\\b',
    '\\bOBJE-CAMPUS\\b',
    '\\bR\\d+\\b',
    '\\bM0\\b',
    '\\bM-(?:IT|HQSL|DONUT|PLAT)\\b',
    '\\bA[1-4]\\b',
    '\\bD\\d+\\b',
    '\\bDH\\b',
    '\\bHITUB\\b',
    '\\bDLUI\\b',
    '\\b(?:API|JWT|KPIs?|CRS|HTTP|JSON|MVP)\\b',
    '\\b(?:PR|CI)\\b',
    '\\bStaging\\b',
    '\\bMerge\\b',
    '[Ss]ynthetic',
    '\\bnull\\b',
    'Demo final',
  ].join('|'),
  'g',
);

/** Cada excepción declara su razón: el inventario vive en la prueba (§3.2). */
const EXCEPCIONES: ReadonlyArray<{ archivo: string; patron: RegExp; porque: string }> = [];

const DESTINOS: Readonly<Record<string, readonly string[]>> = {
  Inicio: [
    'App.tsx',
    'components/FallaLugares.tsx',
    'components/FranjaTerritorial.tsx',
    'components/MigasTerritoriales.tsx',
    'components/SelectorLugar.tsx',
    'lib/arbolLugares.ts',
    'components/PieProducto.tsx',
    'pantallas/DestinoActivo.tsx',
    'pantallas/PantallaInicio.tsx',
    'components/TopBarHeader.tsx',
    'components/NavDestinos.tsx',
    'components/lugar/LugaresDeAdentro.tsx',
    'components/lugar/PiezasDeLugar.tsx',
    'components/lugar/QueHay.tsx',
    'components/lugar/QuePasaAca.tsx',
    'components/lugar/PasastePorAhi.tsx',
    'components/gestion/ConfirmacionesDeVecinos.tsx',
    'lib/confirmaciones.ts',
    'pantallas/PantallaReporte.tsx',
    'components/mapa/MapaDelReporte.tsx',
    'components/lugar/QuienLoCuida.tsx',
    'pantallas/PantallaDondeEsta.tsx',
    'pantallas/PantallaLugar.tsx',
    'components/InicioAvisosPanel.tsx',
    'lib/productoTexto.ts',
    'lib/expediente.ts',
  ],
  Mapa: [
    'pantallas/PantallaMapa.tsx',
    'pantallas/DetalleNodoDiferido.tsx',
    'components/mapa/DosLugares.tsx',
    'components/mapa/ListaLugares.tsx',
    'components/mapa/MapaLugares.tsx',
    'components/mapa/MarcoMapa.tsx',
    'components/mapa/QueVer.tsx',
    'lib/capasMapa.ts',
    'lib/datosLugar.ts',
    'components/ItinerarioNodoPanel.tsx',
    'components/AtlasTerritorialPanel.tsx',
  ],
  Preguntar: ['components/artefactos/PreguntarDestino.tsx', 'lib/consultaAsistenteTexto.ts'],
  Reportar: [
    'components/artefactos/ReportarDestino.tsx',
    'components/artefactos/MapaPunto.tsx',
    'components/artefactos/puntoReporte.ts',
    'components/artefactos/envioReporte.ts',
  ],
  'Más': [
    'pantallas/PantallaMas.tsx',
    'pantallas/PantallaDatos.tsx',
    'pantallas/PantallaCargas.tsx',
    'pantallas/PantallaTitulares.tsx',
    'lib/murales.ts',
    'lib/placaDeMural.ts',
    'components/murales/DondeEstaElMural.tsx',
    'components/murales/FotoDeMural.tsx',
    'components/murales/Formulario.tsx',
    'components/murales/LeerUno.tsx',
    'components/murales/SubirFoto.tsx',
    'pantallas/PantallaMurales.tsx',
    'pantallas/PantallaMural.tsx',
    'pantallas/PantallaSumarMural.tsx',
    'pantallas/PantallaEsMiMural.tsx',
    'pantallas/PantallaMisMurales.tsx',
    'pantallas/PantallaAvisarMural.tsx',
    'pantallas/PantallaComprobarMurales.tsx',
    'pantallas/PantallaLugarPublico.tsx',
    'pantallas/PantallaSumarLugar.tsx',
    'components/lugar/TodosLosDeUnTipo.tsx',
    'lib/lugares.ts',
    'pantallas/PantallaCuidarPatrimonio.tsx',
    'pantallas/PantallaPublicarAviso.tsx',
    'lib/publicarAviso.ts',
    'lib/referentes.ts',
    'pantallas/PantallaReferentes.tsx',
    'pantallas/PantallaLoQueConfirmo.tsx',
    'pantallas/PantallaEsMio.tsx',
    'pantallas/PantallaQuienVende.tsx',
    'pantallas/PantallaMisDatos.tsx',
    'components/titulares/CamposDeQuienVende.tsx',
    'components/titulares/ComoVaElReclamo.tsx',
    'components/titulares/EstadoDeMisComercios.tsx',
    'lib/titulares.ts',
    'components/gestion/AvanzarCarga.tsx',
    'lib/cargas.ts',
    'components/datos/CopiarHuella.tsx',
    'components/datos/Paginador.tsx',
    'components/datos/SeccionDeADiez.tsx',
    'components/datos/SeccionDeLectura.tsx',
    'lib/datosAbiertos.ts',
    'lib/libroSellos.ts',
    'lib/sellosEnPalabras.ts',
    'pantallas/PantallaSellos.tsx',
    'lib/fuentesEnPalabras.ts',
    'lib/masIndice.ts',
    'components/ShowcaseRecorridoPanel.tsx',
    'lib/showcaseRecorrido.ts',
    'components/artefactos/ArtefactosRoot.tsx',
    'components/artefactos/A1VecinoCiudadano.tsx',
    'components/artefactos/InstitucionPanel.tsx',
    'components/ServicioInformativoPanel.tsx',
    'lib/servicioInformativo.ts',
    'pantallas/PantallaMercado.tsx',
    'pantallas/PantallaVidriera.tsx',
    'pantallas/PantallaRubros.tsx',
    'pantallas/PantallaOficios.tsx',
    'pantallas/PantallaComercio.tsx',
    'components/mercado/Piezas.tsx',
    'components/mercado/Filtros.tsx',
    'components/mercado/Listado.tsx',
    'lib/mercado.ts',
    'components/MiComercioPanel.tsx',
    'components/CuidadosPanel.tsx',
  ],
  'Mi cuenta': [
    'pantallas/PantallaCuenta.tsx',
    'components/cuenta/MisReportes.tsx',
    'components/cuenta/ReportesQueSeguis.tsx',
    'components/cuenta/DondeVivis.tsx',
    'components/cuenta/TusDatos.tsx',
    'components/cuenta/CodigoDeCuenta.tsx',
    'components/artefactos/CrearCuentaVecino.tsx',
    'components/cuenta/SegundoPaso.tsx',
    'components/cuenta/CorregirMisDatos.tsx',
    'components/cuenta/BorrarCuenta.tsx',
    'components/cuenta/ConfirmarCorreo.tsx',
    'components/ingreso/OlvideMiClave.tsx',
    'pantallas/PantallaRecuperar.tsx',
    'pantallas/PantallaCorreo.tsx',
    'lib/porCorreo.ts',
    'components/cuenta/useGuardar.tsx',
    'lib/cuentaPropia.ts',
    'components/ingreso/CampoClave.tsx',
    'components/ingreso/EntrarConCodigo.tsx',
    'components/ingreso/QueGuardamos.tsx',
    'components/IngresarCuenta.tsx',
    'pantallas/PantallaComoSeVe.tsx',
    'pantallas/PantallaAyuda.tsx',
    'pantallas/PantallaBienvenida.tsx',
    'lib/tema.ts',
    'lib/cuentaEnPalabras.ts',
    'lib/miCuenta.ts',
  ],
  Portal: [
    'pantallas/PantallaPortal.tsx',
    'pantallas/PantallaPortalParte.tsx',
    'components/portal/Patrimonio.tsx',
    'lib/patrimonio.ts',
    'components/portal/Avisos.tsx',
    'components/portal/Piezas.tsx',
    'components/portal/SaludYSismos.tsx',
    'components/portal/TextosFijos.tsx',
    'lib/portal.ts',
    'lib/pedidosDPVTexto.ts',
    'components/PedidosDPVPanel.tsx',
    'components/InfraestructuraMovilidadPanel.tsx',
    'components/PpsPanel.tsx',
    'components/ProductoAltaPanel.tsx',
    'components/CorredoresPanel.tsx',
  ],
};

/** Sin comentarios: los códigos de desarrollo viven en los comentarios, no a la vista. */
function sinComentarios(src: string): string {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:])\/\/[^\n]*/g, '$1');
}

/** True si el literal parece texto humano (con espacio o tipografía), no un identificador de contrato. */
function pareceTextoHumano(t: string): boolean {
  return /[ \u2026\u2014\u00AB\u00BB\u00C0-\u00FF\u00BF\u00A1]/.test(t);
}

/**
 * Textos que realmente se ven en un archivo .ts/.tsx: literales de string
 * con texto humano y nodos de texto JSX (sin expresiones ni código).
 */
function textosVisibles(src: string): string[] {
  const s = sinComentarios(src);
  const out: string[] = [];
  for (const m of s.matchAll(/>([^<>]*)</g)) {
    const t = (m[1] ?? '').replace(/\{[^{}]*\}/g, '');
    // Código TS entre > y <, no texto de UI (los textos visibles no llevan ; = { } null).
    if (/[;=]/.test(t) || /[{}]|\bnull\b|\bundefined\b|&&|\|\||=>|\breturn\b|\btypeof\b/.test(t)) {
      continue;
    }
    if (/[A-Za-z0-9\u00C0-\u00FF\u2026\u2014\u00AB\u00BB]/.test(t)) {
      out.push(t.trim());
    }
  }
  for (const m of s.matchAll(/'([^'\\\n]*)'|"([^"\\\n]*)"/g)) {
    const t = m[1] !== undefined ? m[1] : (m[2] ?? '');
    if (t.length > 0 && pareceTextoHumano(t)) {
      out.push(t);
    }
  }
  for (const m of s.matchAll(/`([^`\\]*)`/g)) {
    const t = (m[1] ?? '').replace(/\$\{[^}]*\}/g, '');
    if (t.length > 0 && pareceTextoHumano(t)) {
      out.push(t);
    }
  }
  return out;
}

function leer(relativa: string): string {
  return readFileSync(new URL('../' + relativa, import.meta.url), 'utf-8');
}

function excepcionada(archivo: string, texto: string): boolean {
  return EXCEPCIONES.some(
    (e) => e.archivo === archivo && e.patron.test(texto),
  );
}

function violacionesDeDestino(): string[] {
  const violaciones: string[] = [];
  for (const [destino, archivos] of Object.entries(DESTINOS)) {
    for (const archivo of archivos) {
      const src = leer(archivo);
      for (const texto of textosVisibles(src)) {
        const halladas = texto.match(PATRON_SIGLAS);
        if (halladas !== null && halladas.length > 0 && !excepcionada(archivo, texto)) {
          violaciones.push(
            destino + ' · ' + archivo + ' · [' + halladas.join(', ') + '] ' + texto.replace(/\s+/g, ' ').slice(0, 120),
          );
        }
      }
    }
  }
  return violaciones;
}

describe('WP-0.6·3 (H-5, ficha §3.2): cero siglas de ingeniería a la vista en los ocho destinos', () => {
  it('Inicio, Mapa, Preguntar, Reportar, Más y Portal no muestran siglas en sus textos fijos', () => {
    const violaciones = violacionesDeDestino();
    expect(violaciones.join('\n')).toBe('');
  });

  it('Transparencia (#lab) se recorre declarada: superficie de auditoría (§2.3), fuera del gate por diseño', () => {
    // El séptimo destino existe y su declaración vive acá (razón en la
    // cabecera del archivo): el montaje, los stages y los laboratorios son
    // la traza misma; su limpieza es slice posterior y se avisa en el PR.
    expect(Object.keys(DESTINOS).length).toBe(7);
    expect(DESTINOS['Transparencia (#lab)']).toBeUndefined();
  });

  it('los catálogos visibles del Atlas quedan en claro (con datos de prueba)', () => {
    const textos: string[] = [];
    for (const meta of Object.values(METADATOS_BLOQUE)) {
      textos.push(meta.titulo, meta.descripcion);
    }
    for (const superficie of Object.values(SUPERFICIES_BLOQUE)) {
      textos.push(superficie.superficie);
    }
    for (const etiqueta of Object.values(ETIQUETAS_ESTADO_BLOQUE)) {
      textos.push(etiqueta);
    }
    for (const ancla of Object.values(ANCLA_TERRITORIAL_BLOQUE)) {
      textos.push(ancla.nota);
    }
    // Datos de prueba: un bloque publicado, uno sin fuente y uno en custodia
    // (el detalle llega de la API y se muestra como llega, §1.4).
    const muestras: BloqueAtlasUI[] = [
      { bloque: 'vocabulario', estado: 'publicado', detalle: 'catálogo con 4 capas declaradas' },
      { bloque: 'amenazas', estado: 'en_custodia', detalle: 'capa declarada sin ingesta publicada' },
      { bloque: 'kpis', estado: 'sin_fuente_ingestada', detalle: null },
    ];
    for (const b of muestras) {
      textos.push(ETIQUETAS_ESTADO_BLOQUE[b.estado], procedenciaBloque(b), descripcionAccesibleBloque(b));
    }
    for (const texto of textos) {
      const halladas = texto.match(PATRON_SIGLAS);
      expect(halladas === null || halladas.length === 0, 'sigla en: ' + texto).toBe(true);
    }
  });

  it('los textos visibles de la institución quedan en claro (registro y traza viven en el plegable, §2.3)', () => {
    const textos: string[] = [
      ESTADO_ACTO,
      DECLARACION,
      ...REGLAS_INNEGOCIABLES,
      ...FUNDAMENTO_EPICAS.map((e) => e.titulo),
      ...VACIOS_HONESTOS.map((v) => v.tema + ' ' + v.detalle),
      ...FASES_SIGUIENTES.map((f) => f.fase + ' ' + f.detalle),
      ...Object.values(ETIQUETAS_ESTADO_VACIO),
    ];
    for (const texto of textos) {
      const halladas = texto.match(PATRON_SIGLAS);
      expect(halladas === null || halladas.length === 0, 'sigla en: ' + texto).toBe(true);
    }
  });

  it('las funciones de texto con datos de prueba siguen en claro (nota honesta del cero)', () => {
    const textos = [
      notaIngestas(0),
      notaIngestas(3),
      notaCount(0, 'Indicadores'),
      notaCount(9, 'Indicadores'),
    ];
    for (const texto of textos) {
      const halladas = texto.match(PATRON_SIGLAS);
      expect(halladas === null || halladas.length === 0, 'sigla en: ' + texto).toBe(true);
    }
    expect(notaIngestas(0)).toContain('todavía ninguna llegó a estado publicado');
    expect(notaCount(0, 'Indicadores')).toBe('Indicadores: 0 (todavía no hay datos)');
  });

  it('la lista de excepciones vive acá y ninguna quedó vieja', () => {
    for (const e of EXCEPCIONES) {
      const textos = textosVisibles(leer(e.archivo));
      const viva = textos.some((t) => e.patron.test(t));
      expect(viva, 'excepción vieja en ' + e.archivo + ' (ya no aplica): ' + e.porque).toBe(true);
    }
  });
});
