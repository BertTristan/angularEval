import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

export const guestGuard: CanActivateFn = () => {
  const logged = localStorage.getItem('jwt') !== null;
  if (logged) {
    const router = inject(Router);
    return router.createUrlTree(['/session']);
  }
  return true;
};
