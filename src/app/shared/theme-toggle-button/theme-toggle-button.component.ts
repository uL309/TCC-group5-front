import { Component, inject } from '@angular/core';
import { ThemeService } from '../../core/services/theme.service';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-theme-toggle-button',
  templateUrl: './theme-toggle-button.component.html',
  styleUrls: ['./theme-toggle-button.component.scss'],
  imports: [MatIconModule, MatButtonModule, TranslateModule],
  standalone: true,
})
export class ThemeToggleButtonComponent {
  private themeService = inject(ThemeService);
  isDarkMode = this.themeService.isDarkMode;

  toggle() {
    this.themeService.toggleTheme();
  }
}
