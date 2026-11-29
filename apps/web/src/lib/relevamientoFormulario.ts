// REF-R10b (#669, épica REF #633): lógica pura del formulario de relevamiento
// de tramos bajo práctica acreditada (LIC-03, Opción B). Espejo EXACTO del
// contrato ReportePracticaAltaSchema (LIC-R3 #452): version 'v1.0', método,
// 4 dimensiones de TEXTO del espacio (jamás puntajes, R5/ADR-036) y evidencia
// obligatoria (ADR-035), fecha real no futura (R15). «No lo sé» es una
// declaración explícita que viaja como texto, nunca un «No» (fichas v1.2).
// Suite node sin jsdom: el panel (components/relevamiento/) es presentación.

import { ErrorA1, type RelevamientoTramoAlta } from './artefactoA1';
import type { EstadoSesion } from './sesion';

export type EstadoFormularioSesion = 'sin_sesion' | 'con_sello' | 'sin_sello' | 'sin_dato';

/** El sello real de la sesión manda (PIZ-R7/EV-121): null es «sin dato»
 * honesto — el formulario no se muestra para evitar un 403 evitable. */
export function estadoFormularioSegunSesion(estado: EstadoSesion): EstadoFormularioSesion {
  if (estado.tipo !== 'sesion') {
    return 'sin_sesion';
  }
  const sello = estado.usuario.practica_acreditada;
  if (sello === true) {
    return 'con_sello';
  }
  if (sello === false) {
    return 'sin_sello';
  }
  return 'sin_dato';
}

/** «No lo sé» (fichas v1.2): declaración explícita ≥ 10 caracteres que viaja
 * como texto — JAMÁS un vacío convertido en «No» (R15). */
export const FRASE_NO_LO_SE = 'No lo sé — sin observación de campo para esta dimensión en este relevamiento.';

export const TIPOS_EVIDENCIA_RELEVAMIENTO: ReadonlyArray<{
  valor: 'fotografia_tramo' | 'observacion_campo' | 'documento_publico';
  etiqueta: string;
}> = [
  { valor: 'fotografia_tramo', etiqueta: 'Fotografía del tramo (jamás de personas)' },
  { valor: 'observacion_campo', etiqueta: 'Observación de campo' },
  { valor: 'documento_publico', etiqueta: 'Documento público' },
];

export interface DatosRelevamientoFormulario {
  tramoId: string;
  tramoLat: number | null;
  tramoLng: number | null;
  fecha: string;
  categoria: string;
  descripcion: string;
  metodo: string;
  funcional: string;
  seguridad: string;
  confort: string;
  destino: string;
  evidenciaTipo: string;
  evidenciaDescripcion: string;
  evidenciaUrl: string;
}

/** Fecha de HOY en YYYY-MM-DD (zona local del navegador). */
export function hoyISO(): string {
  const ahora = new Date();
  const desplazado = new Date(ahora.getTime() - ahora.getTimezoneOffset() * 60000);
  return desplazado.toISOString().slice(0, 10);
}

/** La fecha del relevamiento ya ocurrió: una fecha futura no se releva (R15). */
export function fechaFutura(fecha: string, hoy: string): boolean {
  const valor = fecha.trim();
  return valor !== '' && valor > hoy;
}

/** Validación por paso con lenguaje de producto, sin códigos internos (REF-R4).
 * La API sigue siendo la compuerta real: esto es ayuda para no enviar basura. */
