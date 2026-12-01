import { HttpClient } from '@angular/common/http';
import { ContentLoader } from '../content-loader';
import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject, exhaustMap, startWith } from 'rxjs';
import { loadPublishedContent } from '../data/static-content';

interface AboutContent {
  headings: { title: string; growthTitle: string; showroomEyebrow: string; showroomTitle: string };
  intro: { body: string };
  milestones: { year: string; caption: string; location: string }[];
  stories: { label: string; title: string; image: string; imageAlt: string; body: string }[];
}

const journeyTitleBreaks = new Map([
  ['Where the Anand Jewels Story Began', 'Where the Anand Jewels\nStory Began'],
  ['Taking the Anand Experience Forward', 'Taking the Anand\nExperience Forward'],
  ['A New Chapter in a Growing Legacy', 'A New Chapter in a\nGrowing Legacy'],
  ['A Modern Expression of Fine Jewellery', 'A Modern Expression\nof Fine Jewellery']
]);

const transparentShowroomImages = new Map([
  ['indore-building', '5f8fd431c8907c81af7f587d076b6a772d3015c93a5cfc589c0e64ecd05bbb26'],
  ['raipur-building', 'e04ef2f57ddc28189e5ac3dd518f16a21d5b6f8fcc578647f1dce15ebaf7706e'],
  ['bhopal-flagship-building', 'be1f5d58f6a400170a7502ade12e5ccc0b27ec82caae0fa0beb23eeb4db99a05']
]);

@Component({
  selector: 'aj-about-page',
  imports: [ContentLoader],
  templateUrl: './about.html'
})
export class AboutPage implements OnInit {
  protected readonly content = signal<AboutContent | null>(null);
  protected readonly unavailable = signal(false);
  protected readonly paragraphs = computed(() =>
    this.content()?.intro.body.split(/\r?\n\s*\r?\n/).map((paragraph) => paragraph.trim()).filter(Boolean) ?? []
  );
  private readonly refresh = new Subject<void>();
  private readonly http = inject(HttpClient);
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    this.refresh
      .pipe(
        startWith(undefined),
        exhaustMap(() => loadPublishedContent<AboutContent>(this.http, 'about')),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((content) => {
        this.unavailable.set(!content);
        if (content) this.content.set(content);
      });
  }

  protected retry(): void {
    this.unavailable.set(false);
    this.refresh.next();
  }

  protected journeyTitle(title: string): string {
    return journeyTitleBreaks.get(title) ?? title;
  }

  protected journeyImage(image: string): string {
    for (const [name, hash] of transparentShowroomImages) {
      if (image === `/assets/links/${name}.jpg` || image === `/api/banner-images/${hash}/${name}.jpg`) {
        return `/assets/links/${name}.webp`;
      }
    }
    return image;
  }
}
