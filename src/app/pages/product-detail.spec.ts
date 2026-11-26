import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Routes } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { ProductDetailPage } from './product-detail';
import { collectionAssets } from './collection-assets';

describe('ProductDetailPage', () => {
  const routes: Routes = [{ path: 'product/:slug', component: ProductDetailPage }];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();
  });

  it('shows product media, labelled sample specifications, certification guidance, and similar designs', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/product/diamond-necklace', ProductDetailPage);
    TestBed.inject(HttpTestingController).expectOne('/content/catalogue.json').flush({ pages: [], products: collectionAssets });
    const page = harness.routeNativeElement as HTMLElement;
    harness.fixture.detectChanges();

    expect(page.querySelector('#product-title')?.textContent).toContain('Diamond necklace');
    expect(page.querySelectorAll('.product-specifications dd').length).toBe(5);
    expect(Array.from(page.querySelectorAll('.product-specifications dd small')).map((item) => item.textContent)).toEqual(Array(5).fill('(sample)'));
    expect(page.querySelector('.product-specifications')?.textContent).toContain('Diamonds, 1.50 ct total');
    expect(page.querySelector('.product-video-panel')).toBeNull();
    expect(page.textContent).toContain('does not include item-specific hallmark or certificate records');
    expect(page.querySelectorAll('.similar-product-card').length).toBeGreaterThan(0);
  });

  it('opens and closes the enlarged product image dialog', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/product/diamond-necklace', ProductDetailPage);
    TestBed.inject(HttpTestingController).expectOne('/content/catalogue.json').flush({ pages: [], products: collectionAssets });
    const page = harness.routeNativeElement as HTMLElement;
    harness.fixture.detectChanges();

    const dialog = page.querySelector('.product-image-zoom-dialog') as HTMLDialogElement;
    let opened = false;
    let closed = false;
    Object.defineProperty(dialog, 'showModal', {
      configurable: true,
      value: () => {
        opened = true;
      }
    });
    Object.defineProperty(dialog, 'close', {
      configurable: true,
      value: () => {
        closed = true;
      }
    });

    (page.querySelector('.product-gallery-main') as HTMLButtonElement).click();
    expect(opened).toBe(true);
    (page.querySelector('.product-image-zoom-close') as HTMLButtonElement).click();
    expect(closed).toBe(true);
  });
});
