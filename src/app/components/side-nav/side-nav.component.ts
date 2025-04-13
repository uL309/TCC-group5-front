import { Component, inject } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatListModule } from '@angular/material/list';
import { Router, RouterModule } from '@angular/router';

@Component({
  selector: 'app-side-nav',
  imports: [MatIconModule, MatTooltipModule, MatListModule, RouterModule],
  standalone: true,
  templateUrl: './side-nav.component.html',
  styleUrl: './side-nav.component.scss',
})
export class SideNavComponent {
  private router = inject(Router);

  isExpanded = false;

  menuItems = [
    { label: 'Home', icon: 'home', link: '/private/home' },
    { label: 'Get Started', icon: 'apps', link: '/start' },
    { label: 'Develop', icon: 'code', link: '/develop' },
    { label: 'Components', icon: 'add_circle', link: '/components' },
    { action: 'logout', label: 'Sair', icon: 'logout' },
  ];

  toggle() {
    this.isExpanded = !this.isExpanded;
  }
  logout() {
    sessionStorage.clear();
    this.router.navigate(['/login']);
  }

}
