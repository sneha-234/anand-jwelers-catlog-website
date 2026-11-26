import { HttpClient } from '@angular/common/http';
import { catchError, of, timeout } from 'rxjs';

export function loadStaticContent<T>(http: HttpClient, name: string) {
  return http.get<T>(`/content/${name}.json`).pipe(
    timeout(6000),
    catchError(() => of(null))
  );
}
