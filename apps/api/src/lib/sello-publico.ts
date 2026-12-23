// Lo que el libro público de sellos muestra de cada payload (ADR-027, Ley
// 25.326). El sello guarda quién hizo cada cosa con un seudónimo que es siempre
// el mismo para la misma persona: publicado, permitía juntar sus reportes con el
// barrio que declaró y con sus horarios de ingreso. Acá se quita al responder;
// la base conserva el sello entero y su hash (ADR-032).
//
// Se mira el valor y no solo el nombre del campo, porque el mismo seudónimo se
// guarda con más de veinte nombres (created_by_hash, reportante_hash,
// custodio_hash…) y un sello nuevo puede traer otro. seudonimo() de nucleo/ son
// 32 cifras hexadecimales; los hashes de contenido son 64 y se siguen viendo.
const RE_SEUDONIMO = /^[0-9a-f]{32}$/;
// El id interno no tiene una forma propia: de él sale el seudónimo.
const CAMPOS_DE_PERSONA = new Set(['usuario_id', 'user_id', 'created_by', 'titular', 'titular_id']);

function limpiar(valor: unknown, ruta: string, ocultos: Set<string>): unknown {
  if (Array.isArray(valor)) {
    return valor
      .filter((v) => {
        const oculto = typeof v === 'string' && RE_SEUDONIMO.test(v);
        if (oculto) ocultos.add(ruta);
        return !oculto;
      })
      .map((v) => limpiar(v, ruta, ocultos));
  }
  if (valor === null || typeof valor !== 'object') return valor;
  const salida: Record<string, unknown> = {};
  for (const [campo, v] of Object.entries(valor)) {
    const rutaCampo = ruta === '' ? campo : ruta + '.' + campo;
    if (CAMPOS_DE_PERSONA.has(campo) || RE_SEUDONIMO.test(campo) || (typeof v === 'string' && RE_SEUDONIMO.test(v))) {
      ocultos.add(RE_SEUDONIMO.test(campo) ? ruta : rutaCampo);
      continue;
    }
    salida[campo] = limpiar(v, rutaCampo, ocultos);
  }
  return salida;
}

/** Payload sin datos que identifiquen a una persona, y qué campos se quitaron. */
export function payloadPublico(payload: unknown): { payload: unknown; campos_ocultos: string[] } {
  const ocultos = new Set<string>();
  return { payload: limpiar(payload, '', ocultos), campos_ocultos: [...ocultos] };
}
