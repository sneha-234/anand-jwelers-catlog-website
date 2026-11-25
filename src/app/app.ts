import { Component, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { SHOWROOMS, SHOWROOM_EMAIL, SHOWROOM_PHONE, SHOWROOM_PHONE_HREF } from './data/showrooms';

@Component({
  selector: 'aj-root',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  protected readonly brandLogoSource = '/assets/site/anandlogo.jpg';
  protected readonly footerShowrooms = SHOWROOMS;
  protected readonly showroomEmail = SHOWROOM_EMAIL;
  protected readonly showroomPhone = SHOWROOM_PHONE;
  protected readonly showroomPhoneHref = SHOWROOM_PHONE_HREF;
  protected readonly menuOpen = signal(false);

  protected closeMenu(): void {
    this.menuOpen.set(false);
  }
}
