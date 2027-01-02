import { createHash, randomBytes } from 'node:crypto';
import { prisma } from '@delocalsoy/db';
import { elCorreo, elSitio, NoExiste, type Carta, type Correo } from '@delocalsoy/correo';
import { cartas } from './cartas.js';

/**
 * Manda los correos que dejó la API (8.2). El secreto de cada enlace se inventa
 * acá, al mandarlo: en la base queda su sha256. Si una cuenta existe también se
 * mira acá, así que la API contesta y tarda lo mismo para cualquier correo.
 */
const POR_VEZ = 20;
const MINUTO = 60_000;
const HORA = 60 * MINUTO;
const DIA = 24 * HORA;

/** Cuánto sirve el enlace desde que se manda, y cuánto se insiste si no sale. */
const CLASES = {
  contrasena: { dura: HORA, insistir: HORA, camino: 'clave-nueva' },
  confirmar: { dura: 3 * DIA, insistir: DIA, camino: 'correo/confirmar' },
  cambiar: { dura: DIA, insistir: DIA, camino: 'correo/cambiar' },
  aviso_cambio: { dura: null, insistir: DIA, camino: null },
  aviso_contrasena: { dura: null, insistir: DIA, camino: null },
  // Dura más que cualquier pedido abierto: a los 30 días, el que nadie terminó se borra.
  no_fui_yo: { dura: 31 * DIA, insistir: DIA, camino: 'correo/no-fui-yo' },
  aviso_sin_segundo_paso: { dura: null, insistir: DIA, camino: null },
  aviso_no_comprobado: { dura: null, insistir: DIA, camino: null },
} as const;
type Clase = keyof typeof CLASES;

interface Fila {
  id: string;
  clase: Clase;
  usuario_id: string | null;
  para: string;
  intentos: number;
  creado_en: Date;
}
export interface Mandados {
  mandados: number;
  /** Nadie los esperaba: no hay cuenta, ya no hace falta, no existe la dirección o pasó el plazo. */
  descartados: number;
  /** No salieron: se prueba de nuevo. */
  pendientes: number;
  /** Por qué no salió, sin la dirección. */
  falla?: string;
}

/** Si salen. Entre un intento y el siguiente no hay nada para mandar, y eso no prueba que anden: null. */
export const andan = ({ mandados, pendientes }: Mandados): boolean | null => (pendientes > 0 ? false : mandados > 0 ? true : null);

/** Qué decirle y, si lleva enlace, de qué cuenta. null: no hay nada que mandar. */
async function queDecir({ clase, usuario_id, para }: Fila, sitio: string): Promise<{ usuario: string; carta: (enlace: string) => Omit<Carta, 'para'>; conEnlace: boolean } | null> {
  const cuenta = await prisma.usuarios.findUnique({ where: usuario_id === null ? { email: para } : { id: usuario_id } });
  if (cuenta === null) return null;
  const sin = (carta: Omit<Carta, 'para'>) => ({ usuario: cuenta.id, carta: () => carta, conEnlace: false });
  const con = (carta: (enlace: string) => Omit<Carta, 'para'>) => ({ usuario: cuenta.id, carta, conEnlace: true });
  switch (clase) {
    case 'contrasena':
      return cuenta.correo_confirmado_en === null ? sin(cartas.sinConfirmar(sitio)) : con(cartas.contrasena);
    case 'confirmar':
      return cuenta.email === para && cuenta.correo_confirmado_en === null ? con(cartas.confirmar) : null;
    case 'cambiar':
      // Con cuenta, la carta no lleva el enlace, pero la fila queda igual: si no, quien lo pidió lo vería en la copia de sus datos.
      return con((await prisma.usuarios.count({ where: { email: para } })) > 0 ? () => cartas.yaTieneCuenta() : cartas.cambiar);
    case 'aviso_cambio':
      return sin(cartas.avisoCambio(sitio));
    case 'aviso_contrasena':
      return sin(cartas.avisoContrasena(sitio));
    case 'no_fui_yo':
      return (await prisma.recuperaciones.count({ where: { usuario_id: cuenta.id, estado: 'avisada' } })) === 1 ? con(cartas.noFuiYo) : null;
    case 'aviso_sin_segundo_paso':
      return sin(cartas.sinSegundoPaso(sitio));
    case 'aviso_no_comprobado':
      return sin(cartas.noComprobado());
  }
}

