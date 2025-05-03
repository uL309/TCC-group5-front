import { Routes } from '@angular/router';
import { DefaultPrivateLayoutComponent } from './components/default-private-layout/default-private-layout.component';
import { AuthGuard } from './core/guards/auth.guard';
import { UserRole } from './core/models/user-role.enum';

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
        path: 'engineer',
        data: { roleType: UserRole.ENGENHEIRO },
        children: [
          {
            path: '',
            loadComponent: () =>
              import('./pages/private/user/user.component').then(
                (m) => m.UserComponent
              ),
          },
          {
            path: 'create',
            loadComponent: () =>
              import(
                './pages/private/user/registry-user/registry-user.component'
              ).then((m) => m.RegistryUserComponent),
          },
          {
            path: 'update/:email',
            loadComponent: () =>
              import(
                './pages/private/user/change-password/change-password.component'
              ).then((m) => m.ChangePasswordComponent),
          },
        ],
      },
    ],
  },

  // 404 fallback
  {
    path: '**',
    redirectTo: 'login',
  },
];
