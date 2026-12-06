import { Component } from '@angular/core';

@Component({
  selector: 'app-customer-step',
  standalone: true,
  template: `
    <p class="step-count">Step 1 of 6</p>
    <h2>Customer details</h2>
    <p>This step will collect the customer's contact information.</p>
  `
})
export class CustomerStepComponent {}
