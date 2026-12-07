import { describe, expect, it } from 'vitest';
import {
  CICLO_PEDIDO,
  EMBUDO_VITRINA,
  ELEMENTOS_VITRINA,
  FORMAS_ENTREGA,
  FORMAS_PAGO,
  MICROCONVERSIONES_VITRINA,
  MOTIVOS_DESCONFIANZA,
  NIVELES_INTEGRACION_SURTIDO,
  PIE_FUENTE_MODULO,
  PILARES_VITRINA,
  REGLAS_CATALOGO,
  REGLAS_MMV,
  SENALES_CONFIANZA,
  SIN_INGESTA_DE_SERVIDOR,
  TIPOS_CANAL_VENTA,
  TIPOS_MARKETPLACE,
  type EstadoEstructuraMv,
} from './marketplaceVitrina';

// MV-R1 (épica #842) — la lib es fuente única de verdad, sin servidor.
// R15: los vacíos se declaran (null ≠ 0). Anti-ranking estructural.
// Decisión DH (Iteraciones 1-2): solo inspiración de diseño (patrón IICA):
// formulación propia, sin citas literales; las anclas argentinas quedan
// FUERA de la lib.

const PROPIOS_NOMBRES_PROHIBIDOS = [
  'adigital',
  'red.es',
  'Shopify',
  'Magento',
  'PrestaShop',
  'OpenCart',
  'Zen Cart',
  'PayPal',
  'eBay',
  'Amazon',
  'Google',
  'Alipay',
  'Nielsen',
  'Forrester',
  'Gartner',
  'ONTSI',
  'Confianza',
  'Autocontrol',
  'LSSI',
  'LOPD',
  'PCI DSS',
  'TPV',
  'dropshipment',
];

function recolectarTextos(valor: unknown): string[] {
  if (typeof valor === 'string') return [valor];
  if (Array.isArray(valor)) return valor.flatMap(recolectarTextos);
  if (valor && typeof valor === 'object') {
    return Object.values(valor).flatMap(recolectarTextos);
  }
  return [];
}

const ESTRUCTURAS = [
  PILARES_VITRINA,
  ELEMENTOS_VITRINA,
  REGLAS_CATALOGO,
  TIPOS_CANAL_VENTA,
  TIPOS_MARKETPLACE,
  NIVELES_INTEGRACION_SURTIDO,
  CICLO_PEDIDO,
  FORMAS_PAGO,
  FORMAS_ENTREGA,
  EMBUDO_VITRINA,
  MICROCONVERSIONES_VITRINA,
  SENALES_CONFIANZA,
  MOTIVOS_DESCONFIANZA,
  REGLAS_MMV,
] as const;

const ESTADOS_VALIDOS: EstadoEstructuraMv[] = [
  'referencia_teorica',
  'sin_ingesta',
  'unverified',
];

