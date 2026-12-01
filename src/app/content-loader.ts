import { Component, input } from '@angular/core';

@Component({
  selector: 'aj-content-loader',
  template: `
    <div class="content-loader" role="status">
      <span class="content-loader-mark" aria-hidden="true">
        <span class="brand-crest"><img src="/assets/site/anandlogo.jpg" alt="" /></span>
      </span>
      <span>{{ label() }}</span>
    </div>
  `
})
export class ContentLoader {
  readonly label = input('Loading Anand Jewels…');
}
