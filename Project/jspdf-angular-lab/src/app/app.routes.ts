import { Routes } from '@angular/router';
import { BillingStepComponent } from './features/checkout/pages/billing-step.component';
import { CustomerStepComponent } from './features/checkout/pages/customer-step.component';
import { PaymentStepComponent } from './features/checkout/pages/payment-step.component';
import { ReviewStepComponent } from './features/checkout/pages/review-step.component';
import { ShippingStepComponent } from './features/checkout/pages/shipping-step.component';
import { SubmitStepComponent } from './features/checkout/pages/submit-step.component';

export const appRoutes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'checkout/customer'
  },
  {
    path: 'checkout',
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'customer' },
      {
        path: 'customer',
        component: CustomerStepComponent,
        title: 'Customer details'
      },
      {
        path: 'shipping',
        component: ShippingStepComponent,
        title: 'Shipping address'
      },
      {
        path: 'billing',
        component: BillingStepComponent,
        title: 'Billing address'
      },
      {
        path: 'payment',
        component: PaymentStepComponent,
        title: 'Payment information'
      },
      {
        path: 'review',
        component: ReviewStepComponent,
        title: 'Review order'
      },
      {
        path: 'submit',
        component: SubmitStepComponent,
        title: 'Submit order'
      }
    ]
  },
  {
    path: '**',
    redirectTo: 'checkout/customer'
  }
];
