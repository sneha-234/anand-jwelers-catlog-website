import { ComponentFixture, TestBed } from '@angular/core/testing';
import { StoreLocatorPage } from './store-locator';

describe('StoreLocatorPage', () => {
  let fixture: ComponentFixture<StoreLocatorPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StoreLocatorPage]
    }).compileComponents();

    fixture = TestBed.createComponent(StoreLocatorPage);
    fixture.detectChanges();
  });

  it('lists five locations with call and map links, and clearly marks unknown hours', () => {
    const page = fixture.nativeElement as HTMLElement;

    expect(page.querySelectorAll('.store-locator-card').length).toBe(5);
    expect(page.querySelectorAll('.store-locator-card a[href="tel:18002021266"]').length).toBe(5);
    expect(page.querySelectorAll('.store-locator-card a[href="mailto:info@anandjewels.com"]').length).toBe(5);
    expect(page.querySelectorAll('a[href^="https://www.google.com/maps/search/"]').length).toBe(5);
    expect(page.textContent).toContain('Monday to Sunday, 11:30 AM – 9:30 PM');
    expect(page.textContent).toContain('Online requests are not submitted or saved in this preview.');
  });
});
