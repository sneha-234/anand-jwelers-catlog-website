import { AnandWordmarkPipe } from '../anand-wordmark.pipe';
import { HttpClient } from '@angular/common/http';
import { ContentLoader } from '../content-loader';
import { Component, DestroyRef, OnInit, afterNextRender, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DomSanitizer } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { loadPublishedContent, loadStaticContent } from '../data/static-content';

interface ContactContent {
  intro: { eyebrow: string; heading: string; description: string; note: string };
  details: { phone: string; phoneLabel: string; hours: string; email: string; emailLabel: string; emailNote: string };
  showroomSettings: { eyebrow: string; directionsText: string; allShowroomsText: string };
  showroom: { name: string; address: string; city: string } | null;
}

@Component({
  selector: 'aj-feedback-page',
  imports: [AnandWordmarkPipe, ContentLoader, RouterLink],
  templateUrl: './feedback.html'
})
export class FeedbackPage implements OnInit {
  protected readonly reviews = [
    {
      name: 'Mayank',
      text: 'The sales executive was extremely polite, courteous, and very knowledgeable about the products. She treated us with great respect and made our experience truly pleasant. Her excellent customer service is the reason I am giving 5 stars. Keep up the great work'
    },
    { name: 'Gopal', text: 'Anand jewellers gold is very good' },
    {
      name: 'Shubham',
      text: 'Had a wonderful experience at this jewellery store! They have an excellent collection of gold jewellery with beautiful designs and great quality. The staff was extremely polite, friendly, helpful, and welcoming. They made the entire shopping experience smooth and comfortable. Really impressed with their customer service and hospitality. A great place for gold jewellery shopping. Highly recommended! Excellent Staff, Great Quality & Outstanding Service! 💗'
    },
    { name: 'Padma', text: 'Excellent service, beautiful collection and trustworthy quality. A great place to buy gold jewellery.' },
    {
      name: 'Shradha ji',
      text: 'I appreciate the person who is doing great job Ms. Varsha. She is so sweet nice, kind and well communicator. We were roaming from top floor to ground for more than 3 hrs but when she attended us after that we finished our shopping almost in 2 hrs for all jwellery items. Thank you for great service!'
    }
  ];
  private readonly http = inject(HttpClient);
  private readonly destroyRef = inject(DestroyRef);
  private readonly sanitizer = inject(DomSanitizer);
  protected readonly feedbackOnly = inject(ActivatedRoute).snapshot.data['feedbackOnly'] === true;
  protected readonly activeReview = signal(0);
  protected readonly reviewsPlaying = signal(false);
  protected readonly content = signal<ContactContent | null>(null);
  protected readonly unavailable = signal(false);
  protected readonly feedbackPrepared = signal(false);
  protected readonly rating = signal(0);
  protected readonly feedbackWords = signal(0);
  protected readonly phoneHref = computed(() => `tel:${this.content()?.details.phone.replace(/[^+\d]/g, '') ?? ''}`);
  protected readonly contactHours = computed(() => this.content()?.details.hours.replace(/\s*\?\s*(?=\d{1,2}:)/g, ' to ') ?? '');
  protected readonly emailHref = computed(() => `mailto:${encodeURIComponent(this.content()?.details.email ?? '').replace('%40', '@')}`);
  private readonly showroomQuery = computed(() => {
    const showroom = this.content()?.showroom;
    return showroom ? encodeURIComponent(`${showroom.name}, ${showroom.address}, ${showroom.city}`) : '';
  });
  protected readonly directionsUrl = computed(() => `https://www.google.com/maps/search/?api=1&query=${this.showroomQuery()}`);
  protected readonly mapEmbedUrl = computed(() => this.sanitizer.bypassSecurityTrustResourceUrl(
    `https://www.google.com/maps?q=${this.showroomQuery()}&output=embed`
  ));

  constructor() {
    afterNextRender(() => {
      if (!this.feedbackOnly) return;
      this.reviewsPlaying.set(true);
      const timer = window.setInterval(() => {
        this.advanceReview(1);
      }, 6000);
      this.destroyRef.onDestroy(() => window.clearInterval(timer));
    });
  }

  protected advanceReview(offset: number): void {
    this.activeReview.update((index) => (index + offset + this.reviews.length) % this.reviews.length);
  }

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

  private departmentEmailHref(subject: string): string {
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
