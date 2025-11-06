import { Injectable, signal, inject, Injector } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { DateAdapter, MAT_DATE_LOCALE } from '@angular/material/core';
import { DOCUMENT } from '@angular/common';

@Injectable({ providedIn: 'root' })
export class LanguageService {
  currentLang = signal<string>('pt');
  private injector = inject(Injector);
  private document = inject(DOCUMENT);

  constructor(private translate: TranslateService) {
    const lang = this.resolveInitialLanguage();
    this.currentLang.set(lang);

    this.translate.setDefaultLang('pt');
    this.translate.use(lang);
    this.updateDateLocale(lang);
  }

  switchLang(lang: string) {
    this.currentLang.set(lang);
    this.translate.use(lang);
    localStorage.setItem('lang', lang);
    this.updateDateLocale(lang);
  }

  /**
   * Atualiza o locale de data do Material DateAdapter
   */
  private updateDateLocale(lang: string): void {
    try {
      // Tenta obter o DateAdapter do injector
      const dateAdapter = this.injector.get(DateAdapter, null, { optional: true });
      
      if (dateAdapter) {
        const locale = this.getLocaleForLang(lang);
        dateAdapter.setLocale(locale);
        
        // Atualiza o atributo lang do HTML para que o pipe date funcione corretamente
        if (this.document?.documentElement) {
          this.document.documentElement.lang = lang;
        }
      }
    } catch (error) {
      console.warn('Não foi possível atualizar o locale de data:', error);
    }
  }

  /**
   * Converte o código de idioma para o locale apropriado
   */
  getLocaleForLang(lang: string): string {
    switch (lang) {
      case 'en':
        return 'en-US';
      case 'es':
        return 'es-ES';
      case 'pt':
      default:
        return 'pt-BR';
    }
  }

  private resolveInitialLanguage(): string {
    const savedLang = localStorage.getItem('lang');
    if (savedLang) return savedLang;

    const browserLang = this.translate.getBrowserLang();

    return browserLang || 'pt';
  }
}
