import { AnandWordmarkPipe } from '../anand-wordmark.pipe';
import { HttpClient } from '@angular/common/http';
import { ContentLoader } from '../content-loader';
import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject, exhaustMap, startWith } from 'rxjs';
import { loadPublishedContent } from '../data/static-content';
import { showroomImage } from '../data/showroom-image';

interface AboutContent {
  headings: { title: string; growthTitle: string; showroomEyebrow: string; showroomTitle: string };
  intro: { body: string };
  milestones: { year: string; caption: string; location: string }[];
  stories: { label: string; title: string; image: string; imageAlt?: string }[];
}

const journeyTitleBreaks = new Map([
  ['Where the Anand Jewels Story Began', 'Where the Anand\nJewels Story Began'],
  ['Taking the Anand Experience Forward', 'Taking the Anand\nExperience Forward'],
  ['A New Chapter in a Growing Legacy', 'A New Chapter in a\nGrowing Legacy'],
  ['A Modern Expression of Fine Jewellery', 'A Modern Expression\nof Fine Jewellery']
]);

@Component({
  selector: 'aj-about-page',
  imports: [AnandWordmarkPipe, ContentLoader],
  templateUrl: './about.html'
})
export class AboutPage implements OnInit {
  protected readonly showroomImage = (image: string) => showroomImage(image, 'journey');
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

}
