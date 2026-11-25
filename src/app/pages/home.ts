import { HttpClient } from '@angular/common/http';
import { AfterViewInit, Component, DestroyRef, ElementRef, OnInit, ViewChild, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { timeout } from 'rxjs';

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
  name: string;
  collection: string;
  image: string;
  alt: string;
  description: string;
  route: string;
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

const GOLD_RATE_URL = '/api/live-rates/gold';
const SILVER_RATE_URL = '/api/live-rates/silver';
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
const TRUST_METRIC_VALUES = { years: '15+', showrooms: '5', team: '400+' };
const HERO_SLIDE_DURATION_MS = 5000;

@Component({
  selector: 'aj-home-page',
  imports: [RouterLink],
  templateUrl: './home.html'
})
export class HomePage implements OnInit, AfterViewInit {
  protected readonly heroSlides: HeroSlide[] = [
    {
      desktopImage: '/assets/site/hero/hero-slide-1.webp',
      mobileImage: '/assets/site/hero/hero-slide-1-mobile.webp',
      alt: 'Anand Jewels jewellery styled with a red outfit'
    },
    {
      desktopImage: '/assets/site/hero/hero-slide-2.webp',
      mobileImage: '/assets/site/hero/hero-slide-2-mobile.webp',
      alt: 'Diamond jewellery from Anand Jewels'
    },
    {
      desktopImage: '/assets/site/hero/hero-slide-3.webp',
      mobileImage: '/assets/site/hero/hero-slide-3-mobile.webp',
      alt: 'Anand Jewels gold jewellery collection'
    }
  ];
  protected readonly activeHeroSlide = signal(0);
  protected readonly heroThemes = [
    { label: 'Timeless Classics', route: '/gold' },
    { label: 'Personalised Perfection', route: '/collections' },
    { label: 'Statement Elegance', route: '/diamond' },
    { label: "India's Finest", route: '/polki' }
  ];
  protected readonly featuredProducts: FeaturedProduct[] = [
    {
      name: 'Diamond Necklace',
      collection: 'DIAMOND COLLECTION',
      image: '/assets/links/diamond-naclace.jpg',
      alt: 'Diamond drop necklace on a maroon display',
      description: 'A graceful diamond necklace made to bring a touch of brilliance to every celebration.',
      route: '/diamond'
    },
    {
      name: 'Polki Pendant',
      collection: 'POLKI COLLECTION',
      image: '/assets/links/visual-polki.jpg',
      alt: 'Traditional Polki pendant necklace with pearls and green stones',
      description: 'An expressive Polki pendant pairing traditional craftsmanship with a distinctive silhouette.',
      route: '/polki'
    },
    {
      name: 'Emerald Drop Necklace',
      collection: 'DIAMOND COLLECTION',
      image: '/assets/links/diamond-image-copy.jpg',
      alt: 'Emerald and diamond drop necklace on burgundy fabric',
      description: 'A refined emerald drop necklace framed with diamonds and designed for memorable occasions.',
      route: '/diamond'
    }
  ];
  protected readonly selectedProduct = signal<FeaturedProduct | null>(null);
  protected readonly trustMetrics = signal(TRUST_METRIC_VALUES);
  protected readonly animatedTrustMetrics = signal({ years: 0, showrooms: 0, team: 0 });
  protected readonly goldRates = signal<RateQuote[]>([]);
  protected readonly silverRates = signal<RateQuote[]>([]);
  protected readonly goldDate = signal('');
  protected readonly silverDate = signal('');
  protected readonly goldLoading = signal(true);
  protected readonly silverLoading = signal(true);
  protected readonly goldError = signal('');
  protected readonly silverError = signal('');

  private readonly http = inject(HttpClient);
  private readonly destroyRef = inject(DestroyRef);
  @ViewChild('trustStrip') private trustStrip?: ElementRef<HTMLElement>;
  @ViewChild('quickViewDialog') private quickViewDialog?: ElementRef<HTMLDialogElement>;
  private trustMetricsVisible = false;
  private trustMetricTargets = { years: 15, showrooms: 5, team: 400 };
  private animationFrame = 0;
  private heroTimer?: ReturnType<typeof setTimeout>;
  private heroAutoplay = false;

  ngOnInit(): void {
    this.refreshLiveRates();
    if (typeof window !== 'undefined') {
      this.heroAutoplay = !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      this.scheduleHeroSlide();
      this.destroyRef.onDestroy(() => clearTimeout(this.heroTimer));
    }
  }

  ngAfterViewInit(): void {
    if (typeof IntersectionObserver === 'undefined' || !this.trustStrip) {
      this.trustMetricsVisible = true;
      this.animateTrustMetrics();
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        this.trustMetricsVisible = true;
        observer.disconnect();
        this.animateTrustMetrics();
      }
    }, { threshold: 0.35 });
    observer.observe(this.trustStrip.nativeElement);
    this.destroyRef.onDestroy(() => {
      observer.disconnect();
      if (this.animationFrame && typeof cancelAnimationFrame !== 'undefined') {
        cancelAnimationFrame(this.animationFrame);
      }
    });
  }

  protected formatPrice(price: number): string {
    return price.toLocaleString('en-IN');
  }

  protected refreshLiveRates(): void {
    this.loadGoldRates();
    this.loadSilverRates();
  }

  protected showHeroSlide(index: number): void {
    this.activeHeroSlide.set((index + this.heroSlides.length) % this.heroSlides.length);
    this.scheduleHeroSlide();
  }

  private scheduleHeroSlide(): void {
    clearTimeout(this.heroTimer);
    if (this.heroAutoplay) {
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

  protected metricSuffix(key: keyof typeof TRUST_METRIC_VALUES): string {
    return this.trustMetrics()[key].endsWith('+') ? '+' : '';
  }

  private animateTrustMetrics(): void {
    if (!this.trustMetricsVisible) {
      return;
    }

    const prefersReducedMotion =
      typeof window === 'undefined' ||
      typeof window.matchMedia !== 'function' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (typeof requestAnimationFrame === 'undefined' || prefersReducedMotion) {
      this.animatedTrustMetrics.set({ ...this.trustMetricTargets });
      return;
    }

    if (this.animationFrame) {
      cancelAnimationFrame(this.animationFrame);
    }
    const startingValues = { ...this.animatedTrustMetrics() };
    let startTime: number | undefined;
    const duration = 1200;
    const step = (timestamp: number): void => {
      startTime ??= timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const easedProgress = 1 - (1 - progress) ** 3;
      this.animatedTrustMetrics.set({
        years: Math.round(startingValues.years + (this.trustMetricTargets.years - startingValues.years) * easedProgress),
        showrooms: Math.round(
          startingValues.showrooms + (this.trustMetricTargets.showrooms - startingValues.showrooms) * easedProgress
        ),
        team: Math.round(startingValues.team + (this.trustMetricTargets.team - startingValues.team) * easedProgress)
      });

      if (progress < 1) {
        this.animationFrame = requestAnimationFrame(step);
      } else {
        this.animationFrame = 0;
      }
    };
    this.animationFrame = requestAnimationFrame(step);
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
