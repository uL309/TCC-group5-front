import { Injectable, signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

@Injectable({ providedIn: 'root' })
export class LanguageService {
  currentLang = signal<string>('pt');

  constructor(private translate: TranslateService) {
    const lang = this.resolveInitialLanguage();
    this.currentLang.set(lang);

    this.translate.setDefaultLang('pt');
    this.translate.use(lang);
  }

  switchLang(lang: string) {
    this.currentLang.set(lang);
    this.translate.use(lang);
    localStorage.setItem('lang', lang);
  }

  private resolveInitialLanguage(): string {
    const savedLang = localStorage.getItem('lang');
    if (savedLang) return savedLang;

    const browserLang = this.translate.getBrowserLang();

    return browserLang || 'pt';
  }
}
