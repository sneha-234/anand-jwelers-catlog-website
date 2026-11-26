import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';

const rootDirectory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const frontendDirectory = path.join(rootDirectory, 'dist', 'anand-jewels', 'browser');
const port = Number(process.env.PORT || 3000);
const app = express();

app.disable('x-powered-by');

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok' });
});

app.get(['/api/homepage', '/api/about', '/api/catalogue', '/api/contact'], (request, response) => {
  response.sendFile(path.join(rootDirectory, 'public', 'content', path.basename(request.path) + '.json'));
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

app.use(express.static(frontendDirectory));
app.use((request, response, next) => {
  if (request.method !== 'GET' || request.path.startsWith('/api/')) {
    next();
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
