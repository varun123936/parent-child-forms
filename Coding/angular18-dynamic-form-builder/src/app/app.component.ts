import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormComponent } from './components/form/form.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [FormComponent],
  template: `
    <main class="app-shell">
      <h1>Angular 18 Dynamic Form Builder</h1>
      <app-form></app-form>
    </main>
  `,
  styles: [
    `
      .app-shell {
        max-width: 720px;
        margin: 2rem auto;
        padding: 1rem;
        font-family: Arial, sans-serif;
      }

      h1 {
        margin-bottom: 1.5rem;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {}
