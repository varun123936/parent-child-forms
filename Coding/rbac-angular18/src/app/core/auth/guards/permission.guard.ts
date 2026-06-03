import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../auth.service';
import { Permission } from '../rbac.config';

type PermissionMatch = 'any' | 'all';

export const permissionGuard: CanActivateFn = (route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  const permissions = route.data?.['permissions'] as Permission[] | Permission | undefined;
  if (!permissions) {
    return true;
  }

  const match = (route.data?.['permissionMatch'] as PermissionMatch | undefined) ?? 'any';
  const required = Array.isArray(permissions) ? permissions : [permissions];

  return auth.hasPermissions(required, match)
    ? true
    : router.createUrlTree(['/403'], { queryParams: { from: state.url } });
};
