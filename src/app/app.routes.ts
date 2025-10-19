import { Routes } from '@angular/router';
import { DefaultPrivateLayoutComponent } from './components/default-private-layout/default-private-layout.component';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';
import { RoleConfigs } from './core/models/user-role.config';
import { UserRole } from './core/models/user-role.enum';

const dynamicRoleRoutes = Object.values(RoleConfigs).map((config) => ({
  path: config.path,
  data: { roleType: config.role },
  canActivate: [roleGuard([UserRole.ADMIN])],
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
          './pages/private/user/registry-user-dialog/registry-user-dialog.component'
        ).then((m) => m.RegistryUserDialogComponent),
    },
    {
      path: 'update/:id',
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
    path: 'new-password',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/private/new-password/new-password.component').then(
        (m) => m.NewPasswordComponent
      ),
  },
  {
    path: 'private',
    component: DefaultPrivateLayoutComponent,
    canActivate: [authGuard],
    children: [
      {
        path: 'home',
        loadComponent: () =>
          import('./pages/private/home-welcome/home-welcome.component').then(
            (m) => m.HomeWelcomeComponent
          ),
      },
      {
        path: 'peca',
        canActivate: [roleGuard([UserRole.ADMIN, UserRole.ENGENHEIRO])],
        loadComponent: () =>
          import('./pages/private/peca/peca.component').then(
            (m) => m.PecaComponent
          ),
      },
      {
        path: 'fornecedor',
        canActivate: [roleGuard([UserRole.ADMIN, UserRole.SUPERVISOR])],
        loadComponent: () =>
          import('./pages/private/fornecedor/fornecedor.component').then(
            (m) => m.FornecedorComponent
          ),
        children: [
          {
            path: 'create',
            loadComponent: () =>
              import(
                './pages/private/peca/registry-peca-dialog/registry-peca-dialog.component'
              ).then((m) => m.RegistryPecaDialogComponent),
          },
        ],
      },
      {
        path: 'cliente',
        canActivate: [roleGuard([UserRole.ADMIN, UserRole.AUDITOR])],
        loadComponent: () =>
          import('./pages/private/cliente/cliente.component').then(
            (m) => m.ClienteComponent
          ),
        children: [
          {
            path: 'create',
            loadComponent: () =>
              import(
                './pages/private/cliente/registry-cliente-dialog/registry-cliente-dialog.component'
              ).then((m) => m.RegistryClienteDialogComponent),
          },
        ],
      },
      {
        path: 'service-order',
        canActivate: [roleGuard([UserRole.ADMIN, UserRole.ENGENHEIRO, UserRole.SUPERVISOR, UserRole.AUDITOR])],
        loadComponent: () =>
          import('./pages/private/service-order/os-list.component').then(
            (m) => m.OsListComponent
          ),
      },
      {
        path: 'motor',
        canActivate: [roleGuard([UserRole.ADMIN, UserRole.SUPERVISOR])],
        loadComponent: () =>
          import('./pages/private/motor/motor.component').then(
            (m) => m.MotorComponent
          ),
      },
      {
        path: 'logs',
        canActivate: [roleGuard([UserRole.ADMIN])],
        loadComponent: () =>
          import('./pages/private/logs/logs.component').then(
            (m) => m.LogsComponent
          ),
      },
      {
        path: 'documents',
        canActivate: [roleGuard([UserRole.ADMIN, UserRole.SUPERVISOR, UserRole.ENGENHEIRO, UserRole.AUDITOR])],
        loadComponent: () =>
          import('./pages/private/documents/documents.component').then(
            (m) => m.DocumentsComponent
          ),
      },
      ...dynamicRoleRoutes,
    ],
  },
  { path: '**', redirectTo: 'login' },
];
