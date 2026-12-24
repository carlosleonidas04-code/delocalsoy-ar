import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { esRastro } from './lib/rastroPersona.js';

// Plataforma Social León XIV — M5-S5 (#502, épica #459): compuertas
// transversales server-side (ECO-10, conexión C11).
//
// Scope honesto: el gate WCAG 2.2 AA (ADR-061) es criterio EV de PANTALLAS —
// sin UI construida no hay AA que romper; entra como diente de CI en el PR
// de UI cuando el DH decida diseñar la interfaz del módulo Social. La regla
// de UI «sin ranking ni métricas de productividad de personas» SÍ tiene
// diente server-side hoy: es R5/ADR-036 (jamás rúbricas que puntúen
// personas) y ADR-069 (k≥5 en todo agregado público), y se verifica aquí de
// forma transversal sobre TODO el directorio de rutas, no solo el módulo
// Social. Cuatro dientes que fallan ruidosamente si el código diverge
// (patrón matriz-sellos.test.ts: guard anti-regex-podrido).

const RAIZ = new URL('../../../', import.meta.url);
const RUTAS = new URL('apps/api/src/routes/', RAIZ);

const archivos = readdirSync(RUTAS)
  .filter((f) => f.endsWith('.ts') && !f.endsWith('.test.ts'))
  .sort();

