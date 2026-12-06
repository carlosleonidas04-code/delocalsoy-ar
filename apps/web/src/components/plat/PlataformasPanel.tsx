// ÁREA DE ECONOMÍA DE PLATAFORMAS DEL TERRITORIO — PLAT-R1 (épica #817).
// Panel del módulo M-PLAT bajo #lab: PRESENTACIÓN PURA sobre
// lib/plataformas.ts (fuente única de verdad). Sin fetch, sin estado, sin
// rutas nuevas (openapi intacta). WCAG 2.2 AA: aria-live (patrón EV-122),
// tokens REF-R2. R15: los vacíos se muestran como vacíos. Anti-ranking:
// las estructuras se muestran por orden de aparición del diseño
// ratificado, sin puntaje ni gráfico comparativo.

import { DatoConFuente } from '../base/DatoConFuente';
import { PieDeFuente } from '../base/PieDeFuente';
import { AUTODIAGNOSTICO_PROCOMUN, REGLA_AUTODIAGNOSTICO, type EstadoItemProcomun } from '../../lib/plataformasProcomun';
import {
  AMBITOS_PRACTICA,
  DEFINICIONES,
  CAMPOS_DIRECTORIO_PLATAFORMA,
  CLAUSULAS_REGLA_DIRECTORIO,
  DIRECTORIO_PLATAFORMAS_TERRITORIO,
  FACTORES_EXITO_PLATAFORMA_PUBLICA,
  LIMITE_DE_ROL,
  MATRIZ_SECTOR_MODULO,
  MODELOS_INGRESOS,
  PIE_FUENTE_MODULO,
  REGLA_DECLARACION,
  REGLA_USO_FUENTE,
  ROLES_ADMINISTRACION_LOCAL,
  SIN_INGESTA_DE_SERVIDOR,
  TERMINO_PARAGUAS,
  TERCEROS_LUGARES,
  TIPOS_PROPOSITO_PLATAFORMA,
  TIPOS_RELACION,
  TIPOS_TRANSACCION,
  USO_AMATEUR_O_PROFESIONAL,
  type EstadoEstructuraPlat,
} from '../../lib/plataformas';

const ROTULO_ESTADO: Record<EstadoEstructuraPlat, string> = {
  referencia_teorica: 'referencia teórica',
  sin_ingesta: 'sin ingesta',
};

const ROTULO_PROCOMUN: Record<EstadoItemProcomun, string> = {
  evidenciado: 'evidenciado',
  vacio_declarado: 'vacío declarado',
};

