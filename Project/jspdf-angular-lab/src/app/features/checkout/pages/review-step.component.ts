import { Component } from '@angular/core';

@Component({
  selector: 'app-review-step',
  standalone: true,
  template: `
    <p class="step-count">Step 5 of 6</p>
    <h2>Review order</h2>
    <p>This step will summarize the checkout details before submission.</p>
  `
})
export class ReviewStepComponent {}
