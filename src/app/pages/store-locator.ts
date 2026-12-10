import { AnandWordmarkPipe } from '../anand-wordmark.pipe';
import { HttpClient } from '@angular/common/http';
import { ContentLoader } from '../content-loader';
import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule, NgForm } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, of, timeout } from 'rxjs';
import { showroomImage } from '../data/showroom-image';
import { Showroom, SHOWROOMS, SHOWROOM_EMAIL, SHOWROOM_HOURS, SHOWROOM_PHONE, SHOWROOM_PHONE_HREF } from '../data/showrooms';

@Component({
  selector: 'aj-store-locator-page',
  imports: [AnandWordmarkPipe, ContentLoader, FormsModule, RouterLink],
  templateUrl: './store-locator.html'
})
export class StoreLocatorPage {
  protected readonly showroomImage = showroomImage;
  protected readonly showroomPhone = SHOWROOM_PHONE;
  protected readonly showroomPhoneLink = SHOWROOM_PHONE_HREF;
  protected readonly showroomEmail = SHOWROOM_EMAIL;
  protected readonly showroomHours = SHOWROOM_HOURS;
  protected readonly showrooms = toSignal(inject(HttpClient).get<readonly Showroom[]>('/api/showrooms').pipe(
    timeout(4000),
    catchError(() => of(SHOWROOMS))
  ), { initialValue: null });
  private readonly queryParams = toSignal(inject(ActivatedRoute).queryParamMap);
  protected readonly selectedCity = computed(() => {
    const city = this.queryParams()?.get('city')?.trim().toLowerCase();
    return this.showrooms()?.find((showroom) => showroom.city.toLowerCase() === city)?.city;
  });
  protected readonly visibleShowrooms = computed(() => {
    const city = this.selectedCity();
    const showrooms = this.showrooms() ?? [];
    return city ? showrooms.filter((showroom) => showroom.city === city) : showrooms;
  });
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