export function PlataformasPanel() {
  return (
    <section id="plat" className="card plat-panel" data-state="ok">
      <h2>Economía de plataformas del territorio (v0.1)</h2>
      <p className="plat-panel__aviso" role="status" aria-live="polite">
        {SIN_INGESTA_DE_SERVIDOR}
      </p>
      <p className="plat-panel__aviso">{REGLA_USO_FUENTE}</p>
      <p className="plat-panel__aviso">{REGLA_DECLARACION}</p>

      <div className="plat-panel__seccion">
        <h3>¿De qué hablamos cuando hablamos de economía de plataformas?</h3>
        <p className="plat-panel__estado">
          La propia jerga del fenómeno es su primer reto: estos términos se leen como
          formulación propia, por orden de aparición.
        </p>
        <ul className="plat-panel__datos">
          {DEFINICIONES.map((d) => (
            <li key={d.clave}>
              <strong>{d.rotulo}</strong>
              <p className="plat-panel__estado">{d.definicion} (estado: {ROTULO_ESTADO[d.estado]})</p>
            </li>
          ))}
        </ul>
        <p className="plat-panel__estado">{TERMINO_PARAGUAS}</p>
      </div>

      <div className="plat-panel__seccion">
        <h3>Plataformas responsables y procomún: autodiagnóstico de esta plataforma</h3>
        <p className="plat-panel__estado">
          Una plataforma responsable integra en su diseño los intereses de todos sus
          participantes, incluidos los impactados por sus externalidades. Este es el
          autodiagnóstico ítem por ítem, con evidencia real o vacío declarado
          (jamás auto-puntaje).
        </p>
        <ul className="plat-panel__datos">
          {AUTODIAGNOSTICO_PROCOMUN.map((i) => (
            <li key={i.clave}>
              <strong>{i.item}</strong>
              <p className="plat-panel__estado">{i.compromiso}</p>
              <p className="plat-panel__estado">
                {i.estado === 'vacio_declarado' ? 'Vacío declarado: ' : 'Evidencia: '}
                {i.evidencia} (estado: {ROTULO_PROCOMUN[i.estado]})
              </p>
            </li>
          ))}
        </ul>
        <p className="plat-panel__estado" role="note">{REGLA_AUTODIAGNOSTICO}</p>
      </div>

      <div className="plat-panel__seccion">
        <h3>Cuatro ámbitos de práctica</h3>
        <ul className="plat-panel__datos">
          {AMBITOS_PRACTICA.map((a) => (
            <li key={a.clave}>
              <strong>{a.ambito}</strong>
              <p className="plat-panel__estado">{a.definicion}</p>
              <p className="plat-panel__estado">
                En esta plataforma: {a.correlato_plataforma}
                {'limite' in a && a.limite ? ' — Límite: ' + a.limite : ''}
              </p>
            </li>
          ))}
        </ul>
      </div>

      <div className="plat-panel__seccion">
        <h3>Quién crea y sostiene una plataforma: cinco propósitos</h3>
        <ul className="plat-panel__datos">
          {TIPOS_PROPOSITO_PLATAFORMA.map((p) => (
            <li key={p.clave}>
              <strong>{p.proposito}</strong>
              <p className="plat-panel__estado">{p.correlato} (estado: {ROTULO_ESTADO[p.estado]})</p>
            </li>
          ))}
        </ul>
      </div>

      <div className="plat-panel__seccion">
        <h3>Cómo se relacionan y transaccionan</h3>
        <ul className="plat-panel__datos">
          {TIPOS_RELACION.map((r) => (
            <li key={r.clave}>
              <strong>{r.relacion}</strong> — {r.ejemplo}
            </li>
          ))}
        </ul>
        <ul className="plat-panel__datos">
          {USO_AMATEUR_O_PROFESIONAL.map((u) => (
            <li key={u.clave}>
              <strong>{u.uso}</strong> — {u.implicancia}
            </li>
          ))}
        </ul>
        <ul className="plat-panel__datos">
          {TIPOS_TRANSACCION.map((t) => (
            <li key={t.clave}>
              <strong>{t.transaccion}</strong> — {t.definicion}
            </li>
          ))}
        </ul>
      </div>

      <div className="plat-panel__seccion">
        <h3>Cómo se sostienen: nueve modelos de ingresos</h3>
        <ul className="plat-panel__datos">
          {MODELOS_INGRESOS.map((m) => (
            <li key={m.clave}>
              <strong>{m.modelo}</strong> — {m.descripcion}
              {'advertencia' in m && m.advertencia ? (
                <p className="plat-panel__estado" role="alert">{m.advertencia}</p>
              ) : null}
            </li>
          ))}
        </ul>
      </div>

      <div className="plat-panel__seccion">
        <h3>Qué hace que funcione (reformulado para una plataforma pública)</h3>
        <ul className="plat-panel__datos">
          {FACTORES_EXITO_PLATAFORMA_PUBLICA.map((f) => (
            <li key={f.clave}>
              <strong>{f.factor}</strong>
              <p className="plat-panel__estado">{f.reformulacion}</p>
              <p className="plat-panel__estado">En esta plataforma: {f.correlato}</p>
            </li>
          ))}
        </ul>
      </div>

      <div className="plat-panel__seccion">
        <h3>El papel del Estado: cuatro roles con sus límites</h3>
        <ul className="plat-panel__datos">
          {ROLES_ADMINISTRACION_LOCAL.map((r) => (
            <li key={r.clave}>
              <strong>{r.rol}</strong>
              <p className="plat-panel__estado">{r.correlato}</p>
              <p className="plat-panel__estado">Estructuras: {r.correlato_estructuras}</p>
              <p className="plat-panel__estado" role="note">Límite: {r.limite}</p>
            </li>
          ))}
        </ul>
      </div>

      <div className="plat-panel__seccion">
        <h3>Ocho sectores del territorio</h3>
        <p className="plat-panel__estado">
          Cada sector del fenómeno se ancla a estructuras existentes o se declara
          vacío; ninguna fila compara, puntúa ni clasifica nodos.
        </p>
        <ul className="plat-panel__datos">
          {MATRIZ_SECTOR_MODULO.map((s) => (
            <li key={s.sector}>
              <strong>{s.sector}</strong> → {s.modulo}
              <p className="plat-panel__estado">{s.nota}</p>
            </li>
          ))}
        </ul>
      </div>

      <div className="plat-panel__seccion">
        <h3>Plataformas del territorio y terceros lugares: estructuras nacidas vacías</h3>
        <p className="plat-panel__estado">{TERCEROS_LUGARES.regla} {TERCEROS_LUGARES.compuerta}</p>
        <p className="plat-panel__estado">{DIRECTORIO_PLATAFORMAS_TERRITORIO.regla}</p>
        <p className="plat-panel__estado">{DIRECTORIO_PLATAFORMAS_TERRITORIO.compuerta}</p>
        <p className="plat-panel__estado">Campos futuros del registro, cada uno con su regla de carga:</p>
        <ul className="plat-panel__datos">
          {CAMPOS_DIRECTORIO_PLATAFORMA.map((c) => (
            <li key={c.campo}>
              <strong>{c.campo}</strong> — {c.regla}
            </li>
          ))}
        </ul>
        <p className="plat-panel__estado">Cláusulas de la regla del directorio:</p>
        <ul className="plat-panel__datos">
          {CLAUSULAS_REGLA_DIRECTORIO.map((cl) => (
            <li key={cl}>{cl}</li>
          ))}
        </ul>
        <p className="plat-panel__estado" role="note">
          El protocolo completo del directorio se aterriza en el slice PLAT-R3
          (docs/plat/); el enlace queda pendiente hasta entonces.
        </p>
        <DatoConFuente
          etiqueta="Plataformas del territorio registradas"
          valor={null}
          pie="El directorio nace vacío por diseño: el vacío se declara y no es un cero (R15). La entrada futura exige práctica territorial acreditada y consentimiento del actor."
        />
        <DatoConFuente
          etiqueta="Terceros lugares relevados"
          valor={null}
          pie="Sin relevamiento acreditado en v0.1: el vacío se declara y no es un cero (R15)."
        />
        <p className="plat-panel__estado" role="note">{LIMITE_DE_ROL}</p>
        <PieDeFuente texto={PIE_FUENTE_MODULO} />
      </div>
    </section>
  );
}
