import { HttpClient } from '@angular/common/http';
import { ContentLoader } from '../content-loader';
import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DomSanitizer } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { loadPublishedContent, loadStaticContent } from '../data/static-content';

interface ContactContent {
  intro: { eyebrow: string; heading: string; description: string; note: string };
  details: { phone: string; phoneLabel: string; hours: string; email: string; emailLabel: string; emailNote: string };
  enquiries: { eyebrow: string; heading: string; description: string; buttonText: string };
  departments: { label: string; subject: string }[];
  showroomSettings: { eyebrow: string; directionsText: string; allShowroomsText: string };
  showroom: { name: string; address: string; city: string } | null;
}

@Component({
  selector: 'aj-feedback-page',
  imports: [ContentLoader, RouterLink],
  templateUrl: './feedback.html'
})
export class FeedbackPage implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly destroyRef = inject(DestroyRef);
  private readonly sanitizer = inject(DomSanitizer);
  protected readonly feedbackOnly = inject(ActivatedRoute).snapshot.data['feedbackOnly'] === true;
  protected readonly content = signal<ContactContent | null>(null);
  protected readonly unavailable = signal(false);
  protected readonly feedbackPrepared = signal(false);
  protected readonly rating = signal(0);
  protected readonly feedbackWords = signal(0);
  protected readonly phoneHref = computed(() => `tel:${this.content()?.details.phone.replace(/[^+\d]/g, '') ?? ''}`);
  protected readonly emailHref = computed(() => `mailto:${encodeURIComponent(this.content()?.details.email ?? '').replace('%40', '@')}`);
  private readonly showroomQuery = computed(() => {
    const showroom = this.content()?.showroom;
    return showroom ? encodeURIComponent(`${showroom.name}, ${showroom.address}, ${showroom.city}`) : '';
  });
  protected readonly directionsUrl = computed(() => `https://www.google.com/maps/search/?api=1&query=${this.showroomQuery()}`);
  protected readonly mapEmbedUrl = computed(() => this.sanitizer.bypassSecurityTrustResourceUrl(
    `https://www.google.com/maps?q=${this.showroomQuery()}&output=embed`
  ));

  ngOnInit(): void {
    const content = this.feedbackOnly
      ? loadStaticContent<ContactContent>(this.http, 'contact')
      : loadPublishedContent<ContactContent>(this.http, 'contact');
    content
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((content) => {
        this.unavailable.set(!content && !this.content());
        if (content) this.content.set(content);
      });
  }

  protected departmentEmailHref(subject: string): string {
    return `${this.emailHref()}?subject=${encodeURIComponent(subject)}`;
  }

  protected updateFeedbackWords(event: Event): void {
    this.validateFeedback(event.target as HTMLTextAreaElement);
  }

  private validateFeedback(field: HTMLTextAreaElement): void {
    const value = field.value.trim();
    const count = value ? value.split(/\s+/).length : 0;
    this.feedbackWords.set(count);
    field.setCustomValidity(count > 500 ? 'Please keep your feedback to 500 words or fewer.' :
      !value && field.value ? 'Please share your feedback.' : '');
  }

  protected prepareFeedback(event: SubmitEvent): void {
    event.preventDefault();
    const form = event.currentTarget as HTMLFormElement;
    this.validateFeedback(form.elements.namedItem('message') as HTMLTextAreaElement);
    if (!form.reportValidity()) return;
    const fields = new FormData(form);
    const message = [
      `Showroom rating: ${fields.get('rating')}/5`,
      '',
      String(fields.get('message') ?? '').trim(),
      '',
      String(fields.get('name') ?? '').trim(),
      String(fields.get('mobile') ?? '').trim()
    ].join('\r\n');
    this.feedbackPrepared.set(true);
    window.location.href = `${this.departmentEmailHref('Showroom feedback')}&body=${encodeURIComponent(message)}`;
  }
}
