import React, { useCallback, useEffect, useState } from 'react';
import { Bot, ClipboardCheck, GraduationCap, MapPin } from 'lucide-react';
import { NodoId } from '../../../packages/contracts/src/index';
import { detectPIIViolation } from '../../data/territorialCatalog';
import {
  DominioFoco,
  EthicalSynthesisResponse,
  LabCopilotoTripartitoPanel,
  mapNodoIdToCorto,
  NodoKeyCorto,
  RolePersona,
} from './LabCopilotoTripartitoPanel';
import { LabRelevamiento4DPanel } from './LabRelevamiento4DPanel';
import {
  LabEstacionesYRepoPanel,
  RepoRoutesAuditPayload,
} from './LabEstacionesYRepoPanel';

export type ComunidadSectionTab = 'copiloto' | 'comunidad' | 'estaciones' | 'rutas-repo';

interface LabComunidadYEstacionesModuleProps {
  activeNodeId: NodoId;
  initialSection?: ComunidadSectionTab;
  onNavigateHash?: (hash: string) => void;
}

export const LabComunidadYEstacionesModule: React.FC<
  LabComunidadYEstacionesModuleProps
> = ({ activeNodeId, initialSection = 'copiloto', onNavigateHash }) => {
  const [section, setSection] = useState<ComunidadSectionTab>(initialSection);

  useEffect(() => {
    setSection(initialSection);
  }, [initialSection]);

  // --- Copiloto IA Ético Tripartito state ---
  const [nodoKey, setNodoKey] = useState<NodoKeyCorto>(() => mapNodoIdToCorto(activeNodeId));
  const [rolePersona, setRolePersona] = useState<RolePersona>('auditor-hitub');
  const [dominioFoco, setDominioFoco] = useState<DominioFoco>('riesgos_cuencas');
  const [consulta, setConsulta] = useState<string>(
    'Contrastá la vigilancia prestada en alta montaña (M-ALUVIÓN) con las brechas declaradas de la cuenca.'
  );
  const [copilotLoading, setCopilotLoading] = useState(false);
  const [copilotError, setCopilotError] = useState<string | null>(null);
  const [copilotResult, setCopilotResult] = useState<EthicalSynthesisResponse | null>(null);
  const [humanVerdict, setHumanVerdict] = useState<'none' | 'ratificado' | 'contestado'>('none');
  const [disensoNota, setDisensoNota] = useState('');

  useEffect(() => {
    setNodoKey(mapNodoIdToCorto(activeNodeId));
  }, [activeNodeId]);

  // --- Auditoría en vivo de rutas del monorepo ---
  const [auditLoading, setAuditLoading] = useState(false);
  const [auditError, setAuditError] = useState<string | null>(null);
  const [auditData, setAuditData] = useState<RepoRoutesAuditPayload | null>(null);

  const loadRepoAudit = useCallback(async () => {
    setAuditLoading(true);
    setAuditError(null);
    try {
      const res = await fetch('/api/lab/repo-routes-audit');
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || `HTTP ${res.status}`);
      }
      setAuditData(data);
    } catch (err) {
      setAuditError(
        err instanceof Error
          ? err.message
          : 'No se pudo consultar la auditoría de rutas del servidor.'
      );
    } finally {
      setAuditLoading(false);
    }
  }, []);

  useEffect(() => {
    if (section === 'rutas-repo' && !auditData && !auditLoading) {
      void loadRepoAudit();
    }
  }, [section, auditData, auditLoading, loadRepoAudit]);

  const handleRunCopilot = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setCopilotError(null);
    setHumanVerdict('none');
    setDisensoNota('');

    const trimmed = consulta.trim();
    if (trimmed.length < 5) {
      setCopilotError('Ingresá al menos 5 caracteres para consultar al Copiloto Tripartito.');
      return;
    }

    const piiMsg = detectPIIViolation(trimmed);
    if (piiMsg) {
      setCopilotError(piiMsg);
      return;
    }

    setCopilotLoading(true);
    try {
      const res = await fetch('/api/lab/ethical-synthesis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nodoKey,
          rolePersona,
          dominioFoco,
          consulta: trimmed,
        }),
      });
      const payload = await res.json();
      if (!res.ok) {
        if (payload?.code === 'GEMINI_KEY_MISSING') {
          setCopilotError(
            'Síntesis IA en pausa honesta (R15): falta GEMINI_API_KEY en los secretos del servidor. Ningún resultado sintético se fabrica sin el modelo real.'
          );
          return;
        }
        throw new Error(payload?.error || `Error HTTP ${res.status}`);
      }
      setCopilotResult(payload);
    } catch (err) {
      setCopilotError(
        err instanceof Error ? err.message : 'Error al ejecutar síntesis ética tripartita.'
      );
    } finally {
      setCopilotLoading(false);
    }
  };

  const handleJumpHash = (hash: string) => {
    if (onNavigateHash) {
      onNavigateHash(hash);
    } else {
      window.location.hash = hash;
    }
  };

  return (
    <div className="space-y-6">
      <div
        className="flex flex-wrap items-center gap-2 border-b border-[#E7E2D8] pb-4"
        role="tablist"
        aria-label="Submódulos de comunidad, copiloto ético, estaciones y rutas del repositorio"
      >
        {[
          {
            id: 'copiloto' as ComunidadSectionTab,
            label: 'Copiloto IA Ético Tripartito (ADR-004)',
            icon: Bot,
          },
          {
            id: 'comunidad' as ComunidadSectionTab,
            label: 'PPS, Mediadores & Relevamiento 4D',
            icon: GraduationCap,
          },
          {
            id: 'estaciones' as ComunidadSectionTab,
            label: 'Consola 5 Estaciones & 11 Eslabones',
            icon: ClipboardCheck,
          },
          {
            id: 'rutas-repo' as ComunidadSectionTab,
            label: 'Auditoría & Mapa de Rutas del Repo',
            icon: MapPin,
          },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = section === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSection(tab.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors min-h-[38px] ${
                active
                  ? 'bg-[#1C1917] text-white border-[#1C1917]'
                  : 'bg-white text-[#1C1917] border-[#E7E2D8] hover:bg-[#F4F0E8]'
              }`}
            >
              <Icon className="w-3.5 h-3.5 text-[#9A3412]" aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {section === 'copiloto' && (
        <LabCopilotoTripartitoPanel
          nodoKey={nodoKey}
          onChangeNodoKey={setNodoKey}
          rolePersona={rolePersona}
          onChangeRolePersona={setRolePersona}
          dominioFoco={dominioFoco}
          onChangeDominioFoco={setDominioFoco}
          consulta={consulta}
          onChangeConsulta={setConsulta}
          copilotLoading={copilotLoading}
          copilotError={copilotError}
          copilotResult={copilotResult}
          humanVerdict={humanVerdict}
          onChangeHumanVerdict={setHumanVerdict}
          disensoNota={disensoNota}
          onChangeDisensoNota={setDisensoNota}
          onRunCopilot={handleRunCopilot}
        />
      )}

      {section === 'comunidad' && (
        <LabRelevamiento4DPanel activeNodeId={activeNodeId} />
      )}

      {section === 'estaciones' && <LabEstacionesYRepoPanel mode="estaciones" />}

      {section === 'rutas-repo' && (
        <LabEstacionesYRepoPanel
          mode="rutas-repo"
          auditLoading={auditLoading}
          auditError={auditError}
          auditData={auditData}
          onRefreshAudit={() => void loadRepoAudit()}
          onJumpHash={handleJumpHash}
        />
      )}
    </div>
  );
};
