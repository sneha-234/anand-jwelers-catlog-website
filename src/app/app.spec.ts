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
    expect(compiled.querySelector('.site-header [aria-label="Shopping and account"]')).toBeNull();
  });

  it('renders footer navigation, local policies, and app download links', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const footer = fixture.nativeElement.querySelector('.site-footer') as HTMLElement;

    expect(footer.querySelectorAll('.footer-main-links > a').length).toBe(4);
    expect(footer.querySelector('.footer-main-links > a[href="/collections"]')?.textContent).toBe('Collection');
    expect(footer.querySelector('.collection-menu')).toBeNull();
    expect(footer.querySelector('a[href="/insights"]')).toBeNull();
    expect(footer.querySelector('.footer-legal-links a[href="/feedback.html"]')?.textContent).toBe('Customer Feedback');
    expect(Array.from(footer.querySelectorAll('.footer-legal-links a'), (link) => link.getAttribute('href'))).toEqual([
      '/feedback.html',
      '/terms-and-conditions.html',
      '/privacy-policy.html',
      '/refund-policy.html',
      '/cancellation-policy.html'
    ]);
    expect(footer.querySelectorAll('.footer-social a[aria-label]').length).toBe(3);
    expect(footer.querySelector('.footer-app-links a[href^="https://play.google.com/"]')).toBeTruthy();
    expect(footer.querySelector('.footer-app-links a[href="https://apps.apple.com/in/app/anand-jewels/id6753678535"]')).toBeTruthy();
    expect(footer.querySelector('.footer-app-qr')).toBeNull();
    expect(footer.querySelector('[aria-label="Shopping and account"]')).toBeNull();
    expect(footer.textContent).not.toContain('Stay in the know');
    expect(footer.textContent).toContain('Beautiful Jewels at Honest Prices');
    expect(footer.textContent).toContain('All rights reserved.');
  });
});
