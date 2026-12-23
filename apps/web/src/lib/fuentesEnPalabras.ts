/**
 * DELocalSoy.AR — Las cautelas del catálogo de fuentes, para quien no programa
 * (WP-2.10, ficha §10). En la base son notas de trabajo, con códigos y nombres
 * de campos; acá va lo que le importa a quien lee el dato. La nota original
 * queda entera en «Detalle para quien audita».
 *
 * La prueba recorre las semillas de packages/db: una fuente nueva con códigos
 * en la cautela tiene que sumar su fila.
 */
interface FuenteEnPalabras {
  cautela: string;
  /** Solo si el nombre del catálogo lleva siglas técnicas. */
  nombre?: string;
}

export const FUENTES_EN_PALABRAS: Readonly<Record<string, FuenteEnPalabras>> = {
  agregador_transporte_600_601: { cautela: 'Es una fuente secundaria. No hay un listado oficial de paradas, por eso no mostramos ninguna.' },
  bahra: { cautela: 'Es la base oficial de nombres de localidades y parajes.' },
  conectividad_agua_negra: { cautela: 'A septiembre de 2026 el túnel no tenía obra iniciada ni cronograma público.' },
  mujeres_de_montana_2026: { cautela: 'Los 12 emprendimientos no están verificados. No publicamos sus datos sin su consentimiento.' },
  catastro_sj: { cautela: 'Sirve como referencia de trabajo. No es un límite legal vigente.' },
  catastro_capital: { cautela: 'Los límites de los distritos de Capital son provisorios hasta compararlos con el catastro.' },
  ley_24790: { cautela: 'La ley no dice cómo está hoy. En 2026 se informó que su estado es crítico; la restauración figura como proyecto.' },
  ley_25291: { cautela: 'La declaratoria incluye dos molinos: uno en Jáchal y otro en Iglesia.' },
  conicet_garcia_2024: { cautela: 'El estudio describe el camino, pero no demuestra que sea inca.' },
  pec_capital_2025: { cautela: 'Es un documento de planificación. No fija límites legales.' },
  georef: { cautela: 'Sirve para nombres y códigos de lugares. No para dibujar sus límites.' },
  cooperativas_sj: { cautela: 'Las matrículas son las que declara la federación de cooperativas. Falta confirmarlas con el registro.' },
  faud_unsj: { cautela: 'Los resultados valen para lo que midió el estudio, con su método.' },
  fecoagro_web: { cautela: 'Son datos que declara la propia federación. Falta confirmarlos con el registro oficial.' },
  pedl_iglesia: { cautela: 'Hay obras en marcha, suspendidas y en proyecto. Figurar en el plan no quiere decir que la obra esté hecha.' },
  datos_abiertos_sj: { cautela: 'Cada conjunto de datos tiene su propia licencia y fecha. Falta revisarlos uno por uno.' },
  portal_paso_agua_negra: { cautela: 'El portal no publica en qué tramos hay señal. El punto del paso en el mapa es aproximado.' },
  prensa_obras_iglesia_2026_11: { cautela: 'Son anuncios. Que una obra esté anunciada no quiere decir que esté hecha.' },
  hidraulica_sj: { cautela: 'El sistema de riego está documentado, pero su mapa no está publicado. Lo pedimos.' },
  hidrometria_sj: { cautela: 'Mide el agua del río. No dice cuánta gente admite el dique.' },
  idera: { cautela: 'Es un catálogo para encontrar mapas de otros organismos. No es la fuente original.' },
  ign: { nombre: 'Argenmap y centro de descargas: mapas base', cautela: 'Cada mapa tiene su propia fecha.' },
  inaes: { cautela: 'Las matrículas salen de papeles de las cooperativas. Falta confirmarlas con el registro.' },
  cna_2018: { cautela: 'Los datos son del departamento entero. No sirven para hablar de un distrito.' },
  indec_cp2022: { cautela: 'La población es la del departamento Capital entero. No se puede repartir entre sus barrios.' },
  indec_iiee: { cautela: 'Las zonas del censo no coinciden con los barrios.' },
  inpres: { cautela: 'Muestra el peligro sísmico de la zona. No dice si un edificio es seguro. El estudio por zonas es solo del Gran San Juan, no de Caucete.' },
  leyes_patrimonio_sj: { cautela: 'Es el registro provincial. El nacional es otro, con otro alcance.' },
  ley_826_g: { cautela: 'Trae los horarios y las reglas de navegación. No dice cuánta gente admite el dique.' },
  mapbiomas: { cautela: 'Muestra cómo cambió el uso del suelo. No mide la calidad del agua.' },
  mapa_cuidado: { cautela: 'No lo completamos con lugares sin verificar.' },
  mapa_educativo: {
    nombre: 'Establecimientos y oferta educativa activa',
    cautela: 'El listado es de enero de 2025 y el mapa, de septiembre de 2023: pueden no coincidir.',
  },
  michieli_2016: { cautela: 'Todas las fechas son de sitios de Calingasta. No valen para Iglesia.' },
  fuente_siic_web: {
    nombre: 'Consulta web del certificado de industria y comercio (Ley 104-A)',
    cautela: 'Permite consultar un comercio por vez. No hay un listado completo.',
  },
  ley_2400t_convocatoria_2024: { cautela: 'No encontramos el listado de prestadores. Haber sido distinguido no es estar habilitado.' },
  ley_2400_t: { cautela: 'No encontramos el listado de prestadores de Iglesia. Haber sido distinguido no es estar habilitado.' },
  turismo_sj: { cautela: 'La ruta fue anunciada, pero no encontramos la norma que la crea. Los emprendimientos no están verificados.' },
  refes: { cautela: 'Dice qué establecimientos hay. No dice sus turnos, sus horarios, cuánta gente atienden ni si son accesibles.' },
  municipio_iglesia: { cautela: 'La ordenanza nombra cinco distritos, sin Bella Vista. Mostrarla como sexto distrito fue una decisión del proyecto.' },
  pec_capital_2026: { cautela: 'El microcentro y el macrocentro son zonas de estudio. No son distritos.' },
  habilitacion_municipal_sj: { cautela: 'Permite consultar un comercio por vez. No hay un listado completo.' },
  repavimentacion_microcentro_2026: { cautela: 'Es un anuncio. Falta que el municipio confirme qué tramos se hicieron.' },
  decreto_2154_2009: { cautela: 'No publicamos la ubicación exacta del yacimiento, para protegerlo. Falta comprobar una parte del decreto.' },
  redtulum_anillo: { cautela: 'No hay un recorrido oficial publicado. Mostramos lugares de referencia, no la línea exacta.' },
  redtulum: { cautela: 'No hay datos oficiales de recorridos ni horarios publicados. Los pedimos.' },
  unide: {
    nombre: 'Servidor provincial de mapas',
    cautela: 'Hace falta una autorización para ver sus mapas. Todavía no los usamos.',
  },
  unsj_fi: { cautela: 'El domicilio es público, pero el punto exacto en el mapa no está verificado.' },
  documento_vecinal_iglesia_2026_11: { cautela: 'Es el testimonio de vecinos autoconvocados. Sus pedidos no se cargan en el mapa.' },
  viales_rn150: { cautela: 'El paso abre y cierra según el clima. Consultá el estado del día antes de viajar.' },
};

