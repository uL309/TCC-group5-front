import { Injectable, inject } from '@angular/core';
import { LanguageService } from './language.service';

@Injectable({ providedIn: 'root' })
export class DateFormatterService {
  private langService = inject(LanguageService);

  /**
   * Retorna o locale baseado no idioma atual
   */
  getLocale(): string {
    const lang = this.langService.currentLang();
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

  /**
   * Formata uma data para exibição baseado no idioma atual
   * @param date Data a ser formatada
   * @param options Opções de formatação (opcional)
   */
  formatDate(date: Date | string | null | undefined, options?: Intl.DateTimeFormatOptions): string {
    if (!date) return '';
    
    try {
      const dateObj = typeof date === 'string' ? new Date(date) : date;
      if (isNaN(dateObj.getTime())) {
        console.error('Data inválida:', date);
        return '';
      }

      const locale = this.getLocale();
      
      // Para inglês, usa formato yyyy/MM/dd
      if (locale === 'en-US' && !options) {
        const year = dateObj.getFullYear();
        const month = String(dateObj.getMonth() + 1).padStart(2, '0');
        const day = String(dateObj.getDate()).padStart(2, '0');
        return `${year}/${month}/${day}`;
      }
      
      // Define formato padrão baseado no locale
      const defaultOptions: Intl.DateTimeFormatOptions = {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        ...options
      };

      return dateObj.toLocaleDateString(locale, defaultOptions);
    } catch (error) {
      console.error('Erro ao formatar data:', error, 'Data original:', date);
      return '';
    }
  }

  /**
   * Formata uma data com hora para exibição baseado no idioma atual
   * @param date Data a ser formatada
   * @param options Opções de formatação (opcional)
   */
  formatDateTime(date: Date | string | null | undefined, options?: Intl.DateTimeFormatOptions): string {
    if (!date) return '';
    
    try {
      const dateObj = typeof date === 'string' ? new Date(date) : date;
      if (isNaN(dateObj.getTime())) {
        console.error('Data inválida:', date);
        return '';
      }

      const locale = this.getLocale();
      
      // Para inglês, usa formato yyyy/MM/dd HH:mm
      if (locale === 'en-US' && !options) {
        const year = dateObj.getFullYear();
        const month = String(dateObj.getMonth() + 1).padStart(2, '0');
        const day = String(dateObj.getDate()).padStart(2, '0');
        const hours = String(dateObj.getHours()).padStart(2, '0');
        const minutes = String(dateObj.getMinutes()).padStart(2, '0');
        return `${year}/${month}/${day} ${hours}:${minutes}`;
      }
      
      // Define formato padrão baseado no locale
      const defaultOptions: Intl.DateTimeFormatOptions = {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        ...options
      };

      return dateObj.toLocaleString(locale, defaultOptions);
    } catch (error) {
      console.error('Erro ao formatar data/hora:', error, 'Data original:', date);
      return '';
    }
  }

  /**
   * Formata uma data apenas com hora
   * @param date Data a ser formatada
   * @param options Opções de formatação (opcional)
   */
  formatTime(date: Date | string | null | undefined, options?: Intl.DateTimeFormatOptions): string {
    if (!date) return '';
    
    try {
      const dateObj = typeof date === 'string' ? new Date(date) : date;
      if (isNaN(dateObj.getTime())) {
        console.error('Data inválida:', date);
        return '';
      }

      const locale = this.getLocale();
      
      const defaultOptions: Intl.DateTimeFormatOptions = {
        hour: '2-digit',
        minute: '2-digit',
        ...options
      };

      return dateObj.toLocaleTimeString(locale, defaultOptions);
    } catch (error) {
      console.error('Erro ao formatar hora:', error, 'Data original:', date);
      return '';
    }
  }

  /**
   * Retorna o formato de data curto para o locale atual
   * pt-BR: dd/MM/yyyy
   * en-US: yyyy/MM/dd
   * es-ES: dd/MM/yyyy
   */
  getShortDateFormat(): string {
    const locale = this.getLocale();
    switch (locale) {
      case 'en-US':
        return 'yyyy/MM/dd';
      case 'es-ES':
      case 'pt-BR':
      default:
        return 'dd/MM/yyyy';
    }
  }

  /**
   * Retorna o formato de data com hora para o locale atual
   */
  getDateTimeFormat(): string {
    const locale = this.getLocale();
    switch (locale) {
      case 'en-US':
        return 'yyyy/MM/dd HH:mm';
      case 'es-ES':
      case 'pt-BR':
      default:
        return 'dd/MM/yyyy HH:mm';
    }
  }

  /**
   * Converte uma Date para string no formato YYYY-MM-DD (formato esperado pelo backend)
   * @param date Data a ser convertida
   * @returns String no formato YYYY-MM-DD ou null se a data for inválida
   */
  formatDateForBackend(date: Date | string | null | undefined): string | null {
    if (!date) return null;
    
    try {
      const dateObj = typeof date === 'string' ? new Date(date) : date;
      if (isNaN(dateObj.getTime())) {
        console.error('Data inválida para backend:', date);
        return null;
      }
      
      const year = dateObj.getFullYear();
      const month = String(dateObj.getMonth() + 1).padStart(2, '0');
      const day = String(dateObj.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    } catch (error) {
      console.error('Erro ao formatar data para backend:', error, 'Data original:', date);
      return null;
    }
  }
}

