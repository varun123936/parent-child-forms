import { Component } from '@angular/core';

@Component({
  selector: 'app-submit-step',
  standalone: true,
  template: `
    <p class="step-count">Step 6 of 6</p>
    <h2>Submit order</h2>
    <p>This step will submit the reviewed order and show the result.</p>
  `
})
export class SubmitStepComponent {}
