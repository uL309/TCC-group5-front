import { Component, inject } from '@angular/core';
import { ThemeService } from '../../core/services/theme.service';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { TranslateModule } from '@ngx-translate/core';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { ThemeToggleModalComponent } from '../theme-toggle-modal/theme-toggle-modal.component';

@Component({
  selector: 'app-theme-toggle-button',
  templateUrl: './theme-toggle-button.component.html',
  styleUrls: ['./theme-toggle-button.component.scss'],
  imports: [MatIconModule, MatButtonModule, TranslateModule, MatDialogModule],
  standalone: true,
})
export class ThemeToggleButtonComponent {
  private themeService = inject(ThemeService);
  isDarkMode = this.themeService.isDarkMode;
  private dialog = inject(MatDialog);

  toggle() {
    this.dialog.open(ThemeToggleModalComponent, {
      width: '280px',
      panelClass: 'theme-toggle-panel',
      disableClose: true,
      hasBackdrop: false,
    });
  }
}
