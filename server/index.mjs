import path from 'node:path';
import { existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import express from 'express';
import cmsPublic from '../cms-public.json' with { type: 'json' };

const rootDirectory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const frontendDirectory = path.join(rootDirectory, 'dist', 'anand-jewels', 'browser');
const ssrEntry = path.join(frontendDirectory, '..', 'server', 'server.mjs');
const port = Number(process.env.PORT || 3000);
const cmsOrigin = new URL(process.env.CMS_API_ORIGIN || cmsPublic.origin).origin;
const app = express();

app.disable('x-powered-by');

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok' });
});

app.get(Object.keys(cmsPublic.routes), async (request, response) => {
  response.set('Cache-Control', 'no-store');
  const section = path.basename(request.path);
  const cmsPath = cmsPublic.routes['/api/' + section];
  try {
    const cms = await fetch(cmsOrigin + cmsPath, {
      signal: AbortSignal.timeout(2500)
    });
    if (cms.ok) return response.json(await cms.json());
  } catch {
    // Keep the local snapshot available while the CMS is offline.
  }
  if (section === 'showrooms' || (section === 'catalogue' && request.query.live === '1')) {
    return response.sendStatus(503);
  }
  return response.sendFile(path.join(rootDirectory, 'public', 'content', section + '.json'));
});

app.get('/api/banner-images/:id{/:filename}', async (request, response) => {
  const { id, filename } = request.params;
  if (!/^[a-f0-9]{64}$/.test(id) || (filename && !/^[a-z0-9._-]+$/i.test(filename))) {
    return response.sendStatus(404);
  }
  try {
    const suffix = filename ? '/' + filename : '';
    const image = await fetch(cmsOrigin + '/api/banner-images/' + id + suffix, {
      signal: AbortSignal.timeout(5000)
    });
    if (!image.ok) return response.sendStatus(image.status);
    response.set('Content-Type', image.headers.get('content-type'));
    response.set('Cache-Control', 'no-store');
    response.set('X-Content-Type-Options', 'nosniff');
    return response.send(Buffer.from(await image.arrayBuffer()));
  } catch {
    return response.sendStatus(503);
  }
});

app.get('/api/live-rates/:metal', async (request, response) => {
  const upstreamPaths = {
    gold: 'gold-rates/latest',
    silver: 'silver-rates/latest'
  };
  const upstreamPath = upstreamPaths[request.params.metal];

  if (!upstreamPath) {
    response.status(404).json({ error: 'Unknown live-rate type.' });
    return;
  }

  const upstream = await fetch(`https://proxy-server-beige-eta.vercel.app/api/${upstreamPath}`, {
    headers: { accept: 'application/json' },
    signal: AbortSignal.timeout(12000)
  });
  const body = await upstream.text();
  response.status(upstream.status).type(upstream.headers.get('content-type') || 'application/json').send(body);
});

app.use('/content', express.static(path.join(rootDirectory, 'public', 'content'), { index: false }));
app.use(express.static(frontendDirectory, { index: false, redirect: false }));
app.use(async (request, response, next) => {
  if (!['GET', 'HEAD'].includes(request.method) || /^\/(?:api|assets|content)(?:\/|$)/.test(request.path)) {
    next();
    return;
  }
  if (existsSync(ssrEntry)) {
    const { render } = await import(pathToFileURL(ssrEntry).href);
    await render(request, response, next, server.address().port);
    return;
  }

  response.sendFile(path.join(frontendDirectory, 'index.html'), (error) => {
    if (error) {
      next(error);
    }
  });
});

const server = app.listen(port, '0.0.0.0', () => {
  console.log(`Anand Jewels backend listening on port ${server.address().port}.`);
});

function closeServer() {
  server.close(() => process.exit(0));
}

process.on('SIGINT', closeServer);
process.on('SIGTERM', closeServer);
