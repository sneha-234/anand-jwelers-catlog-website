import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { vi } from 'vitest';
import { routes } from '../app.routes';
import { FeedbackPage } from './feedback';

const contactContent = {
  intro: { heading: 'Contact Us', note: 'The online enquiry form is not set up yet.' },
  details: { phone: '1800 202 1266', email: 'info@anandjewels.com', hours: 'Monday to Sunday' },
  enquiries: { heading: 'Choose an enquiry' },
  departments: [
    { label: 'Jewellery Enquiries', subject: 'Jewellery enquiry' },
    { label: 'Showroom Assistance', subject: 'Showroom assistance' },
    { label: 'General Enquiries', subject: 'General enquiry' }
  ],
  showroomSettings: { directionsText: 'Get directions' },
  showroom: { name: 'Anand Jewels — M.G. Road', address: '575, M.G. Road', city: 'Indore' }
};

describe('FeedbackPage contact page', () => {
  let fixture: ComponentFixture<FeedbackPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FeedbackPage],
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();

    vi.useFakeTimers();
    fixture = TestBed.createComponent(FeedbackPage);
    fixture.detectChanges();
    TestBed.inject(HttpTestingController).expectOne('/api/contact').flush(contactContent);
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
    vi.useRealTimers();
  });

  it('shows contact details, a showroom map, department contacts and the feedback draft form', () => {
    const page = fixture.nativeElement as HTMLElement;

    expect(page.querySelector('h1')?.textContent).toContain('Contact Us');
    expect(page.querySelector('a[href="tel:18002021266"]')?.textContent).toContain('1800 202 1266');
    expect(page.querySelector('a[href="mailto:info@anandjewels.com"]')).toBeTruthy();
    expect(page.querySelectorAll('.contact-department-card').length).toBe(3);
    expect(page.querySelectorAll('.contact-department-card[href^="mailto:info@anandjewels.com"]').length).toBe(3);
    expect(page.querySelector('.contact-map iframe')?.getAttribute('title')).toContain('M.G. Road');
    expect(page.querySelector('.feedback-form-wrap form textarea[name="message"]')).toBeTruthy();
    expect(page.textContent).toContain('online enquiry form is not set up yet');
  });

  it('refreshes contact details from the CMS and derives the selected showroom map', () => {
    vi.advanceTimersByTime(20000);
    TestBed.inject(HttpTestingController).expectOne('/api/contact').flush({
      ...contactContent,
      details: { ...contactContent.details, phone: '+91 (731) 123-4567' },
      showroom: { name: 'Anand Jewels', address: 'DB Mall', city: 'Bhopal' }
    });
    fixture.detectChanges();

    const page = fixture.nativeElement as HTMLElement;
    expect(page.querySelector('a[href="tel:+917311234567"]')).toBeTruthy();
    expect(page.querySelector('.contact-map iframe')?.getAttribute('src')).toContain('DB%20Mall');
  });

  it('opens the feedback-only page at the local footer URL', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/feedback.html', FeedbackPage);
    TestBed.inject(HttpTestingController).expectOne('/api/contact').flush(contactContent);
    harness.fixture.detectChanges();

    const page = harness.routeNativeElement!;
    expect(page.querySelector('h1')?.textContent).toBe('A little feedback. A lot of value.');
    expect(page.querySelector('.feedback-form-wrap form')).toBeTruthy();
    expect(page.querySelector('input[name="mobile"][type="tel"]')).toBeTruthy();
    expect(page.querySelectorAll('input[name="rating"][type="radio"]').length).toBe(5);
    const feedback = page.querySelector<HTMLTextAreaElement>('textarea[name="message"]')!;
    feedback.value = Array(501).fill('word').join(' ');
    feedback.dispatchEvent(new Event('input'));
    harness.fixture.detectChanges();
    expect(feedback.validity.customError).toBe(true);
    expect(page.querySelector('.feedback-word-limit')?.textContent).toContain('501 / 500 words');
    expect(page.querySelector('.contact-primary-details')).toBeNull();
  });
});
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
