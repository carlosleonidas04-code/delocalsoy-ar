/**
 * DELocalSoy.AR — Índice de «Más» (F6 de
 * docs/pantallas/ESPECIFICACION_PANTALLAS_FALTANTES.md).
 *
 * «Más» apila muchos módulos. Este índice los lista en lenguaje de vecino,
 * en el MISMO orden en que aparecen en pantalla, y lleva a cada uno. Orden
 * fijo y neutro (anti-ranking, R5/ADR-036): ninguna sección va primero por
 * «importante». Cada entrada apunta al id de un título que ya existe.
 * Puro y sin React: se prueba sin DOM (OP-R1: sin siglas ni inglés).
 */

export type EntradaMas = { titulo: string; descripcion: string } & (
  | {
      /** id del elemento al que se lleva (título o contenedor de la sección). */
      destinoId: string;
    }
  | {
      /** Dirección de una pantalla aparte (ficha §1.15): va al final hasta que Más se ordene por planos. */
      hash: string;
    }
);

/** Orden = orden de aparición en pantalla; al final, las que abren otra pantalla. */
export const ENTRADAS_MAS: readonly EntradaMas[] = [
  { destinoId: 'showcase-recorrido', titulo: 'Recorrido por los nodos', descripcion: 'de Caucete a Capital y al Valle de Iglesia' },
  { destinoId: 'servicio-informativo-caucete-titulo', titulo: 'Información de Caucete', descripcion: 'avisos y datos del nodo con su fuente' },
  { destinoId: 'mercado-proximidad-titulo', titulo: 'Comercios', descripcion: 'el directorio de comercios del territorio' },
  { destinoId: 'ofertas-titulo', titulo: 'Ofertas', descripcion: 'lo que ofrecen los comercios' },
  { destinoId: 'mi-comercio-titulo', titulo: 'Mi comercio', descripcion: 'los mensajes que recibe tu comercio' },
  { destinoId: 'cuidados-titulo', titulo: 'Cuidados', descripcion: 'quién ofrece apoyo y cuánta necesidad hay' },
  { destinoId: 'sesion-titulo', titulo: 'Mi cuenta', descripcion: 'ingresar, crear tu cuenta y tus datos' },
  { destinoId: 'artefactos', titulo: 'Herramientas por rol', descripcion: 'para quien gestiona, modera o audita' },
  { destinoId: 'relevamiento-lectura', titulo: 'Relevamiento', descripcion: 'lo relevado en el territorio, para leer' },
  { destinoId: 'apariencia-panel-titulo', titulo: 'Apariencia', descripcion: 'tema claro, oscuro o automático' },
  { hash: '#/datos', titulo: 'Datos abiertos', descripcion: 'de dónde salen los datos, con qué licencia y de qué fecha' },
  { hash: '#/datos/auditoria', titulo: 'Libro de sellos', descripcion: 'el registro de lo que pasó en la plataforma' },
] as const;

/** Solo la ve quien modera (WP-2.12, ficha §12): va al final y nunca en la navegación pública. */
export const ENTRADA_GESTION: EntradaMas = {
  hash: '#/gestion',
  titulo: 'Gestión',
  descripcion: 'lo que espera una decisión, para quienes moderan',
};

export const TITULO_INDICE_MAS = 'En esta pantalla';
export const NOTA_INDICE_MAS = 'Elegí una sección para ir directo o abrir otra pantalla.';
export const MENSAJE_SECCION_NO_DISPONIBLE =
  'Esa sección no está disponible ahora. Puede que no se muestre con la vista elegida o que todavía no haya cargado.';
export const TITULO_HERRAMIENTAS_POR_ROL = 'Herramientas por rol';
export const ETIQUETA_HERRAMIENTAS_POR_ROL = 'Herramientas de la plataforma por rol';
