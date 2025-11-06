import { Injectable, Injector, inject } from '@angular/core';
import { NativeDateAdapter } from '@angular/material/core';
import { LanguageService } from './language.service';

@Injectable({
  providedIn: 'root'
})
export class CustomDateAdapter extends NativeDateAdapter {
  private injector = inject(Injector);
  private _langService: LanguageService | null = null;

  private get langService(): LanguageService {
    if (!this._langService) {
      this._langService = this.injector.get(LanguageService);
    }
    return this._langService;
  }

  override format(date: Date, displayFormat: string): string {
    try {
      const lang = this.langService.currentLang();
      const locale = this.langService.getLocaleForLang(lang);
      
      // Para inglês, usa formato yyyy/MM/dd
      if (locale === 'en-US') {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}/${month}/${day}`;
      }
      
      // Para português e espanhol, usa formato dd/MM/yyyy
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${day}/${month}/${year}`;
    } catch (error) {
      // Fallback para formato padrão se houver erro
      return super.format(date, displayFormat);
    }
  }

  override parse(value: string): Date | null {
    if (!value) {
      return null;
    }

    try {
      const lang = this.langService.currentLang();
      const locale = this.langService.getLocaleForLang(lang);
      
      // Para inglês, espera formato yyyy/MM/dd ou yyyy-MM-dd
      if (locale === 'en-US') {
        const parts = value.split(/[/-]/);
        if (parts.length === 3) {
          const year = parseInt(parts[0], 10);
          const month = parseInt(parts[1], 10) - 1;
          const day = parseInt(parts[2], 10);
          if (!isNaN(year) && !isNaN(month) && !isNaN(day)) {
            return new Date(year, month, day);
          }
        }
      } else {
        // Para português e espanhol, espera formato dd/MM/yyyy ou dd-MM-yyyy
        const parts = value.split(/[/-]/);
        if (parts.length === 3) {
          const day = parseInt(parts[0], 10);
          const month = parseInt(parts[1], 10) - 1;
          const year = parseInt(parts[2], 10);
          if (!isNaN(year) && !isNaN(month) && !isNaN(day)) {
            return new Date(year, month, day);
          }
        }
      }
    } catch (error) {
      // Fallback: tenta parse padrão
    }

    // Fallback: tenta parse padrão
    return super.parse(value);
  }

  override setLocale(locale: string): void {
    // Mantém o locale atualizado
    super.setLocale(locale);
  }
}

