import { Routes } from '@angular/router';
import { DefaultPrivateLayoutComponent } from './components/default-private-layout/default-private-layout.component';
import { AuthGuard } from './core/guards/auth.guard';
import { RoleConfigs } from './core/models/user-role.config';
import { roleGuard } from './core/guards/role.guard';

const dynamicRoleRoutes = Object.values(RoleConfigs).map((config) => ({
  path: config.path.replace('/', ''),
  data: { roleType: config.role },
  canActivate: [roleGuard(['ROLE_ADMIN'])],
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
}));

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  {
    path: 'login',
    loadComponent: () =>
      import('./pages/public/login/login.component').then(
        (m) => m.LoginComponent
      ),
  },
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
      ...dynamicRoleRoutes,
    ],
  },
  { path: '**', redirectTo: 'login' },
];