/** Códigos de decisiones, nombres de campos y signos de fórmula: notas para quien programa. */
export const CON_CODIGOS = /[A-Za-z]_[A-Za-z]|[=≠→]|#\d|\b[A-Z]+-[A-Z]*\d|\bR\d+\b|\b(?:NULL|PII|DH|WFS|WMS|GTFS|CRS|SRID|WKT|POI|join|bulk|scope|features?)\b/;

const TECNICA = 'Hay una advertencia técnica. Está en el detalle para quien audita.';

/** Qué tener en cuenta al usar una fuente; null si no hay nada anotado. */
export function cautelaEnPalabras({ key, cautela }: { key: string; cautela: string }): string | null {
  const texto = cautela.trim();
  if (texto === '') return null;
  return FUENTES_EN_PALABRAS[key]?.cautela ?? (CON_CODIGOS.test(texto) ? TECNICA : texto);
}

export const nombreDeFuente = ({ key, nombre }: { key: string; nombre: string }): string =>
  FUENTES_EN_PALABRAS[key]?.nombre ?? nombre;

/** En la base la licencia abierta de una fuente quedó escrita «publica». */
export function licenciaEnPalabras(licencia: string | null): string {
  const texto = licencia?.trim() ?? '';
  if (texto === '') return 'sin dato';
  return texto === 'publica' ? 'pública' : texto;
}
