
import { Component, inject, Input, HostListener } from '@angular/core';

import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatListModule } from '@angular/material/list';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import { Router, RouterModule } from '@angular/router';
import { UserRole } from '../../core/models/user-role.enum';
import { AuthService } from '../../core/services/auth.service';
import { LoginService } from '../../core/services/login.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ThemeService } from '../../core/services/theme.service';
import { NotificationBellComponent } from '../../shared/notification-bell/notification-bell.component';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-header',
  imports: [
    CommonModule,
    MatIconModule,
    MatTooltipModule,
    MatButtonModule,
    MatMenuModule,
    MatDividerModule,
    MatListModule,
    TranslateModule,
    RouterModule,
    NotificationBellComponent
  ],
  standalone: true,
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
})
export class HeaderComponent {
  @Input() sideNavExpanded!: boolean;
  isScreenVerySmall = window.innerWidth < 750;

  private auth = inject(AuthService);
  private router = inject(Router);
  private loginService = inject(LoginService);
  private toast = inject(ToastrService);
  private translate = inject(TranslateService);
  themeService = inject(ThemeService);

  role = this.auth.role;
  isAdmin = this.auth.isAdmin;
  isUsingRoleOverride = this.auth.isUsingRoleOverride;
  username: string = sessionStorage.getItem('username') || 'Usuário';
  
  // Roles disponíveis para seleção (excluindo ADMIN)
  availableRoles: UserRole[] = [
    UserRole.ENGENHEIRO,
    UserRole.AUDITOR,
    UserRole.SUPERVISOR
  ];
  
  UserRole = UserRole;

  @HostListener('window:resize')
  onResize() {
    this.isScreenVerySmall = window.innerWidth < 750;
  }

  logout() {
    this.auth.clear();
    this.router.navigate(['/login']);
  }

  onRoleChange(targetRole: UserRole | null) {
    if (!this.auth.isAdmin()) {
      return;
    }

    const roleToSend = targetRole || null;
    
    this.loginService.switchRole(roleToSend?.toString() || null).subscribe({
      next: () => {
        // Token já foi atualizado no interceptor
        this.auth.setRoleOverride(targetRole);
        this.toast.success(this.translate.instant('roleSwitch.success'));
        // Recarrega a página para aplicar as mudanças de permissão
        window.location.reload();
      },
      error: (err) => {
        console.error('Erro ao trocar role:', err);
        this.toast.error(this.translate.instant('roleSwitch.error'));
      }
    });
  }
}
