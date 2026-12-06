import { describe, expect, it } from 'vitest';
import {
  AMBITOS_PRACTICA,
  CAMPOS_DIRECTORIO_PLATAFORMA,
  CLAUSULAS_REGLA_DIRECTORIO,
  DEFINICIONES,
  DIRECTORIO_PLATAFORMAS_TERRITORIO,
  FACTORES_EXITO_PLATAFORMA_PUBLICA,
  LIMITE_DE_ROL,
  MATRIZ_SECTOR_MODULO,
  MODELOS_INGRESOS,
  PIE_FUENTE_MODULO,
  REGLA_DECLARACION,
  REGLAS_PLAT,
  ROLES_ADMINISTRACION_LOCAL,
  TERMINO_PARAGUAS,
  TERCEROS_LUGARES,
  TIPOS_PROPOSITO_PLATAFORMA,
  TIPOS_RELACION,
  TIPOS_TRANSACCION,
  USO_AMATEUR_O_PROFESIONAL,
  type EstadoEstructuraPlat,
} from './plataformas';
import * as plataformaMod from './plataformas';

// PLAT-R1 (épica #817) — la lib es fuente única de verdad, sin servidor.
// R15: los vacíos se declaran (null ≠ 0). Anti-ranking estructural: sin
// orden, puntaje ni comparación en ningún campo. Decisión DH: solo
// inspiración de diseño (patrón IICA): formulación propia, sin citas
// literales; las anclas del catálogo argentino quedan FUERA de la lib.

