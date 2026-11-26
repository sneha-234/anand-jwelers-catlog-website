import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { AboutPage } from './about';

describe('AboutPage', () => {
  it('renders the local About content without polling', () => {
    TestBed.configureTestingModule({
      imports: [AboutPage],
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    const data = {
      headings: {
        title: 'About us', growthTitle: 'The story of our growth',
        showroomEyebrow: 'Visit Anand Jewels', showroomTitle: 'Find your nearest\nshowroom'
      },
      intro: { body: 'First paragraph.\n\nSecond paragraph.' },
      milestones: [{ year: '2015', caption: 'First showroom', location: 'M.G. Road, Indore' }],
      stories: [{
        label: 'Indore - 2015', title: 'Our first showroom', body: 'Our story.',
        image: '/assets/showroom.jpg', imageAlt: 'Showroom entrance',
        secondaryImage: '/assets/showroom-night.jpg', secondaryImageAlt: 'Showroom at night'
      }]
    };
    vi.useFakeTimers();
    const fixture = TestBed.createComponent(AboutPage);
    const http = TestBed.inject(HttpTestingController);
    try {
      fixture.detectChanges();
      http.expectOne('/content/about.json').flush(data);
      fixture.detectChanges();
      const page = fixture.nativeElement as HTMLElement;
      expect(page.querySelector('.about-overview h1')?.textContent).toBe('About us');
      expect(page.querySelectorAll('.about-overview-copy p').length).toBe(2);
      expect(page.querySelector('.growth-years b')?.textContent).toBe('M.G. Road, Indore');
      expect(page.querySelectorAll('#showrooms img').length).toBe(1);
      expect(page.querySelector('#showrooms img')?.getAttribute('src')).toBe('/assets/showroom.jpg');

      vi.advanceTimersByTime(20000);
      http.expectNone('/content/about.json');
      http.verify();
    } finally {
      fixture.destroy();
      vi.useRealTimers();
    }
  });
});
