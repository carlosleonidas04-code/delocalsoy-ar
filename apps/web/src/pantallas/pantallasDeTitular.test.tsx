/** 5.7, parte C: qué muestra cada pantalla de titular según lo que contesta el servidor. */
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { EstadoDeMisComercios } from '../components/titulares/EstadoDeMisComercios';
import { FallaLectura } from '../lib/lectura';
import type { MiComercio, TitularPorRevisar } from '../lib/titulares';
import type { Cuenta, CuentaPorRevisar, MiCuenta } from '../lib/cuentaCobro';
import type { EstadoDelPase } from '../lib/pases';
import PantallaCuentaCobro from './PantallaCuentaCobro';
import PantallaEsMio from './PantallaEsMio';
import PantallaMisDatos from './PantallaMisDatos';
import PantallaHistorial from './PantallaHistorial';
import PantallaMiFicha from './PantallaMiFicha';
import PantallaMiVidriera from './PantallaMiVidriera';
import PantallaPasar from './PantallaPasar';
import PantallaQuienVende from './PantallaQuienVende';
import PantallaResumen from './PantallaResumen';
import PantallaRecibir from './PantallaRecibir';
import PantallaTitulares from './PantallaTitulares';

const mundo = vi.hoisted(() => ({ rol: 'ciudadano' as string | null, revision: 'lista', lecturas: {} as Record<string, object>, claves: [] as (string | null)[] }));
vi.mock('../components/artefactos/SesionProvider', () => ({ useSesion: () => ({ estado: {}, refrescar: async () => {} }) }));
vi.mock('../hooks/useQuienEntra', () => ({
  useQuienEntra: () => ({
    revision: mundo.revision, causa: 'servidor', revisar: () => {}, refrescar: async () => {},
    sinSesion: mundo.rol === null, esVisitante: mundo.rol === 'visitante', faltaSegundoPaso: false, puedeModerar: mundo.rol === 'moderador',
  }),
}));
vi.mock('../hooks/useLectura', () => ({
  useLectura: (leer: { name: string }, clave: string | null) => {
    mundo.claves.push(clave);
    return { ...(mundo.lecturas[leer.name] ?? { estado: 'cargando', datos: null, falla: null }), reintentar: () => {} };
  },
}));

const listo = (datos: unknown) => ({ estado: 'listo', datos, falla: null });
const falla = (codigo: string) => ({ estado: 'falla', datos: null, falla: new FallaLectura('noExiste' as never, '/x', codigo) });
const DATOS = {
  nombre_legal: 'Ana Pérez', cuit: '27281234566', domicilio: 'Los Tamarindos 123', domicilio_es_para_reclamos: false,
  correo_atencion: 'ventas@example.org', data_fiscal_url: null,
};
const mio = (algo: Partial<MiComercio> = {}): MiComercio => ({
  ...DATOS, comercio_id: 'c1', titulo: 'Panadería de ejemplo', nodo_key: 'capital', estado: 'reclamado', en_revision: true, metodo: 'cuit',
  correccion_pedida: false, motivo: null, falta_para_publicar: null, falta_para_recibir_pedidos: null, ...algo,
});
const tengo = (mios: MiComercio[], segundo_paso_activo = true) => (mundo.lecturas.leerMisComercios = listo({ data: mios, segundo_paso_activo }));
const textoDe = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

beforeEach(() => {
  mundo.rol = 'ciudadano';
  mundo.revision = 'lista';
  mundo.claves = [];
  mundo.lecturas = { leerFicha: listo({ id: 'c1', titulo: 'Panadería de ejemplo' }) };
  tengo([]);
});

