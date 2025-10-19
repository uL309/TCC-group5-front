import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { LanguageService } from '../../core/services/language.service';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-language-toggle-modal',
  standalone: true,
  templateUrl: './language-toggle-modal.component.html',
  styleUrls: ['./language-toggle-modal.component.scss'],
  imports: [CommonModule, TranslateModule],
})
export class LanguageToggleModalComponent implements OnInit {
  private dialogRef = inject(MatDialogRef) as MatDialogRef<LanguageToggleModalComponent>;
  private data = inject(MAT_DIALOG_DATA) as { code: string; label: string };
  langService = inject(LanguageService) as LanguageService;

  // animation state
  started = false;
  midPause = false;
  done = false;
  isSwitching = false;

  // stable target label/code for caption
  targetLabel = this.data?.label ?? '';
  targetCode = this.data?.code ?? '';
  // capture source code at open so flag morph can animate from this -> target
  sourceCode = this.langService.currentLang();
  // accessibility / visuals
  ariaLabel = `Switch language to ${this.targetLabel}`;
  prefersReducedMotion = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // path to custom globe image (place your provided image at this location)
  customGlobePath = '/assets/img/globe-custom.png';

  ngOnInit(): void {
    // capture and sequence: start -> midPause -> switch -> done -> close
    const startToMid = 420;
    const midHold = 220;
    const midToDone = 300;

    if (this.prefersReducedMotion) {
      // Respect reduced motion: just switch and close quickly
      if (this.targetCode) this.langService.switchLang(this.targetCode);
      setTimeout(() => this.dialogRef.close(), 240);
      return;
    }

    this.isSwitching = true;
    this.started = true;

    // reach midpoint and pause
    setTimeout(() => (this.midPause = true), startToMid);

    // at midpoint toggle language and finish the animation
    setTimeout(() => {
      if (this.targetCode) this.langService.switchLang(this.targetCode);
      this.midPause = false;
      this.done = true;
      // stop showing switching status a little before close so user sees final state
      setTimeout(() => (this.isSwitching = false), Math.max(80, Math.round(midToDone / 3)));
      setTimeout(() => this.dialogRef.close(), midToDone);
    }, startToMid + midHold);
  }
}
