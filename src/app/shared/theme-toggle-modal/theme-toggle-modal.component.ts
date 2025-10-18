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
  midPause = false;
  started = false;
  done = false;
  // capture the intended target so the caption remains stable during animation
  isToDark = false;

  ngOnInit(): void {
    // Decide which way we're switching now and keep that stable for the caption
    this.isToDark = !this.themeService.isDarkMode();

    // Sequence:
    // 1) play entrance -> scale into mid state
    // 2) set midPause = true so CSS applies 'paused' visual in center
    // 3) after short hold, toggle theme and close the dialog
    const total = 1000; // total ms for full visual flow
    const startToMid = 420;
    const midHold = 220;
    const midToDone = total - (startToMid + midHold);

    // start the animation
    this.started = true;

    // reach midpoint and pause
    setTimeout(() => (this.midPause = true), startToMid);

    // at midpoint toggle theme and finish the animation
    setTimeout(() => {
      this.themeService.toggleTheme();
      this.midPause = false;
      this.done = true;
      // close after the finishing transition completes
      setTimeout(() => this.dialogRef.close(), midToDone + 80);
    }, startToMid + midHold);
  }
}
