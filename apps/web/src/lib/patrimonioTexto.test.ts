// Slice 3b del rediseño del territorio — «Ficha de lugar» en lenguaje de vecino.
// Prueba pura (sin DOM): textos sin jerga (OP-R1, épica #724), ausencia dicha
// sin inventar (R15), salida ante cada fallo (R5) y nada que identifique a
// quien opina (Ley 25.326).

import { describe, expect, it } from 'vitest';
import * as T from './patrimonioTexto';

const PROHIBIDAS = [
  'HITUB', 'PostGIS', 'SHA-256', 'Ed25519', 'CORE-0', 'Track A', 'Sincronizar núcleo',
  'ADR', 'R15', 'R5', 'DL-', 'VIG-', 'HTTP', 'null', 'hash', 'append', '401', '400', 'API', 'plataforma rechazó',
  'geometría', 'checklist', 'bandeja', 'URL',
];

function textosVisibles(): string[] {
  const fijos = Object.values(T).filter((v): v is string => typeof v === 'string');
  const tipos = ['inmueble', 'infraestructura', 'servicio', 'patrimonio', 'local', 'prestador', 'experiencia', 'observacion', 'otro', 'xyz'].map(T.etiquetaTipoLugar);
  const prot = ['nacional_decreto', 'nacional_ley', 'provincial_ley', 'municipal', 'sin_declaratoria', 'xyz'].map(T.etiquetaProteccion);
  const rel = ['sin_relevamiento', 'relevado_restringido', 'xyz'].map(T.etiquetaRelevamiento);
  const evid = ['community_input', 'survey', 'platform_data', 'field_observation', 'institutional_document', 'news_source', 'statistical_source', 'xyz'].map(T.etiquetaEvidencia);
  return [
    ...fijos, ...tipos, ...prot, ...rel, ...evid,
    T.textoConservacion(null), T.textoConservacion('  '), T.textoAutorizaciones(1, 0), T.textoAutorizaciones(0, 3),
    T.textoMarcados([]), T.textoMarcados(['Grietas', 'Muros']), T.textoLugaresDelNodo(0), T.textoLugaresDelNodo(1), T.textoLugaresDelNodo(4),
  ];
}

describe('Ficha de lugar — lenguaje de vecino (OP-R1)', () => {
  it('ningún texto visible contiene jerga de ingeniería ni siglas', () => {
    for (const texto of textosVisibles()) {
      for (const prohibida of PROHIBIDAS) {
        expect(texto.includes(prohibida), 'jerga "' + prohibida + '" en: ' + texto).toBe(false);
      }
    }
  });

  it('un código desconocido nunca se muestra crudo', () => {
    expect(T.etiquetaTipoLugar('codigo_raro')).toBe('Tipo sin clasificar');
    expect(T.etiquetaProteccion('codigo_raro')).toBe('Protección sin clasificar');
    expect(T.etiquetaRelevamiento('codigo_raro')).not.toContain('codigo_raro');
    expect(T.etiquetaEvidencia('codigo_raro')).toBe('Evidencia de otro tipo');
  });
});

describe('Ficha de lugar — ausencia declarada (R15)', () => {
  it('sin informe técnico la conservación dice «sin dato», no inventa un estado', () => {
    expect(T.textoConservacion(null)).toContain('sin dato');
    expect(T.textoConservacion('')).toContain('sin dato');
    expect(T.textoConservacion(' regular ')).toBe('Estado de conservación según la fuente: regular');
  });

  it('sin declaratoria no se dice «sin valor»', () => {
    expect(T.etiquetaProteccion('sin_declaratoria')).toContain('no significa que el lugar no tenga valor');
  });

  it('el punto de acceso solo aparece si están las dos coordenadas', () => {
    expect(T.textoPuntoAcceso(null, -68.5)).toBeNull();
    expect(T.textoPuntoAcceso(-31.5, null)).toBeNull();
    expect(T.textoPuntoAcceso(-31.5375, -68.5364)).toBe('Punto público de acceso (latitud, longitud): -31.53750, -68.53640');
  });

  it('las autorizaciones concuerdan en singular y plural y no repiten la nota del servidor', () => {
    expect(T.textoAutorizaciones(1, 1)).toBe('Autorizaciones de quien custodia el lugar: 1 vigente y 1 revocada.');
    expect(T.textoAutorizaciones(0, 2)).toContain('0 vigentes y 2 revocadas');
  });

  it('la lista vacía se dice y la cantidad concuerda', () => {
    expect(T.textoLugaresDelNodo(0)).toBe(T.MENSAJE_LUGARES_VACIO);
    expect(T.textoLugaresDelNodo(1)).toBe('1 lugar aprobado en este nodo.');
    expect(T.textoLugaresDelNodo(3)).toBe('3 lugares aprobados en este nodo.');
  });
});

describe('Ficha de lugar — testimonios (Ley 25.326, R15)', () => {
  it('no marcar nada no se presenta como «sano»', () => {
    expect(T.textoMarcados([])).toContain('no quiere decir que el lugar esté sano');
    expect(T.textoMarcados(['Grietas', 'Muros'])).toBe('Marcó: grietas, muros.');
  });

  it('el autor no se identifica ni con hash ni con nombre', () => {
    expect(T.TEXTO_AUTOR_TESTIMONIO).toContain('no mostramos su nombre');
    expect(T.TEXTO_AYUDA_TESTIMONIO).toContain('nunca de personas');
  });

  it('cada error de envío ofrece salida: lo escrito sigue ahí o se dice qué hacer', () => {
    for (const e of [T.ERROR_SIN_SESION, T.ERROR_SESION_VENCIDA, T.ERROR_DATOS_PERSONALES, T.ERROR_ENVIO, T.ERROR_ENVIO_RED]) {
      expect(e).toContain('sigue acá');
    }
    expect(T.ERROR_FECHA_FUTURA.length).toBeGreaterThan(10);
    expect(T.ERROR_EVIDENCIA_CORTA).toContain('3 letras');
  });
});
