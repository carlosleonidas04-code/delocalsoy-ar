import { hashDeAviso, hashDelPortal, PARTES_DEL_PORTAL } from './lib/portal';
import { describe, expect, it } from 'vitest';

// WP-2.1 (Ola 2, D-AR-8, ficha §4): la tabla de rutas sustituye a los cuatro
// patrones de lib/navegacionIA.ts. Orden fijo de la tabla (§WP-2.1 de
// ESPECIFICACION_OLA2_CARCASA_MAPA.md), parseo estricto (R15: jamás asume) y
// anti-ranking (R5/ADR-036).

import { destinoDesdeHash, destinoEnBarra, tituloDeDestino } from './lib/navegacionIA';
import { resolverRuta, RUTAS } from './rutas';

describe('WP-2.1 — la tabla de rutas', () => {
  it.each(RUTAS)('$id: su ejemplo ($ejemplo) la abre a ella, y no a otra que esté antes', ({ id, ejemplo }) => {
    expect(resolverRuta(ejemplo)?.ruta.id).toBe(id);
  });

  it('la tabla está entera y ningún ejemplo se repite', () => {
    expect(RUTAS.length).toBeGreaterThan(50);
    expect(new Set(RUTAS.map((r) => r.ejemplo)).size).toBe(RUTAS.length);
  });

  it('inicio: sin hash, «#» y «#inicio» abren Inicio (EV-075/#540)', () => {
    for (const h of ['', '#', '#inicio']) {
      const resuelta = resolverRuta(h);
      expect(resuelta).not.toBeNull();
      expect(resuelta?.ruta.id).toBe('inicio');
      expect(resuelta?.ruta.destino).toBe('inicio');
    }
  });

  it('comparar dos lugares abre el Mapa, y sumar un lugar lleva su clave', () => {
    expect(resolverRuta('#comparar')).toMatchObject({ ruta: { id: 'comparar', destino: 'mapa' } });
    expect(resolverRuta('#/territorio/capital/sumar')).toMatchObject({ ruta: { destino: 'sumarLugar' }, parametros: { clave: 'capital' } });
  });

  it('la barra: «#mapa», «#preguntar», «#mas» y «#portal» abren su destino', () => {
    expect(resolverRuta('#mapa')).toMatchObject({ ruta: { id: 'mapa', destino: 'mapa' } });
    expect(resolverRuta('#preguntar')).toMatchObject({ ruta: { id: 'preguntar', destino: 'preguntar' } });
    expect(resolverRuta('#mas')).toMatchObject({ ruta: { id: 'mas', destino: 'mas' } });
    expect(resolverRuta('#portal')).toMatchObject({ ruta: { id: 'portal', destino: 'portal' } });
  });

  it('«#reportar» abre la acción primaria (no es par de la barra, #945)', () => {
    expect(resolverRuta('#reportar')).toMatchObject({ ruta: { id: 'reportar', destino: 'reportar' } });
  });

  it('«#nodo/:clave» y «#nodo/:clave/:sub» abren siempre el Mapa con sus parámetros (IT-R5)', () => {
    const nodo = resolverRuta('#nodo/capital');
    expect(nodo).toMatchObject({ ruta: { id: 'nodo', destino: 'mapa' }, parametros: { nodo: 'capital' } });
    const sub = resolverRuta('#nodo/sarmiento/alto-de-sierra-este');
    expect(sub).toMatchObject({
      ruta: { id: 'subnodo', destino: 'mapa' },
      parametros: { nodo: 'sarmiento', sub: 'alto-de-sierra-este' },
    });
  });

  it('WP-2.10: «#/datos» abre Datos abiertos y en la barra queda marcado Más', () => {
    expect(resolverRuta('#/datos')).toMatchObject({ ruta: { id: 'datos', destino: 'datos' } });
    for (const h of ['#datos', '#/datos/', '#/Datos', '#/datos/otra']) expect(resolverRuta(h), h).toBeNull();
    expect(destinoEnBarra('datos')).toBe('mas');
    expect(destinoEnBarra('portal')).toBe('portal');
    expect(destinoEnBarra('reportar')).toBe('reportar');
    expect(tituloDeDestino('datos')).toBe('Datos abiertos');
  });

  it('WP-2.11: «#/datos/auditoria» abre el Libro de sellos, también dentro de Más', () => {
    expect(resolverRuta('#/datos/auditoria')).toMatchObject({ ruta: { id: 'sellos', destino: 'sellos' } });
    expect(resolverRuta('#/datos/auditoria/x')).toBeNull();
    expect(destinoEnBarra('sellos')).toBe('mas');
    expect(tituloDeDestino('sellos')).toBe('Libro de sellos');
  });

  it('WP-2.18: «#/comprobar» abre Comprobar un registro, con su vista o su código, dentro de Más', () => {
    for (const [hash, parametros] of [
      ['#/comprobar', {}],
      ['#/comprobar/codigo', { vista: 'codigo' }],
      ['#/comprobar/huella', { vista: 'huella' }],
      ['#/comprobar/registro', { vista: 'registro' }],
      ['#/comprobar/codigo/cm4_x-9', { codigo: 'cm4_x-9' }],
    ] as const) {
      expect(resolverRuta(hash), hash).toMatchObject({ ruta: { destino: 'comprobar' }, parametros });
    }
    for (const h of ['#comprobar', '#/comprobar/', '#/comprobar/otra', '#/comprobar/codigo/', '#/comprobar/codigo/a b', '#/comprobar/huella/x']) {
      expect(resolverRuta(h), h).toBeNull();
    }
    expect(destinoEnBarra('comprobar')).toBe('mas');
    expect(tituloDeDestino('comprobar')).toBe('Comprobar un registro');
  });

  it('WP-2.12: «#/gestion» abre Gestión, dentro de Más', () => {
    expect(resolverRuta('#/gestion')).toMatchObject({ ruta: { id: 'gestion', destino: 'gestion' } });
    for (const h of ['#gestion', '#/gestion/', '#/Gestion']) expect(resolverRuta(h), h).toBeNull();
    expect(destinoEnBarra('gestion')).toBe('mas');
    expect(tituloDeDestino('gestion')).toBe('Gestión');
  });

  it('5.7 y 5.8: las pantallas de titular, dentro de Más y con su comercio', () => {
    const casos = [
      ['#/gestion/titulares', 'titulares', 'Comprobar titulares', {}],
      ['#/gestion/ofertas', 'ofertas', 'Ofertas frenadas', {}],
      ['#/gestion/cuentas', 'recuperarUnaCuenta', 'Recuperar una cuenta', {}],
      ['#/gestion/frenar-un-lugar', 'frenarUnLugar', 'Frenar los pedidos de un lugar', {}],
      ['#/gestion/avisos', 'avisosDeContenido', 'Avisos y segundas revisiones', {}],
      ['#/gestion/textos', 'textosPropios', 'Textos para revisar', {}],
      ['#/mi/decisiones', 'decisiones', 'Qué se decidió sobre lo tuyo', {}],
      ['#/gestion/patrimonio', 'cuidarPatrimonio', 'Cuidar el patrimonio', {}],
      ['#/gestion/publicar-aviso', 'publicarAviso', 'Publicar un aviso', {}],
      ['#/gestion/referentes', 'referentes', 'Referentes', {}],
      ['#/mi/confirmo', 'confirmo', 'Lo que confirmo', {}],
      ['#/avisar', 'avisar', 'Avisar que algo está mal', {}],
      ['#/comercio/c-1/bloquear', 'bloquear', 'Bloquear', { id: 'c-1' }],
      ['#/mi/bloqueados', 'bloquear', 'Bloquear', {}],
      ['#/mi/comercio/c-1/bloquear/m-1', 'bloquear', 'Bloquear', { id: 'c-1', mensaje: 'm-1' }],
      ['#/mi/comercio/c-1/bloqueados', 'bloquear', 'Bloquear', { id: 'c-1' }],
      ['#/avisar/oferta/o-1', 'avisar', 'Avisar que algo está mal', { tipo: 'oferta', id: 'o-1' }],
      ['#/comercio/c-1/es-mio', 'esMio', 'Es mi comercio', { id: 'c-1' }],
      ['#/comercio/c-1/quien-vende', 'quienVende', 'Datos de quien vende', { id: 'c-1' }],
      ['#/mi/comercio/c-1', 'resumen', 'Mi comercio', { id: 'c-1' }],
      ['#/mi/comercio/c-1/ficha', 'miFicha', 'Mi ficha', { id: 'c-1' }],
      ['#/mi/comercio/c-1/vidriera', 'miVidriera', 'Mi vidriera', { id: 'c-1' }],
      ['#/comercio/c-1/historial', 'historial', 'Historial de la ficha', { id: 'c-1' }],
      ['#/mi/comercio/c-1/ofertas', 'misOfertas', 'Mis ofertas', { id: 'c-1' }],
      ['#/mi/comercio/c-1/promociones', 'promociones', 'Promociones', { id: 'c-1' }],
      ['#/mi/comercio/c-1/promociones/nueva/o-1', 'promociones', 'Promociones', { id: 'c-1', oferta: 'o-1' }],
      ['#/mi/comercio/c-1/datos', 'misDatos', 'Mis datos de quien vende', { id: 'c-1' }],
      ['#/mi/comercio/c-1/cobro', 'cuentaCobro', 'Mi cuenta para cobrar', { id: 'c-1' }],
      ['#/mi/comercio/c-1/pasar', 'pasar', 'Pasarlo a otra persona', { id: 'c-1' }],
      ['#/mi/recibir-comercio', 'recibir', 'Recibir un comercio', {}],
    ] as const;
    for (const [hash, destino, titulo, parametros] of casos) {
      expect(resolverRuta(hash), hash).toMatchObject({ ruta: { destino }, parametros });
      expect(destinoEnBarra(destino)).toBe('mas');
      expect(tituloDeDestino(destino)).toBe(titulo);
    }
    for (const h of ['#/comercio/c-1', '#/comercio//es-mio', '#/comercio/c 1/es-mio', '#/mi/comercio/', '#/mi/comercio/c-1/otra']) expect(resolverRuta(h), h).toBeNull();
  });

  it('5.10: el mercado, dentro de Más, con lo elegido después del «?»', () => {
    const casos = [
      ['#/mercado', 'mercado', 'Mercado', {}],
      ['#mercado-proximidad', 'mercado', 'Mercado', {}],
      ['#/mercado?rubro=food_drink&hoy_hay=si', 'mercado', 'Mercado', { busqueda: 'rubro=food_drink&hoy_hay=si' }],
      ['#/mercado/ofertas?q=pan%20casero', 'vidriera', 'La vidriera', { que: 'ofertas', busqueda: 'q=pan%20casero' }],
      ['#/mercado/comercios', 'vidriera', 'La vidriera', { que: 'comercios' }],
      ['#/mercado/rubros', 'rubros', 'Los rubros', {}],
      ['#/mercado/oficios?q=ruedo', 'oficios', 'Oficios y servicios', { busqueda: 'q=ruedo' }],
      ['#comercio/c-1', 'comercio', 'Un comercio', { id: 'c-1' }],
    ] as const;
    for (const [hash, destino, titulo, parametros] of casos) {
      expect(resolverRuta(hash), hash).toMatchObject({ ruta: { destino }, parametros });
      expect(destinoEnBarra(destino)).toBe('mas');
      expect(tituloDeDestino(destino)).toBe(titulo);
    }
    for (const h of ['#mercado', '#/mercado/', '#/mercado/otra', '#/mercado?q=<b>', '#/mercado?q=pan casero', '#/mercado?' + 'a'.repeat(901)]) expect(resolverRuta(h), h).toBeNull();
  });

  it('WP-2.13: «#/gestion/fuentes» abre Cargas de datos, dentro de Más', () => {
    expect(resolverRuta('#/gestion/fuentes')).toMatchObject({ ruta: { id: 'cargas', destino: 'cargas' } });
    for (const h of ['#/fuentes', '#/gestion/fuentes/', '#/gestion/otra']) expect(resolverRuta(h), h).toBeNull();
    expect(destinoEnBarra('cargas')).toBe('mas');
    expect(tituloDeDestino('cargas')).toBe('Cargas de datos');
  });

  it('WP-2.9: «#/mi» abre Mi cuenta, dentro de Más', () => {
    expect(resolverRuta('#/mi')).toMatchObject({ ruta: { id: 'cuenta', destino: 'cuenta' } });
    for (const h of ['#mi', '#/mi/', '#/Mi', '#/mi/otra']) expect(resolverRuta(h), h).toBeNull();
    expect(destinoEnBarra('cuenta')).toBe('mas');
    expect(tituloDeDestino('cuenta')).toBe('Mi cuenta');
  });

  it('WP-2.15: Más abre un bloque de Mi cuenta, y tres anclas abren su sección de Más', () => {
    for (const bloque of ['corregir', 'borrar']) expect(resolverRuta('#/mi/' + bloque)).toMatchObject({ ruta: { destino: 'cuenta' }, parametros: { bloque } });
    expect(resolverRuta('#/mi/segundo-paso')).toMatchObject({ ruta: { destino: 'cuenta' }, parametros: { bloque: 'segundo-paso' } });
    expect(resolverRuta('#/mi/reportes')).toMatchObject({ ruta: { destino: 'cuenta' }, parametros: { bloque: 'reportes' } });
    for (const ancla of ['mi-comercio', 'sumar-comercio', 'productos-comercio']) {
      expect(resolverRuta(`#${ancla}`)).toMatchObject({ ruta: { destino: 'mas' }, parametros: { ancla } });
    }
  });

  it('WP-2.17: Cómo se ve, Ayuda y Bienvenida están dentro de Más; la dirección vieja de Apariencia sigue andando', () => {
    const casos = [
      ['#/como-se-ve', 'comoSeVe', 'Cómo se ve'],
      ['#/mi/apariencia', 'comoSeVe', 'Cómo se ve'],
      ['#/ayuda', 'ayuda', 'Ayuda'],
      ['#/bienvenida', 'bienvenida', 'Bienvenida'],
    ] as const;
    for (const [hash, destino, titulo] of casos) {
      expect(resolverRuta(hash)?.ruta.destino, hash).toBe(destino);
      expect(destinoEnBarra(destino)).toBe('mas');
      expect(tituloDeDestino(destino)).toBe(titulo);
    }
    for (const h of ['#ayuda', '#/ayuda/', '#/Bienvenida', '#/como-se-ve/letra']) expect(resolverRuta(h), h).toBeNull();
  });

  it('F5: «#comercio/:id» abre la ficha y «#lugar/:id» va al Portal, con el id como parámetro', () => {
    expect(resolverRuta('#comercio/ABC_9')).toMatchObject({
      ruta: { id: 'comercio', destino: 'comercio' },
      parametros: { id: 'ABC_9' },
    });
    expect(resolverRuta('#lugar/xyz-9')).toMatchObject({
      ruta: { id: 'lugar', destino: 'portalParte' },
      parametros: { id: 'xyz-9' },
    });
  });

  it('WP-3.7: «#/portal/…» abre una pantalla del Portal, y en la barra queda marcado', () => {
    for (const parte of PARTES_DEL_PORTAL) {
      expect(resolverRuta(hashDelPortal(parte))).toMatchObject({ ruta: { id: 'portalParte', destino: 'portalParte' }, parametros: { parte } });
    }
    expect(resolverRuta(hashDeAviso('a-1'))).toMatchObject({ ruta: { id: 'aviso', destino: 'portalParte' }, parametros: { id: 'a-1' } });
    for (const h of ['#/portal', '#/portal/otra', '#/portal/avisos/', '#/portal/salud/x']) expect(resolverRuta(h), h).toBeNull();
    expect(destinoEnBarra('portalParte')).toBe('portal');
  });

  it('«#lab» abre Transparencia y «#demo» no abre producto (destino null)', () => {
    expect(resolverRuta('#lab')).toMatchObject({ ruta: { id: 'lab', destino: 'lab' } });
    const demo = resolverRuta('#demo');
    expect(demo).not.toBeNull();
    expect(demo?.ruta.id).toBe('demo');
    expect(demo?.ruta.destino).toBeNull();
  });

  it('parseo estricto: formas no reconocidas y bordes no cambian nada (R15)', () => {
    for (const h of [
      '#nodo',
      '#nodo/',
      '#nodo/Capital',
      '#nodo/capital/',
      '#nodo/capital//centro',
      '#nodo/capital/centro/extra',
      '#comercio/',
      '#comercio/a/b',
      '#comercio/a b',
      '#lugar/',
      '#COMERCIO/a',
      '#Demo',
      '#mapas',
      'mapa',
      '#inicio/extra',
      '#lab/extra',
      '#demo/extra',
    ]) {
      expect(resolverRuta(h)).toBeNull();
    }
    expect(resolverRuta('#comercio/' + 'a'.repeat(64))).not.toBeNull();
    expect(resolverRuta('#comercio/' + 'a'.repeat(65))).toBeNull();
  });

  it('los enlaces de los correos abren su pantalla con el código entero, y uno cortado o cambiado no abre otra cosa', () => {
    const e = 'aZ0_-'.repeat(8) + 'abc';
    expect(resolverRuta('#/recuperar')?.ruta.destino).toBe('recuperar');
    expect(resolverRuta('#/clave-nueva/' + e)?.parametros).toEqual({ enlace: e });
    expect(resolverRuta('#/correo/cambiar/' + e)?.parametros).toEqual({ que: 'cambiar', enlace: e });
    for (const h of ['#/clave-nueva/', '#/clave-nueva/a.b', '#/correo/' + e, '#/correo/borrar/' + e, '#/correo/no-fui-yo']) expect(resolverRuta(h)).toBeNull();
  });

  it('equivalencia con la API pública de lib/navegacionIA.ts (delegación sin cambio)', () => {
    const hashes = [
      '',
      '#',
      '#inicio',
      '#mapa',
      '#preguntar',
      '#mas',
      '#portal',
      '#reportar',
      '#lab',
      '#demo',
      '#nodo/capital',
      '#nodo/capital/centro',
      '#comercio/ABC_9',
      '#lugar/xyz',
      '#Desconocido',
    ];
    for (const h of hashes) {
      expect(resolverRuta(h)?.ruta.destino ?? null).toBe(destinoDesdeHash(h));
    }
  });

  it('anti-ranking: la tabla no serializa puntaje, ranking ni comparación (R5/ADR-036)', () => {
    const serializado = JSON.stringify(RUTAS).toLowerCase();
    expect(serializado).not.toMatch(/puntaje|ranking|score|posicion|mejor|peor/);
  });
});
