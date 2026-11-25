import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { FeedbackPage } from './feedback';

describe('FeedbackPage contact page', () => {
  let fixture: ComponentFixture<FeedbackPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FeedbackPage],
      providers: [provideRouter([])]
    }).compileComponents();

    fixture = TestBed.createComponent(FeedbackPage);
    fixture.detectChanges();
  });

  it('shows verified phone, email, showroom map, and shared department contacts without a form', () => {
    const page = fixture.nativeElement as HTMLElement;

    expect(page.querySelector('h1')?.textContent).toContain('Contact Us');
    expect(page.querySelector('a[href="tel:18002021266"]')?.textContent).toContain('1800 202 1266');
    expect(page.querySelector('a[href="mailto:info@anandjewels.com"]')).toBeTruthy();
    expect(page.querySelectorAll('.contact-department-card').length).toBe(3);
    expect(page.querySelectorAll('.contact-department-card[href^="mailto:info@anandjewels.com"]').length).toBe(3);
    expect(page.querySelector('.contact-map iframe')?.getAttribute('title')).toContain('M.G. Road');
    expect(page.querySelector('.contact-page form')).toBeNull();
    expect(page.textContent).toContain('online enquiry form is not set up yet');
  });
});
