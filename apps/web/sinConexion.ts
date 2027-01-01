import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';

/** Lo que sw.js trae escrito y la compilación completa. */
const VERSION = '__COMPILACION__';
const INICIO = 'const INICIO = [];';
/** La de inicio, y la bienvenida: quien entró una sola vez puede no haberla terminado. */
const PANTALLAS = ['/src/pantallas/PantallaInicio.tsx', '/src/pantallas/PantallaBienvenida.tsx'];

interface Archivo {
  type: string;
  facadeModuleId?: string | null;
  imports?: string[];
  viteMetadata?: { importedCss: Set<string> };
}

/** Lo primero que se ve y todo lo que necesita para dibujarse. */
export function archivosDeInicio(compilado: Record<string, Archivo>): string[] {
  const suyos = new Set<string>();
  const sumar = (nombre: string): void => {
    if (suyos.has(nombre)) return;
    suyos.add(nombre);
    compilado[nombre]?.imports?.forEach(sumar);
    compilado[nombre]?.viteMetadata?.importedCss.forEach((css) => suyos.add(css));
  };
  for (const pantalla of PANTALLAS) {
    const entrada = Object.keys(compilado).find((n) => compilado[n].facadeModuleId?.endsWith(pantalla));
    if (entrada === undefined) throw new Error(`no está ${pantalla} en lo compilado`);
    sumar(entrada);
  }
  return [...suyos].sort().map((n) => `/${n}`);
}

/**
 * Cada compilación distinta deja un sw.js distinto: así el teléfono se entera de que
 * hay una versión nueva, guarda la página con sus archivos y borra lo de la anterior.
 */
export function sellarSw(carpeta: string, inicio: string[]): string {
  const archivo = path.join(carpeta, 'sw.js');
  const codigo = readFileSync(archivo, 'utf8');
  for (const marca of [VERSION, INICIO]) if (!codigo.includes(marca)) throw new Error(`sw.js no tiene ${marca}`);
  // Con uno que falte, el teléfono no guardaría nada.
  for (const ruta of inicio) if (!existsSync(path.join(carpeta, ruta))) throw new Error(`sw.js nombra ${ruta}, que no se compiló`);
  const resumen = createHash('sha256').update(inicio.join());
  // La página nombra los archivos de /assets/ con su huella: alcanza con lo que está suelto.
  const sueltos = readdirSync(carpeta, { withFileTypes: true }).filter((e) => e.isFile()).map((e) => e.name).sort();
  for (const nombre of sueltos) resumen.update(nombre).update(readFileSync(path.join(carpeta, nombre)));
  const version = resumen.digest('hex').slice(0, 12);
  writeFileSync(archivo, codigo.replace(VERSION, version).replace(INICIO, `const INICIO = ${JSON.stringify(inicio)};`));
  return version;
}

export const sinConexion = (): Plugin => {
  let carpeta = '';
  return {
    name: 'delocalsoy-sin-conexion',
    apply: 'build',
    configResolved: (c) => { carpeta = path.resolve(c.root, c.build.outDir); },
    // Ya escrito todo: antes de eso, Vite todavía cambia nombres.
    writeBundle: {
      sequential: true,
      order: 'post',
      handler(_opciones, compilado) { sellarSw(carpeta, archivosDeInicio(compilado as unknown as Record<string, Archivo>)); },
    },
  };
};