describe('Es mi comercio', () => {
  const html = () => renderToStaticMarkup(createElement(PantallaEsMio, { comercioId: 'c1' }));
  it('pide los cuatro datos, dice quién los ve y no trae nada marcado', () => {
    const texto = textoDe(html());
    for (const t of ['¿Con qué lo comprobamos?', 'Lo pide la ley, antes de cada compra.', 'Nombre o razón social', 'CUIT', 'Domicilio', 'Correo de atención', 'la moderación']) {
      expect(texto).toContain(t);
    }
    expect(html()).not.toContain('checked');
    expect(texto).not.toContain('Número de expediente (');
  });
  it('sin sesión pide ingresar y no lee nada de la cuenta', () => {
    mundo.rol = null;
    expect(textoDe(html())).toContain('Para reclamar un comercio necesitás ingresar');
    expect(mundo.claves).toEqual([]);
  });
  it('a una cuenta de visitante se lo dice antes de pedirle los datos', () => {
    mundo.rol = 'visitante';
    const texto = textoDe(html());
    expect(texto).toContain('esa cuenta solo puede mirar');
    expect(texto).toContain('Ingresar con otra cuenta');
    expect(texto).not.toContain('CUIT');
    expect(mundo.claves).toEqual([]);
  });
  it('con mi reclamo en revisión no lo deja mandar otra vez, y avisa si falta el segundo paso', () => {
    tengo([mio()], false);
    const texto = textoDe(html());
    expect(texto).toContain('Reclamado · en revisión');
    expect(texto).toContain('activá el segundo paso');
    expect(texto).not.toContain('Enviar el reclamo');
  });
  it('si no se confirmó, se puede reclamar de nuevo', () => {
    tengo([mio({ estado: 'no_comprobado', en_revision: false })]);
    expect(textoDe(html())).toContain('Enviar el reclamo');
  });
  it('un comercio que no está', () => {
    mundo.lecturas.leerFicha = falla('404');
    expect(textoDe(html())).toContain('No encontramos este comercio.');
  });
});

describe('Datos de quien vende', () => {
  const html = () => renderToStaticMarkup(createElement(PantallaQuienVende, { comercioId: 'c1' }));
  it('muestra los datos, qué se comprobó y qué declara el comercio', () => {
    mundo.lecturas.leerQuienVende = listo({ puede_vender: true, ...DATOS, comprobado_en: '2026-12-12T15:00:00.000Z', cobra_por_aca: false });
    const texto = textoDe(html());
    for (const t of ['Ana Pérez', '27-28123456-6', 'Los Tamarindos 123', 'comprobado el 12 dic 2026', 'los declara el comercio']) expect(texto).toContain(t);
    expect(texto).not.toContain('Data Fiscal');
  });
  it('el WhatsApp, solo si el comercio lo muestra', () => {
    const con = (whatsapp: string | null) => {
      mundo.lecturas.leerQuienVende = listo({ puede_vender: true, ...DATOS, comprobado_en: '2026-12-12T15:00:00.000Z', cobra_por_aca: false, whatsapp });
      return html();
    };
    expect(con('2644567890')).toContain('href="https://wa.me/5492644567890"');
    expect(con(null)).not.toContain('WhatsApp');
  });
  it('si no puede vender, lo dice y no muestra datos', () => {
    mundo.lecturas.leerQuienVende = listo({ puede_vender: false });
    const texto = textoDe(html());
    expect(texto).toContain('Todavía no puede vender por acá.');
    expect(texto).not.toContain('CUIT');
  });
});

describe('Mis datos de quien vende', () => {
  const html = () => renderToStaticMarkup(createElement(PantallaMisDatos, { comercioId: 'c1' }));
  it('el titular comprobado los ve y elige qué cambiar', () => {
    tengo([mio({ estado: 'comprobado', en_revision: false })]);
    const texto = textoDe(html());
    expect(texto).toContain('Corregir el domicilio, el correo o la Data Fiscal');
    expect(texto).toContain('Cambiar el nombre o el CUIT');
    expect(html()).not.toContain('<form');
  });
  it('con una corrección pedida: el motivo y el formulario con lo que mandó', () => {
    tengo([mio({ estado: 'a_corregir', en_revision: false, correccion_pedida: true, motivo: 'El CUIT no está a ese nombre.' })]);
    expect(textoDe(html())).toContain('El CUIT no está a ese nombre.');
    expect(html()).toContain('value="27-28123456-6"');
    expect(textoDe(html())).toContain('Número de expediente de la habilitación (opcional)');
  });
  it('mientras se revisa no se cambia', () => {
    tengo([mio()]);
    expect(html()).not.toContain('<form');
  });
  it('un titular de antes, sin los datos, los completa', () => {
    tengo([mio({ estado: 'comprobado', en_revision: false, cuit: null, domicilio: null })]);
    expect(textoDe(html())).toContain('Faltan datos');
    expect(html()).toContain('<form');
  });
  it('un comercio ajeno no muestra nada', () => {
    expect(textoDe(html())).toContain('Este comercio no está entre los tuyos.');
  });
});

