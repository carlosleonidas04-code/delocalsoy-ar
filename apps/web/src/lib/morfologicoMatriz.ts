// LIC-05 LABORATORIO DE FUTUROS — MORF-R2: matriz de consistencia (#735).
// Paso M4 del método (Zwicky/GBN, Godet/Ritchey): los 66 pares posibles
// entre las 12 dimensiones del campo (C(12,2) = 66) documentados con signo
// de interacción, justificación con ancla a módulos existentes y etiqueta
// epistémica. Esta lib es la FUENTE ÚNICA de verdad de la matriz: el panel
// es presentación pura y jamás trae datos de servidor.
//
// Semántica de signos (ratificada con el diseño v0.2):
//   '+' refuerzo: las dos dimensiones se sostienen o amplifican mutuamente.
//   '-' tensión: compiten por el mismo flujo o una erosiona a la otra.
//   '0'  sin interacción fuerte documentada en v0.2 — se re-testea en la
//        ventana diciembre 2026/27 (D1/D2/D3 se contrastan con datos reales).
//
// REGLAS heredadas de MORF-R1: anti-ranking (la matriz jamás ordena ni
// puntúa deseabilidad); R15 (el vacío se declara, null ≠ 0); cada entrada
// lleva etiqueta epistémica. Los pares se declaran en orden de aparición
// de DIMENSIONES (a precede a b) — ese orden es de diseño, no de ranking.

import { DIMENSIONES, type Episteme } from './morfologico';

export const REGLA_MATRIZ =
  'La matriz documenta cómo se cruzan las dimensiones: refuerzo (+), tensión (-) o sin interacción fuerte documentada (0). Cada cruce lleva justificación con ancla a módulos o fuentes existentes y etiqueta epistémica. El cruce jamás ordena configuraciones por deseabilidad: poda consistencia, no jerarquía.';

export const VENTANA_DE_CONTRASTE =
  'Ventana de contraste empírico: diciembre 2026/27. Los cruces de agua, clima y riesgo se contrastan con datos reales (boletín ICAA, ventana de deshielo) y las hipótesis se validan, corrigen o declaran vacías.';

export type SignoConsistencia = '+' | '0' | '-';

export interface ParConsistencia {
  /** Primera dimensión del par (precede a b en el orden del diseño). */
  a: string;
  /** Segunda dimensión del par. */
  b: string;
  signo: SignoConsistencia;
  /** Justificación con ancla: módulo, fuente o decisión declarada. */
  resumen: string;
  episteme: Episteme;
}

