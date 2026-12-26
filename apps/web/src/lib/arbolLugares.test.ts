/** WP-2.16: los tres niveles y el buscador (ficha §7 del destrabe de pantallas). */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { LUGARES_A_LA_VISTA, agrupar, buscar, buscarPorSlug, contenidoDe, lugaresDeZona, tituloSueltos } from './arbolLugares';
import { DEPARTAMENTOS } from './departamentos';
import { hashDeLugar, tramosDe } from './lugarElegido';
import { NODO_CANONICO_SLUG } from './nodoSlugs';
import { SUBNODOS_NAV_CATALOG } from './nodosSubnodosCatalog';
import { BARRIOS_REPETIDOS } from './nodosSubnodosRepetidos';
import { resolverRuta } from '../rutas';

const nombres = (lista: readonly { nombre: string }[]) => lista.map((l) => l.nombre);

describe('la lista', () => {
  it('muestra 1.428 de los 1.443 lugares: quince barrios están repetidos', () => {
    expect(LUGARES_A_LA_VISTA).toHaveLength(1428);
    expect(new Set(LUGARES_A_LA_VISTA.map((l) => l.clave)).size).toBe(1428);
  });

  it('por los tres niveles se llega a todos, una sola vez', () => {
    const alcanzados = DEPARTAMENTOS.flatMap((d) => {
      const { zonas, sueltos } = contenidoDe(d.clave);
      return [...zonas, ...sueltos, ...zonas.flatMap((z) => lugaresDeZona(z))];
    });
    expect(alcanzados.map((l) => l.clave).sort()).toEqual(LUGARES_A_LA_VISTA.map((l) => l.clave).sort());
  });

  it('todas las direcciones que ya existían siguen abriendo un lugar', () => {
    const departamentoDe = Object.fromEntries(Object.entries(NODO_CANONICO_SLUG).map(([slug, id]) => [id, slug]));
    const rotas = SUBNODOS_NAV_CATALOG.filter((s) => buscarPorSlug(departamentoDe[s.nodoId], s.slug) === null);
    expect(rotas.map((s) => s.id)).toEqual([]);
  });

  it('cada lugar tiene su propia dirección, y la tabla de rutas la reconoce', () => {
    for (const l of LUGARES_A_LA_VISTA) {
      expect(buscarPorSlug(l.departamento, l.slug)?.clave).toBe(l.clave);
      expect(resolverRuta(hashDeLugar(l.departamento, l.slug))?.parametros).toEqual({ nodo: l.departamento, sub: l.slug });
    }
  });

  it('los quince pares repetidos de la auditoría abren el que quedó', () => {
    const doc = readFileSync(new URL('../../../../docs/AI_STUDIO_AUDITORIA_BARRIOS_DUPLICADOS_Y_CASCADA.md', import.meta.url), 'utf8');
    const pares = [...doc.matchAll(/^\|[^|]+\| `(sj_\w+)` \| `(sj_\w+)` \|$/gm)];
    expect(pares).toHaveLength(15);
    const aLaVista = new Set(LUGARES_A_LA_VISTA.map((l) => l.clave));
    for (const [, repetido, queda] of pares) {
      expect(aLaVista.has(repetido), repetido).toBe(false);
      expect(aLaVista.has(queda), queda).toBe(true);
      const web = BARRIOS_REPETIDOS.find((s) => s.id === repetido)!;
      expect(web.quedaEn).toBe(queda);
      const departamento = LUGARES_A_LA_VISTA.find((l) => l.clave === queda)!.departamento;
      expect(buscarPorSlug(departamento, web.slug)?.clave).toBe(queda);
    }
  });
});

