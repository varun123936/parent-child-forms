import { Routes } from '@angular/router';

import { AppShellComponent } from './layout/app-shell.component';
import { LoginPageComponent } from './features/login/login.page';
import { DashboardPageComponent } from './features/dashboard/dashboard.page';
import { ReportsPageComponent } from './features/reports/reports.page';
import { AdminPageComponent } from './features/admin/admin.page';
import { SettingsPageComponent } from './features/settings/settings.page';
import { ProfilePageComponent } from './features/profile/profile.page';
import { NotAuthorizedPageComponent } from './features/not-authorized/not-authorized.page';
import { NotFoundPageComponent } from './features/not-found/not-found.page';

import { authGuard } from './core/auth/guards/auth.guard';
import { roleGuard } from './core/auth/guards/role.guard';
import { permissionGuard } from './core/auth/guards/permission.guard';
import { PERMISSIONS, ROLES } from './core/auth/rbac.config';

export const routes: Routes = [
  { path: 'login', component: LoginPageComponent },
  {
    path: '',
    component: AppShellComponent,
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        component: DashboardPageComponent,
        canActivate: [permissionGuard],
        data: { permissions: [PERMISSIONS.VIEW_DASHBOARD] }
      },
      {
        path: 'reports',
        component: ReportsPageComponent,
        canActivate: [permissionGuard],
        data: { permissions: [PERMISSIONS.VIEW_REPORTS] }
      },
      {
        path: 'admin',
        component: AdminPageComponent,
        canActivate: [roleGuard],
        data: { roles: [ROLES.ADMIN] }
      },
      {
        path: 'settings',
        component: SettingsPageComponent,
        canActivate: [permissionGuard],
        data: { permissions: [PERMISSIONS.EDIT_SETTINGS] }
      },
      { path: 'profile', component: ProfilePageComponent },
      { path: '403', component: NotAuthorizedPageComponent }
    ]
  },
  { path: '**', component: NotFoundPageComponent }
];
