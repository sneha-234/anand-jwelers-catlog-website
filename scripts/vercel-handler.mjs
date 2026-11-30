import { render } from './server/server.mjs';
import cmsPublic from './cms-public.json' with { type: 'json' };

const cmsOrigin = new URL(process.env.CMS_API_ORIGIN || cmsPublic.origin).origin;

export default async function handler(request, response) {
  const { pathname } = new URL(request.url, 'http://localhost');
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }

  if (pathname.startsWith('/api/')) {
    response.setHeader('Cache-Control', 'no-store');
    if (/^\/api\/banner-images\/[a-f0-9]{64}(?:\/[a-z0-9._-]+)?$/i.test(pathname)) {
      response.writeHead(302, { Location: cmsOrigin + pathname }).end();
      return;
    }
    const cmsPath = Object.hasOwn(cmsPublic.routes, pathname) ? cmsPublic.routes[pathname] : null;
    if (!cmsPath) {
      response.writeHead(404).end();
      return;
    }
    try {
      const upstream = await fetch(cmsOrigin + cmsPath, { signal: AbortSignal.timeout(3500) });
      if (upstream.ok) {
        const body = request.method === 'HEAD' ? undefined : JSON.stringify(await upstream.json());
        response.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' })
          .end(body);
        return;
      }
    } catch {
      // The browser can fall back to the bundled content when the CMS is unavailable.
    }
    response.writeHead(503).end();
    return;
  }

  await render(request, response, (error) => {
    if (error) console.error(error);
    response.writeHead(error ? 500 : 404).end();
  }, null);
}
