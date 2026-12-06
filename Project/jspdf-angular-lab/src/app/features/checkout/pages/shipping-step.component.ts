import { Component } from '@angular/core';

@Component({
  selector: 'app-shipping-step',
  standalone: true,
  template: `
    <p class="step-count">Step 2 of 6</p>
    <h2>Shipping address</h2>
    <p>This step will collect where the order should be delivered.</p>
  `
})
export class ShippingStepComponent {}
