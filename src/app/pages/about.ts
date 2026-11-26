import { HttpClient } from '@angular/common/http';
import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { EMPTY, Subject, catchError, exhaustMap, merge, of, timeout, timer } from 'rxjs';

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
    merge(of(undefined), timer(20000, 20000), this.refresh)
      .pipe(
        exhaustMap(() => this.http.get<AboutContent>('/api/about').pipe(
          timeout(6000),
          catchError(() => {
            this.unavailable.set(!this.content());
            return EMPTY;
          })
        )),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((content) => {
        this.content.set(content);
        this.unavailable.set(false);
      });
  }

  protected retry(): void {
    this.unavailable.set(false);
    this.refresh.next();
  }
}
