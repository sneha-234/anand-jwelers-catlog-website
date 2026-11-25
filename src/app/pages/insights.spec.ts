import { provideRouter } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { InsightsPage } from './insights';

describe('InsightsPage', () => {
  let fixture: ComponentFixture<InsightsPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InsightsPage],
      providers: [provideRouter([])]
    }).compileComponents();

    fixture = TestBed.createComponent(InsightsPage);
    fixture.detectChanges();
  });

  it('lists the editorial topics and filters stories by category', () => {
    const page = fixture.nativeElement as HTMLElement;

    expect(page.querySelectorAll('.insights-card').length).toBe(4);
    expect(page.textContent).toContain('Buying Guides');
    expect(page.textContent).toContain('Care & Craft');
    expect(page.textContent).toContain('Style Notes');
    expect(page.textContent).toContain('Festive Edit');

    const careFilter = Array.from(page.querySelectorAll<HTMLButtonElement>('.insights-category-filters button'))
      .find((button) => button.textContent?.trim() === 'Care & Craft');
    careFilter?.click();
    fixture.detectChanges();

    expect(page.querySelectorAll('.insights-card').length).toBe(1);
    expect(page.textContent).toContain('Simple habits for caring for fine jewellery');
  });
});
