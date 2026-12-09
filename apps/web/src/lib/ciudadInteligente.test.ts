import { describe, expect, it } from 'vitest';
import {
  ALERTA_EQUIDAD_ACCESO,
  CASOS_INSPIRADORES_UCI,
  DIMENSIONES_UCI,
  ENFOQUES_TECNOLOGIA,
  FORMATO_USINA,
  PIE_FUENTE_MODULO,
  POSICION_TECNOLOGIA,
  PRECEDENTE_INSTITUCIONAL,
  RECOMENDACIONES_COMO_CRITERIOS,
  REGLAS_MUCI,
  SECTORES_ECOSISTEMA,
  SIN_INGESTA_DE_SERVIDOR,
  type EstadoEstructuraUci,
} from './ciudadInteligente';

// UCI-R1 (épica #829) — la lib es fuente única de verdad, sin servidor.
// R15: los vacíos se declaran (null ≠ 0). Anti-puntaje estructural.
// Decisión DH (Iteraciones 1-2): solo inspiración de diseño (patrón IICA):
// formulación propia, sin citas literales; las anclas argentinas (marco
// normativo y contexto histórico) quedan FUERA de la lib.

const PROPIOS_NOMBRES_PROHIBIDOS = [
  'CIPPEC',
  'AMBA',
  'Accenture',
  'Cisco',
  'Microsoft',
  'Telefónica',
  'Philips',
  'EDENOR',
  'Santander',
  'Londres',
  'Barcelona',
  'Ámsterdam',
  'Yokohama',
  'Bogotá',
  'Rosario',
  'Tigre',
  'Bucaramanga',
  'País Digital',
  'Conectar',
  'CUMEBAS',
  'CEAMSE',
  'ENMODO',
  'Riachuelo',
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
  DIMENSIONES_UCI,
  ENFOQUES_TECNOLOGIA,
  RECOMENDACIONES_COMO_CRITERIOS,
  CASOS_INSPIRADORES_UCI,
  SECTORES_ECOSISTEMA,
  FORMATO_USINA,
  REGLAS_MUCI,
] as const;

