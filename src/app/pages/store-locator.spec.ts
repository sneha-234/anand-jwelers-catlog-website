import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { SHOWROOMS } from '../data/showrooms';
import { StoreLocatorPage } from './store-locator';

describe('StoreLocatorPage', () => {
  let fixture: ComponentFixture<StoreLocatorPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StoreLocatorPage],
      providers: [provideRouter([{ path: 'store-locator', component: StoreLocatorPage }]), provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();

    fixture = TestBed.createComponent(StoreLocatorPage);
    fixture.detectChanges();
    TestBed.inject(HttpTestingController).expectOne('/api/showrooms').flush(SHOWROOMS);
    fixture.detectChanges();
  });

  it('lists five locations with call and map links', () => {
    const page = fixture.nativeElement as HTMLElement;

    expect(page.querySelectorAll('.store-locator-card').length).toBe(5);
    expect(page.querySelectorAll('.store-locator-card a[href="tel:18002021266"]').length).toBe(5);
    expect(page.querySelectorAll('.store-locator-card a[href="mailto:info@anandjewels.com"]').length).toBe(5);
    const cards = page.querySelectorAll('.store-locator-card');
    expect(Array.from(cards, (card) => [
      card.querySelector('a.store-locator-photo')?.getAttribute('href'),
      card.querySelector('a.store-locator-directions')?.getAttribute('href')
    ])).toEqual(SHOWROOMS.map(({ mapUrl }) => [mapUrl, mapUrl]));
    expect(page.textContent).toContain('Monday to Sunday, 11:30 AM – 9:30 PM');
    expect(page.textContent).toContain('Online requests are not submitted or saved in this preview.');
  });

  it('filters the showroom cards by city and returns to all five without a filter', async () => {
    const harness = await RouterTestingHarness.create();
    for (const [city, total] of [['Indore', 2], ['Bhopal', 2], ['Raipur', 1]] as const) {
      await harness.navigateByUrl('/store-locator?city=' + city.toLowerCase(), StoreLocatorPage);
      for (const request of TestBed.inject(HttpTestingController).match('/api/showrooms')) {
        request.flush(SHOWROOMS);
      }
      harness.fixture.detectChanges();
      const page = harness.routeNativeElement!;
      expect(page.querySelector('h1')?.textContent?.trim()).toBe('Showrooms in ' + city);
      const addresses = Array.from(page.querySelectorAll('.store-locator-card address'));
      expect(addresses.length).toBe(total);
      expect(addresses.every((address) => address.textContent?.trim().endsWith(city))).toBe(true);
    }
    await harness.navigateByUrl('/store-locator', StoreLocatorPage);
    expect(harness.routeNativeElement?.querySelectorAll('.store-locator-card').length).toBe(5);
  });
});
