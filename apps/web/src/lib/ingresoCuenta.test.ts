import { UsuarioRegistroSchema } from '@delocalsoy/contracts';
import { describe, expect, it } from 'vitest';
import {
  CLAVE_MINIMA,
  mensajeErrorIngreso,
  TEXTO_BOTON_INGRESAR,
  TEXTO_BOTON_VOLVER,
  TEXTO_CONSENTIMIENTO,
  TEXTO_LISTO,
  TEXTO_NOTA_CORREO,
  TITULO_INGRESO,
  validarIngreso,
  type DatosIngreso,
} from './ingresoCuenta';
import type { CodigoErrorSesion } from './sesion';

const OK: DatosIngreso = { modo: 'crear', correo: 'vecina@ejemplo.com', clave: 'clave-de-prueba', consentimiento: true };
const CODIGOS: Array<CodigoErrorSesion | 'desconocido'> = [
  'credenciales',
  'email_existente',
  'datos',
  'demasiados_intentos',
  'no_disponible',
  'desconocido',
];
const JERGA = /\b(jwt|token|api|http|endpoint|payload|backend|server|login|signup|error \d{3}|undefined|null)\b/i;

describe('validarIngreso', () => {
  it('acepta datos completos', () => {
    expect(validarIngreso(OK)).toBeNull();
    expect(validarIngreso({ ...OK, modo: 'entrar', consentimiento: false })).toBeNull();
  });
  it('pide correo y contraseña', () => {
    expect(validarIngreso({ ...OK, correo: '  ' })).not.toBeNull();
    expect(validarIngreso({ ...OK, clave: '' })).not.toBeNull();
  });
  it('rechaza un correo sin arroba', () => {
    expect(validarIngreso({ ...OK, correo: 'sinarroba' })).not.toBeNull();
    expect(validarIngreso({ ...OK, correo: '@x' })).not.toBeNull();
  });
  it('la contraseña corta se avisa antes de enviar, con el largo del contrato', () => {
    const corta = 'x'.repeat(CLAVE_MINIMA - 1);
    expect(validarIngreso({ ...OK, clave: corta })).toMatch(/al menos 8/);
    expect(validarIngreso({ ...OK, modo: 'entrar', clave: corta })).toBeNull(); // al entrar no se da pistas
    const cuenta = { email: 'vecina@ejemplo.com' };
    expect(UsuarioRegistroSchema.safeParse({ ...cuenta, password: corta }).success).toBe(false);
    expect(UsuarioRegistroSchema.safeParse({ ...cuenta, password: corta + 'x' }).success).toBe(true);
  });
  it('crear cuenta exige el consentimiento (ADR-027)', () => {
    expect(validarIngreso({ ...OK, consentimiento: false })).toMatch(/casilla/);
  });
  it('los mensajes no repiten lo escrito', () => {
    const m = validarIngreso({ ...OK, correo: 'secreto@x.com', clave: '', consentimiento: true }) ?? '';
    expect(m).not.toContain('secreto');
  });
});

describe('mensajeErrorIngreso', () => {
  it('cubre todos los códigos con texto de vecino y sin jerga', () => {
    for (const c of CODIGOS) {
      for (const modo of ['entrar', 'crear'] as const) {
        const t = mensajeErrorIngreso(c, modo);
        expect(t.length).toBeGreaterThan(10);
        expect(t).not.toMatch(JERGA);
      }
    }
  });
  it('al entrar no revela si el correo existe', () => {
    expect(mensajeErrorIngreso('credenciales', 'entrar')).not.toMatch(/existe|no está registrado/i);
  });
});

describe('textos visibles', () => {
  it('sin jerga ni inglés', () => {
    for (const t of [
      ...Object.values(TITULO_INGRESO),
      TEXTO_BOTON_INGRESAR,
      TEXTO_BOTON_VOLVER,
      TEXTO_CONSENTIMIENTO,
      TEXTO_LISTO,
      TEXTO_NOTA_CORREO,
    ]) {
      expect(t).not.toMatch(JERGA);
    }
  });
});


// Modo visitante (S3/D4 ratificado por la DH: el visitante SÍ puede escribir
// al comercio y dejar consultas; cuenta ligera AR1 con alias público y
// subnodo de tránsito declarado contra el vocabulario).
describe('ingresoCuenta — modo visitante (F1 + S3/D4 + AR1)', () => {
  const BASE_VIS: DatosIngreso = {
    modo: 'visitante',
    correo: 'visita@ejemplo.com',
    clave: 'una-clave-larga',
    consentimiento: true,
    alias: 'vecinoDePaso',
    subnodoTransito: 'sj_rawson_rawson',
  };

  it('tiene título propio', () => {
    expect(TITULO_INGRESO.visitante).toBe('Entrar como visitante');
  });

  it('datos completos pasan (null)', () => {
    expect(validarIngreso(BASE_VIS)).toBeNull();
  });

  it('alias corto no pasa', () => {
    expect(validarIngreso({ ...BASE_VIS, alias: 'ab' })).toContain('alias');
  });

  it('sin subnodo de tránsito no pasa', () => {
    expect(validarIngreso({ ...BASE_VIS, subnodoTransito: '' })).toContain('lugar');
  });

  it('sin consentimiento no pasa (ADR-027: jamás pre-marcado)', () => {
    expect(validarIngreso({ ...BASE_VIS, consentimiento: false })).toContain('casilla');
  });

  it('correo malformado no pasa', () => {
    expect(validarIngreso({ ...BASE_VIS, correo: 'visita@' })).toContain('correo');
  });

  it('correo vacío no pasa', () => {
    expect(validarIngreso({ ...BASE_VIS, correo: '' })).toContain('correo y elegí');
  });
});
