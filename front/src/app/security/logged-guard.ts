import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

export const loggedGuard: CanActivateFn = (route, state) => {
  const logged = localStorage.getItem('jwt') !== null;

  if (!logged) {
    const router = inject(Router);
    return router.createUrlTree(['/login']);
  }

  return true;
};
