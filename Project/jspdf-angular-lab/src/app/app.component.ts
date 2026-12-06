import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterLink, RouterOutlet],
  template: `
    <main class="checkout-shell">
      <header class="checkout-header">
        <p class="eyebrow">Demo store</p>
        <h1>{{ title }}</h1>
        <p>Complete checkout in a few simple steps.</p>
      </header>

      <nav aria-label="Checkout steps" class="step-navigation">
        <a routerLink="/checkout/customer">Customer</a>
        <a routerLink="/checkout/shipping">Shipping</a>
        <a routerLink="/checkout/billing">Billing</a>
        <a routerLink="/checkout/payment">Payment</a>
        <a routerLink="/checkout/review">Review</a>
        <a routerLink="/checkout/submit">Submit</a>
      </nav>

      <section class="step-card">
        <router-outlet />
      </section>
    </main>
  `,
  styleUrl: './app.component.css'
})
export class AppComponent {
  readonly title = 'E-Commerce Checkout';
}
