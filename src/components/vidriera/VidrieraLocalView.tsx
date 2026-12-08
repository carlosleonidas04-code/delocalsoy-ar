import React, { useEffect, useMemo, useState } from 'react';
import { Map as GoogleMap, AdvancedMarker, Pin } from '@vis.gl/react-google-maps';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  Store,
  ShieldCheck,
  Send,
  Lock,
  Search,
  Sprout,
  Users,
  CheckCircle2,
  AlertTriangle,
  Network,
  MapPin,
  Download,
} from 'lucide-react';
import { NodoId } from '../../../packages/contracts/src/index';
import {
  db,
  handleFirestoreError,
  OperationType,
} from '../../lib/firebase';
import { useFirebaseAuth } from '../common/FirebaseContext';
import {
  HonestStateSignal,
  CanonicalHonestState,
} from '../common/HonestStateSignal';
import {
  detectPIIViolation,
  NODOS_ATLAS_META,
  UNIFIED_VIDRIERA_ENTITIES,
  UnifiedVidrieraEntity,
  VidrieraEntityKind,
} from '../../data/territorialCatalog';
import {
  GRAFO_FECOAGRO,
  OPORTUNIDADES_BLOQUE_9_VIG,
} from '../stage-vig/cooperativasVigData';

interface VidrieraLocalViewProps {
  initialNodeFilter?: NodoId | 'all';
  initialSelectedId?: string | null;
  onLocateInAtlas: (nodoId: NodoId) => void;
}

type RelayMotivo =
  | 'consulta_disponibilidad'
  | 'articulacion_institucional'
  | 'visita_territorial'
  | 'pedido_presupuesto_cooperativo';

type RelayStatus = 'enviado' | 'en_canalizacion' | 'respondido';

interface RelayInquiryDoc {
  id: string;
  nodoId: NodoId;
  targetEntityId: string;
  targetEntityName: string;
  targetKind: 'comercio' | 'cooperativa' | 'taller';
  motivo: RelayMotivo;
  mensaje: string;
  estado: RelayStatus;
  createdAtIso?: string;
}

const MOTIVO_LABELS: Record<RelayMotivo, string> = {
  consulta_disponibilidad: 'Consulta de disponibilidad productiva',
  articulacion_institucional: 'Articulación institucional / técnica',
  visita_territorial: 'Coordinación de visita territorial',
  pedido_presupuesto_cooperativo: 'Pedido de presupuesto cooperativo',
};

