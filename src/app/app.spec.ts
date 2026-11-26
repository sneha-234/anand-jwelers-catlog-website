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

  it('should render the expanded footer with accessible links and all showrooms', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const footer = fixture.nativeElement.querySelector('.site-footer') as HTMLElement;

    expect(footer.querySelectorAll('.footer-column[aria-label="Quick links"] a').length).toBe(6);
    expect(footer.querySelector('.footer-column[aria-label="Quick links"] a[href="/store-locator"]')).toBeNull();
    expect(footer.querySelector('.footer-column[aria-label="Quick links"] a[href="/feedback.html"]')?.textContent).toBe('Customer Feedback');
    expect(footer.querySelectorAll('.footer-column[aria-label="Jewellery collections"] a').length).toBe(3);
    const showroomLinks = Array.from(footer.querySelectorAll('.footer-showrooms a'));
    expect(showroomLinks.map((link) => link.textContent?.trim())).toEqual(['Indore', 'Bhopal', 'Raipur']);
    expect(showroomLinks.map((link) => link.getAttribute('href'))).toEqual([
      '/store-locator?city=indore', '/store-locator?city=bhopal', '/store-locator?city=raipur'
    ]);
    expect(footer.querySelectorAll('.footer-social a[aria-label]').length).toBe(3);
    expect(footer.querySelector('.footer-app-stores a[href^="https://play.google.com/"]')).toBeTruthy();
    expect(footer.querySelector('.footer-app-stores a[href="https://apps.apple.com/in/app/anand-jewels/id6753678535"]')).toBeTruthy();
    expect(footer.querySelector('.footer-app-qr img')?.getAttribute('src')).toBe('/assets/site/app-download-qr.png');
    expect(footer.querySelector('.footer-app-qr')?.closest('details')).toBeNull();
    expect(footer.querySelector('[aria-label="Shopping and account"]')).toBeNull();
    expect(footer.querySelectorAll('.footer-column[aria-label="Policies"] a').length).toBe(4);
    expect(footer.querySelector('.footer-grid > .footer-app-stores')).toBeTruthy();
    expect(footer.textContent).not.toContain('Stay in the know');
    expect(footer.textContent).toContain('Beautiful Jewels at Honest Prices');
    expect(footer.textContent).toContain('All rights reserved.');
  });
});
