import { Component, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { SHOWROOM_CITIES } from './data/showrooms';

@Component({
  selector: 'aj-root',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  protected readonly brandLogoSource = '/assets/site/anandlogo.jpg';
  protected readonly showroomCities = SHOWROOM_CITIES;
  protected readonly menuOpen = signal(false);
  protected readonly openFooterSection = signal<string | null>(null);

  protected toggleFooterSection(section: string): void {
    this.openFooterSection.update(current => current === section ? null : section);
  }

  protected closeMenu(): void {
    this.menuOpen.set(false);
  }
}
