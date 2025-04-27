import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-home-welcome',
  imports: [CommonModule, TranslateModule],
  templateUrl: './home-welcome.component.html',
  styleUrl: './home-welcome.component.scss',
})
export class HomeWelcomeComponent {
  username: string = sessionStorage.getItem('username') || 'Usuário';
  private auth = inject(AuthService);
  role = this.auth.role;
}
