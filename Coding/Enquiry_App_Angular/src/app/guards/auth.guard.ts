import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isLoggedIn()) {
    const allowedRoles = route.data['roles'] as Array<'admin' | 'agent'> | undefined;
    if (!allowedRoles || !allowedRoles.length) {
      return true;
    }

    if (authService.hasRole(...allowedRoles)) {
      return true;
    }

    return router.createUrlTree(['/dashboard']);
  }

  return router.createUrlTree(['/login'], {
    queryParams: { returnUrl: state.url }
  });
};
