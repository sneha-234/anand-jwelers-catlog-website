import { Component, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'aj-root',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  protected readonly brandLogoSource = '/assets/site/anandlogo.jpg';
  protected readonly menuOpen = signal(false);
  protected readonly collectionLinks = [
    { label: 'Gold', route: '/gold' },
    { label: 'Diamond', route: '/diamond' },
    { label: 'Polki', route: '/polki' }
  ];

  protected closeCollectionMenu(menu: HTMLDetailsElement): void {
    if (!menu.open) return;
    menu.open = false;
    menu.querySelector('summary')?.focus();
  }

  protected closeMenu(): void {
    this.menuOpen.set(false);
  }
}