// Payloads planos de sellos: sellar('tipo', { ...campos }). Un campo que
// identifique a la persona en el sello rompe el diente: el libro de sellos
// es lectura pública (GET /api/sellos) y la compuerta anti-PII es
// server-side (ADR-027/Ley 25.326) — el pseudónimo sha32 de una persona es
// un identificador estable por persona: jamás entra a un sello público.
//
// Se leen las tres formas de sellar: sellar(…) y sellarEvento(…) propios, y
// { tipo, payload } de nucleo/registrar(). Con cada ruta que migró al núcleo
// (WP-1.2 y WP-1.3) este diente dejaba de verla, hasta quedar en cero. El tipo
// puede salir de una condición: por eso se toma el texto entero.
const RES_SELLO = [
  /sellar(?:Evento)?\(\s*([^\n{]*?'[a-z][a-z0-9_.]+'[^\n{]*?)\s*,\s*\{([^}]*)\}/g,
  /\btipo:\s*([^\n{]*?'[a-z][a-z0-9_.]+'[^\n{]*?),\s*payload:\s*\{([^}]*)\}/g,
];
// Capa 1 (decisión DH 23-dic-2026, auditoría del #1125): se suman los 20
// nombres de seudónimo que ya viajaban en sellos existentes y el diente no
// veía (moderador_hash, emisor_hash, custodio_hash, par_hash…, la lista de
// la auditoría). La DEUDA salta de 27 a 55: desde HOY la lista solo puede
// achicarse — un sello nuevo con cualquiera de estos campos falla, y
// limpiar uno (capa 2, el ritmo lo decide la DH) lo saca de acá.
const CAMPOS_PROHIBIDOS = [
  'titular_hash',
  'created_by_hash',
  'preparador_hash',
  'usuario_id',
  'created_by',
  'titular',
  'moderador_hash',
  'actualizado_por_hash',
  'rechazado_por_hash',
  'verificado_por_hash',
  'desistido_por_hash',
  'reclamado_por_hash',
  'identificador_hash',
  'creado_por_hash',
  'propuesta_por_hash',
  'propuesto_por_hash',
  'aceptada_por_hash',
  'aceptado_por_hash', // vínculo (cuidados) — misma familia, género distinto
  'evaluado_por_hash',
  'ratificado_por_hash',
  'practicante_hash',
  'emisor_hash',
  'custodio_hash',
  'observador_hash',
  'admin_hash',
  'reportante_hash',
  'par_hash',
];
const RE_PROHIBIDO = new RegExp('\\b(?:' + CAMPOS_PROHIBIDOS.join('|') + ')\\b');

// Deuda conocida: sellos que ya llevaban el seudónimo cuando el diente volvió
// a ver todas las rutas (23-dic-2026). Con la capa 1 (DH 23-dic-2026) el
// diente se agrandó — 20 nombres más pasan a ser prohibidos y la DEUDA salta
// de 27 a 55 tipos. La lista solo puede achicarse desde HOY: un sello nuevo
// con un identificador falla, y limpiar uno (capa 2) lo saca de acá.
const DEUDA = [
  'activo.estado_cambiado',
  'activo.propuesto',
  'comercio.atributos_editados',
  'comercio.estado_cambiado',
  'comercio.habilitacion_actualizada',
  'comercio.ingestado',
  'comercio.relay_recibido',
  'comercio.titularidad_desistida',
  'comercio.titularidad_rechazada',
  'comercio.titularidad_reclamada',
  'comercio.titularidad_verificada',
  'comunicacion.aviso_publicado',
  'convenio.declarado',
  'convenio.referencia_enlazada',
  'curricular.curso_declarado',
  'ficha_valoracion.estado_cambiado',
  'ficha_valoracion.propuesta',
  'ingesta.creada',
  'ingesta.estado_cambiado',
  'oportunidad.conexion_creada',
  'oportunidad.estado_cambiado',
  'oportunidad.evidencia_validada',
  'oportunidad.propuesta',
  'oportunidad.scoring_declarado',
  'patrimonio.consentido',
  'patrimonio.custodiado',
  'patrimonio.observado',
  'portafolio.evidencia_declarada',
  'pps.estado_cambiado',
  'pps.proyecto_declarado',
  'practica.acreditada',
  'producto.atributos_editados',
  'producto.estado_cambiado',
  'producto.propuesto',
  'reciprocidad.acreditacion_rechazada',
  'reciprocidad.acreditacion_registrada',
  'reciprocidad.gasto_aceptado',
  'reciprocidad.gasto_propuesto',
  'reciprocidad.gasto_rechazado',
  'referente.ratificado',
  'reporte.estado_cambiado',
  'reporte.recibido',
  'salud.agregado_ingestado',
  'social.actor_declarado',
  'social.conexion_aceptada',
  'social.conexion_propuesta',
  'social.cuidado_demanda_declarada',
  'social.cuidado_oferta_estado',
  'social.cuidado_oferta_publicada',
  'social.hogar_declarado',
  'social.perfil_cuidados_declarado',
  'social.referencia_enlazada',
  'social.vinculo_aceptado',
  'social.vinculo_evaluado',
  'social.vinculo_propuesto',
];

// Dominios del módulo Social con agregado público (épica #459, ADR-069).
const CON_AGREGADO = ['hogares.ts', 'cuidados.ts', 'capacidades.ts', 'destrezas.ts', 'apoyoLaboral.ts'];

// Todo el módulo Social (M0..M5) para el diente anti-ranking.
const SOCIALES = [
  'hogares.ts', 'referentes.ts', 'referenciasExternas.ts', 'conexiones.ts',
  'scoringSocial.ts', 'reciprocidad.ts', 'comision.ts', 'cuidados.ts',
  'capacidades.ts', 'destrezas.ts', 'apoyoLaboral.ts',
];

describe('M5-S5 (#502) — compuertas transversales server-side (épica #459)', () => {
  it('diente 1 — ningún sello de la API lleva un identificador de persona (anti-PII sin eco, ADR-027/Ley 25.326)', () => {
    let escaneados = 0;
    const conIdentificador = new Set<string>();
    for (const f of archivos) {
      const src = readFileSync(new URL(f, RUTAS), 'utf8');
      for (const re of RES_SELLO) {
        for (const m of src.matchAll(re)) {
          escaneados += 1;
          if (!RE_PROHIBIDO.test(m[2])) continue;
          for (const s of m[1].matchAll(/'([a-z][a-z0-9_]*(?:\.[a-z0-9_]+)+)'/g)) conIdentificador.add(s[1]);
        }
      }
    }
    expect([...conIdentificador].sort()).toEqual(DEUDA);
    expect(escaneados).toBeGreaterThanOrEqual(100); // guard anti-regex-podrido
  });

  it('diente 2 — todo agregado público del módulo Social declara el gate k≥5 (ADR-069) y el insuficiente honesto (R15)', () => {
    expect(CON_AGREGADO.length).toBeGreaterThanOrEqual(5);
    for (const f of CON_AGREGADO) {
      const src = readFileSync(new URL(f, RUTAS), 'utf8');
      expect(src, f + ' debe declarar ADR-069').toContain('ADR-069');
      expect(src, f + ' debe declarar el vacío honesto').toMatch(/insuficiente|>= 5|< 5/);
    }
  });

  it('diente 3 — anti-ranking (R5/ADR-036): ningún orden por score en el módulo Social; la fórmula publicada es la única superficie de scoring', () => {
    for (const f of SOCIALES) {
      const src = readFileSync(new URL(f, RUTAS), 'utf8');
      expect(src, f).not.toMatch(/orderBy[\s\S]{0,60}score/i);
    }
    const formula = readFileSync(new URL('scoringSocial.ts', RUTAS), 'utf8');
    expect(formula).toContain('ADR-047'); // fórmula PUBLICADA y VERSIONADA — jamás score opaco
    expect(formula).not.toMatch(/prisma\.[a-z_]+\.(findMany|findFirst)/); // la fórmula no lee personas
  });

  it('diente 4 — la lectura pública del libro sanea TODO campo prohibido acá (capa 1, DH 23-dic-2026)', () => {
    // El saneo de GET /api/sellos (lib/rastroPersona.ts) tiene que cubrir
    // cada nombre de esta lista: el diente 1 evita que se ESCRIBA; este
    // diente evita que se PUBlique si igual se escribió (los cuatro tipos
    // ciegos de la auditoría ya vivían en el libro).
    for (const campo of CAMPOS_PROHIBIDOS) {
      expect(esRastro(campo), campo + ' debe ser rastro para el saneo de la lectura').toBe(true);
    }
    // Los identificadores sin «_hash» del espejo de contacto de lib/kanon.ts
    // (M9-S4) y la huella de urna (mezcla al votante, ADR-076) también:
    // jamás en el libro público.
    for (const campo of ['email', 'cuil', 'cuit', 'dni', 'telefono', 'direccion', 'huella']) {
      expect(esRastro(campo), campo).toBe(true);
    }
  });
});
