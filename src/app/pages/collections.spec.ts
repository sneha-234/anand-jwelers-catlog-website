import { TestBed } from '@angular/core/testing';
import { provideRouter, Routes } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { CollectionsPage } from './collections';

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
      providers: [provideRouter(routes)]
    }).compileComponents();
  });

  it('filters a category and subcategory and shows the active collection', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/collections/diamond/necklaces', CollectionsPage);
    const page = harness.routeNativeElement as HTMLElement;
    harness.fixture.detectChanges();

    expect(page.querySelector('h1')?.textContent).toContain('Diamond Necklaces');
    expect(page.querySelectorAll('.collection-product-card').length).toBe(4);
    expect((page.querySelector('#collection-subcategory') as HTMLSelectElement).value).toBe('necklaces');
    expect(Array.from(page.querySelectorAll('.collection-product-copy > p')).every((item) => item.textContent?.trim() === 'Diamond')).toBe(true);
    expect(page.querySelector('.collection-category-filters [aria-current="page"]')?.textContent?.trim()).toBe('Diamond');
  });

  it('uses the collection listing for existing category URLs', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/gold', CollectionsPage);
    const page = harness.routeNativeElement as HTMLElement;
    harness.fixture.detectChanges();

    expect(page.querySelector('h1')?.textContent).toContain('Gold Jewellery');
    expect(page.querySelectorAll('.collection-product-card').length).toBeGreaterThan(0);
    expect(Array.from(page.querySelectorAll('.collection-product-copy > p')).every((item) => item.textContent?.trim() === 'Gold')).toBe(true);
  });

  it('sorts the catalogue and paginates through the available products', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/collections', CollectionsPage);
    const page = harness.routeNativeElement as HTMLElement;
    harness.fixture.detectChanges();

    expect(page.querySelectorAll('.collection-product-card').length).toBe(8);
    expect(page.textContent).toContain('Page 1 of 3');
    expect(page.querySelector('.collection-product-subcategory')?.getAttribute('href')).toBe('/collections/diamond/necklaces');

    const sort = page.querySelector('#collection-sort') as HTMLSelectElement;
    sort.value = 'name-asc';
    sort.dispatchEvent(new Event('change'));
    harness.fixture.detectChanges();
    expect(page.querySelector('.collection-product-copy h2')?.textContent).toBe('Antique Ranihar necklace');

    const next = Array.from(page.querySelectorAll<HTMLButtonElement>('.collection-pagination button'))
      .find((button) => button.textContent?.trim() === 'Next');
    next?.click();
    harness.fixture.detectChanges();
    expect(page.querySelectorAll('.collection-product-card').length).toBe(8);
    expect(page.textContent).toContain('Page 2 of 3');
  });
});
