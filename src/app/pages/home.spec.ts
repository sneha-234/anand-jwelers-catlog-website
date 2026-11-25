import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { HomePage } from './home';

describe('HomePage trust strip', () => {
  let fixture: ComponentFixture<HomePage>;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomePage],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();

    fixture = TestBed.createComponent(HomePage);
    http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
  });

  afterEach(() => {
    http.verify();
  });

  it('rotates through the banner images and loops back to the first', () => {
    http.expectOne('/api/live-rates/gold').flush({});
    http.expectOne('/api/live-rates/silver').flush({});
    const banner = fixture.nativeElement.querySelector('.home-banner') as HTMLElement;
    const image = banner.querySelector('img') as HTMLImageElement;
    const clickControl = (label: string) => {
      banner.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`)!.click();
      fixture.detectChanges();
    };

    vi.useFakeTimers();
    try {
      clickControl('Next featured image');
      expect(image.getAttribute('src')).toContain('hero-slide-2.webp');
      for (const slide of [3, 1, 2]) {
        vi.advanceTimersByTime(5000);
        fixture.detectChanges();
        expect(image.getAttribute('src')).toContain(`hero-slide-${slide}.webp`);
      }
    } finally {
      fixture.destroy();
      vi.useRealTimers();
    }
  });

  it('shows the fixed trust figures and links showrooms to the store directory', () => {
    http.expectOne('/api/live-rates/gold').flush({
      gold_rates: {
        '18K': { selling_rate: 9461 },
        '22K': { selling_rate: 11555 },
        '24K': { selling_rate: 12613.3 }
      }
    });
    http.expectOne('/api/live-rates/silver').flush({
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
  });

  it('renders the featured products and opens and closes quick view', () => {
    http.expectOne('/api/live-rates/gold').flush({});
    http.expectOne('/api/live-rates/silver').flush({});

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
    expect(fixture.nativeElement.querySelector('.home-quote a')?.getAttribute('href')).toBe('/insights');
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