describe('UCI-R1 módulo M-UCI (épica #829)', () => {
  it('modelo completo: 5 dimensiones y 16 ejes', () => {
    expect(DIMENSIONES_UCI.length).toBe(5);
    const ejes = DIMENSIONES_UCI.flatMap((d) => d.ejes);
    expect(ejes.length).toBe(16);
  });

  it('claves de dimensiones y ejes únicas', () => {
    const clavesDim = DIMENSIONES_UCI.map((d) => d.clave);
    expect(new Set(clavesDim).size).toBe(clavesDim.length);
    const clavesEje = DIMENSIONES_UCI.flatMap((d) => d.ejes.map((e) => e.clave));
    expect(new Set(clavesEje).size).toBe(clavesEje.length);
  });

  it('REGLA_DECLARACION: toda estructura lleva estado válido', () => {
    const validos: EstadoEstructuraUci[] = ['referencia_teorica', 'sin_ingesta', 'unverified'];
    for (const estructura of ESTRUCTURAS) {
      for (const entrada of estructura) {
        expect(validos).toContain(
          (entrada as { estado: EstadoEstructuraUci }).estado,
        );
      }
    }
    expect(PRECEDENTE_INSTITUCIONAL.estado).toBe('unverified');
  });

  it('cada dimensión lleva definición de trabajo propia y no vacía', () => {
    for (const d of DIMENSIONES_UCI) {
      expect(d.definicionTrabajo.length).toBeGreaterThan(80);
      expect(d.nombre.length).toBeGreaterThan(3);
    }
  });

  it('gate de fuente: sin nombres propios de la obra ni años de contexto en la lib', () => {
    const textos = recolectarTextos(ESTRUCTURAS).concat([
      PIE_FUENTE_MODULO,
      SIN_INGESTA_DE_SERVIDOR,
      ALERTA_EQUIDAD_ACCESO,
      PRECEDENTE_INSTITUCIONAL.descripcion,
      PRECEDENTE_INSTITUCIONAL.nota,
    ]);
    const todo = textos.join('\n');
    for (const prohibido of PROPIOS_NOMBRES_PROHIBIDOS) {
      expect(todo).not.toContain(prohibido);
    }
    expect(todo).not.toMatch(/\b(19|20)\d{2}\b/);
  });

  it('anti-puntaje: ningún campo de puntaje, madurez, ranking ni score en las estructuras', () => {
    for (const estructura of ESTRUCTURAS) {
      for (const entrada of estructura) {
        for (const clave of Object.keys(entrada as Record<string, unknown>)) {
          expect(['puntaje', 'score', 'ranking', 'madurez', 'nivel_madurez']).not.toContain(clave);
        }
      }
    }
  });

  it('los indicadores candidatos nacen vacíos declarados: valor null, sin ingesta y compuerta DL-7', () => {
    const indicadores = DIMENSIONES_UCI.flatMap((d) => d.ejes.flatMap((e) => e.indicadores));
    expect(indicadores.length).toBeGreaterThanOrEqual(16);
    for (const i of indicadores) {
      expect(i.estado).toBe('sin_ingesta');
      expect(i.valor).toBeNull();
      expect(i.compuerta).toBe('DL-7');
    }
  });

  it('los 10 criterios rectores existen, con correlato de plataforma no vacío', () => {
    expect(RECOMENDACIONES_COMO_CRITERIOS.length).toBe(10);
    RECOMENDACIONES_COMO_CRITERIOS.forEach((c, i) => {
      expect(c.n).toBe(i + 1);
      expect(c.criterio.length).toBeGreaterThan(40);
      expect(c.correlato.length).toBeGreaterThan(15);
    });
  });

  it('posición de tecnología adoptada: medio, con la cautela crítica de la familia fin visible', () => {
    expect(POSICION_TECNOLOGIA).toBe('medio');
    const medio = ENFOQUES_TECNOLOGIA.find((e) => e.clave === 'medio');
    const fin = ENFOQUES_TECNOLOGIA.find((e) => e.clave === 'fin');
    expect(medio?.posicionPlataforma).toContain('solo como medio');
    expect(fin?.cautelaCritica).toContain('jamás la adopta');
    expect(ENFOQUES_TECNOLOGIA.length).toBe(3);
  });

  it('las 8 familias de casos declaran qué transfiere y qué no transfiere', () => {
    expect(CASOS_INSPIRADORES_UCI.length).toBe(8);
    for (const c of CASOS_INSPIRADORES_UCI) {
      expect(c.queTransfiere.length).toBeGreaterThan(30);
      expect(c.queNoTransfiere.length).toBeGreaterThan(20);
    }
  });

  it('las 9 reglas del módulo existen con texto, incluida la anti-vigilancia con ley', () => {
    expect(REGLAS_MUCI.length).toBe(9);
    const ids = REGLAS_MUCI.map((r) => r.id);
    expect(ids).toContain('REGLA_USO_FUENTE');
    expect(ids).toContain('REGLA_TECNOLOGIA_MEDIO');
    expect(ids).toContain('LIMITE_DE_ROL');
    expect(ids).toContain('ANTI_VIGILANCIA');
    for (const r of REGLAS_MUCI) {
      expect(r.texto.length).toBeGreaterThan(40);
    }
    const anti = REGLAS_MUCI.find((r) => r.id === 'ANTI_VIGILANCIA');
    expect(anti?.texto).toContain('25.326');
  });

  it('ecosistema: 6 sectores y 4 prácticas del formato usina, documentadas sin actores reales', () => {
    expect(SECTORES_ECOSISTEMA.length).toBe(6);
    expect(FORMATO_USINA.length).toBe(4);
    for (const s of SECTORES_ECOSISTEMA) {
      expect(s.rolEnFormato.length).toBeGreaterThan(20);
    }
    for (const f of FORMATO_USINA) {
      expect(f.traduccionPlataforma.length).toBeGreaterThan(20);
    }
    expect(PRECEDENTE_INSTITUCIONAL.nota).toContain('jamás lo avala');
  });

  it('la alerta de equidad de acceso es condición previa declarada del módulo', () => {
    expect(ALERTA_EQUIDAD_ACCESO).toContain('condición previa');
    expect(ALERTA_EQUIDAD_ACCESO).toContain('brechas');
  });
});
