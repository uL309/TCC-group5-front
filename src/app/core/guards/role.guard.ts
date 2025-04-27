import { CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { inject } from '@angular/core';

export const roleGuard =
  (allowed: string[]): CanActivateFn =>
  () => {
    const auth = inject(AuthService);
    return allowed.includes(auth.role());
  };