export const MATRIZ_CONSISTENCIA: readonly ParConsistencia[] = [
  // ─── D1 Agua × resto ───
  { a: 'D1', b: 'D2', signo: '+', resumen: 'El banco de agua cordillerano es el mismo flujo que el clima: la aridización acentuada define la escasez que la cuenca debe gestionar (ancla M-CLIMA).', episteme: 'hipotesis' },
  { a: 'D1', b: 'D3', signo: '+', resumen: 'Los extremos del régimen hídrico son el disparador del riesgo aluvional y comparten la geografía de alta montaña: crecidas y deshielo vigilados en el mismo frente (ancla M-ALUVIÓN).', episteme: 'evidenciado' },
  { a: 'D1', b: 'D4', signo: '+', resumen: 'El asentamiento se organiza donde hay agua regulada: oasis bajo riego, diques y áreas de recarga explican la distribución de población (censo 2022).', episteme: 'evidenciado' },
  { a: 'D1', b: 'D5', signo: '-', resumen: 'Tensión inter-uso por el mismo flujo: el riego de las cadenas agroalimentarias compite con la demanda de la minería y de la ciudad (ancla M-CUENCA, compuerta hydrology #697).', episteme: 'hipotesis' },
  { a: 'D1', b: 'D6', signo: '+', resumen: 'Los corredores cruzan tramos áridos y obras hídricas: su apertura intensifica demanda hídrica y mantiene cruces provisionales (RN 150; Agua Negra en fase conditional).', episteme: 'hipotesis' },
  { a: 'D1', b: 'D7', signo: '0', resumen: 'En v0.2 la gobernanza de datos no modifica el flujo físico del agua: el cruce se re-testea con el relevamiento de la ventana de deshielo.', episteme: 'hipotesis' },
  { a: 'D1', b: 'D8', signo: '0', resumen: 'El flujo físico es independiente de la práctica territorial en v0.2; la vigilancia participativa de la cuenca queda como hipótesis del Laboratorio.', episteme: 'hipotesis' },
  { a: 'D1', b: 'D9', signo: '+', resumen: 'El agua segura es el determinante de partida de la salud urbana: sin flujo gestionado no hay entorno salubre en los asentamientos (ancla M-CUENCA).', episteme: 'hipotesis' },
  { a: 'D1', b: 'D10', signo: '+', resumen: 'El paisaje del oasis y los diques históricos son patrimonio e identidad; la escasez erosiona el paisaje del riego que sostiene la memoria territorial.', episteme: 'hipotesis' },
  { a: 'D1', b: 'D11', signo: '0', resumen: 'La formación territorial no modifica el flujo en v0.2: forma relevadores de la cuenca, pero el cruce se declara sin interacción fuerte documentada.', episteme: 'hipotesis' },
  { a: 'D1', b: 'D12', signo: '+', resumen: 'La matriz energética se decide sobre el agua: hidro de los embalses, solar y biogás (Chimbas, corpus DLUI-532), demanda minera que compite por el flujo (ancla Parque Solar Ullum, ficha v0).', episteme: 'evidenciado' },

  // ─── D2 Clima × resto ───
  { a: 'D2', b: 'D3', signo: '+', resumen: 'Los extremos convectivos (tormentas severas, Zonda, granizo) son el disparador directo del riesgo aluvional y sísmico del diseño (anclas M-CLIMA y M-ALUVIÓN).', episteme: 'hipotesis' },
  { a: 'D2', b: 'D4', signo: '+', resumen: 'La aridización y los extremos condicionan el asentamiento a largo plazo: el régimen seco empuja concentración metropolitana o dispersión hacia servicios.', episteme: 'hipotesis' },
  { a: 'D2', b: 'D5', signo: '+', resumen: 'Granizo, Zonda y nevadas golpean las cadenas agroalimentarias y cierran ventanas de la actividad minera de altura (ancla M-CLIMA).', episteme: 'hipotesis' },
  { a: 'D2', b: 'D6', signo: '+', resumen: 'Nieve y Zonda cierran los pasos cordilleranos: los cierres estacionales de Agua Negra y el cruces de RN 150 son parte del régimen del corredor (fase conditional).', episteme: 'evidenciado' },
  { a: 'D2', b: 'D7', signo: '0', resumen: 'En v0.2 el régimen climático no depende de la gobernanza de datos; el cruce se contrasta con el boletín ICAA en la ventana de diciembre.', episteme: 'hipotesis' },
  { a: 'D2', b: 'D8', signo: '0', resumen: 'Sin interacción fuerte documentada: la práctica territorial releva efectos climáticos pero no modifica el régimen en el horizonte del diseño.', episteme: 'hipotesis' },
  { a: 'D2', b: 'D9', signo: '+', resumen: 'Calor extremo, Zonda y tormentas son determinantes sanitarios directos: el clima define la agenda de salud urbana del diseño.', episteme: 'hipotesis' },
  { a: 'D2', b: 'D10', signo: '0', resumen: 'El patrimonio resiste al clima en el horizonte 2036 salvo eventos extremos: cruce débil, se re-testea con la ventana de deshielo.', episteme: 'hipotesis' },
  { a: 'D2', b: 'D11', signo: '0', resumen: 'La formación territorial no modifica el régimen climático: cruce sin interacción fuerte documentada en v0.2.', episteme: 'hipotesis' },
  { a: 'D2', b: 'D12', signo: '+', resumen: 'El régimen define la matriz: la radiación sostiene el solar (Ullum), el ciclo hídrico la hidro de los embalses y los extremos tensionan la red.', episteme: 'hipotesis' },

  // ─── D3 Riesgo × resto ───
  { a: 'D3', b: 'D4', signo: '+', resumen: 'El riesgo moldea el asentamiento: franjas de alta montaña y piedemonte expuestas condicionan dónde se habita (ancla M-ALUVIÓN, cascada de referencia 1944).', episteme: 'hipotesis' },
  { a: 'D3', b: 'D5', signo: '-', resumen: 'Tensión estructural: la vigilancia del riesgo depende de informes de los propios megaproyectos (estado «vigilancia prestada»), el enclave mide el riesgo que genera.', episteme: 'evidenciado' },
  { a: 'D3', b: 'D6', signo: '+', resumen: 'Los eventos cortan corredores y las obras de mitigación son parte de la cartera vial: riesgo y conectividad comparten infraestructura crítica.', episteme: 'hipotesis' },
  { a: 'D3', b: 'D7', signo: '+', resumen: 'La vigilancia prestada vuelve privada la información del riesgo: la gobernanza de datos del diseño hereda esa dependencia (estado evidenciado de D3).', episteme: 'evidenciado' },
  { a: 'D3', b: 'D8', signo: '0', resumen: 'En v0.2 la práctica territorial no modifica la red de vigilancia: el relevamiento comunitario del riesgo queda como hipótesis del Laboratorio.', episteme: 'hipotesis' },
  { a: 'D3', b: 'D9', signo: '+', resumen: 'Un evento aluvional sin vigilancia es el camino directo a la crisis sanitaria climática del campo: el riesgo define el peor estado de salud (cascada 1944).', episteme: 'hipotesis' },
  { a: 'D3', b: 'D10', signo: '+', resumen: 'Los aluviones dañan el patrimonio construido y el paisaje de la memoria (ancla M-SUR, eventos de Sierra Chica documentados en el módulo).', episteme: 'hipotesis' },
  { a: 'D3', b: 'D11', signo: '0', resumen: 'La formación territorial no modifica la red de sensores en v0.2: cruce sin interacción fuerte documentada.', episteme: 'hipotesis' },
  { a: 'D3', b: 'D12', signo: '0', resumen: 'Sin interacción fuerte documentada entre la red de riesgo y la matriz energética en v0.2: el cruce se declara y se re-testea.', episteme: 'hipotesis' },

  // ─── D4 Demografía × resto ───
  { a: 'D4', b: 'D5', signo: '+', resumen: 'La economía define el mapa de población: enclave minero, agro en contracción y corredores redistribuyen el asentamiento (censo 2022, ancla M-ESTE).', episteme: 'hipotesis' },
  { a: 'D4', b: 'D6', signo: '+', resumen: 'Los corredores crean centralidades y reconfiguran el asentamiento: nuevas cabeceras sobre RN 40, RN 150 y el este (anclas M-RN150 y M-NORTE).', episteme: 'hipotesis' },
  { a: 'D4', b: 'D7', signo: '+', resumen: 'La dispersión con desiertos de servicios hace más necesaria la gobernanza federada de datos: donde el estado no llega, la plataforma es fuente de reserva.', episteme: 'hipotesis' },
  { a: 'D4', b: 'D8', signo: '+', resumen: 'La densidad facilita la práctica acreditada y la dispersión la dificulta: la participación del diseño opera por nodo (censo 2022 como línea base).', episteme: 'hipotesis' },
  { a: 'D4', b: 'D9', signo: '+', resumen: 'Los desiertos de servicios del este son brechas sanitarias directas: distancia, transporte y cobertura explican el acceso efectivo (ancla M-ESTE).', episteme: 'evidenciado' },
  { a: 'D4', b: 'D10', signo: '-', resumen: 'Tensión: la expansión sin institucionalidad erosiona paisaje y memoria (estado «patrimonio erosionado»), el crecimiento metropolitano presiona el casco histórico.', episteme: 'hipotesis' },
  { a: 'D4', b: 'D11', signo: '+', resumen: 'La escuela territorial llega donde hay asentamiento: la brecha formativa golpea primero a la dispersión del este (ancla licenciatura, cruce #448).', episteme: 'hipotesis' },
  { a: 'D4', b: 'D12', signo: '0', resumen: 'En v0.2 la demografía no modifica la matriz energética: el cruce se declara sin interacción fuerte documentada.', episteme: 'hipotesis' },

  // ─── D5 Economía × resto ───
  { a: 'D5', b: 'D6', signo: '+', resumen: 'Los corredores abren mercados y el bioceánico revaloriza el este agroalimentario: la economía productiva es la demanda que justifica la ruta (ancla M-RN150).', episteme: 'hipotesis' },
  { a: 'D5', b: 'D7', signo: '+', resumen: 'El enclave concentra información privada y el agro diversificado abre datos públicos: el modelo económico define qué datos existen (ancla M-CUENCA).', episteme: 'hipotesis' },
  { a: 'D5', b: 'D8', signo: '0', resumen: 'En v0.2 la práctica territorial no modifica el modelo productivo: cruce sin interacción fuerte documentada, se re-testea con la acreditación por nodo.', episteme: 'hipotesis' },
  { a: 'D5', b: 'D9', signo: '+', resumen: 'El trabajo del enclave y la contracción agro impactan los determinantes: ingreso, vivienda y entorno alimentario (estado «dual territorial» del campo).', episteme: 'hipotesis' },
  { a: 'D5', b: 'D10', signo: '+', resumen: 'Las indicaciones geográficas y el turismo patrimonial se refuerzan; la deriva extractiva erosiona el paisaje que la identidad necesita (estados «eco-dual» y «pat-motor»).', episteme: 'hipotesis' },
  { a: 'D5', b: 'D11', signo: '+', resumen: 'La formación sostiene las cadenas productivas y la minera absorbe talento: la brecha formativa se define contra la deriva (ancla licenciatura, cruce #448).', episteme: 'hipotesis' },
  { a: 'D5', b: 'D12', signo: '-', resumen: 'Tensión central del diseño: la demanda extractiva dicta la agenda energética con costo territorial interno, contra la transición diversificada (estados de D12).', episteme: 'hipotesis' },

  // ─── D6 Conectividad × resto ───
  { a: 'D6', b: 'D7', signo: '0', resumen: 'En v0.2 la conectividad física no modifica la gobernanza de datos: la federación es lógica, no logística. Cruce débil declarado.', episteme: 'hipotesis' },
  { a: 'D6', b: 'D8', signo: '+', resumen: 'La conectividad decide si el este y el oeste participan de la plataforma o quedan fuera del relevamiento (anclas M-ESTE y M-NORTE).', episteme: 'hipotesis' },
  { a: 'D6', b: 'D9', signo: '+', resumen: 'El corredor es acceso efectivo a salud: derivaciones, traslados y cobertura dependen de la ruta (estados «con-parciales» del campo).', episteme: 'hipotesis' },
  { a: 'D6', b: 'D10', signo: '+', resumen: 'El corredor trae flujo turístico y presión sobre el paisaje: la dualidad exige gestión (estado «pat-motor» con capacidad gestionada).', episteme: 'hipotesis' },
  { a: 'D6', b: 'D11', signo: '+', resumen: 'La conectividad lleva el campus y la cursada al interior: sin ruta no hay práctica territorial distribuida (ancla licenciatura, cruce #448).', episteme: 'hipotesis' },
  { a: 'D6', b: 'D12', signo: '+', resumen: 'La matriz energética sostiene el corredor: electrificación, logística y demanda de los tramos nuevos (anclas Ullum y biogás Chimbas, corpus DLUI-532).', episteme: 'hipotesis' },

  // ─── D7 Gobernanza × resto ───
  { a: 'D7', b: 'D8', signo: '+', resumen: 'Los datos comunitarios legítimos sostienen la práctica: sin gobernanza federada, la acreditación y el relevamiento pierden destino institucional (estados de D7 y D8).', episteme: 'hipotesis' },
  { a: 'D7', b: 'D9', signo: '+', resumen: 'Sin datos de determinantes no hay política de salud urbana: la gobernanza federada es condición del estado «determinantes en agenda».', episteme: 'hipotesis' },
  { a: 'D7', b: 'D10', signo: '+', resumen: 'El registro patrimonial federado contra el cerrado decide si el patrimonio es gestionable: la ficha con fuente y fecha es la herramienta del diseño.', episteme: 'hipotesis' },
  { a: 'D7', b: 'D11', signo: '+', resumen: 'La licenciatura forma a los relevadores que alimentan la gobernanza: los nutrientes educativo y de datos se sostienen mutuamente (ancla cruce #448).', episteme: 'hipotesis' },
  { a: 'D7', b: 'D12', signo: '-', resumen: 'Tensión: la agenda extractiva tiende a datos cerrados e intermitentes (estado «gob-cerrada»), la transición diversificada abre información pública.', episteme: 'hipotesis' },

  // ─── D8 Participación × resto ───
  { a: 'D8', b: 'D9', signo: '+', resumen: 'La práctica releva determinantes donde el estado no mide: el reporte ciudadano es el sensor sanitario del diseño (hipótesis del Laboratorio).', episteme: 'hipotesis' },
  { a: 'D8', b: 'D10', signo: '+', resumen: 'La comunidad custodia la memoria: el rol de custodio territorial existe en la plataforma y sostiene el estado «pat-motor» (rol verificable en la matriz de permisos A3).', episteme: 'evidenciado' },
  { a: 'D8', b: 'D11', signo: '+', resumen: 'La práctica acreditada es la práctica de campo de la licenciatura: acreditar práctica territorial alimenta el ecosistema formado (anclas OP-R2 #727 y LIC-R3 #452).', episteme: 'evidenciado' },
  { a: 'D8', b: 'D12', signo: '0', resumen: 'En v0.2 la participación no modifica la matriz energética: cruce sin interacción fuerte documentada.', episteme: 'hipotesis' },

  // ─── D9 Salud × resto ───
  { a: 'D9', b: 'D10', signo: '+', resumen: 'El entorno construido y el paisaje patrimonial son determinantes de bienestar: la calidad del espacio público une salud e identidad.', episteme: 'hipotesis' },
  { a: 'D9', b: 'D11', signo: '0', resumen: 'La formación sanitaria comunitaria no está en el diseño de la licenciatura v0.2: cruce sin interacción fuerte documentada (vacío de diseño, no un cero).', episteme: 'hipotesis' },
  { a: 'D9', b: 'D12', signo: '+', resumen: 'La energía condiciona salud: bombeo de agua segura, cadena de frío, calor urbano y costo energético del hábitat (anclas Ullum y biogás, corpus DLUI-532).', episteme: 'hipotesis' },

  // ─── D10 Patrimonio × resto ───
  { a: 'D10', b: 'D11', signo: '+', resumen: 'La gestión patrimonial necesita formación territorial: la licenciatura forma a quien releva, custodia y proyecta el patrimonio (anclas LIC-03/LIC-04 del catálogo).', episteme: 'hipotesis' },
  { a: 'D10', b: 'D12', signo: '0', resumen: 'En v0.2 la matriz energética no modifica el patrimonio salvo por emplazamientos de nueva infraestructura: cruce débil declarado.', episteme: 'hipotesis' },

  // ─── D11 × D12 (nutrientes entre sí) ───
  { a: 'D11', b: 'D12', signo: '0', resumen: 'Los dos nutrientes se cruzan débilmente en v0.2: la formación energética territorial no está en la malla declarada (vacío declarado del diseño, no un cero).', episteme: 'vacio_declarado' },
];

