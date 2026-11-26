import { HttpClient } from '@angular/common/http';
import { catchError, exhaustMap, of, startWith, timer, timeout } from 'rxjs';

export function watchPublishedContent<T>(http: HttpClient, path: string) {
  return timer(20000, 20000).pipe(
    startWith(0),
    exhaustMap(() => http.get<T>(path).pipe(
      timeout(6000),
      catchError(() => of(null))
    ))
  );
}
