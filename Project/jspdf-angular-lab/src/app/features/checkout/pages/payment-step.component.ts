import { Component } from '@angular/core';

@Component({
  selector: 'app-payment-step',
  standalone: true,
  template: `
    <p class="step-count">Step 4 of 6</p>
    <h2>Payment information</h2>
    <p>
      This step will use a mock payment token. Raw card details will not be
      included in a saved draft.
    </p>
  `
})
export class PaymentStepComponent {}
