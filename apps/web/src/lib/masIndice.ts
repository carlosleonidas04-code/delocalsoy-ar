/**
 * DELocalSoy.AR — Las filas de «Más» por planos (WP-2.15; fichas §15 de
 * docs/rediseno/FICHAS_PANTALLAS_OLA2_DESTRABADAS.md y «Más, ordenado por
 * planos» de docs/pantallas/FICHAS_PANTALLAS_EXPEDIENTE_DEL_LUGAR.md).
 *
 * Los planos y sus preguntas son los del ADR-094, siempre en el mismo orden:
 * ninguna métrica los mueve (anti-ranking, R5/ADR-036). Una fila aparece
 * recién cuando su pantalla está programada. Puro y sin React.
 */

/** Los paneles que todavía no tienen pantalla propia: se despliegan debajo de su fila. */
export type SeccionMas =
  | 'recorrido'
  | 'informacion-caucete'
  | 'relevamiento'
  | 'herramientas'
  | 'comercios'
  | 'ofertas'
  | 'mi-comercio'
  | 'ofrecer-producto'
  | 'cuidados';

export type FilaMas = {
  titulo: string;
  /** «rol»: solo quien modera. «datosReales»: no se muestra con datos de ejemplo (R15). */
  soloCon?: 'rol' | 'datosReales';
} & ({ seccion: SeccionMas } | { hash: string });

export interface PlanoMas {
  id: 'territorio' | 'senal' | 'decision' | 'economia' | 'cuenta' | 'entender';
  titulo: string;
  pregunta: string | null;
  filas: readonly FilaMas[];
}

export const PLANOS_MAS: readonly PlanoMas[] = [
  {
    id: 'territorio',
    titulo: 'Territorio',
    pregunta: '¿Qué hay?',
    filas: [
      { titulo: 'Recorrido por los nodos', seccion: 'recorrido' },
      { titulo: 'Información de Caucete', seccion: 'informacion-caucete' },
      { titulo: 'Datos abiertos', hash: '#/datos' },
      { titulo: 'Libro de sellos', hash: '#/datos/auditoria' },
      { titulo: 'Mis murales', hash: '#/mi/murales' },
    ],
  },
  {
    id: 'senal',
    titulo: 'Señal',
    pregunta: '¿Qué pasa?',
    filas: [
      { titulo: 'Relevamiento', seccion: 'relevamiento' },
      { titulo: 'Mis reportes', hash: '#/mi/reportes' },
    ],
  },
  {
    id: 'decision',
    titulo: 'Decisión',
    pregunta: '¿Qué se hace?',
    filas: [
      { titulo: 'Gestión', hash: '#/gestion', soloCon: 'rol' },
      { titulo: 'Herramientas por rol', seccion: 'herramientas' },
    ],
  },
  {
    id: 'economia',
    titulo: 'Economía',
    pregunta: '¿Qué circula?',
    filas: [
      { titulo: 'Comercios', seccion: 'comercios' },
      { titulo: 'Ofertas', seccion: 'ofertas', soloCon: 'datosReales' },
      { titulo: 'Mi comercio', seccion: 'mi-comercio' },
      { titulo: 'Ofrecer un producto de un lugar', seccion: 'ofrecer-producto' },
      { titulo: 'Cuidados', seccion: 'cuidados' },
    ],
  },
  {
    id: 'cuenta',
    titulo: 'Mi cuenta',
    pregunta: null,
    filas: [
      { titulo: 'Mi cuenta', hash: '#/mi' },
      { titulo: 'Cómo se ve', hash: '#/como-se-ve' },
    ],
  },
  {
    id: 'entender',
    titulo: 'Encontrar y entender',
    pregunta: null,
    filas: [{ titulo: 'Ayuda', hash: '#/ayuda' }],
  },
];

/** Los planos con las filas que le tocan a esta persona; uno sin filas no se muestra. */
export function planosVisibles({
  puedeModerar,
  datosReales,
}: {
  puedeModerar: boolean;
  datosReales: boolean;
}): PlanoMas[] {
  return PLANOS_MAS.map((plano) => ({
    ...plano,
    filas: plano.filas.filter(
      ({ soloCon }) => soloCon === undefined || (soloCon === 'rol' ? puedeModerar : datosReales),
    ),
  })).filter((plano) => plano.filas.length > 0);
}

/** Qué fila abre cada dirección que lleva a una sección de Más (rutas.ts, «seccionMas»). */
const SECCION_POR_DIRECCION: Readonly<Record<string, SeccionMas>> = {
  'mercado-proximidad': 'comercios',
  'mi-comercio': 'mi-comercio',
  // La de «Productos ofrecidos», que se retiró (5.8): los enlaces guardados siguen andando.
  'productos-comercio': 'mi-comercio',
};

/** La sección que pide la dirección, si pide alguna. */
export function seccionPedida(comercioId: string | null, ancla: string | null): SeccionMas | null {
  if (comercioId !== null) return 'comercios';
  return ancla === null ? null : (SECCION_POR_DIRECCION[ancla] ?? null);
}

export const TITULO_HERRAMIENTAS_POR_ROL = 'Herramientas por rol';
export const ETIQUETA_HERRAMIENTAS_POR_ROL = 'Herramientas de la plataforma por rol';
