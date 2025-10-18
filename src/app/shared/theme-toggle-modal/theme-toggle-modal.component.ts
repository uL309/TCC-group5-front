import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatDialogRef } from '@angular/material/dialog';
import { ThemeService } from '../../core/services/theme.service';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-theme-toggle-modal',
  standalone: true,
  templateUrl: './theme-toggle-modal.component.html',
  styleUrls: ['./theme-toggle-modal.component.scss'],
  imports: [CommonModule, MatIconModule, TranslateModule],
})
export class ThemeToggleModalComponent {
  private dialogRef = inject(MatDialogRef) as MatDialogRef<ThemeToggleModalComponent>;
  // expose to template
  themeService = inject(ThemeService) as ThemeService;

  ngOnInit(): void {
    // Use a timed fallback to toggle theme after the visual transition finishes.
    const duration = 750; // ms - should match CSS transition length
    setTimeout(() => {
      this.themeService.toggleTheme();
      // small delay so user sees the applied theme briefly
      setTimeout(() => this.dialogRef.close(), 300);
    }, duration);
  }
}
