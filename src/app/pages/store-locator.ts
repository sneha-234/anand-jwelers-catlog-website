import { Component } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { SHOWROOMS, SHOWROOM_EMAIL, SHOWROOM_HOURS, SHOWROOM_PHONE, SHOWROOM_PHONE_HREF } from '../data/showrooms';

@Component({
  selector: 'aj-store-locator-page',
  imports: [FormsModule],
  templateUrl: './store-locator.html'
})
export class StoreLocatorPage {
  protected readonly showroomPhone = SHOWROOM_PHONE;
  protected readonly showroomPhoneLink = SHOWROOM_PHONE_HREF;
  protected readonly showroomEmail = SHOWROOM_EMAIL;
  protected readonly showroomHours = SHOWROOM_HOURS;
  protected readonly showrooms = SHOWROOMS;
  protected requestPrepared = false;

  protected submitVisitRequest(form: NgForm): void {
    this.requestPrepared = false;
    if (form.invalid) {
      form.control.markAllAsTouched();
      return;
    }

    this.requestPrepared = true;
    form.resetForm();
  }
}
