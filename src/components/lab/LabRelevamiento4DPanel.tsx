import React, { useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Lock,
  Send,
} from 'lucide-react';
import type { NodoId } from '../../../packages/contracts/src/index';
import { detectPIIViolation, NODOS_ATLAS_META } from '../../data/territorialCatalog';
import { db, diagnoseFirestoreError, OperationType } from '../../lib/firebase';
import { useFirebaseAuth } from '../common/FirebaseContext';

const RELEVAMIENTO_DIMENSIONS = [
  {
    key: 'funcional',
    titulo: '1. Funcional (tránsito, pendientes y accesibilidad)',
    pregunta:
      '¿Qué observás en veredas, rampas, escalones o continuidad física del paso peatonal?',
    ejemplos: [
      'Vereda continua con ancho cómodo y cruce a nivel',
      'Desnivel o falta de rampa en esquina',
      'No lo sé',
    ],
  },
  {
    key: 'seguridad',
    titulo: '2. Seguridad vial e iluminación nocturna',
    pregunta:
      '¿Cómo describirías visibilidad, cruces, señalización y luminarias sin puntuar numéricamente?',
    ejemplos: [
      'Buena iluminación LED y senda peatonal visible',
      'Tramo oscuro o cruce sin resguardo de baja velocidad',
      'No lo sé',
    ],
  },
  {
    key: 'confort',
    titulo: '3. Confort climático (sombra, arbolado, bancos, acequia)',
    pregunta:
      '¿Qué condiciones de sombra vegetal, refugio o estado de acequias se registran en campo?',
    ejemplos: [
      'Arbolado frondoso con sombra y banco disponible',
      'Exposición solar directa sin resguardo ni sombra',
      'No lo sé',
    ],
  },
  {
    key: 'destinos',
    titulo: '4. Destinos cotidianos en proximidad',
    pregunta:
      '¿Qué equipamientos reales (escuela, CAPS, almacén, parada RedTulum) vincula este tramo?',
    ejemplos: [
      'Conecta plaza barrial, almacén y parada RedTulum',
      'Tramo aislado sin equipamientos de proximidad',
      'No lo sé',
    ],
  },
] as const;

