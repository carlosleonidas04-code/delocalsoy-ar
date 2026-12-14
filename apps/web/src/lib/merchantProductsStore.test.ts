import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  MAX_PRODUCTOS_LOCALES,
  loadMerchantProducts,
  saveMerchantProduct,
  scopeDeCuenta,
} from './merchantProductsStore';

function jwt(sub: string): string {
  const b64 = (o: object) => btoa(JSON.stringify(o)).replace(/=+$/, '');
  return `${b64({ alg: 'none' })}.${b64({ sub })}.firma`;
}

const borrador = (nombre: string) => ({
  comercioId: 'c1',
  comercioNombre: 'Almacén',
  nodoKey: 'capital',
  nombre,
  categoria: 'Almacén y alimentos' as const,
  condicion: 'nuevo' as const,
  estadoPublicacion: 'borrador' as const,
  precioOpcionalArs: null,
  precioPromocionalArs: null,
  unidadVenta: 'unidad' as const,
  stockCantidad: 1,
  stockUmbralBajo: 0,
  disponibilidadEstado: 'disponible' as const,
  variantes: [],
  retiroEnLocal: true,
  envioBarrial: false,
  costoEnvioOpcionalArs: null,
  especificaciones: [],
  temporadaMeses: [],
  fotos: [],
});

class AlmacenFalso {
  datos = new Map<string, string>();
  falla = false;
  getItem(k: string) {
    return this.datos.get(k) ?? null;
  }
  setItem(k: string, v: string) {
    if (this.falla) throw new Error('QuotaExceededError');
    this.datos.set(k, v);
  }
  clear() {
    this.datos.clear();
    this.falla = false;
  }
}
const almacen = new AlmacenFalso();
vi.stubGlobal('window', { localStorage: almacen });
vi.stubGlobal('fetch', () => Promise.reject(new Error('sin red')));

describe('Almacén local de productos — separación por cuenta y errores visibles (H9)', () => {
  beforeEach(() => {
    almacen.clear();
  });

  it('deriva el espacio de la cuenta del token sin guardar el token', () => {
    expect(scopeDeCuenta(null)).toBe('anon');
    expect(scopeDeCuenta('basura')).toBe('anon');
    expect(scopeDeCuenta(jwt('abc-123'))).toBe('u-abc-123');
  });

  it('un borrador de una cuenta no aparece en otra', async () => {
    const r = await saveMerchantProduct(borrador('Pan casero'), null);
    expect(r.ok).toBe(true);
    const otra = await loadMerchantProducts(null);
    expect(otra.items).toHaveLength(1);
    // Con sesión, la lectura de red falla en jsdom y cae al espacio de ESA cuenta
    const conSesion = await loadMerchantProducts(jwt('u1'));
    expect(conSesion.items).toHaveLength(0);
  });

  it('avisa en vez de recortar al llegar al tope', async () => {
    const llave = `delocalsoy_merchant_products_v2:anon`;
    const lleno = Array.from({ length: MAX_PRODUCTOS_LOCALES }, (_, i) => ({
      ...borrador(`Producto ${i}`),
      id: `p-${i}`,
      syncMode: 'local_device',
      createdAtMs: i,
      updatedAtMs: i,
    }));
    almacen.setItem(llave, JSON.stringify(lleno));
    const r = await saveMerchantProduct(borrador('Uno más'), null);
    expect(r.ok).toBe(false);
    expect(r.mensaje).toContain('máximo');
    expect(JSON.parse(almacen.getItem(llave)!)).toHaveLength(MAX_PRODUCTOS_LOCALES);
  });

  it('avisa si el navegador no puede guardar', async () => {
    almacen.falla = true;
    const r = await saveMerchantProduct(borrador('Sin lugar'), null);
    expect(r.ok).toBe(false);
    expect(r.mensaje).toContain('No se pudo guardar');
  });
});
