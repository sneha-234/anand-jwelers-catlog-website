import { FetchBackend, HttpBackend, HttpResponse } from '@angular/common/http';
import { REQUEST_CONTEXT, inject, mergeApplicationConfig } from '@angular/core';
import { RenderMode, provideServerRendering, withRoutes } from '@angular/ssr';
import { of } from 'rxjs';
import cmsPublic from '../../cms-public.json';
import about from '../../public/content/about.json';
import catalogue from '../../public/content/catalogue.json';
import contact from '../../public/content/contact.json';
import homepage from '../../public/content/homepage.json';
import { appConfig } from './app.config';

const snapshots: Record<string, unknown> = { about, catalogue, contact, homepage };
const cmsRoutes: Record<string, string> = cmsPublic.routes;

export const serverConfig = mergeApplicationConfig(appConfig, {
  providers: [
    provideServerRendering(withRoutes([{ path: '**', renderMode: RenderMode.Server }])),
    {
      provide: HttpBackend,
      useFactory: (): HttpBackend => {
        const backend = inject(FetchBackend);
        const context = inject(REQUEST_CONTEXT, { optional: true }) as { apiPort?: number | null } | null;
        const origin = `http://127.0.0.1:${context?.apiPort ?? 3000}`;
        return {
          handle: (request) => {
            if (context?.apiPort === null) {
              const section = /^\/content\/(about|catalogue|contact|homepage)\.json$/.exec(request.url)?.[1];
              if (section) return of(new HttpResponse({ body: snapshots[section], url: request.url }));
              const cmsPath = Object.hasOwn(cmsRoutes, request.url) ? cmsRoutes[request.url] : undefined;
              const cmsOrigin = new URL(process.env['CMS_API_ORIGIN'] || cmsPublic.origin).origin;
              return backend.handle(cmsPath ? request.clone({ url: cmsOrigin + cmsPath }) : request);
            }
            const internal = /^\/(?:api|content)\//.test(request.url);
            return backend.handle(internal ? request.clone({ url: origin + request.url }) : request);
          }
        };
      }
    }
  ]
});
