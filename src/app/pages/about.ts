import { HttpClient } from '@angular/common/http';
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

@Component({
  selector: 'aj-about-page',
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
}
