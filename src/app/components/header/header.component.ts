import { Component, inject } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatListModule } from '@angular/material/list';
import { Router, RouterModule } from '@angular/router';
import { UserRole } from '../../core/models/user-role.enum';
import { AuthService } from '../../core/services/auth.service';
import { TranslateModule } from '@ngx-translate/core';
import { ThemeService } from '../../core/services/theme.service';

@Component({
  selector: 'app-header',
  imports: [MatIconModule, MatTooltipModule, TranslateModule, RouterModule],
  standalone: true,
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
})
export class HeaderComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  themeService = inject(ThemeService);

  role = this.auth.role;
  username: string = sessionStorage.getItem('username') || 'Usuário';

  logout() {
    this.auth.clear();
    this.router.navigate(['/login']);
  }

}
