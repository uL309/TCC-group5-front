
import { Component, inject, Input, HostListener } from '@angular/core';

import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatListModule } from '@angular/material/list';
import { Router, RouterModule } from '@angular/router';
import { UserRole } from '../../core/models/user-role.enum';
import { AuthService } from '../../core/services/auth.service';
import { TranslateModule } from '@ngx-translate/core';
import { ThemeService } from '../../core/services/theme.service';
import { NotificationBellComponent } from '../../shared/notification-bell/notification-bell.component';

@Component({
  selector: 'app-header',
  imports: [CommonModule, MatIconModule, MatTooltipModule, TranslateModule, RouterModule, NotificationBellComponent],
  standalone: true,
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
})
export class HeaderComponent {
  @Input() sideNavExpanded!: boolean;
  isScreenVerySmall = window.innerWidth < 750;

  private auth = inject(AuthService);
  private router = inject(Router);
  themeService = inject(ThemeService);

  role = this.auth.role;
  username: string = sessionStorage.getItem('username') || 'Usuário';

  @HostListener('window:resize')
  onResize() {
    this.isScreenVerySmall = window.innerWidth < 750;
  }

  logout() {
    this.auth.clear();
    this.router.navigate(['/login']);
  }
}
