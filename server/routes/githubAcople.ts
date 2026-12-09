import { Router } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';
import { ROOT_DIR } from '../lib/paths.ts';
import { computeLote7Package, LOTE_7_MAX_FILE_BYTES } from './exports.ts';

const GitHubSlugSchema = z
  .string()
  .trim()
  .min(1)
  .max(64)
  .regex(/^[a-zA-Z0-9._-]+$/);

const GitHubBranchSchema = z
  .string()
  .trim()
  .min(11)
  .max(120)
  .regex(/^[a-zA-Z0-9._/-]+$/)
  .refine(
    (val) =>
      !val.includes('..') &&
      val !== 'main' &&
      val !== 'master' &&
      val.startsWith('ai-studio/') &&
      val.length > 'ai-studio/'.length,
    {
      message:
        'Contrato ratificado: la rama debe usar exactamente el namespace ai-studio/<slug-corto> desde main actualizado.',
    }
  );

const RATIFIED_GITHUB_ALLOWED_PATH_RE =
  /^(apps\/web\/src\/(?:styles\.css$|App\.tsx$|lib\/[^/]+\.ts$|components\/.+|styles\/.+|data\/.+|lab\/.+|design\/.+)|docs\/.+)$/;
const RATIFIED_GITHUB_FORBIDDEN_PATH_RE =
  /^(\.github\/|firestore\.rules$|scripts\/|packages\/contracts\/|packages\/db\/|packages\/redis\/|apps\/api\/|apps\/worker\/|server\.ts$|server\/|index\.html$|src\/|tsconfig\.json$|metadata\.json$|firebase-blueprint\.json$|package\.json$|security_spec\.md$|\.env)/;
const ESTHETIC_SCOPE_GUARD_RE =
  /^(apps\/web\/src\/design\/.+|apps\/web\/src\/styles\.css$|apps\/web\/index\.html$)/;

function isRatifiedMonorepoPath(relPath: string): boolean {
  return (
    RATIFIED_GITHUB_ALLOWED_PATH_RE.test(relPath) &&
    !RATIFIED_GITHUB_FORBIDDEN_PATH_RE.test(relPath)
  );
}

function isEstheticScopePath(relPath: string): boolean {
  return ESTHETIC_SCOPE_GUARD_RE.test(relPath);
}

function resolveServerGitHubToken(): { token: string | null; envKeyUsed: string | null } {
  for (const key of ['GITHUB_TOKEN', 'GH_TOKEN', 'GITHUB_FINE_GRAINED_TOKEN']) {
    const val = process.env[key]?.trim();
    if (val) {
      return { token: val, envKeyUsed: key };
    }
  }
  return { token: null, envKeyUsed: null };
}

function getGitHubHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'DELocalSoy-AR-Server/1.0',
    'X-GitHub-Api-Version': '2022-11-28',
  };
  const { token } = resolveServerGitHubToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

async function fetchGitHubJson(
  apiPath: string
): Promise<{
  ok: boolean;
  status: number;
  data: unknown;
  rateLimitLimit: number | null;
  rateLimitRemaining: number | null;
}> {
  const response = await fetch(`https://api.github.com${apiPath}`, {
    headers: getGitHubHeaders(),
  });
  let data: unknown = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }
  const limitRaw = response.headers.get('x-ratelimit-limit');
  const remRaw = response.headers.get('x-ratelimit-remaining');
  return {
    ok: response.ok,
    status: response.status,
    data,
    rateLimitLimit: limitRaw ? Number(limitRaw) : null,
    rateLimitRemaining: remRaw ? Number(remRaw) : null,
  };
}

function computeGitHubSlicePackage(
  sliceMode: 'prueba_acople_docs' | 'monorepo_web_lote7',
  baseSha: string | null
) {
  const shaDisplay = baseSha || '3ce228e0c2b2ea35007f053b3c3c559617d91352';

  if (sliceMode === 'prueba_acople_docs') {
    const relPath = 'docs/prueba-acople-ai-studio.md';
    const fullPath = path.resolve(ROOT_DIR, relPath);
    const contentUtf8 = fs.existsSync(fullPath)
      ? fs.readFileSync(fullPath, 'utf8')
      : `# Prueba de acople — AI Studio (Google)\n\nArchivo de prueba del protocolo «Acople Vibe ↔ Google AI Studio ↔ Claude».\n\n- **IA:** AI Studio (Google)\n- **Rama:** \`ai-studio/prueba-acople\`\n- **Base:** \`main @ ${shaDisplay}\`\n- **Alcance:** únicamente este archivo en \`docs/\`; sin raíz, sin \`apps/api\`, sin \`packages/contracts\` (OpenAPI 7.69.0 intacto), sin \`firestore.rules\`, sin \`scripts/\` ni workflows.\n- **Estado epistémico:** \`staging_proposed_pending_ci\` — pendiente auditoría de 5 dimensiones por Vibe y veredicto de la DH. Este PR nace sin labels.\n`;
    const buf = Buffer.from(contentUtf8, 'utf8');
    const sha256 = crypto.createHash('sha256').update(buf).digest('hex');
    const md5 = crypto.createHash('md5').update(buf).digest('hex');

    return {
      sliceMode,
      archivos: [
        {
          relPath,
          scope: 'docs',
          sizeBytes: buf.length,
          sha256,
          md5,
        },
      ],
      payload: {
        [relPath]: { contentUtf8, sizeBytes: buf.length, sha256, md5 },
      },
      digestSha256: sha256,
      totalBytes: buf.length,
    };
  }

  return {
    sliceMode,
    archivos: [] as Array<{ relPath: string; scope: string; sizeBytes: number; sha256: string; md5: string }>,
    payload: {} as Record<string, { contentUtf8: string; sizeBytes: number; sha256: string; md5: string }>,
    digestSha256: '',
    totalBytes: 0,
  };
}