async function sha256Hex(payload: unknown): Promise<string> {
  const bytes = new TextEncoder().encode(JSON.stringify(payload));
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

interface LabRelevamiento4DPanelProps {
  activeNodeId: NodoId;
}

export const LabRelevamiento4DPanel: React.FC<LabRelevamiento4DPanelProps> = ({
  activeNodeId,
}) => {
  const { user, signingIn, signInWithGoogle } = useFirebaseAuth();

  const [relevStep, setRelevStep] = useState<number>(0);
  const [relevAnswers, setRelevAnswers] = useState<Record<string, string>>({
    funcional: '',
    seguridad: '',
    confort: '',
    destinos: '',
  });
  const [relevNote, setRelevNote] = useState('');
  const [relevPreviewFeedback, setRelevPreviewFeedback] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);
  const [publishing, setPublishing] = useState(false);

  const nodeMeta = NODOS_ATLAS_META[activeNodeId];

  const validateSurveyPayload = () => {
    const combined = `${Object.values(relevAnswers).join(' ')} ${relevNote}`;
    const pii = detectPIIViolation(combined);
    if (pii) {
      return { ok: false as const, error: `Bloqueado por guardia Anti-PII (ADR-027): ${pii}` };
    }
    const answeredCount = Object.values(relevAnswers).filter((v) => v.trim().length > 0).length;
    if (answeredCount === 0) {
      return {
        ok: false as const,
        error: 'Completá al menos una de las 4 dimensiones (o marcá «No lo sé») antes de exportar.',
      };
    }
    return { ok: true as const, answeredCount };
  };

  const handleValidateRelevPreview = () => {
    const check = validateSurveyPayload();
    if (!check.ok) {
      setRelevPreviewFeedback({ type: 'err', text: check.error });
      return;
    }
    setRelevPreviewFeedback({
      type: 'ok',
      text: `Ficha validada sin PII (${check.answeredCount}/4 dimensiones en texto plano, sin puntajes ni ranking · R15).`,
    });
  };

  const handleExportSha256Json = async () => {
    const check = validateSurveyPayload();
    if (!check.ok) {
      setRelevPreviewFeedback({ type: 'err', text: check.error });
      return;
    }

    const corePayload = {
      schema: 'DELocalSoy_Relevamiento4D_R15_v1',
      nodoId: activeNodeId,
      nodoNombre: nodeMeta.nombreCorto,
      contextoPublico: relevNote.trim() || 'Sin referencia adicional declarada',
      dimensiones: relevAnswers,
      dimensionsCompleted: check.answeredCount,
      antiPIIVerified: true,
      noScoringApplied: true,
      exportedAt: new Date().toISOString(),
    };
    const digest = await sha256Hex(corePayload);
    const fullExport = { ...corePayload, sha256Hash: digest };

    const blob = new Blob([JSON.stringify(fullExport, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `relevamiento-4d-${activeNodeId}-${digest.slice(0, 8)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setRelevPreviewFeedback({
      type: 'ok',
      text: `Exportado JSON verificable con huella SHA-256 ${digest.slice(0, 12)}…`,
    });
  };

  const handlePublishTerritorialReport = async () => {
    const check = validateSurveyPayload();
    if (!check.ok) {
      setRelevPreviewFeedback({ type: 'err', text: check.error });
      return;
    }
    if (!user || !user.emailVerified) {
      setRelevPreviewFeedback({
        type: 'err',
        text: 'Inicia sesión con tu cuenta verificada de Google (botón Acceso Auditor) para publicar el relevamiento en Firestore.',
      });
      return;
    }

    setPublishing(true);
    setRelevPreviewFeedback(null);
    const reportId = `rep-4d-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

    try {
      const summaryLines = RELEVAMIENTO_DIMENSIONS.map((d) => {
        const val = (relevAnswers[d.key] || '').trim() || 'No lo sé';
        return `${d.key.toUpperCase()}: ${val}`;
      }).join(' | ');
      const contextStr = relevNote.trim() ? ` Contexto: ${relevNote.trim()}.` : '';
      const titulo = `Relevamiento 4D (${check.answeredCount}/4) · ${
        relevNote.trim().slice(0, 80) || nodeMeta.nombreCorto
      }`.slice(0, 160);
      const descripcion = `${summaryLines}.${contextStr}`.slice(0, 990);
      const digest = await sha256Hex({ reportId, activeNodeId, titulo, descripcion });

      const authorAlias = (user.displayName || 'Auditor Territorial')
        .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, 'Auditor')
        .slice(0, 80);

      await setDoc(doc(db, 'territorial_reports', reportId), {
        id: reportId,
        nodoId: activeNodeId,
        subnodoId: activeNodeId,
        subnodoNombre: nodeMeta.nombreCorto,
        titulo,
        categoria: 'Espacio Público',
        descripcion,
        justificacionPublica: `Relevamiento cualitativo 4D R15 (SHA-256 ${digest.slice(0, 16)})`,
        estado: 'recibido',
        estadoHonesto: 'comunitario',
        visibility: 'public',
        ownerId: user.uid,
        authorAlias,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      setRelevPreviewFeedback({
        type: 'ok',
        text: `Relevamiento 4D publicado en bitácora ciudadana de ${nodeMeta.nombreCorto} (SHA-256 ${digest.slice(0, 12)}…).`,
      });
    } catch (err) {
      const diag = diagnoseFirestoreError(
        err,
        OperationType.CREATE,
        `territorial_reports/${reportId}`
      );
      setRelevPreviewFeedback({ type: 'err', text: diag.userMessage });
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white border border-[#E7E2D8] rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#9A3412] font-semibold">
              MVP1-S2 · Prácticas Profesionales Supervisadas (PPS)
            </p>
            <span className="inline-flex items-center gap-1 text-[10px] font-mono text-[#57534E]">
              <Lock className="w-3 h-3" aria-hidden="true" />
              <span>Escrituras admin-only</span>
            </span>
          </div>
          <h2 className="font-editorial text-lg font-semibold text-[#1C1917]">
            Articulación Curricular y Contratos PPS sin PII
          </h2>
          <p className="text-xs text-[#44403C] leading-relaxed">
            Cada práctica universitaria acreditada vincula nodo territorial, asignatura o
            competencia LIC-R3 y entregable verificable sin exponer legajos ni datos personales de
            estudiantes.
          </p>
          <div className="p-3 rounded-lg bg-[#FBF9F5] border border-[#E7E2D8] text-xs space-y-1 font-mono text-[#57534E]">
            <div>Rutas API: GET /api/pps · GET /api/curricular</div>
            <div>Estado R15: 0 prácticas publicadas = vacío declarado honesto (sin relleno)</div>
          </div>
        </div>

        <div className="bg-white border border-[#E7E2D8] rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#9A3412] font-semibold">
              ADR-027 · Red de Mediadores Comunitarios
            </p>
            <span className="font-mono text-[11px] text-[#9A3412] font-semibold">
              0 vigentes (R15)
            </span>
          </div>
          <h2 className="font-editorial text-lg font-semibold text-[#1C1917]">
            Mediadores Territoriales sin PII ni Promesas de Obra
          </h2>
          <p className="text-xs text-[#44403C] leading-relaxed">
            Los mediadores figuran por rol territorial y subnodo público jamás por nombre civil,
            teléfono ni domicilio privado. Si <code className="font-mono">convenio_id</code> es{' '}
            <code className="font-mono">null</code>, el registro se rotula explícitamente «sin
            instrumento firmado».
          </p>
          <div className="p-3 rounded-lg bg-[#FBF9F5] border border-[#E7E2D8] text-xs space-y-1 font-mono text-[#57534E]">
            <div>Ruta API: GET /api/mediadores (alta protegida por rol admin)</div>
            <div>Política: Ley 25.326 · 0 mediadores vigentes = vacío honesto R15</div>
          </div>
        </div>
      </div>

      {/* Relevamiento 4 Dimensiones ("No lo sé") */}
      <div className="bg-white border border-[#E7E2D8] rounded-xl p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 border-b border-[#E7E2D8] pb-3.5">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#9A3412] font-semibold">
              Relevamiento 4 Dimensiones · Anti-Ranking &amp; Botón «No lo sé»
            </p>
            <h3 className="font-editorial text-lg font-semibold text-[#1C1917]">
              Instrumento de Campo en Texto Libre (Sin Escalas Numéricas ni Ranking de Calles)
            </h3>
          </div>
          <span className="font-mono text-xs text-[#57534E] tabular-nums">
            Dimensión {relevStep + 1} de {RELEVAMIENTO_DIMENSIONS.length} · {nodeMeta.nombreCorto}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {RELEVAMIENTO_DIMENSIONS.map((dim, idx) => {
            const answered = relevAnswers[dim.key]?.trim().length > 0;
            return (
              <button
                key={dim.key}
                type="button"
                onClick={() => setRelevStep(idx)}
                className={`p-2.5 rounded-lg border text-left text-xs transition-colors ${
                  relevStep === idx
                    ? 'bg-[#1C1917] text-white border-[#1C1917]'
                    : 'bg-[#FBF9F5] text-[#1C1917] border-[#E7E2D8] hover:bg-[#F4F0E8]'
                }`}
              >
                <div className="font-semibold truncate">{dim.titulo}</div>
                <div
                  className={`font-mono text-[10px] mt-0.5 ${
                    relevStep === idx
                      ? 'text-[#FDBA74]'
                      : answered
                        ? 'text-[#166534]'
                        : 'text-[#57534E]'
                  }`}
                >
                  {answered ? 'Completada' : 'Sin completar'}
                </div>
              </button>
            );
          })}
        </div>

        {(() => {
          const currentDim = RELEVAMIENTO_DIMENSIONS[relevStep];
          return (
            <div className="p-4 rounded-xl bg-[#FBF9F5] border border-[#E7E2D8] space-y-3">
              <div className="space-y-1">
                <h4 className="text-sm font-semibold text-[#1C1917]">{currentDim.titulo}</h4>
                <p className="text-xs text-[#57534E]">{currentDim.pregunta}</p>
              </div>

              <div className="flex flex-wrap gap-2">
                {currentDim.ejemplos.map((ej) => (
                  <button
                    key={ej}
                    type="button"
                    onClick={() =>
                      setRelevAnswers((prev) => ({ ...prev, [currentDim.key]: ej }))
                    }
                    className={`px-3 py-1.5 rounded-lg border text-xs transition-colors ${
                      ej === 'No lo sé'
                        ? 'bg-[#FEF3C7]/70 border-[#D97706]/40 text-[#78350F] font-semibold'
                        : 'bg-white border-[#E7E2D8] text-[#1C1917] hover:bg-[#F4F0E8]'
                    }`}
                  >
                    {ej === 'No lo sé' ? 'Marcar «No lo sé» (R15 válido)' : ej}
                  </button>
                ))}
              </div>

              <textarea
                rows={2}
                value={relevAnswers[currentDim.key]}
                onChange={(e) =>
                  setRelevAnswers((prev) => ({
                    ...prev,
                    [currentDim.key]: e.target.value,
                  }))
                }
                placeholder="Observación descriptiva en texto plano (sin nombres propios ni teléfonos)..."
                aria-label={`Observación para ${currentDim.titulo}`}
                className="w-full px-3 py-2 rounded-lg border border-[#E7E2D8] bg-white text-xs text-[#1C1917]"
              />
            </div>
          );
        })()}

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <input
            type="text"
            value={relevNote}
            onChange={(e) => setRelevNote(e.target.value)}
            placeholder="Contexto territorial adicional (ej. esquina pública o parada RedTulum)..."
            aria-label="Contexto territorial adicional"
            className="flex-1 px-3 py-2 rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] text-xs text-[#1C1917]"
          />
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleValidateRelevPreview}
              className="px-3.5 py-2 rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] text-[#1C1917] text-xs font-semibold hover:bg-[#F4F0E8] min-h-[38px]"
            >
              Validar sin PII
            </button>
            <button
              type="button"
              onClick={() => void handleExportSha256Json()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#1C1917] bg-white text-[#1C1917] text-xs font-semibold hover:bg-[#F4F0E8] min-h-[38px]"
            >
              <Download className="w-3.5 h-3.5 text-[#9A3412]" aria-hidden="true" />
              <span>Exportar JSON + SHA-256</span>
            </button>
            {user ? (
              <button
                type="button"
                disabled={publishing}
                onClick={() => void handlePublishTerritorialReport()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#9A3412] text-white text-xs font-semibold hover:bg-[#7C2D12] disabled:opacity-60 min-h-[38px]"
              >
                <Send className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{publishing ? 'Publicando...' : 'Publicar en bitácora Atlas'}</span>
              </button>
            ) : (
              <button
                type="button"
                disabled={signingIn}
                onClick={() => void signInWithGoogle()}
                className="px-3.5 py-2 rounded-lg bg-[#1C1917] text-white text-xs font-semibold hover:bg-[#292524] min-h-[38px]"
              >
                {signingIn ? 'Conectando...' : 'Acceso Google para publicar'}
              </button>
            )}
          </div>
        </div>

        {relevPreviewFeedback && (
          <div
            role="status"
            className={`p-3 rounded-lg border text-xs flex items-start gap-2 ${
              relevPreviewFeedback.type === 'ok'
                ? 'bg-[#F0FDF4] border-[#166534]/30 text-[#166534]'
                : 'bg-[#FEF3C7]/60 border-[#D97706]/40 text-[#78350F]'
            }`}
          >
            {relevPreviewFeedback.type === 'ok' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            )}
            <span>{relevPreviewFeedback.text}</span>
          </div>
        )}
      </div>
    </div>
  );
};
