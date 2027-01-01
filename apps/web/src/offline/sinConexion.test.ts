import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { archivosDeInicio, sellarSw } from '../../sinConexion';

const sw = readFileSync(new URL('../../public/sw.js', import.meta.url), 'utf8');
function compilada(pagina: string): string {
  const carpeta = mkdtempSync(path.join(tmpdir(), 'sw-'));
  writeFileSync(path.join(carpeta, 'sw.js'), sw);
  writeFileSync(path.join(carpeta, 'index.html'), pagina);
  mkdirSync(path.join(carpeta, 'assets'));
  for (const f of ['i.js', 'j.js']) writeFileSync(path.join(carpeta, 'assets', f), '');
  return carpeta;
}

describe('sw.js se completa al compilar', () => {
  it('su versión cambia con lo compilado, y es la misma si no cambió nada', () => {
    const a = compilada('<script src="/assets/index-a.js">');
    const version = sellarSw(a, ['/assets/i.js']);
    const sellado = readFileSync(path.join(a, 'sw.js'), 'utf8');
    expect(sellado).toContain(`'delocalsoy-${version}'`);
    expect(sellado).toContain('const INICIO = ["/assets/i.js"];');
    expect(sellarSw(compilada('<script src="/assets/index-a.js">'), ['/assets/i.js'])).toBe(version);
    expect(sellarSw(compilada('<script src="/assets/index-b.js">'), ['/assets/i.js'])).not.toBe(version);
    expect(sellarSw(compilada('<script src="/assets/index-a.js">'), ['/assets/j.js'])).not.toBe(version);
  });

  it('si no tiene dónde escribir o nombra un archivo que no está, la compilación falla', () => {
    const a = compilada('x');
    sellarSw(a, []);
    expect(() => sellarSw(a, [])).toThrow('no tiene');
    expect(() => sellarSw(compilada('x'), ['/assets/no-esta.js'])).toThrow('no se compiló');
  });

  it('el inicio y la bienvenida van con lo que importan y sus estilos', () => {
    const chunk = (imports: string[], css: string[] = [], facadeModuleId: string | null = null) =>
      ({ type: 'chunk', imports, facadeModuleId, viteMetadata: { importedCss: new Set(css) } });
    expect(archivosDeInicio({
      'assets/i.js': chunk(['assets/p.js'], ['assets/i.css'], '/x/src/pantallas/PantallaInicio.tsx'),
      'assets/p.js': chunk(['assets/i.js'], ['assets/p.css']),
      'assets/b.js': chunk(['assets/p.js'], ['assets/b.css'], '/x/src/pantallas/PantallaBienvenida.tsx'),
      'assets/otra.js': chunk([]),
    })).toEqual(['/assets/b.css', '/assets/b.js', '/assets/i.css', '/assets/i.js', '/assets/p.css', '/assets/p.js']);
    expect(() => archivosDeInicio({ 'assets/otra.js': chunk([]) })).toThrow();
  });
});
