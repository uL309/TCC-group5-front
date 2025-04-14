import { Routes } from '@angular/router';
import { AuthGuard } from './core/services/auth-guard.service';
import { DefaultPrivateLayoutComponent } from './components/default-private-layout/default-private-layout.component';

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
    component: DefaultPrivateLayoutComponent,
    canActivate: [AuthGuard],
    children: [
      {
        path: 'home',
        loadComponent: () =>
          import('./pages/private/home-welcome/home-welcome.component').then(
            (m) => m.HomeWelcomeComponent
          ),
      },
      {
        path: 'engenheiros',
        loadComponent: () =>
          import('./pages/private/admin/admin.component').then(
            (m) => m.AdminComponent
          ),
      },
      {
        path: 'engenheiros/cadastro',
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
