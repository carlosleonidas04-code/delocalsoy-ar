// ÁREA DE SOSTENIBILIDAD URBANA Y LOCAL DEL TERRITORIO — SOST-R1 (épica #890).
// Panel del módulo M-SOST bajo #lab: PRESENTACIÓN PURA sobre
// lib/sostenibilidad.ts (fuente única de verdad). Sin fetch, sin estado,
// sin rutas nuevas (openapi intacta). WCAG 2.2 AA: aria-live (patrón EV-122),
// tokens REF-R2, controles ≥44 px. R15: los vacíos se muestran como vacíos.
// Anti-ranking: las estructuras se muestran por orden de aparición del
// diseño ratificado, sin gráfico comparativo.

import { DatoConFuente } from '../base/DatoConFuente';
import { PieDeFuente } from '../base/PieDeFuente';
import {
  AGUA_NODO,
  AMBIENTES_NODO,
  BALANCE_NODO,
  COMPLEJIDAD_NODO,
  ENERGIA_NODO,
  ETIQUETAS_CONECTIVIDAD_VERDE,
  FLUJOS_METABOLISMO,
  INTERFAZ_OASIS,
  MATRIZ_VERDE,
  MATERIALES_NODO,
  MODOS_MOVILIDAD,
  PATRIMONIO_NODO,
  PIE_FUENTE_MODULO,
  REGLAS_MSOST,
  RIESGOS_CLIMATICOS,
  SIN_CARTOGRAFIA_PROPIA,
  SIN_INGESTA_DE_SERVIDOR,
} from '../../lib/sostenibilidad';

const reglaPorId = (id: string) => REGLAS_MSOST.find((r) => r.id === id)?.texto ?? '';

function SeccionLista({ titulo, nota, items }: { titulo: string; nota?: string; items: ReadonlyArray<{ clave: string; nombre: string; descripcion: string; estado: string }> }) {
  return (
    <div className="sost-panel__seccion">
      <h3>{titulo}</h3>
      {nota ? <p className="sost-panel__estado">{nota}</p> : null}
      <ul className="sost-panel__datos">
        {items.map((e) => (
          <li key={e.clave}>
            <strong>{e.nombre}</strong>
            <p className="sost-panel__estado">Estado: {e.estado}</p>
            <p className="sost-panel__estado">{e.descripcion}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SostenibilidadPanel() {
  return (
    <section id="sost" className="card sost-panel" data-state="ok">
      <h2>Sostenibilidad urbana y local del territorio: metabolismo del nodo (v0.1)</h2>
      <p className="sost-panel__aviso" role="status" aria-live="polite">
        {SIN_INGESTA_DE_SERVIDOR}
      </p>
      <p className="sost-panel__aviso">{reglaPorId('REGLA_USO_FUENTE')}</p>
      <p className="sost-panel__aviso">{reglaPorId('REGLA_CAUTELA_TEMPORAL')}</p>

      <div className="sost-panel__seccion">
        <h3>Qué es y qué no es este módulo</h3>
        <p className="sost-panel__estado">
          Un vocabulario de lectura del nodo como sistema vivo: sus flujos (agua,
          energía, materiales, alimentos, personas, residuos), su forma (complejidad,
          matriz verde, patrimonio, interfaz del oasis) y sus ambientes (aire, sonido,
          riesgos climáticos). La plataforma lee y declara; jamás gestiona servicios
          ni administra recursos.
        </p>
        <p className="sost-panel__estado" role="note">
          {reglaPorId('REGLA_METABOLISMO_LEIDO')}
        </p>
        <p className="sost-panel__estado" role="note">
          {reglaPorId('LIMITE_DE_ROL')}
        </p>
      </div>

      <SeccionLista titulo="Los 6 flujos del metabolismo del nodo" items={FLUJOS_METABOLISMO} />

      <div className="sost-panel__seccion">
        <h3>Balance del nodo: 3 lecturas por flujo, nacidas sin ingesta</h3>
        <p className="sost-panel__estado">{SIN_INGESTA_DE_SERVIDOR}</p>
        <div className="sost-panel__grid">
          {BALANCE_NODO.map((b) => (
            <DatoConFuente
              key={b.clave}
              etiqueta={b.nombre}
              valor={null}
              pie={'Estado declarado: ' + b.estado + ' (un valor pendiente jamás se muestra como cero)'}
            />
          ))}
        </div>
      </div>

      <SeccionLista
        titulo="Complejidad del nodo: mezcla de usos, sin puntaje"
        nota={reglaPorId('REGLA_COMPLEJIDAD_POR_CATEGORIAS')}
        items={COMPLEJIDAD_NODO}
      />

      <div className="sost-panel__seccion">
        <h3>Matriz verde: corredores como hipótesis, sin geometría propia</h3>
        <p className="sost-panel__estado">{SIN_CARTOGRAFIA_PROPIA}</p>
        <SeccionLista titulo="Corredores de la matriz verde" items={MATRIZ_VERDE} />
        <SeccionLista titulo="Etiquetas de conectividad (palabras, no puntajes)" items={ETIQUETAS_CONECTIVIDAD_VERDE} />
      </div>

      <SeccionLista titulo="Modos de movilidad del nodo: lectura declarada" items={MODOS_MOVILIDAD} />
      <SeccionLista titulo="Patrimonio del nodo: el stock como recurso" items={PATRIMONIO_NODO} />
      <SeccionLista titulo="Agua urbana del nodo (la cuenca vive en su módulo)" items={AGUA_NODO} />
      <SeccionLista titulo="Energía del nodo: cercanía entre generación y consumo" items={ENERGIA_NODO} />
      <SeccionLista titulo="Materiales del nodo: jerarquía como lectura" items={MATERIALES_NODO} />
      <SeccionLista titulo="Ambientes del nodo: aire y sonido declarados" items={AMBIENTES_NODO} />

      <div className="sost-panel__seccion">
        <h3>Riesgos climáticos del nodo: DOS CARAS (mitigar y adaptar)</h3>
        <ul className="sost-panel__datos">
          {RIESGOS_CLIMATICOS.map((r) => (
            <li key={r.clave}>
              <strong>{r.nombre}</strong>
              <p className="sost-panel__estado">{r.descripcion}</p>
              <p className="sost-panel__estado">Mitigar: {r.mitigacion}</p>
              <p className="sost-panel__estado">Adaptar: {r.adaptacion}</p>
            </li>
          ))}
        </ul>
      </div>

      <SeccionLista titulo="Interfaz del oasis: los 4 bordes del nodo" items={INTERFAZ_OASIS} />

      <div className="sost-panel__seccion">
        <h3>Reglas del módulo</h3>
        <ul className="sost-panel__datos">
          {REGLAS_MSOST.map((r) => (
            <li key={r.id}>
              <strong>{r.id}</strong>
              <p className="sost-panel__estado">{r.texto}</p>
            </li>
          ))}
        </ul>
      </div>

      <PieDeFuente texto={PIE_FUENTE_MODULO} />
    </section>
  );
}