function computeCustomSlicePackage(
  sliceMode: 'prueba_acople_docs' | 'monorepo_web_lote7',
  customFiles: Array<{ relPath: string; contentUtf8: string }>
) {
  const archivos: Array<{
    relPath: string;
    scope: string;
    sizeBytes: number;
    sha256: string;
    md5: string;
  }> = [];
  const payload: Record<
    string,
    { contentUtf8: string; sizeBytes: number; sha256: string; md5: string }
  > = {};
  const manifestHash = crypto.createHash('sha256');
  let totalBytes = 0;

  for (const f of customFiles) {
    const buf = Buffer.from(f.contentUtf8, 'utf8');
    const sha256 = crypto.createHash('sha256').update(buf).digest('hex');
    const md5 = crypto.createHash('md5').update(buf).digest('hex');
    const scope = isEstheticScopePath(f.relPath)
      ? 'apps/web/design'
      : f.relPath.startsWith('docs/')
        ? 'docs'
        : 'apps/web/src';

    archivos.push({
      relPath: f.relPath,
      scope,
      sizeBytes: buf.length,
      sha256,
      md5,
    });
    payload[f.relPath] = {
      contentUtf8: f.contentUtf8,
      sizeBytes: buf.length,
      sha256,
      md5,
    };
    manifestHash.update(`${f.relPath}:${sha256}\n`);
    totalBytes += buf.length;
  }

  return {
    sliceMode,
    archivos,
    payload,
    digestSha256: manifestHash.digest('hex'),
    totalBytes,
  };
}

function buildVibeHandoffArtifacts(params: {
  owner: string;
  repo: string;
  protocolRefRepo: string;
  branchName: string;
  baseSha: string | null;
  sesionActiva: string;
  resumenCambios: string;
  notasR9: string;
  sliceMode: 'prueba_acople_docs' | 'monorepo_web_lote7';
  sliceData: ReturnType<typeof computeGitHubSlicePackage>;
}) {
  const {
    owner,
    repo,
    protocolRefRepo,
    branchName,
    baseSha,
    sesionActiva,
    resumenCambios,
    notasR9,
    sliceMode,
    sliceData,
  } = params;
  const shaDisplay = baseSha || '3ce228e0c2b2ea35007f053b3c3c559617d91352';

  const tableRows = sliceData.archivos.length
    ? sliceData.archivos
        .map(
          (a) =>
            `| \`${a.relPath}\` | \`${a.scope}\` | ${a.sizeBytes.toLocaleString('en-US')} B | \`${a.sha256.slice(0, 16)}…\` |`
        )
        .join('\n')
    : '| _(Pendiente de portar slice específico a `apps/web/src/...`)_ | — | 0 B | — |';

  const handoffMarkdown = `# [AI Studio] ${sliceMode === 'prueba_acople_docs' ? 'Prueba de acople (docs/)' : `Reformulacion Monorepo (${sesionActiva})`}

- **Repositorio:** \`${owner}/${repo}\` (protocolo de referencia \`${protocolRefRepo}\`)
- **Base exacta:** \`main @ ${shaDisplay}\`
- **Rama (namespace ratificado):** \`${branchName}\`
- **Estado epistémico (\`R15\`):** \`staging_proposed_pending_ci\`
- **Labels al nacer:** ninguno (sin \`r9-ratificado\` ni etiquetas automáticas; los aplica Vibe tras auditoría 5/5 y veredicto de la DH).

## Qué incluye este PR
${resumenCambios}

## Archivos tocados (${sliceData.archivos.length} · ${sliceData.totalBytes} B)
| Ruta real en monorepo | Alcance | Bytes | SHA-256 (prefijo) |
|---|---|---:|---|
${tableRows}

## Qué NO se tocó (fuera de alcance)
- \`packages/contracts/**\` (contrato OpenAPI 7.69.0 intacto, 0 líneas eliminadas)
- Raíz del repo (\`server.ts\`, \`index.html\`, \`src/\`, \`tsconfig.json\`, \`metadata.json\`, \`firebase-blueprint.json\`)
- \`apps/api/**\`, \`apps/worker/**\`, \`packages/db/**\`, \`packages/redis/**\`
- \`firestore.rules\`, \`scripts/**\`, \`.github/CODEOWNERS\`, \`.github/workflows/**\`
${notasR9 ? `\n**Notas DH / Vibe:** ${notasR9}\n` : ''}
`;

  const vibePrompt = `### [AI Studio] Reporte a Vibe — ${sliceMode === 'prueba_acople_docs' ? 'Prueba mínima de acople' : 'Slice Monorepo apps/web/src/'}

Hola \`Vibe\`, en \`${owner}/${repo}\` preparamos el slice bajo contrato ratificado:
- **Rama:** \`${branchName}\` (base \`main @ ${shaDisplay}\`)
- **Prefijo commits:** \`[AI Studio]\`
- **Archivos incluidos:** ${sliceData.archivos.map((a) => `\`${a.relPath}\``).join(', ') || 'ninguno aún'}
- **Fuera de alcance verificado:** 0 cambios en raíz, \`packages/contracts\`, \`firestore.rules\`, \`scripts/\` ni \`.github/\`.
- **Labels al crear PR:** ninguno (esperando auditoría 5/5 y veredicto DH).`;

  const landingScript = `#!/usr/bin/env bash
set -euo pipefail

# Verificación local del slice ratificado (${branchName})
git fetch origin main
git checkout -b "${branchName}" origin/main
git status -s
echo "Commit obligatorio con prefijo [AI Studio]:"
echo "  git commit -m '[AI Studio] ${sliceMode === 'prueba_acople_docs' ? 'Prueba de acople: diff minimo en docs' : `Portar slice ${sesionActiva} a apps/web/src`}'"
`;

  return { handoffMarkdown, vibePrompt, landingScript };
}