describe('PLAT-R1 módulo M-PLAT (épica #817)', () => {
  it('estructuras completas: 4 definiciones, 5 propósitos, 4 relaciones, 6 transacciones, 9 modelos', () => {
    expect(DEFINICIONES.length).toBe(4);
    expect(TIPOS_PROPOSITO_PLATAFORMA.length).toBe(5);
    expect(TIPOS_RELACION.length).toBe(4);
    expect(TIPOS_TRANSACCION.length).toBe(6);
    expect(MODELOS_INGRESOS.length).toBe(9);
  });

  it('los 5 propósitos cubren el fenómeno, cada uno con correlato de Bloque 9', () => {
    const claves = TIPOS_PROPOSITO_PLATAFORMA.map((p) => p.clave);
    expect(claves).toEqual([
      'lucro',
      'empresa_social',
      'sin_animo_lucro',
      'comunidad',
      'sector_publico',
    ]);
    for (const p of TIPOS_PROPOSITO_PLATAFORMA) {
      expect(p.correlato.length).toBeGreaterThan(20);
      expect(p.correlato_bloque9.length).toBeGreaterThan(3);
    }
  });

  it('compartir gastos e intercambio declaran que no son lucrativos; venta, alquiler y contratación sí', () => {
    const porClave = new Map(TIPOS_TRANSACCION.map((t) => [t.clave, t]));
    expect(porClave.get('venta')?.lucrativa).toBe(true);
    expect(porClave.get('alquiler')?.lucrativa).toBe(true);
    expect(porClave.get('contratacion')?.lucrativa).toBe(true);
    expect(porClave.get('compartir_gastos')?.lucrativa).toBe(false);
    expect(porClave.get('intercambio')?.lucrativa).toBe(false);
    expect(porClave.get('donacion')?.lucrativa).toBe(false);
  });

  it('la monetización de datos lleva advertencia incompatible con plataforma pública', () => {
    const ventaDatos = MODELOS_INGRESOS.find((m) => m.clave === 'venta_datos');
    expect(ventaDatos).toBeDefined();
    expect(ventaDatos?.advertencia).toContain('jamás se monetizan');
    expect(ventaDatos?.advertencia).toContain('25.326');
  });

  it('la confianza entre usuarios jamás se construye con reputación cruzada ni puntajes (anti-ranking)', () => {
    const confianza = FACTORES_EXITO_PLATAFORMA_PUBLICA.find((f) => f.clave === 'confianza_usuarios');
    expect(confianza).toBeDefined();
    expect(confianza?.reformulacion).toContain('Jamás mediante valoraciones cruzadas');
    expect(FACTORES_EXITO_PLATAFORMA_PUBLICA.length).toBe(5);
    for (const f of FACTORES_EXITO_PLATAFORMA_PUBLICA) {
      expect(f.correlato.length).toBeGreaterThan(10);
    }
  });

  it('los 4 roles de la administración local llevan correlato estructural y límite no vacío', () => {
    expect(ROLES_ADMINISTRACION_LOCAL.length).toBe(4);
    for (const r of ROLES_ADMINISTRACION_LOCAL) {
      expect(r.correlato_estructuras.length).toBeGreaterThan(10);
      expect(r.limite.length).toBeGreaterThan(10);
    }
  });

  it('los 4 ámbitos de práctica: gobierno compartido anclado a lo ya construido; finanzas con límite', () => {
    expect(AMBITOS_PRACTICA.length).toBe(4);
    const gobierno = AMBITOS_PRACTICA.find((a) => a.clave === 'gobierno_compartido');
    expect(gobierno?.correlato_plataforma).toContain('Ya construido en el núcleo');
    const finanzas = AMBITOS_PRACTICA.find((a) => a.clave === 'finanzas_participativas');
    expect(finanzas?.limite).toContain('jamás emite');
  });

  it('terceros lugares y directorio nacen vacíos declarados con compuerta y regla', () => {
    expect(TERCEROS_LUGARES.registro.length).toBe(0);
    expect(TERCEROS_LUGARES.regla).toContain('no es un cero');
    expect(DIRECTORIO_PLATAFORMAS_TERRITORIO.registro.length).toBe(0);
    expect(DIRECTORIO_PLATAFORMAS_TERRITORIO.regla).toContain('Distinguido no es habilitado');
    expect(DIRECTORIO_PLATAFORMAS_TERRITORIO.campos_futuros.length).toBe(8);
  });

  it('REGLA_DECLARACION: toda entrada lleva estado válido y la matriz de sectores declara su estado', () => {
    const validos: EstadoEstructuraPlat[] = ['referencia_teorica', 'sin_ingesta'];
    const estructuras = [
      DEFINICIONES,
      TIPOS_PROPOSITO_PLATAFORMA,
      TIPOS_RELACION,
      USO_AMATEUR_O_PROFESIONAL,
      TIPOS_TRANSACCION,
      MODELOS_INGRESOS,
      FACTORES_EXITO_PLATAFORMA_PUBLICA,
      ROLES_ADMINISTRACION_LOCAL,
      AMBITOS_PRACTICA,
    ] as const;
    for (const estructura of estructuras) {
      for (const entrada of estructura) {
        expect(validos).toContain((entrada as { estado: EstadoEstructuraPlat }).estado);
      }
    }
    expect(REGLA_DECLARACION).toContain('null ≠ 0');
    expect(MATRIZ_SECTOR_MODULO.length).toBe(8);
    for (const fila of MATRIZ_SECTOR_MODULO) {
      expect(['existente', 'vacio_declarado']).toContain(fila.estado_sector);
      expect(fila.nota.length).toBeGreaterThan(10);
    }
  });

  it('PLAT-R2: el esquema del directorio declara 8 campos con regla de carga', () => {
    expect(CAMPOS_DIRECTORIO_PLATAFORMA.length).toBe(8);
    for (const c of CAMPOS_DIRECTORIO_PLATAFORMA) {
      expect(c.regla.length).toBeGreaterThan(20);
      expect(c.estado).toBe('sin_ingesta');
    }
    const campos = CAMPOS_DIRECTORIO_PLATAFORMA.map((c) => c.campo);
    expect(campos).toEqual([
      'nombre',
      'proposito',
      'ambito',
      'relacion',
      'transacciones',
      'modelo_de_ingresos',
      'fuente_declarada',
      'estado',
    ]);
  });

  it('PLAT-R2: la regla del directorio tiene sus 5 cláusulas operativas', () => {
    expect(CLAUSULAS_REGLA_DIRECTORIO.length).toBe(5);
    expect(CLAUSULAS_REGLA_DIRECTORIO.some((c) => c.includes('DL-7'))).toBe(true);
    expect(CLAUSULAS_REGLA_DIRECTORIO.some((c) => c.includes('Distinguido no es habilitado'))).toBe(true);
    expect(CLAUSULAS_REGLA_DIRECTORIO.some((c) => c.includes('datos personales'))).toBe(true);
    expect(CLAUSULAS_REGLA_DIRECTORIO.some((c) => c.includes('cautela temporal'))).toBe(true);
    expect(DIRECTORIO_PLATAFORMAS_TERRITORIO.registro.length).toBe(0);
  });

  it('las anclas del catálogo argentino NO viven en la lib (decisión DH) y las 9 reglas están', () => {
    const plat = plataformaMod as Record<string, unknown>;
    expect(plat['ANCLAS_AR']).toBeUndefined();
    expect(REGLAS_PLAT.length).toBe(9);
    expect(TERMINO_PARAGUAS).toContain('Economía de plataformas');
    expect(LIMITE_DE_ROL).toContain('no es marketplace');
    expect(PIE_FUENTE_MODULO).toContain('épica #817');
  });
});
