import { Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { AuthService } from '../core/auth/auth.service';
import { HasPermissionDirective } from '../shared/directives/has-permission.directive';
import { HasRoleDirective } from '../shared/directives/has-role.directive';
import { PERMISSIONS, ROLES } from '../core/auth/rbac.config';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, HasPermissionDirective, HasRoleDirective],
  templateUrl: './app-shell.component.html',
  styleUrl: './app-shell.component.scss'
})
export class AppShellComponent {
  private readonly auth = inject(AuthService);

  readonly user = this.auth.user;
  readonly roles = ROLES;
  readonly permissions = PERMISSIONS;

  readonly initials = computed(() => {
    const name = this.user()?.fullName ?? '';
    const parts = name.split(' ').filter(Boolean);
    return parts.map((part) => part[0]?.toUpperCase()).slice(0, 2).join('') || 'RB';
  });

  logout(): void {
    this.auth.logout();
  }
}