describe('los niveles', () => {
  it('distritos y localidades de la A a la Z, con su tipo', () => {
    expect(nombres(contenidoDe('capital').zonas)).toEqual(['Centro', 'Concepción', 'Desamparados', 'Trinidad']);
    expect(new Set(contenidoDe('caucete').zonas.map((z) => z.tipo))).toEqual(new Set(['distrito', 'localidad']));
  });

  it('si el que lo contiene es un paraje, sube hasta el distrito', () => {
    expect(buscarPorSlug('iglesia', 'maliman-de-arriba')).toMatchObject({ tipo: 'paraje', zona: { nombre: 'Angualasto' } });
  });

  it('sin distrito cargado no se le inventa uno', () => {
    const { sueltos } = contenidoDe('caucete');
    expect(sueltos.every((l) => l.zona === null)).toBe(true);
    expect(tituloSueltos(sueltos, 'Caucete')).toBe('Barrios y parajes de Caucete');
    expect(tituloSueltos(contenidoDe('iglesia').sueltos, 'Iglesia')).toBe('Parajes de Iglesia');
    expect(tituloSueltos(contenidoDe('albardon').sueltos, 'Albardón')).toBe('Barrios de Albardón');
    expect(contenidoDe('nueve_de_julio').sueltos).toEqual([]);
  });

  it('un grupo largo va por letra, sin contar «Barrio» ni «Villa», y los números aparte', () => {
    const grupos = agrupar(lugaresDeZona(buscarPorSlug('capital', 'desamparados')!));
    expect(grupos[0]).toEqual({ titulo: 'Barrios', lugares: [] });
    expect(grupos[1].titulo).toBe('Con número');
    expect(nombres(grupos.find((g) => g.titulo === 'A')!.lugares)).toContain('Barrio Agros');
    expect(new Set(grupos.map((g) => g.titulo)).size).toBe(grupos.length);
  });

  it('un grupo corto no se separa, y los barrios van antes que los parajes', () => {
    const grupos = agrupar(lugaresDeZona(buscarPorSlug('angaco', 'las-tapias')!));
    expect(grupos.map((g) => g.titulo)).toEqual(['Barrios', 'Parajes']);
    expect(nombres(grupos[0].lugares)[0]).toBe('Barrio 14 de Mayo');
  });
});

describe('el buscador', () => {
  it('sin tildes ni mayúsculas, y dice dónde queda', () => {
    expect(buscar('BARRIO AGROS').resultados).toMatchObject([
      { nombre: 'Barrio Agros', detalle: 'Barrio · Desamparados · Capital', elegido: { departamento: 'capital' } },
    ]);
    expect(buscar('jachal').resultados[0]).toMatchObject({ nombre: 'Jáchal', detalle: 'Departamento' });
  });

  it('no repite el nombre cuando el distrito se llama como el departamento', () => {
    const r = buscar('camus').resultados.find((x) => x.nombre === 'Barrio Camus')!;
    expect(r.detalle).toBe('Barrio · Rivadavia');
  });

  it('un lugar sin distrito no nombra ninguno', () => {
    expect(buscar('felipe cobas').resultados[0].detalle).toBe('Barrio · Caucete');
  });

  it('hasta veinte, y avisa si hay más', () => {
    expect(buscar('barrio').resultados).toHaveLength(20);
    expect(buscar('barrio').hayMas).toBe(true);
    expect(buscar('barrio agros').hayMas).toBe(false);
    expect(buscar('zzz')).toEqual({ resultados: [], hayMas: false });
    expect(buscar('   ').resultados).toEqual([]);
  });

  it('los lugares con el mismo nombre se distinguen por la clave', () => {
    const iguales = buscar('Barrio Formosa').resultados;
    expect(iguales.length).toBeGreaterThan(1);
    expect(new Set(iguales.map((r) => r.elegido.lugar!.clave)).size).toBe(iguales.length);
  });
});

describe('las migas', () => {
  it('del departamento al lugar más chico', () => {
    const agros = buscar('barrio agros').resultados[0].elegido;
    expect(tramosDe(agros)).toEqual([
      { nombre: 'Capital', hash: '#nodo/capital' },
      { nombre: 'Desamparados', hash: '#nodo/capital/desamparados' },
      { nombre: 'Barrio Agros', hash: hashDeLugar('capital', agros.lugar!.slug) },
    ]);
    expect(tramosDe({ departamento: 'capital', lugar: null })).toHaveLength(1);
    expect(tramosDe(null)).toEqual([]);
    expect(tramosDe({ departamento: 'marte', lugar: null })).toEqual([]);
  });
});
