import { AnandWordmarkPipe } from '../anand-wordmark.pipe';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ContentLoader } from '../content-loader';
import { Component, DestroyRef, ElementRef, OnInit, PLATFORM_ID, ViewChild, computed, effect, inject, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { Subject, exhaustMap, startWith, timeout } from 'rxjs';
import { loadPublishedContent } from '../data/static-content';

interface RateQuote {
  label: string;
  purity: string;
  price: number;
}

interface HeroSlide {
  desktopImage: string;
  mobileImage: string;
  alt: string;
}

interface FeaturedProduct {
  slug: string;
  category: string;
  subcategory?: string;
  image: string;
  alt: string;
}

interface HomepageResponse {
  page: {
    headline: string;
    headlineAccent: string;
    heroDescription: string;
    heroLinkLabel: string;
    themeGold?: string;
    themeCollections?: string;
    themeDiamond?: string;
    themePolki?: string;
    trustYears: string;
    trustYearsLabel: string;
    trustShowrooms: string;
    trustShowroomsLabel: string;
    trustTeam: string;
    trustTeamLabel: string;
    featuredHeading: string;
    showroomHeading: string;
    showroomText: string;
    showroomImage: string;
    showroomImageAlt: string;
    showroomLinkLabel: string;
    insightHeading: string;
    insightQuote?: string;
    insightLinkLabel: string;
  };
  banners: HeroSlide[];
  featured: FeaturedProduct[];
  insight: { slug: string; title: string; category: string; summary: string; image: string; imageAlt: string } | null;
}

interface LiveRateItem {
  selling_rate?: number | string;
}

interface GoldRatesResponse {
  release_datetime?: string;
  gold_rates?: Partial<Record<'18K' | '22K' | '24K', LiveRateItem>>;
}

interface SilverRatesResponse {
  release_datetime?: string;
  silver_rates?: Partial<Record<'835' | '925' | '990', LiveRateItem>>;
}

const GOLD_RATE_URL = 'https://app.anandjewels.com/api/gold-rates/latest';
const SILVER_RATE_URL = 'https://app.anandjewels.com/api/silver-rates/latest';
const GOLD_RATE_DEFINITIONS: Array<{
  key: '18K' | '22K' | '24K';
  label: string;
  purity: string;
}> = [
  { key: '18K', label: '18 कैरेट रेट', purity: '75.00%' },
  { key: '22K', label: '22 कैरेट रेट', purity: '91.60%' },
  { key: '24K', label: '24 कैरेट रेट', purity: '99.99%' }
];
const SILVER_RATE_DEFINITIONS: Array<{
  key: '835' | '925' | '990';
  label: string;
  purity: string;
}> = [
  { key: '835', label: '800 Silver Rate', purity: '10 gm · 80.00%' },
  { key: '925', label: '925 Silver Rate', purity: '10 gm · 92.50%' },
  { key: '990', label: '990 Silver Rate', purity: '10 gm · 99.00%' }
];
const HERO_SLIDE_DURATION_MS = 5000;
const TRUST_COUNT_DURATION_MS = 1300;

@Component({
  selector: 'aj-home-page',
  imports: [AnandWordmarkPipe, ContentLoader, RouterLink],
  templateUrl: './home.html'
})
export class HomePage implements OnInit {
  protected heroDesktopImage(source: string): string {
    if (source === '/assets/site/hero/hero-slide-1.webp' ||
        source === '/api/banner-images/49ea4b3456e510e830b0e35c659763d4971f7044c190805cc296e2d0d40bafd9/hero-slide-1.webp') {
      return '/assets/site/hero/hero-slide-1-artwork.webp';
    }
    return source;
  }

  protected readonly defaultInsightQuote = "Jewellery is a celebration of life's most meaningful moments.\nOur purpose is to make them brighter, with honesty, care and trust.";
  protected readonly homepage = signal<HomepageResponse | null>(null);
  protected readonly homepageError = signal(false);
  protected readonly heroSlides = computed(() => this.homepage()?.banners ?? []);
  protected readonly activeHeroSlide = signal(0);
  protected readonly selectedProduct = signal<FeaturedProduct | null>(null);
  protected readonly goldRates = signal<RateQuote[]>([]);
  protected readonly silverRates = signal<RateQuote[]>([]);
  protected readonly goldDate = signal('');
  protected readonly silverDate = signal('');
  protected readonly goldLoading = signal(true);
  protected readonly silverLoading = signal(true);
  protected readonly goldError = signal('');
  protected readonly silverError = signal('');

  private readonly http = inject(HttpClient);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);
  private readonly homepageRefresh = new Subject<void>();
  private readonly trustStrip = viewChild<ElementRef<HTMLElement>>('trustStrip');
  private readonly trustProgress = signal(1);
  @ViewChild('quickViewDialog') private quickViewDialog?: ElementRef<HTMLDialogElement>;
  private heroTimer?: ReturnType<typeof setTimeout>;
  private heroAutoplay = false;

  constructor() {
    effect((onCleanup) => {
      const strip = this.trustStrip()?.nativeElement;
      if (!strip || typeof window === 'undefined' || typeof IntersectionObserver === 'undefined' ||
          window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

      this.trustProgress.set(0);
      let frame = 0;
      let start: number | undefined;
      const animate = (now: number) => {
        start ??= now;
        const elapsed = Math.min((now - start) / TRUST_COUNT_DURATION_MS, 1);
        this.trustProgress.set(1 - (1 - elapsed) ** 3);
        if (elapsed < 1) frame = requestAnimationFrame(animate);
      };
      const observer = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.intersectionRatio >= 0.35)) {
          observer.disconnect();
          frame = requestAnimationFrame(animate);
        }
      }, { threshold: 0.35 });

      observer.observe(strip);
      onCleanup(() => {
        observer.disconnect();
        cancelAnimationFrame(frame);
      });
    });
  }

  protected trustCount(value: string): string {
    const progress = this.trustProgress();
    const match = /^(\d[\d,]*)(\+?)$/.exec(value);
    if (progress === 1 || !match) return value;
    const count = Math.floor(Number(match[1].replaceAll(',', '')) * progress);
    return (match[1].includes(',') ? count.toLocaleString('en-IN') : String(count)) + match[2];
  }

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) this.refreshLiveRates();
    this.heroAutoplay = typeof window !== 'undefined' && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    this.destroyRef.onDestroy(() => clearTimeout(this.heroTimer));
    this.homepageRefresh
      .pipe(
        startWith(undefined),
        exhaustMap(() => loadPublishedContent<HomepageResponse>(this.http, 'homepage')),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((content) => {
        if (content) this.applyHomepage(content);
        else this.homepageError.set(true);
      });
  }

  protected loadHomepage(): void {
    this.homepageError.set(false);
    this.homepageRefresh.next();
  }

  private applyHomepage(content: HomepageResponse): void {
    const previousSlides = this.heroSlides();
    const active = previousSlides[this.activeHeroSlide()];
    const nextIndex = content.banners.findIndex((slide) =>
      slide.desktopImage === active?.desktopImage && slide.mobileImage === active?.mobileImage
    );
    this.homepage.set(content);
    this.homepageError.set(false);
    this.activeHeroSlide.set(Math.max(0, nextIndex));
    if (nextIndex < 0 || previousSlides.length < 2 || content.banners.length < 2) {
      this.scheduleHeroSlide();
    }
  }

  protected formatPrice(price: number): string {
    return price.toLocaleString('en-IN');
  }

  protected refreshLiveRates(): void {
    this.loadGoldRates();
    this.loadSilverRates();
  }

  protected showHeroSlide(index: number): void {
    const slideCount = this.heroSlides().length;
    if (slideCount < 2) return;
    this.activeHeroSlide.set((index + slideCount) % slideCount);
    this.scheduleHeroSlide();
  }

  private scheduleHeroSlide(): void {
    clearTimeout(this.heroTimer);
    if (this.heroAutoplay && this.heroSlides().length > 1) {
      this.heroTimer = setTimeout(() => this.showHeroSlide(this.activeHeroSlide() + 1), HERO_SLIDE_DURATION_MS);
    }
  }

  protected openQuickView(product: FeaturedProduct): void {
    this.selectedProduct.set(product);
    this.quickViewDialog?.nativeElement.showModal();
  }

  protected closeQuickView(): void {
    this.quickViewDialog?.nativeElement.close();
    this.selectedProduct.set(null);
  }

  protected closeQuickViewOnBackdrop(event: MouseEvent): void {
    if (event.target === this.quickViewDialog?.nativeElement) {
      this.closeQuickView();
    }
  }

  private loadGoldRates(): void {
    this.goldLoading.set(true);
    this.goldError.set('');

    this.http
      .get<GoldRatesResponse>(GOLD_RATE_URL)
      .pipe(timeout(15000), takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          const rates = GOLD_RATE_DEFINITIONS.map((item) => ({
            ...item,
            price: Math.round(Number(response.gold_rates?.[item.key]?.selling_rate) * 10)
          }));

          if (rates.some((rate) => !Number.isFinite(rate.price) || rate.price <= 0)) {
            this.goldError.set('The live gold-rate feed returned incomplete data.');
            this.goldLoading.set(false);
            console.error('The gold-rate response is missing a valid 18K, 22K, or 24K rate.', response);
            return;
          }

          this.goldRates.set(rates);
          this.goldDate.set(this.formatRateDate(response.release_datetime));
          this.goldLoading.set(false);
        },
        error: (error: unknown) => {
          this.goldError.set('Live gold rates are temporarily unavailable. Please try again.');
          this.goldLoading.set(false);
          console.error('Could not load live gold rates.', error);
        }
      });
  }

  private loadSilverRates(): void {
    this.silverLoading.set(true);
    this.silverError.set('');

    this.http
      .get<SilverRatesResponse>(SILVER_RATE_URL)
      .pipe(timeout(15000), takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          const rates = SILVER_RATE_DEFINITIONS.map((item) => ({
            ...item,
            price: Math.round(Number(response.silver_rates?.[item.key]?.selling_rate) * 10)
          }));

          if (rates.some((rate) => !Number.isFinite(rate.price) || rate.price <= 0)) {
            this.silverError.set('The live silver-rate feed returned incomplete data.');
            this.silverLoading.set(false);
            console.error('The silver-rate response is missing a valid 835, 925, or 990 rate.', response);
            return;
          }

          this.silverRates.set(rates);
          this.silverDate.set(this.formatRateDate(response.release_datetime));
          this.silverLoading.set(false);
        },
        error: (error: unknown) => {
          this.silverError.set('Live silver rates are temporarily unavailable. Please try again.');
          this.silverLoading.set(false);
          console.error('Could not load live silver rates.', error);
        }
      });
  }

  private formatRateDate(releaseDatetime?: string): string {
    const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(releaseDatetime ?? '');
    return match ? `Date: ${match[3]}-${match[2]}-${match[1]}` : 'Rate date unavailable';
  }
}
