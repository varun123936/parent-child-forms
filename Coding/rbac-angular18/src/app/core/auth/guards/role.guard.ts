import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../auth.service';
import { Role } from '../rbac.config';

export const roleGuard: CanActivateFn = (route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  const roles = route.data?.['roles'] as Role[] | Role | undefined;
  if (!roles) {
    return true;
  }

  const required = Array.isArray(roles) ? roles : [roles];

  return auth.hasRoles(required)
    ? true
    : router.createUrlTree(['/403'], { queryParams: { from: state.url } });
};