describe('MV-R1 módulo M-MV (épica #842)', () => {
  it('estructura íntegra: 12 grupos conceptuales + 9 reglas', () => {
    expect(PILARES_VITRINA.length).toBe(3);
    expect(ELEMENTOS_VITRINA.length).toBe(8);
    expect(REGLAS_CATALOGO.length).toBe(5);
    expect(TIPOS_CANAL_VENTA.length).toBe(5);
    expect(TIPOS_MARKETPLACE.length).toBe(4);
    expect(NIVELES_INTEGRACION_SURTIDO.length).toBe(3);
    expect(CICLO_PEDIDO.length).toBe(7);
    expect(FORMAS_PAGO.length).toBe(4);
    expect(FORMAS_ENTREGA.length).toBe(5);
    expect(EMBUDO_VITRINA.length).toBe(4);
    expect(MICROCONVERSIONES_VITRINA.length).toBe(4);
    expect(SENALES_CONFIANZA.length).toBe(5);
    expect(MOTIVOS_DESCONFIANZA.length).toBe(5);
    expect(REGLAS_MMV.length).toBe(9);
  });

  it('gate de fuente: sin nombres propios de la obra ni años de contexto en la lib', () => {
    const todo = recolectarTextos(ESTRUCTURAS)
      .concat([PIE_FUENTE_MODULO, SIN_INGESTA_DE_SERVIDOR])
      .join('\n');
    for (const prohibido of PROPIOS_NOMBRES_PROHIBIDOS) {
      expect(todo).not.toContain(prohibido);
    }
    expect(todo).not.toMatch(/\b(19|20)\d{2}\b/);
  });

  it('REGLA_DECLARACION: toda estructura lleva estado válido', () => {
    for (const estructura of ESTRUCTURAS) {
      for (const entrada of estructura) {
        expect(ESTADOS_VALIDOS).toContain(
          (entrada as { estado: EstadoEstructuraMv }).estado,
        );
      }
    }
  });

  it('anti-ranking: ninguna clave de puntaje, score, ranking ni reputación', () => {
    const clavesProhibidas = [
      'puntaje',
      'score',
      'ranking',
      'reputacion',
      'comision',
      'valoracion',
    ];
    for (const estructura of ESTRUCTURAS) {
      for (const entrada of estructura) {
        for (const clave of Object.keys(entrada as unknown as Record<string, unknown>)) {
          expect(clavesProhibidas).not.toContain(clave);
        }
      }
    }
  });

  it('REGLA_DISPONIBILIDAD_HONESTA: los datos de territorio y embudo nacen vacíos declarados', () => {
    for (const canal of TIPOS_CANAL_VENTA) {
      expect(canal.ocupacionTerritorial).toBeNull();
      expect(canal.estado).toBe('sin_ingesta');
    }
    for (const micro of MICROCONVERSIONES_VITRINA) {
      expect(micro.estado).toBe('sin_ingesta');
    }
    for (const paso of EMBUDO_VITRINA) {
      expect(paso.estado).toBe('sin_ingesta');
    }
  });

  it('REGLA_ESTADOS_DERIVADOS: cada estado del ciclo declara su sello de origen', () => {
    const claves = CICLO_PEDIDO.map((e) => e.clave);
    expect(new Set(claves).size).toBe(claves.length);
    for (const e of CICLO_PEDIDO) {
      expect(e.selloOrigen.length).toBeGreaterThan(10);
      expect(e.selloOrigen).toMatch(/sello/);
    }
  });

  it('REGLA_SIN_TRANSACCION: las formas de pago son tipologías, jamás operativa', () => {
    const todo = recolectarTextos(FORMAS_PAGO).join('\n');
    for (const prohibido of [
      'cobraremos',
      'vendemos',
      'procesamos el pago',
      'gestionamos el envío',
    ]) {
      expect(todo.toLowerCase()).not.toContain(prohibido);
    }
    for (const f of FORMAS_PAGO) {
      expect(f.riesgo.length).toBeGreaterThan(10);
    }
  });

  it('anti-patrón de marketplace declarado con límite de rol explícito', () => {
    const anti = TIPOS_MARKETPLACE.find((t) => t.clave === 'no_es_marketplace');
    expect(anti).toBeDefined();
    expect(anti?.limite).toContain('LIMITE_DE_ROL');
    expect(anti?.limite).toContain('no cobra comisión');
  });

  it('REGLA_EMBUDO_SIN_PUNTAJE: sin índice compuesto ni comparación entre nodos', () => {
    const todo = recolectarTextos(EMBUDO_VITRINA)
      .concat(recolectarTextos(MICROCONVERSIONES_VITRINA))
      .join('\n');
    expect(todo.toLowerCase()).not.toContain('índice');
    expect(todo.toLowerCase()).not.toContain('comparar nodos');
  });

  it('señales de confianza: distinguido no es habilitado y el módulo declara su fuente', () => {
    const aval = SENALES_CONFIANZA.find((s) => s.clave === 'aval');
    expect(aval?.correlato).toContain('distinguido no es habilitado');
    expect(PIE_FUENTE_MODULO).toContain('inspiración de diseño');
    expect(SIN_INGESTA_DE_SERVIDOR).toContain('El vacío no es un cero');
  });
});
