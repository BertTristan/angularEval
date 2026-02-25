import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Authentification } from '../services/authentification';

export const adminGuard: CanActivateFn = () => {
  const auth = inject(Authentification);
  const router = inject(Router);
  if (auth.isAdmin()) return true;
  return router.createUrlTree(['/session']);
};