function evaluateVibePreflight(params: {
  branchName: string;
  sliceMode: 'prueba_acople_docs' | 'monorepo_web_lote7';
  sliceData: ReturnType<typeof computeGitHubSlicePackage>;
  hasGitHubToken: boolean;
  hasGeminiKey: boolean;
}) {
  const { branchName, sliceMode, sliceData, hasGitHubToken, hasGeminiKey } = params;
  const branchValidNamespace =
    branchName.startsWith('ai-studio/') && branchName.length > 'ai-studio/'.length;
  const invalidPaths = sliceData.archivos
    .filter((a) => !isRatifiedMonorepoPath(a.relPath))
    .map((a) => a.relPath);
  const allPathsAllowed = sliceData.archivos.length > 0 && invalidPaths.length === 0;
  const bundleIntegrityOk = sliceData.archivos.every((a) => a.sizeBytes <= LOTE_7_MAX_FILE_BYTES);

  const checks = [
    {
      id: 'namespace-ai-studio',
      label: 'Namespace ratificado ai-studio/*',
      ok: branchValidNamespace,
      detail: branchValidNamespace
        ? `Rama ${branchName} cumple el namespace ai-studio/<slug-corto> desde main.`
        : 'Rama inválida: debe iniciar con ai-studio/ (nunca feat/* ni agent-google/*).',
    },
    {
      id: 'alcance-monorepo',
      label: 'Alcance estricto apps/web/src/* + docs/** (0 raíz / 0 contracts)',
      ok: allPathsAllowed,
      detail:
        sliceData.archivos.length === 0
          ? sliceMode === 'monorepo_web_lote7'
            ? 'Aún no hay archivos portados al slice apps/web/src/: ejecutá primero ai-studio/prueba-acople en docs/.'
            : 'Sin archivos en el slice.'
          : invalidPaths.length === 0
            ? `${sliceData.archivos.length} archivo(s) verificados dentro de alcance ratificado; packages/contracts, raíz, firestore.rules y scripts/* intactos.`
            : `Bloqueado por ruta fuera de alcance: ${invalidPaths.join(', ')}`,
    },
    {
      id: 'cero-labels-pr',
      label: 'PR limpio sin labels ni auto-ratificación R9',
      ok: true,
      detail: 'El PR se crea con prefijo [AI Studio] y sin etiquetas (Vibe audita 5/5 antes de r9-ratificado).',
    },
    {
      id: 'github-secret',
      label: 'Credencial GITHUB_TOKEN servidor',
      ok: hasGitHubToken,
      detail: hasGitHubToken
        ? 'Token Fine-Grained activo en servidor Node.js para ramas ai-studio/* y PR.'
        : 'Falta GITHUB_TOKEN en el servidor.',
    },
  ];

  return {
    okToDispatch: branchValidNamespace && allPathsAllowed && bundleIntegrityOk,
    branchValidPrefix: branchValidNamespace,
    branchTriggersScopeGuardFail: !branchValidNamespace || !allPathsAllowed,
    recommendedBranch:
      sliceMode === 'prueba_acople_docs'
        ? 'ai-studio/prueba-acople'
        : 'ai-studio/lote-7-reformulacion',
    requiresMixtoR9: false,
    requiresLabelR9: false,
    rutasCodeownersTocadas: [],
    githubTokenReady: hasGitHubToken,
    geminiReady: hasGeminiKey,
    bundleIntegrityOk,
    checks,
  };
}

