import { DateFormatterService } from 'src/app/core/services/date-formatter.service';

/**
 * Formata o período do mês atual (ex: "Jan/2025")
 */
export function formatCurrentMonth(dateFormatter: DateFormatterService): string {
  const now = new Date();
  const locale = dateFormatter.getLocale();
  
  const options: Intl.DateTimeFormatOptions = {
    month: 'short',
    year: 'numeric'
  };
  
  return now.toLocaleDateString(locale, options);
}

/**
 * Formata o período da semana atual (ex: "13-19 Jan" ou "13-19 Jan 2025" se necessário)
 */
export function formatCurrentWeek(dateFormatter: DateFormatterService): string {
  const now = new Date();
  const locale = dateFormatter.getLocale();
  
  // Calcular início da semana (domingo)
  const startOfWeek = new Date(now);
  const day = startOfWeek.getDay();
  const diff = startOfWeek.getDate() - day;
  startOfWeek.setDate(diff);
  startOfWeek.setHours(0, 0, 0, 0);
  
  // Calcular fim da semana (sábado)
  const endOfWeek = new Date(startOfWeek);
  endOfWeek.setDate(startOfWeek.getDate() + 6);
  
  // Se início e fim estão no mesmo mês
  if (startOfWeek.getMonth() === endOfWeek.getMonth()) {
    const monthOptions: Intl.DateTimeFormatOptions = { month: 'short' };
    const month = startOfWeek.toLocaleDateString(locale, monthOptions);
    const startDay = startOfWeek.getDate();
    const endDay = endOfWeek.getDate();
    
    // Se estão no mesmo ano que hoje, não precisa mostrar o ano
    if (startOfWeek.getFullYear() === now.getFullYear()) {
      return `${startDay}-${endDay} ${month}`;
    } else {
      const yearOptions: Intl.DateTimeFormatOptions = { year: 'numeric' };
      const year = startOfWeek.toLocaleDateString(locale, yearOptions);
      return `${startDay}-${endDay} ${month} ${year}`;
    }
  } else {
    // Semana que cruza meses
    const startMonth = startOfWeek.toLocaleDateString(locale, { month: 'short' });
    const endMonth = endOfWeek.toLocaleDateString(locale, { month: 'short' });
    const startDay = startOfWeek.getDate();
    const endDay = endOfWeek.getDate();
    
    if (startOfWeek.getFullYear() === now.getFullYear()) {
      return `${startDay} ${startMonth} - ${endDay} ${endMonth}`;
    } else {
      const year = startOfWeek.getFullYear();
      return `${startDay} ${startMonth} - ${endDay} ${endMonth} ${year}`;
    }
  }
}

/**
 * Formata o período dos últimos 30 dias (ex: "Últimos 30 dias")
 */
export function formatLast30Days(dateFormatter: DateFormatterService): string {
  // Para os últimos 30 dias, podemos mostrar as datas
  const now = new Date();
  const thirtyDaysAgo = new Date(now);
  thirtyDaysAgo.setDate(now.getDate() - 30);
  
  const locale = dateFormatter.getLocale();
  const startFormatted = thirtyDaysAgo.toLocaleDateString(locale, { 
    day: '2-digit', 
    month: 'short' 
  });
  const endFormatted = now.toLocaleDateString(locale, { 
    day: '2-digit', 
    month: 'short',
    year: 'numeric'
  });
  
  return `${startFormatted} - ${endFormatted}`;
}

