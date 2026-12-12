import { describe, expect, it } from 'vitest';
import {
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

const OK: DatosIngreso = { modo: 'crear', correo: 'vecina@ejemplo.com', clave: 'x', consentimiento: true };
const CODIGOS: Array<CodigoErrorSesion | 'desconocido'> = [
  'credenciales',
  'email_existente',
  'datos',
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