export const CANTIDAD_PARES_ESPERADA = 66; // C(12,2)

export const ROTULO_SIGNO: Record<SignoConsistencia, string> = {
  '+': 'se refuerzan',
  '0': 'sin interacción fuerte en v0.2',
  '-': 'tensión',
};

/** Par por claves, en cualquier orden (la matriz es simétrica de acceso). */
export function parPorClaves(a: string, b: string): ParConsistencia | null {
  return (
    MATRIZ_CONSISTENCIA.find(
      (p) => (p.a === a && p.b === b) || (p.a === b && p.b === a),
    ) ?? null
  );
}

/** Pares que involucran a una dimensión, en orden de la matriz. */
export function paresPorDimension(key: string): ParConsistencia[] {
  return MATRIZ_CONSISTENCIA.filter((p) => p.a === key || p.b === key);
}

/** Conteo por signo, para la lectura del panel (jamás un ranking: son conteos de documentación). */
export function resumenSignos(): Record<SignoConsistencia, number> {
  const res: Record<SignoConsistencia, number> = { '+': 0, '0': 0, '-': 0 };
  for (const p of MATRIZ_CONSISTENCIA) res[p.signo] += 1;
  return res;
}

/** Verificación estructural: cobertura completa de C(12,2) con a<b por orden del diseño. */
export function paresFaltantes(): string[] {
  const claves = DIMENSIONES.map((d) => d.key);
  const declarados = new Set(MATRIZ_CONSISTENCIA.map((p) => p.a + '|' + p.b));
  const faltan: string[] = [];
  for (let i = 0; i < claves.length; i++) {
    for (let j = i + 1; j < claves.length; j++) {
      const k = claves[i] + '|' + claves[j];
      if (!declarados.has(k)) faltan.push(k);
    }
  }
  return faltan;
}