describe('Mi comercio, en qué está', () => {
  const texto = () => textoDe(renderToStaticMarkup(createElement(EstadoDeMisComercios, { alVencerse: () => {}, alCambiar: () => {} })));
  it('dice qué falta para vender y no promete lo que no está', () => {
    tengo([mio({ estado: 'comprobado', en_revision: false, falta_para_publicar: ['segundo_paso'], falta_para_recibir_pedidos: ['segundo_paso', 'lugar_sin_abrir'] })]);
    expect(texto()).toContain('Para vender falta: El segundo paso para entrar. Activarlo Que abran las compras en tu lugar.');
  });
  it('el motivo se lee, y el reclamo abierto se puede dejar', () => {
    tengo([mio({ estado: 'a_corregir', en_revision: false, correccion_pedida: true, motivo: 'Falta el domicilio.' }), mio({ comercio_id: 'c2', estado: 'no_comprobado', motivo: 'Es de otro comercio.' })]);
    expect(texto()).toContain('Falta el domicilio.');
    expect(texto()).toContain('Es de otro comercio.');
    expect(texto().match(/Dejar el reclamo/g)).toHaveLength(1);
    expect(texto()).toContain('Reclamar de nuevo');
  });
  it('sin comercios dice cómo empezar', () => {
    expect(texto()).toContain('Todavía no tenés un comercio acá.');
  });
});

describe('Comprobar titulares', () => {
  const texto = () => textoDe(renderToStaticMarkup(createElement(PantallaTitulares)));
  const fila: TitularPorRevisar = {
    reclamo_id: 't1', que_es: 'dos_personas', comercio_id: 'c1', comercio: 'Kiosco de ejemplo', nodo_key: 'capital', lugar: 'Trinidad', metodo: 'cuit', con_codigo: false,
    entro: '2026-12-10T15:00:00.000Z', propio: false, ok_cuit: null, ok_comercio: null, ok_persona: null,
  };
  it('la lista, sin datos de nadie', () => {
    mundo.rol = 'moderador';
    mundo.lecturas.leerTitulares = listo({ data: [fila], total: 1, por_pagina: 10 });
    expect(texto()).toContain('Dos personas lo reclaman Kiosco de ejemplo Reclamó el 10 dic 2026 · Trinidad, Capital');
    expect(mundo.claves).toEqual(['/api/gestion/titulares?pagina=1', '/api/gestion/cuentas-cobro?pagina=1']);
  });
  it('las cuentas para cobrar, sin el alias ni de quién son', () => {
    mundo.rol = 'moderador';
    const cuenta: CuentaPorRevisar = {
      cuenta_id: 'q1', comercio_id: 'c1', comercio: 'Taller de ejemplo', nodo_key: 'capital', subnodo_key: null, entro: '2026-12-14T15:00:00.000Z', propio: false,
    };
    mundo.lecturas.leerCuentasPorRevisar = listo({ data: [cuenta], total: 1, por_pagina: 10 });
    expect(texto()).toContain('Cuentas para cobrar Taller de ejemplo Espera desde el 14 dic 2026 · Capital');
  });
  it('sin permiso no pide nada', () => {
    for (const rol of ['ciudadano', null]) {
      mundo.rol = rol;
      expect(texto()).toContain('Esta parte es solo para quienes moderan.');
    }
    expect(mundo.claves).toEqual([]);
  });
});