const AcoplePrepareSchema = z.object({
  owner: GitHubSlugSchema.default('carlosleonidas04-code'),
  repo: GitHubSlugSchema.default('delocalsoy-ar'),
  protocolRefRepo: GitHubSlugSchema.default('renovsbles1'),
  sliceMode: z.enum(['prueba_acople_docs', 'monorepo_web_lote7']).default('prueba_acople_docs'),
  branchName: GitHubBranchSchema.default('ai-studio/prueba-acople'),
  baseSha: z.string().max(64).nullable().optional(),
  sesionActiva: z.string().min(2).max(120).default('sesion-4-observatorio-github'),
  resumenCambios: z.string().min(5).max(1500),
  notasR9: z.string().max(600).default(''),
});

const AcopleDispatchSchema = AcoplePrepareSchema.extend({
  mode: z.enum(['branch_and_pr', 'handoff_issue']),
  commitSummary: z.string().trim().min(5).max(120).optional(),
  customFiles: z
    .array(
      z.object({
        relPath: z.string().trim().min(3).max(240),
        contentUtf8: z.string().min(1).max(400000),
      })
    )
    .min(1)
    .max(12)
    .optional(),
});

const SupersedePrSchema = z.object({
  owner: GitHubSlugSchema.default('carlosleonidas04-code'),
  repo: GitHubSlugSchema.default('delocalsoy-ar'),
  prNumber: z.number().int().positive(),
  reason: z.string().min(5).max(1000),
  deleteBranch: z
    .string()
    .trim()
    .min(3)
    .max(120)
    .regex(/^[a-zA-Z0-9._/-]+$/)
    .refine((val) => !val.includes('..') && val !== 'main' && val !== 'master')
    .optional(),
});

