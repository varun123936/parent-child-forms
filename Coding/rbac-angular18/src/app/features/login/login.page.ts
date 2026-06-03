import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs/operators';

import { AuthService } from '../../core/auth/auth.service';
import { DEFAULT_PASSWORD, MOCK_USERS } from '../../core/mock/mock-users';
import { User } from '../../core/auth/auth.models';

@Component({
  selector: 'app-login-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.page.html',
  styleUrl: './login.page.scss'
})
export class LoginPageComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly fb = inject(NonNullableFormBuilder);

  readonly users = MOCK_USERS;
  readonly defaultPassword = DEFAULT_PASSWORD;
  readonly isLoading = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly form = this.fb.group({
    username: [this.users[0]?.username ?? '', [Validators.required]],
    password: [DEFAULT_PASSWORD, [Validators.required, Validators.minLength(6)]]
  });

  constructor() {
    if (this.auth.isAuthenticated()) {
      this.router.navigate(['/dashboard']);
    }
  }

  get selectedUser(): User | null {
    const username = this.form.controls.username.value;
    return this.users.find((user) => user.username === username) ?? null;
  }

  submit(): void {
    if (this.form.invalid || this.isLoading()) {
      this.form.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set(null);
    const { username, password } = this.form.getRawValue();

    this.auth
      .login({ username, password })
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: () => {
          const redirect = this.route.snapshot.queryParamMap.get('redirect') || '/dashboard';
          this.router.navigateByUrl(redirect);
        },
        error: (err) => {
          this.errorMessage.set(err?.message ?? 'Unable to sign in.');
        }
      });
  }

  quickLogin(username: string): void {
    this.form.patchValue({ username, password: DEFAULT_PASSWORD });
    this.submit();
  }
}
