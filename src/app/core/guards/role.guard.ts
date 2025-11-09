import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { inject } from '@angular/core';
import { UserRole } from '../models/user-role.enum';

export const roleGuard =
  (allowed: string[]): CanActivateFn =>
  () => {
    const router = inject(Router);
    const auth = inject(AuthService);
    const currentRole = auth.role();
    const isAdmin = auth.isAdmin();
    
    // Verifica se a role atual está permitida
    const allowedRoute = allowed.includes(currentRole);
    
    // Se a rota requer ADMIN, permite se o usuário é ADMIN original (mesmo com override)
    const requiresAdmin = allowed.includes(UserRole.ADMIN);
    const hasAdminAccess = requiresAdmin && isAdmin;
    
    if (allowedRoute || hasAdminAccess) {
      return true;
    } else {
      router.navigate(['/private/home']);
      return false;
    }
  };
