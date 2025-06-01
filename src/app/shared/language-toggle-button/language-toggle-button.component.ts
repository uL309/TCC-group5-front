import { Component, inject, signal } from '@angular/core';
import { LanguageService } from '../../core/services/language.service';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { TranslateModule } from '@ngx-translate/core';
import { CommonModule } from '@angular/common';
import { DateAdapter, MAT_DATE_LOCALE } from '@angular/material/core';
import { MatDatepickerIntl } from '@angular/material/datepicker';
@Component({
  selector: 'app-language-toggle-button',
  templateUrl: './language-toggle-button.component.html',
  styleUrl: './language-toggle-button.component.scss',
  imports: [CommonModule, MatIconModule, MatButtonModule, MatMenuModule, TranslateModule],
  standalone: true,
})
export class LanguageToggleButtonComponent {
  langService = inject(LanguageService);
  currentLang = this.langService.currentLang;
  showMenu = false;
  private readonly _adapter = inject<DateAdapter<unknown, unknown>>(DateAdapter);
  private readonly _intl = inject(MatDatepickerIntl);
  private readonly _locale = signal(inject<unknown>(MAT_DATE_LOCALE));
  languages = [
    { code: 'pt', label: 'Português', icon: 'pt.svg' },
    { code: 'en', label: 'English', icon: 'en.svg' },
    { code: 'es', label: 'Español', icon: 'es.svg' },
  ];

  changeLanguage(lang: string) {
    this.langService.switchLang(lang);

    this.showMenu = false;
  }
}
