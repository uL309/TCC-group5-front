import { Component, inject } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatListModule } from '@angular/material/list';
import { Router, RouterModule } from '@angular/router';
import { UserRole } from '../../core/models/user-role.enum';
import { AuthService } from '../../core/services/auth.service';

interface NavItem {
  label: string;
  icon:  string;
  link?: string;
  action?: 'logout';
  allowedRoles?: UserRole[];
}

@Component({
  selector: 'app-side-nav',
  imports: [MatIconModule, MatTooltipModule, MatListModule, RouterModule],
  standalone: true,
  templateUrl: './side-nav.component.html',
  styleUrl: './side-nav.component.scss',
})
export class SideNavComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  isExpanded = false;

  menuItems: NavItem[] = [
    { label: 'Home',       icon: 'home',  link: '/private/home' },
    {
      label: 'Engenheiros',
      icon:  'apps',
      link:  '/private/engenheiros',
      allowedRoles: [ UserRole.ADMIN ]
    },
    { action: 'logout',    label: 'Sair',  icon: 'logout' }
  ];

  get visibleMenu() {
    return this.menuItems.filter(item =>
      !item.allowedRoles || item.allowedRoles.includes(this.auth.role())
    );
  }

  toggle() {
    this.isExpanded = !this.isExpanded;
  }
  logout() {
    this.auth.clear();
    this.router.navigate(['/login']);
  }

}
