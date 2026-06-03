import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { AuthService } from '../../core/auth/auth.service';
import { HasPermissionDirective } from '../../shared/directives/has-permission.directive';
import { HasRoleDirective } from '../../shared/directives/has-role.directive';
import { PERMISSIONS, ROLES } from '../../core/auth/rbac.config';

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [CommonModule, RouterLink, HasPermissionDirective, HasRoleDirective],
  templateUrl: './dashboard.page.html',
  styleUrl: './dashboard.page.scss'
})
export class DashboardPageComponent {
  private readonly auth = inject(AuthService);

  readonly user = this.auth.user;
  readonly permissions = PERMISSIONS;
  readonly roles = ROLES;

  readonly stats = [
    { label: 'Active policies', value: '24', trend: '+4 this week' },
    { label: 'Protected routes', value: '7', trend: 'No changes' },
    { label: 'Permission checks', value: '128', trend: '+18 today' }
  ];
}
