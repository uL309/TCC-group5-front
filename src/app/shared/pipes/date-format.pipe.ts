import { Pipe, PipeTransform, inject } from '@angular/core';
import { DateFormatterService } from '../../core/services/date-formatter.service';

@Pipe({
  name: 'dateFormat',
  standalone: true,
  pure: false // Pipe impuro para reagir a mudanças de idioma
})
export class DateFormatPipe implements PipeTransform {
  private dateFormatter = inject(DateFormatterService);

  transform(
    value: Date | string | null | undefined,
    format: 'short' | 'medium' | 'long' | 'full' | 'dateTime' | 'time' | 'custom' = 'short',
    customFormat?: string
  ): string {
    if (!value) return '';

    switch (format) {
      case 'short':
        return this.dateFormatter.formatDate(value);
      case 'medium':
        return this.dateFormatter.formatDate(value, {
          day: '2-digit',
          month: 'short',
          year: 'numeric'
        });
      case 'long':
        return this.dateFormatter.formatDate(value, {
          day: '2-digit',
          month: 'long',
          year: 'numeric'
        });
      case 'full':
        return this.dateFormatter.formatDate(value, {
          weekday: 'long',
          day: '2-digit',
          month: 'long',
          year: 'numeric'
        });
      case 'dateTime':
        return this.dateFormatter.formatDateTime(value);
      case 'time':
        return this.dateFormatter.formatTime(value);
      case 'custom':
        // Para formato customizado, usa o formato padrão do Angular date pipe
        // mas com o locale correto
        const locale = this.dateFormatter.getLocale();
        const dateObj = typeof value === 'string' ? new Date(value) : value;
        if (isNaN(dateObj.getTime())) return '';
        return dateObj.toLocaleDateString(locale);
      default:
        return this.dateFormatter.formatDate(value);
    }
  }
}

