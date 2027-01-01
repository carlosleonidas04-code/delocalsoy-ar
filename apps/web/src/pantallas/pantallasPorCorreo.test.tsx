/** 8.2 a 8.4: recuperar la contraseña, confirmar el correo y cambiarlo. El recorrido entero va en `apps/recorridos`. */
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { ConfirmarCorreo, faltaConfirmar } from '../components/cuenta/ConfirmarCorreo';
import { CorregirMisDatos } from '../components/cuenta/CorregirMisDatos';
import { OlvideMiClave } from '../components/ingreso/OlvideMiClave';
import type { UsuarioSesion } from '../lib/sesion';
import PantallaCorreo from './PantallaCorreo';
import PantallaRecuperar from './PantallaRecuperar';

const texto = (e: Parameters<typeof renderToStaticMarkup>[0]) => renderToStaticMarkup(e).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
const usuario = (algo: Partial<UsuarioSesion> = {}) => ({ id: 'x', email: 'vecina@example.org', rol: 'ciudadano', display_name: 'Ana', ...algo }) as UsuarioSesion;
const corregir = (u: UsuarioSesion) => texto(createElement(CorregirMisDatos, { usuario: u, refrescar: async () => {}, alIngresar: vi.fn() }));

describe('la cuenta, desde el correo', () => {
  it('pide el correo y dice qué pasa con quien ya no lo usa', () => {
    const t = texto(createElement(PantallaRecuperar, { enlace: null }));
    for (const parte of ['Recuperar la contraseña', 'Mandarme el enlace', '¿Ya no usás ese correo?', 'Crear otra cuenta']) expect(t).toContain(parte);
  });

  it('confirmar o cambiar el correo pide un toque: abrir el enlace no alcanza', () => {
    for (const [que, boton] of [['confirmar', 'Confirmar mi correo'], ['cambiar', 'Usar este correo'], ['no-fui-yo', 'No fui yo']] as const) {
      const t = texto(createElement(PantallaCorreo, { que, enlace: 'abc' }));
      expect(t).toContain(boton);
      expect(t).toMatch(/Fuiste vos|¿No fuiste vos|¿Fuiste vos/);
      expect(t).not.toContain('✓');
    }
  });

  it('con el enlace de la contraseña, primero se fija si sirve: no muestra el formulario ni da nada por hecho', () => {
    for (const e of [createElement(PantallaRecuperar, { enlace: 'abc' })]) {
      const t = texto(e);
      expect(renderToStaticMarkup(e)).toContain('class="esperando"'); // el texto aparece si tarda
      expect(t).not.toMatch(/✓|Guardar/);
    }
  });

  it('pide confirmar solo si la plataforma manda correos y falta', () => {
    expect(faltaConfirmar(usuario({ manda_correos: true, correo_confirmado: false }))).toBe(true);
    expect(faltaConfirmar(usuario({ manda_correos: true, correo_confirmado: true }))).toBe(false);
    expect(faltaConfirmar(usuario({ manda_correos: false, correo_confirmado: false }))).toBe(false);
    expect(faltaConfirmar(usuario())).toBe(false);
    expect(texto(createElement(ConfirmarCorreo, { reciente: true }))).toContain('Te mandamos un enlace.');
    // Todavía no se mandó nada: no lo da por mandado.
    expect(texto(createElement(ConfirmarCorreo))).not.toContain('Te mandamos');
  });

  it('el correo se cambia desde Mi cuenta solo si la plataforma puede mandar el enlace', () => {
    expect(corregir(usuario({ manda_correos: true }))).toContain('Correo nuevo');
    expect(corregir(usuario())).toContain('Todavía no se puede cambiar desde acá');
    expect(corregir(usuario())).not.toContain('Correo nuevo');
    expect(corregir(usuario())).not.toContain('vecina@example.org');
  });

  it('con un reporte a medio escribir, recuperar la contraseña se abre aparte y lo dice', () => {
    const html = renderToStaticMarkup(createElement(OlvideMiClave, { aparte: true }));
    expect(html).toContain('target="_blank"');
    expect(html).toContain('se abre aparte');
    expect(renderToStaticMarkup(createElement(OlvideMiClave))).not.toContain('target');
  });
});
