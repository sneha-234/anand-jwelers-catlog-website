import type { IncomingMessage, ServerResponse } from 'node:http';
import { AngularNodeAppEngine, createNodeRequestHandler, writeResponseToNodeResponse } from '@angular/ssr/node';

const allowedHosts = process.env['NG_ALLOWED_HOSTS']?.split(',').map((host) => host.trim()).filter(Boolean) ?? [];
const angular = new AngularNodeAppEngine({
  allowedHosts: [
    'localhost', '127.0.0.1', 'anand-jwelers-catlog-website.vercel.app',
    ...[process.env['VERCEL_URL'], process.env['VERCEL_BRANCH_URL'], process.env['VERCEL_PROJECT_PRODUCTION_URL']]
      .filter((host): host is string => Boolean(host)),
    ...allowedHosts
  ]
});

export async function render(
  request: IncomingMessage,
  response: ServerResponse,
  next: (error?: unknown) => void,
  apiPort: number | null = Number(process.env['PORT'] || 3000)
): Promise<void> {
  try {
    const rendered = await angular.handle(request, { apiPort });
    if (rendered) {
      response.setHeader('Cache-Control', 'no-store');
      await writeResponseToNodeResponse(rendered, response);
    } else {
      next();
    }
  } catch (error) {
    next(error);
  }
}

export const reqHandler = createNodeRequestHandler((request, response, next) => render(request, response, next));
