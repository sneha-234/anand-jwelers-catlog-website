import { Component, inject } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { SHOWROOMS, SHOWROOM_EMAIL, SHOWROOM_HOURS, SHOWROOM_PHONE, SHOWROOM_PHONE_HREF } from '../data/showrooms';

interface DepartmentContact {
  label: string;
  subject: string;
}

@Component({
  selector: 'aj-feedback-page',
  imports: [RouterLink],
  templateUrl: './feedback.html'
})
export class FeedbackPage {
  private readonly sanitizer = inject(DomSanitizer);
  protected readonly phone = SHOWROOM_PHONE;
  protected readonly phoneHref = SHOWROOM_PHONE_HREF;
  protected readonly email = SHOWROOM_EMAIL;
  protected readonly hours = SHOWROOM_HOURS;
  protected readonly showroom = SHOWROOMS[0];
  protected readonly mapEmbedUrl: SafeResourceUrl = this.sanitizer.bypassSecurityTrustResourceUrl(
    `https://www.google.com/maps?q=${encodeURIComponent(`${this.showroom.name}, ${this.showroom.address}, ${this.showroom.city}`)}&output=embed`
  );
  protected readonly departmentContacts: DepartmentContact[] = [
    { label: 'Jewellery Enquiries', subject: 'Jewellery enquiry' },
    { label: 'Showroom Assistance', subject: 'Showroom assistance' },
    { label: 'General Enquiries', subject: 'General enquiry' }
  ];

  protected departmentEmailHref(subject: string): string {
    return `mailto:${this.email}?subject=${encodeURIComponent(subject)}`;
  }
}
