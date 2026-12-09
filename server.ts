import express from 'express';
import path from 'node:path';
import { ROOT_DIR } from './server/lib/paths.ts';
import { createExportsRouter } from './server/routes/exports.ts';
import { createGithubAcopleRouter } from './server/routes/githubAcople.ts';
import { createLabRouter } from './server/routes/lab.ts';
import { createSpatialAnalysisRouter } from './server/routes/spatialAnalysis.ts';
import { createStreetviewRouter } from './server/routes/streetview.ts';

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

app.use(express.json({ limit: '12mb' }));

app.use(createStreetviewRouter());
app.use(createSpatialAnalysisRouter());
app.use(createExportsRouter());
app.use(createGithubAcopleRouter());
app.use(createLabRouter());

async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(ROOT_DIR, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`DELocalSoy.AR server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