describe('Mi cuenta para cobrar', () => {
  const texto = () => textoDe(renderToStaticMarkup(createElement(PantallaCuentaCobro, { comercioId: 'c1' })));
  const cuenta = (algo: Partial<Cuenta> = {}): Cuenta => ({
    tipo: 'alias', valor: 'panaderia.ejemplo', enlace_pago: null, estado: 'comprobada', comprobada_en: '2026-12-12T15:00:00.000Z',
    visible_desde: '2026-12-12T15:00:00.000Z', ...algo,
  });
  const con = (mia: Partial<MiCuenta> | null, segundoPaso = true, deComercio: Partial<MiComercio> = {}) =>
    (mundo.lecturas.leerCobro = listo({
      mio: mio({ estado: 'comprobado', en_revision: false, ...deComercio }), segundoPaso,
      cuenta: mia === null ? null : { cuenta: null, cambio: null, se_muestra: false, ultima: null, ...mia },
    }));
  const enManana = () => new Date(Date.now() + 86_400_000).toISOString();

  it('sin cuenta: dice a dónde va la plata, pide el alias y no trae nada marcado', () => {
    con({});
    for (const t of ['te paga directo', 'La plataforma no recibe la plata', 'Alias o CBU', 'a nombre de quien es titular', 'Ahora no']) expect(texto()).toContain(t);
    expect(renderToStaticMarkup(createElement(PantallaCuentaCobro, { comercioId: 'c1' }))).not.toContain('checked');
  });
  it('sin el segundo paso no deja escribir nada', () => {
    con({}, false);
    expect(texto()).toContain('primero activá el segundo paso');
    expect(texto()).not.toContain('Alias o CBU');
  });
  it('la primera que se comprueba: no hay cambio que frenar', () => {
    con({ cambio: cuenta({ estado: 'por_comprobar', comprobada_en: null, visible_desde: null }), ultima: 'por_comprobar' });
    expect(texto()).toContain('La estamos comprobando');
    expect(texto()).toContain('Dejar todo como estaba');
    expect(texto()).not.toContain('No fui yo');
  });
  it('comprobada: cómo se ve, a nombre de quién y qué se puede hacer', () => {
    con({ cuenta: cuenta(), se_muestra: true, ultima: 'comprobada' });
    for (const t of ['Comprobada el 12 dic 2026', 'panaderia.ejemplo', 'A nombre de Ana Pérez', 'Cambiar la cuenta', 'Dejar de cobrar por acá']) expect(texto()).toContain(t);
  });
  it('un cambio en espera se puede frenar, y si no hay otra no promete volver a la de antes', () => {
    con({ cuenta: cuenta(), cambio: cuenta({ valor: 'panaderia.nueva', estado: 'por_comprobar', comprobada_en: null, visible_desde: enManana() }) });
    for (const t of ['Cambio en espera', 'panaderia.nueva', 'falta comprobar', 'ninguna de las dos', 'No fui yo: frenar el cambio', 'dejar la de antes']) expect(texto()).toContain(t);
    expect(texto()).not.toContain('panaderia.ejemplo');
    con({ cambio: cuenta({ visible_desde: enManana() }) });
    expect(texto()).toContain('Me arrepentí, no mostrarla');
    expect(texto()).not.toContain('de antes');
  });
  it('si cambió el nombre del titular, se comprueba de nuevo', () => {
    con({ cuenta: cuenta({ estado: 'por_comprobar' }) }, true, { en_revision: true });
    expect(texto()).toContain('La estamos comprobando de nuevo');
    expect(texto()).not.toContain('Se ve solo en un pedido');
    expect(texto()).not.toContain('Cobra por acá');
    expect(texto()).toContain('La cuenta se mira después de eso.');
  });
  it('la que no coincidió, la que se quitó, y la de antes cuando la nueva no coincidió', () => {
    con({ ultima: 'no_coincide' });
    expect(texto()).toContain('No la pudimos comprobar');
    for (const ultima of ['quitada', 'frenada'] as const) {
      con({ ultima });
      expect(texto()).toContain('No estás cobrando por acá');
    }
    con({ cuenta: cuenta(), se_muestra: true, ultima: 'no_coincide' });
    expect(texto()).toContain('Sigue la de antes.');
  });
  it('quien todavía no es titular, o no tiene ese comercio', () => {
    con(null, true, { estado: 'reclamado' });
    expect(texto()).toContain('Primero hay que comprobar que sos titular.');
    mundo.lecturas.leerCobro = listo({ mio: null, segundoPaso: true, cuenta: null });
    expect(texto()).toContain('Este comercio no está entre los tuyos.');
  });
  it('sin sesión no lee nada', () => {
    mundo.rol = null;
    expect(texto()).toContain('Para ver tu cuenta para cobrar necesitás ingresar.');
    expect(mundo.claves).toEqual([]);
  });
});

