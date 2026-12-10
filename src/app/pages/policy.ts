import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink, Routes } from '@angular/router';
import { AnandWordmarkPipe } from '../anand-wordmark.pipe';

@Component({
  selector: 'aj-terms-and-conditions',
  templateUrl: './terms-and-conditions.html'
})
class TermsAndConditions {
}

const policies = [
  {
    path: 'privacy-policy',
    heading: 'Privacy Policy',
    paragraphs: [
      'Anand Jewels (Indore) Pvt. Ltd. is committed to protecting your privacy and ensuring the security of your personal information.',
      'We collect personal information such as name, address, contact details, PAN Card details and purchase information only for the purpose of providing our services, processing orders, and fulfilling legal obligations.',
      'Your information will not be shared, sold, or rented to any third party for marketing purposes.',
      'We use appropriate security measures to protect your personal data from unauthorized access, alteration, or disclosure.',
      'You have the right to access, correct or request deletion of your personal information.',
      'By using our services, you consent to the collection and use of your information as described in this policy.',
      'This Privacy Policy may be updated from time to time. Please review it periodically.'
    ]
  },
  {
    path: 'terms-and-conditions',
    heading: 'Terms & Conditions',
    paragraphs: []
  },
  {
    path: 'refund-policy',
    heading: 'Refund Policy',
    paragraphs: [
      'Anand Jewels offers 100% money back on sales returns within 3 working days of purchase, subject to the following conditions:'
    ],
    conditions: [
      'The money-back guarantee is subject to the prevailing market rate of gold and the return value does not exceed the original purchase value. However, it may be less depending on the gold rate and the return value does not exceed the selling value.',
      'The product is not tampered with or altered in any way.',
      'The product must be in the same condition as sold, with original packaging and tag, and should not be used or worn.',
      'No cash refund requests will be entertained (except for sales return within 3 days).',
      'Refunds for purchases above Rs. 10,000/- will be made only via account payee cheque / RTGS / NEFT.'
    ]
  },
  {
    path: 'cancellation-policy',
    heading: 'Cancellation Policy',
    paragraphs: [
      'Once an order is placed with 100% advance payment and the gold rate is frozen, cancellation is not allowed.',
      'In case of cancellation by the customer, necessary deductions will be made from the advance amount for losses such as making charges, wastage, statutory charges, and gold rate change.',
      'Cancelled orders will be processed as per company policy, and the final decision will rest with Anand Jewels.',
      'Orders should be collected within the stipulated time mentioned in the invoice.'
    ]
  }
];

@Component({
  selector: 'aj-policy-page',
  imports: [AnandWordmarkPipe, RouterLink, TermsAndConditions],
  template: `
    <article class="insight-article">
      <header class="insight-article-header">
        <h1>{{ policy.heading }}</h1>
      </header>
      <div class="insight-article-body">
        @if (policy.path === 'terms-and-conditions') {
          <aj-terms-and-conditions />
        } @else {
          @for (paragraph of policy.paragraphs; track paragraph) {
            <p [innerHTML]="paragraph | anandWordmark"></p>
          }
        }
        @if (policy.path === 'privacy-policy') {
          <p><a routerLink="/contact" [innerHTML]="'Contact Anand Jewels' | anandWordmark"></a></p>
        }
        @if (policy.conditions; as conditions) {
          <ul>
            @for (condition of conditions; track condition) {
              <li [innerHTML]="condition | anandWordmark"></li>
            }
          </ul>
        }
      </div>
    </article>
  `
})
export class PolicyPage {
  protected readonly policy = inject(ActivatedRoute).snapshot.data['policy'] as (typeof policies)[number];
}

export const policyRoutes: Routes = policies.flatMap((policy) => [
  {
    path: `${policy.path}.html`,
    component: PolicyPage,
    title: `${policy.heading} | Anand Jewels`,
    data: { policy }
  },
  { path: policy.path, redirectTo: `${policy.path}.html`, pathMatch: 'full' }
]);
