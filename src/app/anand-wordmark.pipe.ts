import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'anandWordmark' })
export class AnandWordmarkPipe implements PipeTransform {
  transform(value: string | null | undefined): string {
    return (value ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replace(/\bAnand\b/gi, (word) =>
        `<img class="inline-anand-wordmark" src="/assets/site/anand-wordmark-red.png" alt="${word}" width="640" height="161">`
      );
  }
}