describe('Pasarlo a otra persona', () => {
  const texto = () => textoDe(renderToStaticMarkup(createElement(PantallaPasar, { comercioId: 'c1' })));
  const con = (pase: Partial<EstadoDelPase> | null, segundoPaso = true) =>
    (mundo.lecturas.leerPasar = listo({
      mio: mio({ estado: pase === null ? 'reclamado' : 'comprobado', en_revision: false }), segundoPaso,
      pase: pase === null ? null : { codigo: null, en_curso: null, ...pase },
    }));

  it('antes de crear el código dice qué pasa con lo suyo', () => {
    con({});
    for (const t of ['igual que a vos', 'sin recibir pedidos', 'Tu cuenta para cobrar y tu equipo se borran', 'empieza de cero', 'Crear el código para el nuevo titular']) expect(texto()).toContain(t);
  });
  it('sin el segundo paso no se puede, y dice dónde se activa', () => {
    con({}, false);
    expect(texto()).toContain('primero activá el segundo paso');
    expect(texto()).not.toContain('Crear el código');
  });
  it('con un código sin usar: cuándo vence, que no se vuelve a ver y cómo anularlo', () => {
    con({ codigo: { vence_en: '2027-01-02T15:00:00.000Z' } });
    for (const t of ['Hay un código sin usar', '2 ene 2027', 'No lo podemos mostrar de nuevo', 'Crear otro', 'Anularlo']) expect(texto()).toContain(t);
  });
  it('con el cambio en marcha: que no recibe pedidos y cómo cortarlo', () => {
    con({ en_curso: { desde: '2026-12-26T15:00:00.000Z', a_corregir: false } });
    for (const t of ['El cambio está en marcha', '26 dic 2026', 'sin recibir pedidos nuevos', 'No pasarlo']) expect(texto()).toContain(t);
    expect(texto()).not.toContain('Crear');
    con({ en_curso: { desde: '2026-12-26T15:00:00.000Z', a_corregir: true } });
    expect(texto()).toContain('le pidió corregir algo');
  });
  it('quien todavía no se comprobó no lo puede pasar', () => {
    con(null);
    expect(texto()).toContain('quien ya se comprobó como titular');
    expect(texto()).not.toContain('Crear');
  });
});

describe('Recibir un comercio', () => {
  const texto = () => textoDe(renderToStaticMarkup(createElement(PantallaRecibir)));
  it('pide el código y nada más', () => {
    for (const t of ['Código que te pasó quien es titular', 'Empieza con PC', 'Nadie tiene que darte su clave']) expect(texto()).toContain(t);
    expect(texto()).not.toContain('CUIT');
  });
  it('pide ingresar, y a una cuenta de visitante le dice que no alcanza', () => {
    mundo.rol = null;
    expect(texto()).toContain('Para recibir un comercio necesitás ingresar');
    mundo.rol = 'visitante';
    expect(texto()).toContain('esa cuenta solo puede mirar');
    expect(texto()).not.toContain('Empieza con PC');
  });
});