export function createGithubAcopleRouter(): Router {
  const router = Router();

  router.get('/api/github/status', async (req, res) => {
    const ownerRes = GitHubSlugSchema.safeParse(
      req.query.owner || process.env.GITHUB_OWNER || 'carlosleonidas04-code'
    );
    const repoRes = GitHubSlugSchema.safeParse(
      req.query.repo || process.env.GITHUB_REPO || 'delocalsoy-ar'
    );
    const refRepoRes = GitHubSlugSchema.safeParse(
      req.query.refRepo || process.env.GITHUB_PROTOCOL_REF_REPO || 'renovsbles1'
    );

    if (!ownerRes.success || !repoRes.success || !refRepoRes.success) {
      res.status(400).json({ error: 'Identificadores de propietario o repositorio inválidos.' });
      return;
    }

    const owner = ownerRes.data;
    const repo = repoRes.data;
    const refRepo = refRepoRes.data;
    const { token: resolvedToken, envKeyUsed } = resolveServerGitHubToken();
    const hasServerToken = Boolean(resolvedToken);

    try {
      const repoResp = await fetchGitHubJson(
        `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`
      );

      let targetStatus: 'conectado' | 'privado_o_no_accesible' | 'rate_limited' = 'privado_o_no_accesible';
      let defaultBranch = 'main';
      let mainSha: string | null = null;
      let isPrivate = false;
      let targetPermissions: {
        pull: boolean;
        triage: boolean;
        push: boolean;
        maintain: boolean;
        admin: boolean;
      } | null = null;
      let openPrs: Array<{ number: number; title: string; state: string; draft: boolean; branch: string; url: string; labels: string[] }> = [];
      let workflowRuns: Array<{ id: number; name: string; status: string; conclusion: string | null; branch: string; url: string; updatedAt: string }> = [];
      let workflowFiles: string[] = [];
      let hasCodeowners = false;

      if (repoResp.status === 429 || repoResp.status === 403) {
        targetStatus = hasServerToken ? 'privado_o_no_accesible' : 'rate_limited';
      } else if (repoResp.ok && repoResp.data && typeof repoResp.data === 'object') {
        targetStatus = 'conectado';
        const rd = repoResp.data as {
          default_branch?: string;
          private?: boolean;
          permissions?: Record<string, unknown>;
        };
        defaultBranch = rd.default_branch || 'main';
        isPrivate = Boolean(rd.private);
        if (rd.permissions && typeof rd.permissions === 'object') {
          targetPermissions = {
            pull: Boolean(rd.permissions.pull),
            triage: Boolean(rd.permissions.triage),
            push: Boolean(rd.permissions.push),
            maintain: Boolean(rd.permissions.maintain),
            admin: Boolean(rd.permissions.admin),
          };
        }

        const [refResp, pullsResp, runsResp, wfResp, coResp] = await Promise.all([
          fetchGitHubJson(
            `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/git/ref/heads/${encodeURIComponent(defaultBranch)}`
          ),
          fetchGitHubJson(
            `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/pulls?state=open&per_page=8`
          ),
          fetchGitHubJson(
            `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/actions/runs?per_page=5`
          ),
          fetchGitHubJson(
            `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/.github/workflows`
          ),
          fetchGitHubJson(
            `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/.github/CODEOWNERS`
          ),
        ]);

        if (refResp.ok && refResp.data && typeof refResp.data === 'object') {
          const refData = refResp.data as { object?: { sha?: string } };
          mainSha = refData.object?.sha || null;
        }

        if (pullsResp.ok && Array.isArray(pullsResp.data)) {
          openPrs = pullsResp.data.map((p: Record<string, unknown>) => ({
            number: Number(p.number) || 0,
            title: String(p.title || ''),
            state: String(p.state || 'open'),
            draft: Boolean(p.draft),
            branch: String((p.head as { ref?: string } | undefined)?.ref || ''),
            url: String(p.html_url || ''),
            labels: Array.isArray(p.labels)
              ? p.labels.map((l) => String((l as { name?: string }).name || '')).filter(Boolean)
              : [],
          }));
        }

        if (runsResp.ok && runsResp.data && typeof runsResp.data === 'object') {
          const runsArr = (runsResp.data as { workflow_runs?: Array<Record<string, unknown>> }).workflow_runs;
          if (Array.isArray(runsArr)) {
            workflowRuns = runsArr.map((r) => ({
              id: Number(r.id) || 0,
              name: String(r.name || 'workflow'),
              status: String(r.status || ''),
              conclusion: r.conclusion ? String(r.conclusion) : null,
              branch: String(r.head_branch || ''),
              url: String(r.html_url || ''),
              updatedAt: String(r.updated_at || ''),
            }));
          }
        }

        if (wfResp.ok && Array.isArray(wfResp.data)) {
          workflowFiles = wfResp.data
            .map((item) => String((item as { name?: string }).name || ''))
            .filter(Boolean);
        }

        hasCodeowners = coResp.ok;
      }

      const refRepoResp = await fetchGitHubJson(
        `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(refRepo)}`
      );
      let refProtocolStatus: 'conectado' | 'privado_o_no_accesible' = 'privado_o_no_accesible';
      let refProtocolBranch: string | null = null;
      let refProtocolWorkflows: string[] = [];
      let refPermissions: { pull: boolean; push: boolean } | null = null;

      if (refRepoResp.ok && refRepoResp.data && typeof refRepoResp.data === 'object') {
        refProtocolStatus = 'conectado';
        const rrd = refRepoResp.data as { default_branch?: string; permissions?: Record<string, unknown> };
        refProtocolBranch = rrd.default_branch || 'main';
        if (rrd.permissions && typeof rrd.permissions === 'object') {
          refPermissions = {
            pull: Boolean(rrd.permissions.pull),
            push: Boolean(rrd.permissions.push),
          };
        }
        const refWf = await fetchGitHubJson(
          `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(refRepo)}/contents/.github/workflows`
        );
        if (refWf.ok && Array.isArray(refWf.data)) {
          refProtocolWorkflows = refWf.data
            .map((item) => String((item as { name?: string }).name || ''))
            .filter(Boolean);
        }
      }

      let authenticatedLogin: string | null = null;
      let userEndpointStatus: number | null = null;
      let tokenValid = false;
      if (hasServerToken) {
        const userResp = await fetchGitHubJson('/user');
        userEndpointStatus = userResp.status;
        if (userResp.ok && userResp.data && typeof userResp.data === 'object') {
          authenticatedLogin = String((userResp.data as { login?: string }).login || '') || null;
          tokenValid = true;
        } else if (userResp.status !== 401 && repoResp.rateLimitLimit && repoResp.rateLimitLimit >= 5000) {
          tokenValid = true;
        }
      }

      const canCreateBranchAndPr = Boolean(hasServerToken && tokenValid && targetPermissions?.push);
      const canReadPrivateProtocolRef = Boolean(hasServerToken && tokenValid && refProtocolStatus === 'conectado');
      const summary = !hasServerToken
        ? 'No hay variable GITHUB_TOKEN detectada en el entorno activo del servidor Node (modo lectura pública 60 req/h). Si lo cargaste en AI Studio Settings > Secrets, verifica que el nombre exacto sea GITHUB_TOKEN y reinicia el servidor/preview.'
        : !tokenValid
          ? `Se detectó ${envKeyUsed}, pero GitHub devolvió rechazo de autenticación (HTTP ${userEndpointStatus ?? repoResp.status}). Verifica expiración o validez del Fine-Grained Token.`
          : canCreateBranchAndPr
            ? `Fine-Grained Token (${envKeyUsed}) operativo${authenticatedLogin ? ` para @${authenticatedLogin}` : ''}: push habilitado en ${owner}/${repo} y listo para ramas/PRs cuando finalice la alineación con Vibe.`
            : `Token (${envKeyUsed}) autenticado en lectura (${repoResp.rateLimitRemaining ?? '?'} / ${repoResp.rateLimitLimit ?? 5000} req/h), pero sin permiso push confirmado en ${owner}/${repo}: otorga Contents (Read & Write), Pull requests (Read & Write) e Issues (Read & Write) en los repositorios seleccionados.`;

      res.json({
        owner,
        repo,
        refRepo,
        hasServerToken,
        tokenDiagnostics: {
          hasToken: hasServerToken,
          envKeyUsed,
          tokenValid,
          authenticatedLogin,
          rateLimitLimit: repoResp.rateLimitLimit,
          rateLimitRemaining: repoResp.rateLimitRemaining,
          targetPermissions,
          refPermissions,
          canCreateBranchAndPr,
          canReadPrivateProtocolRef,
          requiredFineGrainedScopes: [
            'Repository access: Only select repositories (delocalsoy-ar + renovsbles1)',
            'Metadata: Read-only',
            'Contents: Read and write (ramas ai-studio/* y rutas apps/web/src/* o docs/*)',
            'Pull requests: Read and write (abrir PR sin labels hacia Vibe y DH)',
            'Issues: Read and write (handoff opcional R15)',
          ],
          summary,
        },
        target: {
          status: targetStatus,
          isPrivate,
          defaultBranch,
          mainSha,
          hasCodeowners,
          workflowFiles,
          openPrs,
          workflowRuns,
        },
        protocolReference: {
          fullName: `${owner}/${refRepo}`,
          status: refProtocolStatus,
          defaultBranch: refProtocolBranch,
          workflowFiles: refProtocolWorkflows,
        },
        checkedAt: new Date().toISOString(),
      });
    } catch (err) {
      console.error('Error consultando GitHub API:', err);
      res.status(502).json({ error: 'No se pudo consultar la API de GitHub en este momento.' });
    }
  });

  router.post('/api/github/acople/prepare', (req, res) => {
    const parsed = AcoplePrepareSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Parámetros inválidos para preparar el paquete Vibe.',
      });
      return;
    }

    try {
      const loteData = computeLote7Package();
      const sliceData = computeGitHubSlicePackage(
        parsed.data.sliceMode,
        parsed.data.baseSha ?? null
      );
      const hasServerToken = Boolean(resolveServerGitHubToken().token);
      const hasGeminiKey = Boolean(process.env.GEMINI_API_KEY?.trim());
      const vibePreflight = evaluateVibePreflight({
        branchName: parsed.data.branchName,
        sliceMode: parsed.data.sliceMode,
        sliceData,
        hasGitHubToken: hasServerToken,
        hasGeminiKey,
      });

      const artifacts = buildVibeHandoffArtifacts({
        owner: parsed.data.owner,
        repo: parsed.data.repo,
        protocolRefRepo: parsed.data.protocolRefRepo,
        branchName: parsed.data.branchName,
        baseSha: parsed.data.baseSha ?? null,
        sesionActiva: parsed.data.sesionActiva,
        resumenCambios: parsed.data.resumenCambios,
        notasR9: parsed.data.notasR9,
        sliceMode: parsed.data.sliceMode,
        sliceData,
      });

      res.json({
        manifest: loteData.manifest,
        sliceManifest: {
          sliceMode: sliceData.sliceMode,
          archivos: sliceData.archivos,
          totalBytes: sliceData.totalBytes,
          digestSha256: sliceData.digestSha256,
        },
        hasServerToken,
        vibePreflight,
        ...artifacts,
      });
    } catch (err) {
      console.error('Error preparando acople GitHub/Vibe:', err);
      res.status(500).json({ error: 'No se pudo generar el paquete de acople GitHub/Vibe.' });
    }
  });

  router.post('/api/github/acople/dispatch', async (req, res) => {
    const parsed = AcopleDispatchSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Parámetros inválidos para despacho a GitHub.',
      });
      return;
    }

    const { token } = resolveServerGitHubToken();
    if (!token) {
      res.status(503).json({
        code: 'GITHUB_TOKEN_MISSING',
        error:
          'GITHUB_TOKEN no está configurado en el entorno del servidor. Configura GITHUB_TOKEN en AI Studio Settings > Secrets y reinicia el servidor, o utiliza la descarga SIN TAR + script git.',
      });
      return;
    }

    const {
      owner,
      repo,
      protocolRefRepo,
      sliceMode,
      branchName,
      sesionActiva,
      resumenCambios,
      notasR9,
      mode,
      commitSummary,
      customFiles,
    } = parsed.data;

    if (customFiles && customFiles.length > 0) {
      const hasDesign = customFiles.some((f) => isEstheticScopePath(f.relPath));
      const hasOther = customFiles.some((f) => !isEstheticScopePath(f.relPath));
      if (hasDesign && hasOther) {
        res.status(409).json({
          code: 'SCOPE_GUARD_MIXED_ERROR',
          error:
            'Violación de scope-guard-lote-estetico.yml: un PR no puede mezclar archivos estéticos (design/*, styles.css) con lógica/componentes sin label mixto-r9.',
        });
        return;
      }
    }

    try {
      const repoResp = await fetchGitHubJson(
        `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`
      );
      if (!repoResp.ok || !repoResp.data || typeof repoResp.data !== 'object') {
        res.status(404).json({
          error: `No se pudo acceder a ${owner}/${repo} con el GITHUB_TOKEN actual (HTTP ${repoResp.status}).`,
        });
        return;
      }

      const defaultBranch = (repoResp.data as { default_branch?: string }).default_branch || 'main';
      const refResp = await fetchGitHubJson(
        `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/git/ref/heads/${encodeURIComponent(defaultBranch)}`
      );
      const baseSha =
        refResp.ok && refResp.data && typeof refResp.data === 'object'
          ? (refResp.data as { object?: { sha?: string } }).object?.sha || null
          : null;

      const sliceData =
        customFiles && customFiles.length > 0
          ? computeCustomSlicePackage(sliceMode, customFiles)
          : computeGitHubSlicePackage(sliceMode, baseSha);
      const preflight = evaluateVibePreflight({
        branchName,
        sliceMode,
        sliceData,
        hasGitHubToken: Boolean(token),
        hasGeminiKey: Boolean(process.env.GEMINI_API_KEY?.trim()),
      });

      if (mode === 'branch_and_pr' && !preflight.okToDispatch) {
        res.status(409).json({
          code: 'MONOREPO_SCOPE_VIOLATION',
          error:
            preflight.checks.find((c) => !c.ok)?.detail ||
            'El slice no cumple las reglas del contrato ratificado (ai-studio/* y rutas exclusivamente en apps/web/src/* o docs/*).',
          recommendedBranch: preflight.recommendedBranch,
        });
        return;
      }

      const artifacts = buildVibeHandoffArtifacts({
        owner,
        repo,
        protocolRefRepo,
        branchName,
        baseSha,
        sesionActiva,
        resumenCambios,
        notasR9,
        sliceMode,
        sliceData,
      });

      if (mode === 'handoff_issue') {
        const issueRes = await fetch(
          `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/issues`,
          {
            method: 'POST',
            headers: { ...getGitHubHeaders(), 'Content-Type': 'application/json' },
            body: JSON.stringify({
              title: `[AI Studio] Handoff · ${sliceMode === 'prueba_acople_docs' ? 'Prueba acople' : sesionActiva}`,
              body: artifacts.handoffMarkdown,
            }),
          }
        );
        const issueJson = (await issueRes.json()) as { html_url?: string; number?: number; message?: string };
        if (!issueRes.ok) {
          res.status(issueRes.status).json({
            error: issueJson.message || 'GitHub rechazó la creación del issue de handoff.',
          });
          return;
        }
        res.json({
          ok: true,
          mode,
          issueUrl: issueJson.html_url,
          issueNumber: issueJson.number,
          baseSha,
        });
        return;
      }

      if (!baseSha) {
        res.status(409).json({
          error: `No se pudo resolver el SHA de la rama base ${defaultBranch} en ${owner}/${repo}.`,
        });
        return;
      }

      const commitResp = await fetchGitHubJson(
        `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/git/commits/${encodeURIComponent(baseSha)}`
      );
      const baseTreeSha =
        commitResp.ok && commitResp.data && typeof commitResp.data === 'object'
          ? (commitResp.data as { tree?: { sha?: string } }).tree?.sha
          : undefined;
      if (!baseTreeSha) {
        res.status(502).json({ error: 'No se pudo obtener el tree base de GitHub.' });
        return;
      }

      const treeItems: Array<{ path: string; mode: '100644'; type: 'blob'; sha: string }> = [];
      const filesToPush: Array<{ relPath: string; content: string }> = Object.entries(
        sliceData.payload
      ).map(([relPath, item]) => ({
        relPath,
        content: item.contentUtf8,
      }));

      for (const f of filesToPush) {
        if (!isRatifiedMonorepoPath(f.relPath)) {
          res.status(409).json({
            code: 'MONOREPO_SCOPE_VIOLATION',
            error: `Ruta bloqueada por contrato ratificado: ${f.relPath}`,
          });
          return;
        }
        const blobRes = await fetch(
          `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/git/blobs`,
          {
            method: 'POST',
            headers: { ...getGitHubHeaders(), 'Content-Type': 'application/json' },
            body: JSON.stringify({
              content: f.content,
              encoding: 'utf-8',
            }),
          }
        );
        const blobJson = (await blobRes.json()) as { sha?: string; message?: string };
        if (!blobRes.ok || !blobJson.sha) {
          res.status(blobRes.status).json({
            error: blobJson.message || `No se pudo crear blob en GitHub para ${f.relPath}.`,
          });
          return;
        }
        treeItems.push({ path: f.relPath, mode: '100644', type: 'blob', sha: blobJson.sha });
      }

      const treeRes = await fetch(
        `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/git/trees`,
        {
          method: 'POST',
          headers: { ...getGitHubHeaders(), 'Content-Type': 'application/json' },
          body: JSON.stringify({ base_tree: baseTreeSha, tree: treeItems }),
        }
      );
      const treeJson = (await treeRes.json()) as { sha?: string; message?: string };
      if (!treeRes.ok || !treeJson.sha) {
        res.status(treeRes.status).json({ error: treeJson.message || 'No se pudo crear git tree.' });
        return;
      }

      const commitTitle = commitSummary
        ? `[AI Studio] ${commitSummary}`
        : sliceMode === 'prueba_acople_docs'
          ? `[AI Studio] Prueba de acople: push nativo minimo en docs`
          : `[AI Studio] ${sesionActiva}: slice monorepo en apps/web/src`;

      const newCommitRes = await fetch(
        `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/git/commits`,
        {
          method: 'POST',
          headers: { ...getGitHubHeaders(), 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: `${commitTitle}\n\nCo-authored-by: Carlos Leonidas <carlosleonidas04@gmail.com>`,
            tree: treeJson.sha,
            parents: [baseSha],
          }),
        }
      );
      const newCommitJson = (await newCommitRes.json()) as { sha?: string; message?: string };
      if (!newCommitRes.ok || !newCommitJson.sha) {
        res.status(newCommitRes.status).json({
          error: newCommitJson.message || 'No se pudo crear commit en GitHub.',
        });
        return;
      }

      const createRefRes = await fetch(
        `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/git/refs`,
        {
          method: 'POST',
          headers: { ...getGitHubHeaders(), 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ref: `refs/heads/${branchName}`,
            sha: newCommitJson.sha,
          }),
        }
      );
      const createRefJson = (await createRefRes.json()) as { message?: string };
      if (!createRefRes.ok) {
        res.status(createRefRes.status).json({
          error:
            createRefJson.message ||
            `No se pudo crear la rama ${branchName} (ADR-033 prohíbe sobrescribir ramas existentes sin autorización).`,
        });
        return;
      }

      const prRes = await fetch(
        `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/pulls`,
        {
          method: 'POST',
          headers: { ...getGitHubHeaders(), 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: commitTitle,
            head: branchName,
            base: defaultBranch,
            body: artifacts.handoffMarkdown,
            draft: false,
          }),
        }
      );
      const prJson = (await prRes.json()) as { html_url?: string; number?: number; message?: string };
      if (!prRes.ok) {
        res.status(prRes.status).json({
          error: prJson.message || 'Se creó la rama, pero GitHub rechazó la apertura del PR.',
        });
        return;
      }

      let verifiedBranchInRemote = false;
      let verifiedSampleSha: string | null = null;
      const samplePath = filesToPush[0]?.relPath || null;
      try {
        const branchesResp = await fetchGitHubJson(
          `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/branches?per_page=100`
        );
        if (branchesResp.ok && Array.isArray(branchesResp.data)) {
          verifiedBranchInRemote = branchesResp.data.some(
            (b) => (b as { name?: string }).name === branchName
          );
        }
        if (samplePath) {
          const contentResp = await fetchGitHubJson(
            `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${samplePath
              .split('/')
              .map(encodeURIComponent)
              .join('/')}?ref=${encodeURIComponent(branchName)}`
          );
          if (contentResp.ok && contentResp.data && typeof contentResp.data === 'object') {
            verifiedSampleSha = (contentResp.data as { sha?: string }).sha || null;
          }
        }
      } catch {
        // Silencio seguro: se reporta false/null con honestidad R15
      }

      res.json({
        ok: true,
        mode,
        branchName,
        baseSha,
        commitSha: newCommitJson.sha,
        prUrl: prJson.html_url,
        prNumber: prJson.number,
        loteDigestSha256: sliceData.digestSha256,
        appliedLabels: [],
        pendingHumanLabels: ['r9-ratificado (lo aplica Vibe/DH tras auditoría 5/5)'],
        githubProvenance: {
          verifiedBranchInRemote,
          verifiedSamplePath: samplePath,
          verifiedSampleSha,
        },
      });
    } catch (err) {
      console.error('Error despachando acople real a GitHub:', err);
      res.status(502).json({ error: 'Error de comunicación con GitHub API durante el despacho.' });
    }
  });

  router.post('/api/github/acople/supersede', async (req, res) => {
    const parsed = SupersedePrSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Parámetros inválidos.' });
      return;
    }
    const { token } = resolveServerGitHubToken();
    if (!token) {
      res.status(503).json({ error: 'GITHUB_TOKEN no configurado en el servidor.' });
      return;
    }

    const { owner, repo, prNumber, reason, deleteBranch } = parsed.data;
    try {
      const commentRes = await fetch(
        `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/issues/${prNumber}/comments`,
        {
          method: 'POST',
          headers: { ...getGitHubHeaders(), 'Content-Type': 'application/json' },
          body: JSON.stringify({ body: reason }),
        }
      );
      const closeRes = await fetch(
        `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/pulls/${prNumber}`,
        {
          method: 'PATCH',
          headers: { ...getGitHubHeaders(), 'Content-Type': 'application/json' },
          body: JSON.stringify({ state: 'closed' }),
        }
      );
      const closeJson = (await closeRes.json()) as { state?: string; message?: string };

      let branchDeleted = false;
      if (deleteBranch) {
        const refPath = deleteBranch.split('/').map(encodeURIComponent).join('/');
        const delRes = await fetch(
          `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/git/refs/heads/${refPath}`,
          {
            method: 'DELETE',
            headers: getGitHubHeaders(),
          }
        );
        branchDeleted = delRes.ok;
      }

      res.json({
        ok: closeRes.ok,
        prNumber,
        state: closeJson.state || null,
        commentStatus: commentRes.status,
        branchDeleted,
      });
    } catch (err) {
      console.error('Error cerrando PR reemplazado en GitHub:', err);
      res.status(502).json({ error: 'Error comunicando cierre de PR con GitHub.' });
    }
  });

  return router;
}
