import { Routes } from '@angular/router';
import { AuthGuard } from './core/services/auth-guard.service';

export const routes: Routes = [
  // Redirect root to login
  { path: '', redirectTo: 'login', pathMatch: 'full' },

  // Public route
  {
    path: 'login',
    loadComponent: () =>
      import('./pages/public/login/login.component').then(
        (m) => m.LoginComponent
      ),
  },

  // Protected/private area
  {
    path: 'private',
    canActivate: [AuthGuard],
    children: [
      {
        path: 'home',
        loadComponent: () =>
          import('./pages/private/home/home.component').then(
            (m) => m.HomeComponent
          ),
      },
      {
        path: 'admin',
        loadComponent: () =>
          import('./pages/private/admin/admin.component').then(
            (m) => m.AdminComponent
          ),
      },
      {
        path: 'cadastro',
        loadComponent: () =>
          import('./pages/private/registry-user/registry-user.component').then(
            (m) => m.RegistryUserComponent
          ),
      },
      {
        path: 'update/:email',
        loadComponent: () =>
          import('./pages/private/change-password/change-password.component').then(
            (m) => m.ChangePasswordComponent
          ),
      },
    ],
  },

  // 404 fallback
  {
    path: '**',
    redirectTo: 'login',
  },
];