describe('Mi comercio · resumen, ficha e historial (5.8, parte D)', () => {
  const resumen = {
    comercio_id: 'c1', titulo: 'Panadería de ejemplo', nodo_key: 'capital', subnodo_key: null, mensajes: { cuantos: 0, ultimo: null },
    ofertas: { a_la_vista: 4, en_revision: 1, a_corregir: 0, terminadas: 0, no_se_ven: 0, retiradas: 0 }, sin_confirmar: 0, promociones: { cuantas: 0, termina_la_ultima: null },
    cuenta_cobro: 'sin_cuenta', cuenta_comprobada_en: null, habilitacion: { estado: 'sin_dato', fecha: null }, telefono: false, muestra_whatsapp: false,
  };
  const ver = (pantalla: typeof PantallaResumen) => renderToStaticMarkup(createElement(pantalla, { comercioId: 'c1' }));
  const ficha = (algo: object = {}) =>
    (mundo.lecturas.leerMiFicha = listo({
      mio: mio({ estado: 'comprobado' }), segundoPaso: true, contacto: { telefono: null, mostrar_whatsapp: false },
      ficha: { descripcion: 'Pan', horario: null, atributos: {}, local_a_la_calle: false, habilitacion: { estado: 'sin_dato' } }, ...algo,
    }));

  it('el resumen lleva a cada pantalla, y sin comprobar no muestra cantidades', () => {
    mundo.lecturas.leerResumen = listo({ mio: mio({ estado: 'comprobado', en_revision: false }), resumen });
    const html = ver(PantallaResumen);
    for (const h of ['ofertas', 'promociones', 'cobro', 'ficha', 'vidriera', 'datos', 'pasar']) expect(html).toContain(`href="#/mi/comercio/c1/${h}"`);
    expect(textoDe(html)).toContain('4 publicadas · 1 en revisión');
    mundo.lecturas.leerResumen = listo({ mio: mio(), resumen: null });
    expect(textoDe(ver(PantallaResumen))).toContain('Revisión de los datos · Ahora');
    expect(ver(PantallaResumen)).not.toContain('publicadas');
  });
  it('la ficha no trae nada marcado que el comercio no haya contado', () => {
    ficha();
    const html = ver(PantallaMiFicha);
    expect(html.match(/<input[^>]*checked=""/g)).toHaveLength(2); // «Prefiero no decirlo» y «No, vendo desde mi casa»
    expect(textoDe(html)).toContain('No cargaste un teléfono.');
    expect(html).not.toContain('Mostrar mi WhatsApp');
  });
  it('sin publicar no se edita, y sin comprobar no se ve el teléfono', () => {
    ficha({ ficha: null, contacto: { telefono: '2644567890', mostrar_whatsapp: false } });
    expect(textoDe(ver(PantallaMiFicha))).toContain('La ficha todavía no se ve');
    expect(ver(PantallaMiFicha)).not.toContain('<form');
    ficha({ ficha: null, contacto: null });
    expect(textoDe(ver(PantallaMiFicha))).toContain('Primero hay que comprobar que sos titular.');
  });
  it('la vidriera muestra cómo queda, y solo deja elegir lo que ya se ve', () => {
    const vidriera = { destacadas: ['o2'], toldo: 'ladrillo', frase: 'Hay facturas', frase_hasta: '2027-01-08T15:00:00Z', en_revision: false, frase_oculta: false, para_elegir: [{ id: 'o1', nombre: 'Pan' }, { id: 'o2', nombre: 'Semitas' }] };
    const con = (algo: object = {}) => (mundo.lecturas.leerMiVidriera = listo({ mio: mio({ estado: 'comprobado' }), vidriera: { ...vidriera, ...algo } }));
    con();
    expect(ver(PantallaMiVidriera)).toContain('data-toldo="ladrillo"');
    expect(textoDe(ver(PantallaMiVidriera))).toContain('Dice el comercio: «Hay facturas»');
    expect(textoDe(ver(PantallaMiVidriera))).toContain('12 de 80 letras');
    expect(ver(PantallaMiVidriera).match(/<input[^>]*type="checkbox"/g)).toHaveLength(2);
    con({ en_revision: true, frase_oculta: true });
    expect(ver(PantallaMiVidriera)).not.toContain('id="mi-vidriera-frase"');
    // La muestra es lo que ven los vecinos: con la frase oculta, tampoco está.
    expect(textoDe(ver(PantallaMiVidriera))).not.toContain('Dice el comercio');
    con({ para_elegir: [], destacadas: [] });
    expect(ver(PantallaMiVidriera)).toContain('href="#/mi/comercio/c1/ofertas/nueva"');
    mundo.lecturas.leerMiVidriera = listo({ mio: mio(), vidriera: null });
    expect(textoDe(ver(PantallaMiVidriera))).toContain('Primero hay que comprobar que sos titular.');
  });
  it('el historial dice qué pasó, del más nuevo al más viejo, y si no está lo dice', () => {
    mundo.lecturas.leerHistorial = listo({ titulo: 'Panadería de ejemplo', recortado: false, entradas: [{ type: 'comercio.titular_dejado', occurred_at: '2026-12-13T15:00:00Z' }, { type: 'comercio.ingestado', occurred_at: '2026-11-15T15:00:00Z' }] });
    expect(textoDe(ver(PantallaHistorial))).toMatch(/13 dic 2026 Quien era titular lo dejó .* 15 nov 2026 Alguien sumó el comercio/);
    mundo.lecturas.leerHistorial = falla('404');
    expect(textoDe(ver(PantallaHistorial))).toContain('No encontramos este comercio.');
  });
});
