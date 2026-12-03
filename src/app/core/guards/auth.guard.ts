import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';

export const authGuard: CanActivateFn = async (_route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  await authService.waitForAuthReady();
  if (authService.isAuthenticated()) {
    return true;
  }

  const target = state?.url;
  if (target && target.startsWith('/') && !target.startsWith('//') && target !== '/inicio') {
    return router.createUrlTree(['/cuenta/acceso'], { queryParams: { redirectTo: target } });
  }
  return router.createUrlTree(['/cuenta/acceso']);
};
