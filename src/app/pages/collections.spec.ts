import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Routes } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { vi } from 'vitest';
import { CollectionsPage } from './collections';
import { collectionAssets } from './collection-assets';

describe('CollectionsPage', () => {
  const routes: Routes = [
    { path: 'collections/:category/:subcategory', component: CollectionsPage },
    { path: 'collections/:category', component: CollectionsPage },
    { path: 'collections', component: CollectionsPage },
    { path: 'diamond', component: CollectionsPage, data: { category: { name: 'Diamond' } } },
    { path: 'polki', component: CollectionsPage, data: { category: { name: 'Polki' } } },
    { path: 'gold', component: CollectionsPage, data: { category: { name: 'Gold' } } }
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();
  });

  function sendCatalogue(products = collectionAssets) {
    TestBed.inject(HttpTestingController).expectOne('/api/catalogue').flush({
      pages: [{
        category: 'All',
        title: 'Our Collection',
        subtitle: 'Crafted for Every Story',
        description: 'From timeless traditions to contemporary expressions'
      }, {
        category: 'Gold',
        title: 'Gold Jewellery from the CMS',
        image: '/assets/gold.jpg',
        featureLinkLabel: 'Discover Gold',
        gallerySlugs: 'gold-earrings-coloured-stones, traditional-gold-bangles'
      }],
      products
    });
  }

  it('filters a category and subcategory and shows the active collection', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/collections/diamond/necklaces', CollectionsPage);
    sendCatalogue();
    const page = harness.routeNativeElement as HTMLElement;
    harness.fixture.detectChanges();

    expect(page.querySelector('h1')?.textContent).toContain('Diamond Necklaces');
    expect(page.querySelectorAll('.collection-product-card').length).toBe(4);
    expect((page.querySelector('#collection-subcategory') as HTMLSelectElement).value).toBe('necklaces');
  });

  it('uses the collection listing for existing category URLs', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/gold', CollectionsPage);
    sendCatalogue();
    const page = harness.routeNativeElement as HTMLElement;
    harness.fixture.detectChanges();

    expect(page.querySelector('h1')?.textContent).toBe('Our Collection');
    expect(page.querySelector('.collection-heading-copy h2')?.textContent).toBe('Crafted for Every Story');
    expect(Array.from(page.querySelectorAll('.collection-artboard-piece'), (piece) => piece.getAttribute('href'))).toEqual([
      '/product/gold-earrings-coloured-stones', '/product/traditional-gold-bangles'
    ]);
    expect(page.querySelector('.collection-results')).toBeNull();
    expect(page.querySelector('.collection-category-filters')).toBeNull();
  });

  it.each([
    ['/gold', false],
    ['/polki', true]
  ] as const)('updates the gallery on %s after a published product moves', async (url, expected) => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(url, CollectionsPage);
    sendCatalogue();
    harness.fixture.detectChanges();
    const page = harness.routeNativeElement!;
    const slug = 'gold-earrings-coloured-stones';
    const galleryLink = () => page.querySelector('.collection-artboard-piece[href="/product/' + slug + '"]');
    expect(Boolean(galleryLink())).toBe(!expected);

    const visibility = vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('visible');
    try {
      document.dispatchEvent(new Event('visibilitychange'));
      TestBed.inject(HttpTestingController).expectOne('/api/catalogue?live=1').flush({
        pages: [{ category: 'Gold', gallerySlugs: slug + ', traditional-gold-bangles' }],
        products: collectionAssets.map((product) => product.slug === slug
          ? { ...product, category: 'Polki' }
          : product)
      });
      harness.fixture.detectChanges();
      expect(Boolean(galleryLink())).toBe(expected);
    } finally {
      visibility.mockRestore();
    }
  });

  it('shows collection showcases without the product grid or filters on the main page', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/collections', CollectionsPage);
    sendCatalogue();
    const page = harness.routeNativeElement as HTMLElement;
    harness.fixture.detectChanges();

    expect(page.querySelector('.collection-artboard-features a')?.getAttribute('href')).toBe('/gold');
    expect(page.querySelector('.collection-artboard-features a')?.textContent).toContain('Discover Gold');
    expect(page.querySelector('.collection-results')).toBeNull();
    expect(page.querySelector('.collection-category-filters')).toBeNull();
  });

  it('sorts a category and paginates through its available products', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/collections/diamond', CollectionsPage);
    sendCatalogue([...collectionAssets, { ...collectionAssets[0], slug: 'extra-diamond-piece', alt: 'Extra diamond piece' }]);
    const page = harness.routeNativeElement as HTMLElement;
    harness.fixture.detectChanges();

    expect(page.querySelectorAll('.collection-product-card').length).toBe(8);
    expect(page.textContent).toContain('Page 1 of 2');

    const sort = page.querySelector('#collection-sort') as HTMLSelectElement;
    sort.value = 'name-asc';
    sort.dispatchEvent(new Event('change'));
    harness.fixture.detectChanges();
    expect(page.querySelector('.collection-product-image-link')?.getAttribute('aria-label')).toBe('View product: Diamond and gold earrings on a red display');

    const next = Array.from(page.querySelectorAll<HTMLButtonElement>('.collection-pagination button'))
      .find((button) => button.textContent?.trim() === 'Next');
    next?.click();
    harness.fixture.detectChanges();
    expect(page.querySelectorAll('.collection-product-card').length).toBe(1);
    expect(page.textContent).toContain('Page 2 of 2');
  });
});
