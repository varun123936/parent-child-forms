import { Component } from '@angular/core';

@Component({
  selector: 'app-billing-step',
  standalone: true,
  template: `
    <p class="step-count">Step 3 of 6</p>
    <h2>Billing address</h2>
    <p>This step will collect the billing address or reuse shipping details.</p>
  `
})
export class BillingStepComponent {}
