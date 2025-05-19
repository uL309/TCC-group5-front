import { inject } from '@angular/core';
import {
  CanActivateFn,
  Router,
} from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  const hasToken = auth.token();

  if (!hasToken) {
    return router.createUrlTree(['/login']);
  }

  console.log(`state`, state);
  if (auth.isFirstAccess() && state.url !== '/new-password') {
    return router.createUrlTree(['/new-password']);
  }

  return true;
};