export const VidrieraLocalView: React.FC<VidrieraLocalViewProps> = ({
  initialNodeFilter = 'all',
  initialSelectedId = null,
  onLocateInAtlas,
}) => {
  const { user, authReady, signInWithGoogle, signingIn } = useFirebaseAuth();

  const [nodeFilter, setNodeFilter] = useState<NodoId | 'all'>(initialNodeFilter);
  const [kindFilter, setKindFilter] = useState<VidrieraEntityKind | 'all'>('all');
  const [stateFilter, setStateFilter] = useState<CanonicalHonestState | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>(
    initialSelectedId || UNIFIED_VIDRIERA_ENTITIES[0].id
  );
  const [showFecoagroGraph, setShowFecoagroGraph] = useState(false);

  // Estado formulario Relay Firestore (relay_inquiries)
  const [motivo, setMotivo] = useState<RelayMotivo>('consulta_disponibilidad');
  const [mensaje, setMensaje] = useState('');
  const [sendingRelay, setSendingRelay] = useState(false);
  const [relayFeedback, setRelayFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [myInquiries, setMyInquiries] = useState<RelayInquiryDoc[]>([]);
  const [relayReadError, setRelayReadError] = useState<string | null>(null);

  useEffect(() => {
    if (initialSelectedId) {
      setSelectedId(initialSelectedId);
      setNodeFilter('all');
      setKindFilter('all');
    }
  }, [initialSelectedId]);

  // Suscripción acotada a consultas Relay propias del usuario autenticado
  useEffect(() => {
    if (!authReady || !user) {
      setMyInquiries([]);
      return;
    }
    const q = query(
      collection(db, 'relay_inquiries'),
      where('ownerId', '==', user.uid),
      orderBy('createdAt', 'desc'),
      limit(15)
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        const rows: RelayInquiryDoc[] = [];
        snap.forEach((docSnap) => {
          const d = docSnap.data();
          const rawTs = d.createdAt as { toDate?: () => Date } | undefined;
          rows.push({
            id: d.id || docSnap.id,
            nodoId: d.nodoId,
            targetEntityId: d.targetEntityId,
            targetEntityName: d.targetEntityName,
            targetKind: d.targetKind,
            motivo: d.motivo,
            mensaje: d.mensaje,
            estado: d.estado,
            createdAtIso: rawTs?.toDate ? rawTs.toDate().toISOString().slice(0, 10) : undefined,
          });
        });
        setMyInquiries(rows);
        setRelayReadError(null);
      },
      (err) => {
        setRelayReadError(
          err instanceof Error
            ? `Consultas Relay en pausa (${err.message}).`
            : 'No se pudieron sincronizar tus consultas Relay.'
        );
      }
    );
    return () => unsub();
  }, [authReady, user]);

  const filteredEntities = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return UNIFIED_VIDRIERA_ENTITIES.filter((e) => {
      if (nodeFilter !== 'all' && e.nodoId !== nodeFilter) return false;
      if (kindFilter !== 'all' && e.kind !== kindFilter) return false;
      if (stateFilter !== 'all' && e.estadoHonesto !== stateFilter) return false;
      if (
        q &&
        !`${e.nombre} ${e.rubro} ${e.especialidad} ${e.subnodoNombre}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [nodeFilter, kindFilter, stateFilter, searchQuery]);

  const selectedEntity: UnifiedVidrieraEntity = useMemo(() => {
    return (
      filteredEntities.find((e) => e.id === selectedId) ||
      UNIFIED_VIDRIERA_ENTITIES.find((e) => e.id === selectedId) ||
      filteredEntities[0] ||
      UNIFIED_VIDRIERA_ENTITIES[0]
    );
  }, [filteredEntities, selectedId]);

  const handleSendRelay = async (e: React.FormEvent) => {
    e.preventDefault();
    setRelayFeedback(null);

    if (!user || !user.emailVerified) {
      setRelayFeedback({
        type: 'error',
        text: 'Inicia sesión con tu cuenta verificada de Google (botón Acceso Auditor) para enviar consultas trazables sin PII.',
      });
      return;
    }

    const cleanMessage = mensaje.trim().slice(0, 800);
    if (cleanMessage.length < 5) {
      setRelayFeedback({
        type: 'error',
        text: 'Escribe una consulta institucional o productiva de al menos 5 caracteres.',
      });
      return;
    }

    const piiViolation = detectPIIViolation(cleanMessage);
    if (piiViolation) {
      setRelayFeedback({ type: 'error', text: piiViolation });
      return;
    }

    const inquiryId = `rly-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const mappedKind: 'comercio' | 'cooperativa' | 'taller' =
      selectedEntity.kind === 'semilla' ? 'cooperativa' : selectedEntity.kind;

    setSendingRelay(true);
    try {
      await setDoc(doc(db, 'relay_inquiries', inquiryId), {
        id: inquiryId,
        nodoId: selectedEntity.nodoId,
        targetEntityId: selectedEntity.id.slice(0, 128),
        targetEntityName: selectedEntity.nombre.slice(0, 160),
        targetKind: mappedKind,
        motivo,
        mensaje: cleanMessage,
        estado: 'enviado',
        ownerId: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setMensaje('');
      setRelayFeedback({
        type: 'success',
        text: `Consulta canalizada por Relay institucional hacia ${selectedEntity.nombre} sin exposición de PII.`,
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `relay_inquiries/${inquiryId}`);
    } finally {
      setSendingRelay(false);
    }
  };

  const handleMarkRelayResponded = async (inq: RelayInquiryDoc) => {
    if (!user) return;
    try {
      await updateDoc(doc(db, 'relay_inquiries', inq.id), {
        estado: 'respondido',
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `relay_inquiries/${inq.id}`);
    }
  };

  const handleExportVidrieraCatalog = () => {
    const payload = {
      plataforma: 'DELocalSoy.AR · Vidriera Local',
      protocolo: 'ADR-027 Anti-PII · ADR-035 Procedencia · ADR-036 Resguardo',
      filtros: {
        nodo: nodeFilter,
        categoria: kindFilter,
        estadoHonesto: stateFilter,
      },
      totalRegistros: filteredEntities.length,
      exportedAt: new Date().toISOString(),
      entidades: filteredEntities.map((item) => ({
        id: item.id,
        nodoId: item.nodoId,
        subnodoNombre: item.subnodoNombre,
        nombre: item.nombre,
        kind: item.kind,
        rubro: item.rubro,
        estadoHonesto: item.estadoHonesto,
        identidadLegal: item.trustMatrix.identidadLegal,
        fuente: item.trustMatrix.fuente,
        consentimiento: item.trustMatrix.consentimiento,
        coordsOmittedByGovernance: Boolean(item.coordsOmittedByGovernance),
        ubicacionPublica: item.ubicacionPublica,
      })),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `delocalsoy-vidriera-antipii-${nodeFilter}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <section className="space-y-6" aria-label="Vidriera Local y Economía Social con Confianza Verificada">
      {/* Cabecera Editorial */}
      <div className="border-b border-[#E7E2D8] pb-5 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#9A3412] font-semibold">
            Comercios de Proximidad · Cooperativas FECOAGRO · Mujeres de Montaña · Semillas
          </p>
          <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#1C1917] tracking-tight">
            Vidriera Local & Matriz de Confianza Verificada
          </h1>
          <p className="text-sm text-[#57534E] leading-relaxed">
            Catálogo territorial unificado bajo protocolo Anti-PII (ADR-027 / Ley 25.326). Cada
            emprendimiento exhibe su matrícula o fuente exacta, estado de consentimiento y canal
            Relay sin intermediación comercial opaca.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleExportVidrieraCatalog}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold border border-[#E7E2D8] bg-[#FBF9F5] text-[#1C1917] hover:bg-[#F4F0E8] min-h-[40px]"
          >
            <Download className="w-3.5 h-3.5 text-[#9A3412]" aria-hidden="true" />
            <span>Exportar JSON Anti-PII</span>
          </button>
          <button
            type="button"
            onClick={() => setShowFecoagroGraph((v) => !v)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold border transition-colors min-h-[40px] shrink-0 ${
              showFecoagroGraph
                ? 'bg-[#1C1917] text-white border-[#1C1917]'
                : 'bg-white text-[#1C1917] border-[#E7E2D8] hover:bg-[#F4F0E8]'
            }`}
          >
            <Network className="w-4 h-4 text-[#9A3412]" aria-hidden="true" />
            <span>
              {showFecoagroGraph
                ? 'Ocultar Red FECOAGRO y Bloque 9'
                : 'Red FECOAGRO y Oportunidades VIG'}
            </span>
          </button>
        </div>
      </div>

      {/* Panel desplegable de Red FECOAGRO y Bloque 9 (preservado de VIG-008) */}
      {showFecoagroGraph && (
        <div className="bg-white border border-[#E7E2D8] rounded-xl p-5 space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-5 space-y-3">
              <p className="text-[11px] font-mono uppercase tracking-wider text-[#9A3412]">
                Federación de 2° Grado · {GRAFO_FECOAGRO.nodoCentral.cooperativasFederadasTotales}{' '}
                cooperativas en 5 valles
              </p>
              <h2 className="font-editorial text-lg font-semibold text-[#1C1917]">
                {GRAFO_FECOAGRO.nodoCentral.razonCompleta}
              </h2>
              <p className="text-xs text-[#57534E] leading-relaxed">
                Constituida el {GRAFO_FECOAGRO.nodoCentral.fechaConstitucion} ({GRAFO_FECOAGRO.nodoCentral.origen}).
                Entidades articuladas en Valle de Iglesia:
              </p>
              <div className="divide-y divide-[#E7E2D8] border border-[#E7E2D8] rounded-lg">
                {GRAFO_FECOAGRO.entidadesValleIglesia.map((ent) => (
                  <div key={ent.id} className="p-3 text-xs space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#1C1917]">{ent.nombre}</span>
                      <HonestStateSignal state={ent.estadoEpistemico} compact />
                    </div>
                    <p className="text-[11px] text-[#57534E]">
                      {ent.tipoEntidad} · {ent.procedencia}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7 space-y-3">
              <p className="text-[11px] font-mono uppercase tracking-wider text-[#78716C]">
                Banco de Potencialidades · Bloque 9 (Oportunidades con evidencia)
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {OPORTUNIDADES_BLOQUE_9_VIG.map((op) => (
                  <article
                    key={op.id}
                    className="p-3.5 rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-mono text-[#9A3412]">{op.tipoLabel}</span>
                      <HonestStateSignal state={op.estadoEpistemico} compact />
                    </div>
                    <h3 className="text-xs font-semibold text-[#1C1917] leading-snug">
                      {op.titulo}
                    </h3>
                    <p className="text-[11px] text-[#57534E] leading-relaxed">{op.impactoEsperado}</p>
                    <p className="text-[10px] font-mono text-[#78716C]">{op.reglaSemantica}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Barra de Filtros */}
      <div className="bg-white border border-[#E7E2D8] rounded-xl p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
        <div className="md:col-span-4 relative">
          <Search
            className="w-4 h-4 text-[#78716C] absolute left-3 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filtrar comercio, taller, cooperativa o semilla..."
            aria-label="Filtrar entidades en Vidriera Local"
            className="w-full pl-9 pr-3 py-2 text-xs bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg text-[#1C1917] focus:outline-none focus:border-[#9A3412]"
          />
        </div>

        <div className="md:col-span-3">
          <select
            value={nodeFilter}
            onChange={(e) => setNodeFilter(e.target.value as NodoId | 'all')}
            aria-label="Filtrar por nodo"
            className="w-full text-xs bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg px-3 py-2 text-[#1C1917]"
          >
            <option value="all">Todos los nodos (3)</option>
            <option value="nodo-capital-san-juan">Capital San Juan</option>
            <option value="nodo-caucete-este">Caucete Este</option>
            <option value="nodo-valle-de-iglesia">Valle de Iglesia</option>
          </select>
        </div>

        <div className="md:col-span-3">
          <select
            value={kindFilter}
            onChange={(e) => setKindFilter(e.target.value as VidrieraEntityKind | 'all')}
            aria-label="Filtrar por categoría"
            className="w-full text-xs bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg px-3 py-2 text-[#1C1917]"
          >
            <option value="all">Todas las categorías ({UNIFIED_VIDRIERA_ENTITIES.length})</option>
            <option value="comercio">Comercios y Matriz Productiva</option>
            <option value="cooperativa">Cooperativas FECOAGRO</option>
            <option value="taller">Mujeres de Montaña (12 talleres)</option>
            <option value="semilla">Semillas Agroecológicas</option>
          </select>
        </div>

        <div className="md:col-span-2">
          <select
            value={stateFilter}
            onChange={(e) => setStateFilter(e.target.value as CanonicalHonestState | 'all')}
            aria-label="Filtrar por estado epistémico"
            className="w-full text-xs bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg px-3 py-2 text-[#1C1917]"
          >
            <option value="all">Estado: Todos</option>
            <option value="validado">Validado T1</option>
            <option value="comunitario">Comunitario T3</option>
            <option value="pendiente">Pendiente R9</option>
          </select>
        </div>
      </div>

      {/* Grilla Principal: Catálogo 7 cols + Matriz Confianza & Relay 5 cols */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Lista de Entidades */}
        <div className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between text-xs text-[#57534E]">
            <span>
              Mostrando <strong className="text-[#1C1917] tabular-nums">{filteredEntities.length}</strong>{' '}
              actores y cadenas locales verificadas
            </span>
            <span className="font-mono text-[11px]">Cero datos personales expuestos</span>
          </div>

          {filteredEntities.length === 0 ? (
            <div className="bg-white border border-[#E7E2D8] rounded-xl p-8 text-center text-sm text-[#57534E]">
              Ninguna entidad coincide con los filtros actuales. Ajusta la búsqueda para explorar todo el catálogo.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {filteredEntities.map((item) => {
                const isSelected = item.id === selectedEntity.id;
                const Icon =
                  item.kind === 'semilla'
                    ? Sprout
                    : item.kind === 'taller'
                      ? Users
                      : item.kind === 'cooperativa'
                        ? ShieldCheck
                        : Store;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedId(item.id)}
                    className={`text-left p-4 rounded-xl border transition-colors flex flex-col justify-between gap-3 ${
                      isSelected
                        ? 'bg-[#F4F0E8] border-[#9A3412]'
                        : 'bg-white border-[#E7E2D8] hover:border-[#A8A29E]'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-[#78716C]">
                          <Icon className="w-3.5 h-3.5 text-[#9A3412]" aria-hidden="true" />
                          <span>{NODOS_ATLAS_META[item.nodoId].nombreCorto}</span>
                          <span>·</span>
                          <span>{item.subnodoNombre}</span>
                        </span>
                        <HonestStateSignal state={item.estadoHonesto} compact />
                      </div>

                      <h3 className="font-editorial text-base font-semibold text-[#1C1917] leading-snug">
                        {item.nombre}
                      </h3>

                      <p className="text-xs font-medium text-[#9A3412]">{item.rubro}</p>
                      <p className="text-xs text-[#57534E] line-clamp-3 leading-relaxed">
                        {item.especialidad}
                      </p>
                    </div>

                    <div className="pt-2.5 border-t border-[#E7E2D8]/80 flex items-center justify-between text-[11px] text-[#78716C]">
                      <span className="truncate">
                        {item.coordsOmittedByGovernance ? 'Sin pin público (ADR-036)' : 'Ubicación verificada'}
                      </span>
                      <span className="font-semibold text-[#1C1917] shrink-0">
                        Ver matriz →
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Panel Derecho Sticky: Matriz de Confianza + Mini Mapa o Resguardo + Relay Firestore */}
        <aside className="lg:col-span-5 bg-white border border-[#E7E2D8] rounded-xl p-5 space-y-5 lg:sticky lg:top-20">
          <div className="space-y-2 border-b border-[#E7E2D8] pb-4">
            <div className="flex items-start justify-between gap-2">
              <span className="text-[11px] font-mono uppercase tracking-wider text-[#78716C]">
                {selectedEntity.kind.toUpperCase()} · {NODOS_ATLAS_META[selectedEntity.nodoId].nombreCorto}
              </span>
              <HonestStateSignal state={selectedEntity.estadoHonesto} compact />
            </div>
            <h2 className="font-editorial text-xl font-semibold text-[#1C1917] leading-snug">
              {selectedEntity.nombre}
            </h2>
            <p className="text-xs text-[#57534E] leading-relaxed">{selectedEntity.especialidad}</p>
          </div>

          {/* Matriz de Confianza Verificada */}
          <div className="space-y-2">
            <h3 className="text-[11px] font-mono uppercase tracking-wider text-[#78716C] flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#15803D]" aria-hidden="true" />
              <span>Matriz de Confianza y Procedencia</span>
            </h3>
            <dl className="space-y-2 text-xs bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg p-3.5">
              <div>
                <dt className="text-[11px] text-[#78716C]">Acreditación / Matrícula</dt>
                <dd className="font-medium text-[#1C1917]">{selectedEntity.trustMatrix.identidadLegal}</dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#78716C]">Fuente Primaria ADR-035</dt>
                <dd className="font-medium text-[#1C1917]">{selectedEntity.trustMatrix.fuente}</dd>
              </div>
              <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#E7E2D8]">
                <dt className="text-[11px] text-[#78716C]">Consentimiento publicación</dt>
                <dd className="font-mono font-semibold text-[#1C1917]">
                  {selectedEntity.trustMatrix.consentimiento === 'pendiente'
                    ? '◐ Pendiente de asamblea'
                    : '✓ Activo / Institucional'}
                </dd>
              </div>
            </dl>
          </div>

          {selectedEntity.cautela && (
            <div className="p-3 rounded-lg bg-[#FEF3C7]/60 border border-[#D97706]/40 text-xs text-[#78350F] leading-relaxed">
              <strong>Salvaguarda:</strong> {selectedEntity.cautela}
            </div>
          )}

          {/* Acoplamiento Cartográfico Condicional */}
          {!selectedEntity.coordsOmittedByGovernance &&
          selectedEntity.lat !== null &&
          selectedEntity.lng !== null ? (
            <div className="space-y-2">
              <div className="w-full h-[180px] rounded-lg overflow-hidden border border-[#E7E2D8]">
                <GoogleMap
                  id="vidriera-mini-map"
                  mapId="DEMO_MAP_ID"
                  center={{ lat: selectedEntity.lat, lng: selectedEntity.lng }}
                  zoom={15}
                  disableDefaultUI={true}
                  internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                  style={{ width: '100%', height: '100%' }}
                >
                  <AdvancedMarker
                    position={{ lat: selectedEntity.lat, lng: selectedEntity.lng }}
                    title={selectedEntity.nombre}
                  >
                    <Pin background="#9A3412" borderColor="#FFF7ED" glyphColor="#FFFFFF" />
                  </AdvancedMarker>
                </GoogleMap>
              </div>
              <div className="flex items-center justify-between text-[11px] text-[#57534E]">
                <span className="truncate">{selectedEntity.ubicacionPublica}</span>
                <button
                  type="button"
                  onClick={() => onLocateInAtlas(selectedEntity.nodoId)}
                  className="inline-flex items-center gap-1 font-semibold text-[#9A3412] hover:underline shrink-0 ml-2"
                >
                  <MapPin className="w-3 h-3" aria-hidden="true" />
                  <span>Abrir en Atlas</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="p-3.5 rounded-lg bg-[#F4F0E8] border border-[#E7E2D8] text-xs text-[#44403C] flex items-start gap-2.5">
              <Lock className="w-4 h-4 text-[#57534E] shrink-0 mt-0.5" aria-hidden="true" />
              <p className="leading-relaxed">
                <strong>Pin cartográfico omitido por gobernanza (ADR-027 / ADR-036):</strong>{' '}
                {selectedEntity.ubicacionPublica}.
              </p>
            </div>
          )}

          {/* Formulario Canal Relay Institucional (Firestore relay_inquiries) */}
          <form
            onSubmit={handleSendRelay}
            className="p-4 rounded-lg bg-[#FBF9F5] border border-[#E7E2D8] space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-semibold text-[#1C1917]">
                Consulta por Relay Institucional (Sin PII)
              </h3>
              {!user && (
                <button
                  type="button"
                  onClick={signInWithGoogle}
                  disabled={signingIn}
                  className="text-[11px] font-semibold text-[#9A3412] underline"
                >
                  {signingIn ? 'Conectando...' : 'Acceso Google'}
                </button>
              )}
            </div>

            <div>
              <label className="block text-[11px] text-[#57534E] mb-1">Motivo de articulación</label>
              <select
                value={motivo}
                onChange={(e) => setMotivo(e.target.value as RelayMotivo)}
                className="w-full text-xs bg-white border border-[#E7E2D8] rounded-md px-2.5 py-2 text-[#1C1917]"
              >
                {(Object.keys(MOTIVO_LABELS) as RelayMotivo[]).map((key) => (
                  <option key={key} value={key}>
                    {MOTIVO_LABELS[key]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] text-[#57534E] mb-1">
                Mensaje trazable (sin teléfonos, emails ni DNI)
              </label>
              <textarea
                rows={3}
                value={mensaje}
                onChange={(e) => setMensaje(e.target.value)}
                maxLength={800}
                placeholder={`Ej.: Consulta institucional sobre disponibilidad de ${selectedEntity.nombre} para feria o nodo de proximidad...`}
                className="w-full text-xs bg-white border border-[#E7E2D8] rounded-md px-2.5 py-2 text-[#1C1917]"
              />
            </div>

            <button
              type="submit"
              disabled={sendingRelay}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#9A3412] text-white text-xs font-semibold hover:bg-[#7C2D12] disabled:opacity-60 min-h-[40px]"
            >
              <Send className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{sendingRelay ? 'Canalizando...' : 'Enviar consulta por Relay'}</span>
            </button>

            {relayFeedback && (
              <p
                className={`text-xs flex items-start gap-1.5 ${
                  relayFeedback.type === 'success' ? 'text-[#15803D]' : 'text-[#9A3412]'
                }`}
              >
                {relayFeedback.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                ) : (
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                )}
                <span>{relayFeedback.text}</span>
              </p>
            )}
          </form>

          {/* Consultas Relay enviadas por el usuario */}
          {relayReadError && (
            <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded p-2">
              {relayReadError}
            </p>
          )}
          {user && myInquiries.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-[#E7E2D8]">
              <h3 className="text-[11px] font-mono uppercase tracking-wider text-[#78716C]">
                Tus consultas Relay enviadas ({myInquiries.length})
              </h3>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {myInquiries.map((inq) => (
                  <div
                    key={inq.id}
                    className="p-2.5 rounded-lg bg-[#FBF9F5] border border-[#E7E2D8] text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#1C1917] truncate">
                        {inq.targetEntityName}
                      </span>
                      <span className="font-mono text-[11px] text-[#9A3412] shrink-0">
                        {inq.estado}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#57534E] line-clamp-2">{inq.mensaje}</p>
                    {inq.estado !== 'respondido' && (
                      <button
                        type="button"
                        onClick={() => handleMarkRelayResponded(inq)}
                        className="text-[11px] font-semibold text-[#15803D] hover:underline"
                      >
                        Confirmar recepción / cierre
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </section>
  );
};
