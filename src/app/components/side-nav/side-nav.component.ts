import { Component, inject, Output, EventEmitter } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Router, RouterModule } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { RoleConfigs } from '../../core/models/user-role.config';
import { UserRole } from '../../core/models/user-role.enum';
import { AuthService } from '../../core/services/auth.service';

interface NavItem {
  label: string;
  icon?: string;
  link?: string;
  action?: 'logout';
  allowedRoles?: UserRole[];
  isConfig?: boolean;
}

@Component({
  selector: 'app-side-nav',
  imports: [
    MatIconModule,
    MatTooltipModule,
    MatListModule,
    RouterModule,
    TranslateModule,
  ],
  standalone: true,
  templateUrl: './side-nav.component.html',
  styleUrl: './side-nav.component.scss',
})
  export class SideNavComponent {
    @Output() expandedChange = new EventEmitter<boolean>();

    private auth = inject(AuthService);
    private router = inject(Router);
    translate = inject(TranslateService);

    isExpanded = false;

  menuItems: NavItem[] = [
    { label: 'Home', icon: 'home', link: '/private/home', isConfig: false },
    {
      label: 'peca.title',
      icon: 'build',
      link: '/private/peca',
      isConfig: false,
      allowedRoles: [UserRole.ADMIN, UserRole.ENGENHEIRO],
    },
    {
      label: 'motor.title',
      icon: 'precision_manufacturing',
      link: '/private/motor',
      isConfig: false,
      allowedRoles: [UserRole.ADMIN, UserRole.SUPERVISOR],
    },
    {
      label: 'orderList.title',
      icon: 'assignment',
      link: '/private/service-order',
      isConfig: false,
      allowedRoles: [UserRole.ADMIN, UserRole.ENGENHEIRO, UserRole.SUPERVISOR, UserRole.AUDITOR],
    },
    {
      label: 'supplier.title',
      icon: 'people_alt',
      link: '/private/fornecedor',
      isConfig: false,
      allowedRoles: [UserRole.SUPERVISOR, UserRole.ADMIN],
    },
    {
      label: 'Clientes',
      icon: 'manage_accounts',
      link: '/private/cliente',
      isConfig: false,
      allowedRoles: [UserRole.AUDITOR, UserRole.ADMIN],
    },
    {
      label: 'documents.title',
      icon: 'folder_special',
      link: '/private/documents',
      isConfig: false,
      allowedRoles: [UserRole.ADMIN, UserRole.SUPERVISOR, UserRole.ENGENHEIRO, UserRole.AUDITOR],
    },
    {
      label: 'Logs do Sistema',
      icon: 'receipt_long',
      link: '/private/logs',
      isConfig: false,
      allowedRoles: [UserRole.ADMIN],
    },
    ...Object.values(RoleConfigs)
      .filter(
        (config) =>
          config.role === UserRole.ENGENHEIRO ||
          config.role === UserRole.SUPERVISOR ||
          config.role === UserRole.AUDITOR
      )
      .map((config) => ({
        label: config.role,
        icon: config.icon,
        link: '/private/' + config.path,
        allowedRoles: [UserRole.ADMIN],
        isConfig: true,
      })),
    { action: 'logout', label: 'Sair', icon: 'logout', isConfig: false },
  ];

  get visibleMenu() {
    return this.menuItems.filter(
      (item) =>
        !item.allowedRoles || item.allowedRoles.includes(this.auth.role())
    );
  }

  toggle() {
    this.isExpanded = !this.isExpanded;
    this.expandedChange.emit(this.isExpanded);
  }
  logout() {
    this.auth.clear();
    this.router.navigate(['/login']);
  }
}
