import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService, resolveSafeRedirectUrl } from '../auth/auth.service';

export const publicOnlyGuard: CanActivateFn = async (route) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  await authService.waitForAuthReady();
  if (!authService.isAuthenticated()) {
    return true;
  }

  const redirectTo = resolveSafeRedirectUrl(route?.queryParamMap?.get('redirectTo'));
  return router.parseUrl(redirectTo);
};
