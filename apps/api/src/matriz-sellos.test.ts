import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// Matriz de sellos (C5, #412): todo sello que emite la API está documentado.
// Cada familia tiene su archivo en packages/contracts/sellos/ (la familia es lo
// que va antes del primer punto), con dominio, origen y la frase que lee la
// gente. La web lee los mismos archivos: no hay copia que mantener.
//
// 1. LOS ARCHIVOS — cada sello una vez, completo y en el archivo de su familia.
// 2. EMISORES — todo sello de dominio emitido en apps/api/src (sin .test.ts,
//    sin comentarios) está documentado: la regla 5 de docs/MANTENIMIENTO.md.
//    system.* queda excluido: son sellos internos reservados (H-01).
//
// El inverso NO se exige (R15): semillas SQL emiten sellos documentados que
// no aparecen en apps/api/src (patrimonio.ingestado, fuente.registrada,
// subnodo.creado, operativa.ingestado, capa.registrada, corredor.creado).

const RAIZ = new URL('../../../', import.meta.url);
const DIR_SELLOS = new URL('packages/contracts/sellos/', RAIZ);

interface Sello {
  sello: string;
  dominio: string;
  origen: string;
  frase: string;
}
const familias = readdirSync(DIR_SELLOS).map((archivo) => {
  const texto = readFileSync(new URL(archivo, DIR_SELLOS), 'utf8');
  return { archivo, texto, sellos: JSON.parse(texto) as Sello[] };
});
const documentados = new Set(familias.flatMap((f) => f.sellos.map((s) => s.sello)));

describe('C5 (#412) — los archivos de packages/contracts/sellos/', () => {
  it('la lectura encuentra los sellos de siempre', () => {
    expect(documentados.size).toBeGreaterThan(100);
    for (const canon of ['reporte.recibido', 'cluster.creado', 'residencia.declarada', 'comercio.ingestado', 'pedido.presentado']) {
      expect([...documentados]).toContain(canon);
    }
  });

  it.each(familias)('$archivo: completo, sin repetidos, por orden alfabético y de una sola familia', ({ archivo, texto, sellos }) => {
    expect(sellos.length).toBeGreaterThan(0);
    // JSON.parse se queda con la última clave repetida, sin avisar.
    expect(JSON.stringify(sellos, null, 2) + '\n').toBe(texto);
    const nombres = sellos.map((s) => s.sello);
    expect(nombres).toEqual([...new Set(nombres)].sort());
    for (const s of sellos) {
      expect(s.sello.split('.')[0] + '.json').toBe(archivo);
      expect(Object.keys(s)).toEqual(['sello', 'dominio', 'origen', 'frase']);
      for (const campo of Object.values(s)) expect(campo.trim(), s.sello).not.toBe('');
    }
  });
});

// Emisores: escaneo de apps/api/src sin .test.ts ni comentarios.
function sinComentarios(src: string): string {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .split('\n')
    .map((l) => (l.trim().startsWith('//') ? '' : l))
    .join('\n');
}

const DIR_API = fileURLToPath(new URL('apps/api/src', RAIZ));
const archivosApi: string[] = [];
for (const entrada of readdirSync(DIR_API, { withFileTypes: true })) {
  if (entrada.isDirectory()) {
    for (const sub of readdirSync(DIR_API + '/' + entrada.name, { withFileTypes: true })) {
      if (sub.isFile() && sub.name.endsWith('.ts') && !sub.name.endsWith('.test.ts')) {
        archivosApi.push(entrada.name + '/' + sub.name);
      }
    }
  } else if (entrada.isFile() && entrada.name.endsWith('.ts') && !entrada.name.endsWith('.test.ts')) {
    archivosApi.push(entrada.name);
  }
}

// Formas en que una ruta nombra un sello. nucleo/registrar() lo recibe con la
// clave «tipo», y cada ruta que migró (WP-1.2 y WP-1.3) dejó de estar a la
// vista del escaneo: de 59 sellos se bajó a 34 y nadie se enteró, porque el
// piso era 20. Ahora se leen todas las formas, incluidas las rutas que
// todavía usan «sellar(…)» propio y los sellos que elige una condición
// (cuentan las dos salidas).
const SELLO = '[a-z][a-z0-9_]*(?:\\.[a-z][a-z0-9_]*)+';
const RES_EMISION = [
  new RegExp("sellar(?:Evento)?\\(\\s*'(" + SELLO + ")'", 'g'),
  new RegExp("type:\\s*'(" + SELLO + ")'", 'g'),
  new RegExp("tipo:\\s*'(" + SELLO + ")'", 'g'),
  new RegExp("\\?\\s*'(" + SELLO + ")'\\s*:\\s*'" + SELLO + "'", 'g'),
  new RegExp("\\?\\s*'" + SELLO + "'\\s*:\\s*'(" + SELLO + ")'", 'g'),
  new RegExp("=\\s*'(" + SELLO + ")';", 'g'),
];

const emisores = new Map<string, string[]>();
for (const rel of archivosApi) {
  const src = sinComentarios(readFileSync(DIR_API + '/' + rel, 'utf8'));
  for (const re of RES_EMISION) {
    re.lastIndex = 0;
    for (let m = re.exec(src); m !== null; m = re.exec(src)) {
      const sello = m[1];
      if (sello.startsWith('system.')) continue; // reservados H-01: fuera de la matriz
      if (!emisores.has(sello)) emisores.set(sello, []);
      emisores.get(sello)!.push(rel);
    }
  }
}

describe('C5 (#412) — todo sello emitido en apps/api/src está documentado', () => {
  it('el escaneo encuentra emisores (guard anti-regex-podrido: >= 100)', () => {
    expect(emisores.size).toBeGreaterThanOrEqual(100);
  });

  for (const [sello, archivos] of emisores) {
    it('sello ' + sello + ' (' + archivos.join(', ') + ') está en packages/contracts/sellos/', () => {
      expect(documentados.has(sello)).toBe(true);
    });
  }
});
