# Paquete de Acople Real GitHub & Handoff `[agent: google]` → `[agent: vibe]`

- **Repositorio destino:** `https://github.com/carlosleonidas04-code/delocalsoy-ar`
- **Referencia de protocolo adoptada:** `carlosleonidas04-code/renovsbles1` (lógica `agent-vibe` + `R9/R15` + entrega determinística SIN TAR)
- **Ancla remota `main`:** `3ce228e0c2b2ea35007f053b3c3c559617d91352`
- **Rama propuesta (`ADR-033` pull-only, cero force-push):** `feat/lote-7-reformulacion-vibe`
- **Sesión fortalecida:** `sesion-lote-7-vibe-exhaustiva`
- **Digest global Lote 7 (`SHA-256`):** `38d4c19166ae66033fd5c51e9dd77a88f126602a1850fff18866f5f0a35848da`
- **Estado epistémico (`R15`):** `staging_proposed_pending_ci` (*Staging propone, GitHub acredita, la Dirección Humana decide*)

## 1. Síntesis de Cambios Propuestos
Reformulación integral Atlas Editorial, recuperación de módulos Lab (M-CLIMA, M-RN150, Zwicky 12×66, M-DONUT, M-HQSL, GIS k=5, Banco de Oportunidades, Ciclo IV, BI) y alineación estricta de preflight Vibe/CI.

## 2. Verificación de Compuertas CI (`R9` / `ADR-034`)
- **Compuerta `compuerta-r9.yml`:** Toca rutas protegidas en `.github/CODEOWNERS` (`firestore.rules`, `scripts/exportar-lote-7-reformulacion-sin-tar.mjs`, `scripts/aterrizar-lote-7-reformulacion-sin-tar.mjs`). Requiere label humano `r9-ratificado`.
- **Guard estético (`scope-guard-lote-estetico.yml` · ADR-034 §4.5):** El lote combina diseño y lógica; requiere rama `feat/*` + label `mixto-r9` (las ramas `agent-google/*` solo admiten `apps/web/src/design/*`).

**Notas adicionales de Dirección Humana / Auditoría:** Pendiente ratificación humana r9-ratificado tras revisión del Director.


## 3. Inventario Determinístico Lote 7 (`28` archivos · `641652` bytes · SIN TAR)

| Archivo | Alcance | Bytes | SHA-256 (prefijo) |
|---|---|---:|---|
| `package.json` | `config` | 965 B | `0ee748521b5eb1b2…` |
| `.env.example` | `config` | 388 B | `1652fb0c8d2ab4a0…` |
| `metadata.json` | `config` | 480 B | `861dcf56b5659e07…` |
| `tsconfig.json` | `config` | 709 B | `0d5ff2c624402027…` |
| `index.html` | `design` | 1,709 B | `c5b3cf6dd80344cf…` |
| `src/index.css` | `design` | 1,807 B | `e79b4e18ef26041b…` |
| `server.ts` | `logic` | 73,166 B | `32f81acc6165c973…` |
| `firebase-blueprint.json` | `governance` | 16,040 B | `dae3acb755d9d96f…` |
| `firestore.rules` | `governance` | 21,684 B | `4a306bb2887cd6e5…` |
| `security_spec.md` | `governance` | 3,642 B | `5a4ab15f46944f3f…` |
| `packages/contracts/src/index.ts` | `contracts` | 4,025 B | `bdec29f9411ee8c4…` |
| `src/App.tsx` | `logic` | 16,720 B | `34341d55ea14239c…` |
| `src/data/territorialCatalog.ts` | `logic` | 30,945 B | `91c7d4a16429892c…` |
| `src/data/labModulesCatalog.ts` | `logic` | 73,758 B | `2772d3d060775f7f…` |
| `src/components/common/HonestStateSignal.tsx` | `design` | 3,769 B | `a51cdb4d9fd99c07…` |
| `src/components/common/PlacesSearchInput.tsx` | `logic` | 6,194 B | `4a08b1702dc7397e…` |
| `src/components/atlas/AtlasVivoView.tsx` | `logic` | 53,017 B | `202c0993c1724700…` |
| `src/components/vidriera/VidrieraLocalView.tsx` | `logic` | 31,402 B | `342b988dd0eabe8a…` |
| `src/components/rutas-lab/RutasYLabView.tsx` | `logic` | 18,655 B | `75cc00fe3513e5fe…` |
| `src/components/lab/LaboratorioIntegralView.tsx` | `logic` | 7,516 B | `1895ba910126bc98…` |
| `src/components/lab/LabRiesgosYCuencasModule.tsx` | `logic` | 34,607 B | `749d9bbe043c8937…` |
| `src/components/lab/LabGisYDonutModule.tsx` | `logic` | 25,311 B | `278d94d5564cd46a…` |
| `src/components/lab/LabMorfologicoYTerritorioModule.tsx` | `logic` | 54,534 B | `d112ae65ebdf045c…` |
| `src/components/lab/LabComunidadYEstacionesModule.tsx` | `logic` | 46,328 B | `4ceb75b444a23ad6…` |
| `src/components/observatorio/ObservatorioView.tsx` | `logic` | 31,362 B | `7a9a958e4c28f4c1…` |
| `src/components/observatorio/AcopleGitHubPanel.tsx` | `logic` | 70,390 B | `8f3c38febb20490c…` |
| `scripts/exportar-lote-7-reformulacion-sin-tar.mjs` | `governance` | 9,702 B | `f876893ed922e76d…` |
| `scripts/aterrizar-lote-7-reformulacion-sin-tar.mjs` | `governance` | 2,827 B | `c6d51489f7d67e53…` |

## 4. Aterrizaje Verificable en Codespace / Local
```bash
git fetch origin main
git checkout -b feat/lote-7-reformulacion-vibe origin/main
node scripts/aterrizar-lote-7-reformulacion-sin-tar.mjs exports/lote-7-reformulacion.bundle.json
npm run lint && npm run build
```

Co-authored-by: Carlos Leonidas <carlosleonidas04@gmail.com>
