import { isPlatformServer } from '@angular/common';
import { HttpClient, HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { PLATFORM_ID, TransferState, inject, makeStateKey } from '@angular/core';
import { catchError, of, tap, timeout } from 'rxjs';

export const transferPublishedContent: HttpInterceptorFn = (request, next) => {
  if (request.method !== 'GET' || !/^\/api\/(?:homepage|about|catalogue|contact|showrooms)$/.test(request.urlWithParams)
    || request.withCredentials || request.credentials || request.headers.has('Authorization') || request.headers.has('Cookie')) {
    return next(request);
  }

  const state = inject(TransferState);
  const key = makeStateKey<unknown>('published:' + request.url);
  if (!isPlatformServer(inject(PLATFORM_ID))) {
    if (!state.hasKey(key)) return next(request);
    const body = state.get(key, null);
    state.remove(key);
    return of(new HttpResponse({ body, url: request.url }));
  }

  // Keep public CMS data in the current HTML document while preserving the HTTP no-store policy.
  return next(request).pipe(tap((event) => {
    if (event instanceof HttpResponse && event.ok && !event.headers.has('Set-Cookie')) {
      state.set(key, event.body);
    }
  }));
};

export function loadStaticContent<T>(http: HttpClient, name: string) {
  return http.get<T>(`/content/${name}.json`).pipe(
    timeout(6000),
    catchError(() => of(null))
  );
}

export function loadPublishedContent<T>(http: HttpClient, name: string) {
  return http.get<T>(`/api/${name}`).pipe(
    timeout(4000),
    catchError(() => loadStaticContent<T>(http, name))
  );
}