export function validarPasoFormulario(paso: 1 | 2 | 3, datos: DatosRelevamientoFormulario, hoy: string): string[] {
  const errores: string[] = [];
  if (paso === 1) {
    if (datos.tramoId.trim() === '') {
      errores.push('Elegí el tramo que relevaste.');
    } else if (datos.tramoLat === null || datos.tramoLng === null) {
      errores.push('El tramo elegido no tiene punto asociado en la capa: el relevamiento exige coordenadas reales y no se simulan. Elegí otro tramo.');
    }
    if (datos.fecha.trim() === '') {
      errores.push('Cargá la fecha del relevamiento.');
    } else if (fechaFutura(datos.fecha, hoy)) {
      errores.push('La fecha del relevamiento no puede ser futura: el relevamiento ya ocurrió.');
    }
  }
  if (paso === 2) {
    if (datos.categoria.trim() === '') {
      errores.push('Elegí la categoría del relevamiento.');
    }
    if (datos.descripcion.trim().length < 10) {
      errores.push('La descripción requiere al menos 10 caracteres.');
    }
    if (datos.metodo.trim().length < 10) {
      errores.push('El método requiere al menos 10 caracteres (¿cómo relevaste?).');
    }
    if (datos.funcional.trim().length < 10) {
      errores.push('La dimensión Funcional requiere al menos 10 caracteres, o elegí «No lo sé».');
    }
    if (datos.seguridad.trim().length < 10) {
      errores.push('La dimensión Seguridad requiere al menos 10 caracteres, o elegí «No lo sé».');
    }
    if (datos.confort.trim().length < 10) {
      errores.push('La dimensión Confort requiere al menos 10 caracteres, o elegí «No lo sé».');
    }
    if (datos.destino.trim().length < 10) {
      errores.push('La dimensión Destinos requiere al menos 10 caracteres, o elegí «No lo sé».');
    }
  }
  if (paso === 3) {
    if (datos.evidenciaTipo.trim() === '') {
      errores.push('Elegí el tipo de evidencia.');
    }
    if (datos.evidenciaDescripcion.trim().length < 10) {
      errores.push('La descripción de la evidencia requiere al menos 10 caracteres.');
    }
    const url = datos.evidenciaUrl.trim();
    if (url !== '' && !/^https?:\/\/\S+$/.test(url)) {
      errores.push('La URL de la evidencia debe empezar por http:// o https://.');
    }
  }
  return errores;
}

export interface PayloadRelevamiento {
  nodo_key: string;
  categoria: string;
  descripcion: string;
  lat: number;
  lng: number;
  relevamiento: RelevamientoTramoAlta;
}

/** Payload exacto del canal acreditado: alta CORE-005 + frame «relevamiento»
 * (PracticaRelevamientoDetalleSchema, version 'v1.0'). */
export function armaPayloadRelevamiento(nodoKey: string, datos: DatosRelevamientoFormulario): PayloadRelevamiento {
  const evidencia: RelevamientoTramoAlta['evidencia'] = {
    evidence_type: datos.evidenciaTipo.trim() as 'fotografia_tramo' | 'observacion_campo' | 'documento_publico',
    descripcion: datos.evidenciaDescripcion.trim(),
  };
  const url = datos.evidenciaUrl.trim();
  if (url !== '') {
    evidencia.reference_url = url;
  }
  return {
    nodo_key: nodoKey,
    categoria: datos.categoria.trim(),
    descripcion: datos.descripcion.trim(),
    lat: datos.tramoLat as number,
    lng: datos.tramoLng as number,
    relevamiento: {
      feature_id: datos.tramoId.trim(),
      version: 'v1.0',
      fecha_relevamiento: datos.fecha.trim(),
      metodo: datos.metodo.trim(),
      dimensiones: {
        funcional: datos.funcional.trim(),
        seguridad: datos.seguridad.trim(),
        confort: datos.confort.trim(),
        destino: datos.destino.trim(),
      },
      evidencia,
    },
  };
}

/** Errores honestos del envío (R5): el 403 sin sello tiene SU propio mensaje. */
export function mensajeDeEnvioRelevamiento(error: unknown): string {
  if (!(error instanceof ErrorA1)) {
    return 'No se pudo registrar el relevamiento en este momento.';
  }
  if (error.codigo === 'sin_sello') {
    return 'La API rechazó el envío: tu cuenta no tiene la práctica acreditada (LIC-03, Opción B).';
  }
  if (error.codigo === 'pii') {
    return 'El texto contiene datos personales identificables: escribí el estado del espacio, no de las personas.';
  }
  return error.message || 'No se pudo registrar el relevamiento en este momento.';
}

export function textoExitoRelevamiento(idempotente: boolean): string {
  if (idempotente) {
    return 'Este relevamiento ya estaba registrado: el mismo tramo con la misma fecha no se duplica.';
  }
  return 'Relevamiento registrado: nace «received» y la moderación es la validación. Relevar un tramo no lo declara reparado ni mejorado.';
}