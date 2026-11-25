import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes)],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render the brand and navigation', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.footer-brand img')?.getAttribute('alt')).toBe('Anand Jewels');
    expect(compiled.querySelector('nav[aria-label="Main navigation"]')?.textContent).toContain('Collection');
  });

  it('should render the expanded footer with accessible links and all showrooms', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const footer = fixture.nativeElement.querySelector('.site-footer') as HTMLElement;

    expect(footer.querySelectorAll('.footer-column[aria-label="Quick links"] a').length).toBe(6);
    expect(footer.querySelectorAll('.footer-column[aria-label="Jewellery collections"] a').length).toBe(3);
    expect(footer.querySelectorAll('.footer-showrooms li').length).toBe(5);
    expect(footer.querySelectorAll('.footer-showrooms a[href^="tel:"]').length).toBe(1);
    expect(footer.querySelectorAll('.footer-showrooms a[href^="mailto:"]').length).toBe(1);
    expect(footer.querySelectorAll('.footer-social a[aria-label]').length).toBe(3);
    expect(footer.querySelectorAll('.footer-utilities button[aria-label]').length).toBe(3);
    expect(footer.querySelectorAll('.footer-column[aria-label="Policies"] a').length).toBe(4);
    expect(footer.querySelector('.footer-newsletter-link')?.getAttribute('href')).toContain('mailto:info@anandjewels.com');
    expect(footer.textContent).toContain('subscription is not automatic.');
    expect(footer.textContent).toContain('Beautiful Jewels at Honest Prices');
    expect(footer.textContent).toContain('All rights reserved.');
  });
});