export async function mandarCorreos(ahora: () => Date = () => new Date(), correo: Correo | null = elCorreo(), sitio: string | null = elSitio()): Promise<Mandados> {
  const cuenta: Mandados = { mandados: 0, descartados: 0, pendientes: 0 };
  if (correo === null || sitio === null) return cuenta;
  for (let n = 0; n < POR_VEZ; n += 1) {
    const hoy = ahora();
    const fila = (await prisma.correos.findFirst({ where: { mandado_en: null, probar_en: { lte: hoy } }, orderBy: [{ creado_en: 'asc' }, { id: 'asc' }] })) as Fila | null;
    if (fila === null) break;
    // Lo toma uno solo, y si se corta a la mitad se vuelve a probar: 1, 2, 4, 8 minutos… hasta una hora.
    const espera = Math.min(MINUTO * 2 ** fila.intentos, HORA);
    const { count } = await prisma.correos.updateMany({
      where: { id: fila.id, mandado_en: null, intentos: fila.intentos },
      data: { intentos: fila.intentos + 1, probar_en: new Date(hoy.getTime() + espera) },
    });
    if (count === 0) continue;
    const { dura, insistir, camino } = CLASES[fila.clase];
    const decir = hoy.getTime() - fila.creado_en.getTime() > insistir ? null : await queDecir(fila, sitio);
    const descartar = async () => {
      await prisma.correos.deleteMany({ where: { id: fila.id } });
      cuenta.descartados += 1;
    };
    if (decir === null) {
      await descartar();
      continue;
    }
    const secreto = decir.conEnlace ? randomBytes(32).toString('base64url') : null;
    if (secreto !== null) {
      const data = { usuario_id: decir.usuario, huella: createHash('sha256').update(secreto).digest('hex'), vence_en: new Date(hoy.getTime() + dura!) };
      // Primero la cuenta y después el correo, en el mismo orden que la API.
      const [, puesta] = await prisma.$transaction([
        prisma.$queryRaw`SELECT 1 FROM usuarios WHERE id = ${decir.usuario} FOR KEY SHARE`,
        prisma.correos.updateMany({ where: { id: fila.id }, data }),
      ]);
      // Se canceló en el medio: por ejemplo, ya cambió la contraseña.
      if (puesta.count === 0) continue;
    }
    try {
      await correo.mandar({ para: fila.para, ...decir.carta(`${sitio}/#/${camino}/${secreto}`) });
    } catch (err) {
      if (err instanceof NoExiste) {
        await descartar();
        continue;
      }
      // Si el servicio no anda, los demás tampoco van a salir: se sigue en la próxima.
      const pendientes = await prisma.correos.count({ where: { mandado_en: null } });
      return { ...cuenta, pendientes, falla: err instanceof Error ? err.message : 'el correo no salió' };
    }
    cuenta.mandados += 1;
    if (secreto === null) await prisma.correos.deleteMany({ where: { id: fila.id } });
    else {
      await prisma.correos.updateMany({ where: { id: fila.id }, data: { mandado_en: ahora() } });
      // Las 24 horas corren desde que el aviso salió, no desde que se pidió.
      if (fila.clase === 'no_fui_yo') {
        await prisma.recuperaciones.updateMany({ where: { usuario_id: decir.usuario, estado: 'avisada', aviso_salio_en: null }, data: { aviso_salio_en: ahora() } });
      }
      // El último que llega es el que sirve.
      await prisma.correos.deleteMany({ where: { id: { not: fila.id }, clase: fila.clase, usuario_id: decir.usuario, mandado_en: { not: null } } });
    }
  }
  return cuenta;
}
