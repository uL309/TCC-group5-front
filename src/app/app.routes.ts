import { Routes } from '@angular/router';
import { AdminComponent } from './pages/admin/admin.component';
import { ChangePasswordComponent } from './pages/change-password/change-password.component';
import { LoginComponent } from './pages/login/login.component';
import { RegistryUserComponent } from './pages/registry-user/registry-user.component';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'admin', component: AdminComponent },
  { path: 'cadastro', component: RegistryUserComponent},
  { path: 'update/:email', component: ChangePasswordComponent}
];
