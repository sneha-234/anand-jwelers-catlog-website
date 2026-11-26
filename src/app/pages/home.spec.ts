import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { HomePage } from './home';

const publishedHomepage = {
  page: {
    headline: 'Jewellery from the CMS', headlineAccent: 'at honest prices',
    heroLinkLabel: 'Explore the collection',
    trustYears: '15+', trustYearsLabel: 'Years of Trust',
    trustShowrooms: '5', trustShowroomsLabel: 'Showrooms',
    trustTeam: '400+', trustTeamLabel: 'Team',
    featuredHeading: 'Selected pieces', featuredLinkLabel: 'View all jewellery',
    showroomHeading: 'Visit Anand Jewels', showroomImage: '/assets/showroom.jpg',
    showroomImageAlt: 'Showroom', showroomLinkLabel: 'Find a showroom',
    insightHeading: 'The Anand Insights', insightQuote: 'A line from the CMS.\nA second line.', insightLinkLabel: 'Read the guide'
  },
  banners: [1, 2, 3].map((slide) => ({
    desktopImage: `/assets/hero-slide-${slide}.webp`,
    mobileImage: `/assets/hero-slide-${slide}-mobile.webp`,
    alt: `Banner ${slide}`
  })),
  featured: [
    { slug: 'diamond-necklace', alt: 'Diamond Necklace', category: 'Diamond', image: '/assets/diamond.jpg' },
    { slug: 'polki-necklace', alt: 'Polki Necklace', category: 'Polki', image: '/assets/polki.jpg' },
    { slug: 'gold-bangles', alt: 'Gold Bangles', category: 'Gold', image: '/assets/gold.jpg' }
  ],
  insight: { slug: 'choosing-jewellery-with-confidence', title: 'A guide to choosing jewellery', image: '/assets/guide.jpg' }
};

describe('HomePage', () => {
  let fixture: ComponentFixture<HomePage>;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomePage],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();

    vi.useFakeTimers();
    fixture = TestBed.createComponent(HomePage);
    http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    http.expectOne('/content/homepage.json').flush(publishedHomepage);
    fixture.detectChanges();
  });

  afterEach(() => {
    try {
      http.verify();
    } finally {
      fixture.destroy();
      vi.useRealTimers();
    }
  });

  it('rotates through the banner images and loops back to the first', () => {
    http.expectOne('https://proxy-server-beige-eta.vercel.app/api/gold-rates/latest').flush({});
    http.expectOne('https://proxy-server-beige-eta.vercel.app/api/silver-rates/latest').flush({});
    const banner = fixture.nativeElement.querySelector('.home-banner') as HTMLElement;
    const activeImage = () => banner.querySelector('.home-banner-picture.is-active img')?.getAttribute('src');
    const clickControl = (label: string) => {
      banner.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`)!.click();
      fixture.detectChanges();
    };

    clickControl('Next featured image');
    expect(activeImage()).toContain('hero-slide-2.webp');
    for (const slide of [3, 1, 2]) {
      vi.advanceTimersByTime(5000);
      fixture.detectChanges();
      expect(activeImage()).toContain(`hero-slide-${slide}.webp`);
    }
  });

  it('uses the static homepage snapshot without polling for changes', () => {
    http.expectOne('https://proxy-server-beige-eta.vercel.app/api/gold-rates/latest').flush({});
    http.expectOne('https://proxy-server-beige-eta.vercel.app/api/silver-rates/latest').flush({});
    vi.advanceTimersByTime(20000);
    http.expectNone('/content/homepage.json');
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('h1')?.textContent).toContain(publishedHomepage.page.headline);
  });

  it('shows live rates directly below the trust figures', () => {
    http.expectOne('https://proxy-server-beige-eta.vercel.app/api/gold-rates/latest').flush({
      gold_rates: {
        '18K': { selling_rate: 9461 },
        '22K': { selling_rate: 11555 },
        '24K': { selling_rate: 12613.3 }
      }
    });
    http.expectOne('https://proxy-server-beige-eta.vercel.app/api/silver-rates/latest').flush({
      silver_rates: {
        '835': { selling_rate: 125 },
        '925': { selling_rate: 144.5 },
        '990': { selling_rate: 154.6 }
      }
    });
    fixture.detectChanges();

    const strip = fixture.nativeElement.querySelector('.home-stats') as HTMLElement;
    expect(strip.textContent).toContain('15+');
    expect(strip.textContent).toContain('Years of Trust');
    expect(strip.textContent).toContain('5');
    expect(strip.textContent).toContain('Showrooms');
    expect(strip.textContent).toContain('400+');
    expect(strip.querySelector('a')?.getAttribute('href')).toBe('/store-locator');
    const rates = strip.nextElementSibling;
    expect(rates?.classList.contains('home-live-rates')).toBe(true);
    expect(Array.from(rates?.querySelectorAll('dd') ?? [], (rate) => rate.textContent)).toEqual([
      '₹94,610', '₹1,15,550', '₹1,26,133', '₹1,250', '₹1,445', '₹1,546'
    ]);
  });

  it('renders the featured products and opens and closes quick view', () => {
    http.expectOne('https://proxy-server-beige-eta.vercel.app/api/gold-rates/latest').flush({});
    http.expectOne('https://proxy-server-beige-eta.vercel.app/api/silver-rates/latest').flush({});

    const dialog = fixture.nativeElement.querySelector('.product-quick-view') as HTMLDialogElement;
    let showModalCalled = false;
    let closeCalled = false;
    Object.defineProperty(dialog, 'showModal', {
      configurable: true,
      value: () => {
        showModalCalled = true;
      }
    });
    Object.defineProperty(dialog, 'close', {
      configurable: true,
      value: () => {
        closeCalled = true;
      }
    });

    expect(fixture.nativeElement.querySelectorAll('.featured-product-card').length).toBe(3);
    expect(fixture.nativeElement.querySelector('.home-spacer')).toBeNull();
    expect(fixture.nativeElement.querySelector('.home-showroom-banner a')?.getAttribute('href')).toBe('/store-locator');
    expect(fixture.nativeElement.querySelector('h1')?.textContent).toContain('Jewellery from the CMS');
    expect(fixture.nativeElement.querySelector('.home-quote a')?.getAttribute('href')).toBe('/insights/choosing-jewellery-with-confidence');
    expect(fixture.nativeElement.querySelector('.home-quote p')?.textContent).toBe(publishedHomepage.page.insightQuote);
    (fixture.nativeElement.querySelector('.featured-product-card button') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(showModalCalled).toBe(true);
    expect(dialog.querySelector('#quick-view-title')?.textContent).toContain('Diamond Necklace');

    (dialog.querySelector('.product-quick-view-close') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(closeCalled).toBe(true);
    expect(dialog.querySelector('#quick-view-title')).toBeNull();
  });
});
