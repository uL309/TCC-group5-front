import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { inject } from '@angular/core';

export const roleGuard =
  (allowed: string[]): CanActivateFn =>
  () => {
    const router = inject(Router);
    const auth = inject(AuthService);
    const allowedRoute = allowed.includes(auth.role());
    if (allowedRoute) {
      return true;
    } else {
      router.navigate(['/private/home']);
      return false;
    }
  };
