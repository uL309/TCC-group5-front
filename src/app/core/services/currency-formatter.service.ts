import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { LanguageService } from './language.service';
import { firstValueFrom } from 'rxjs';

interface ExchangeRateResponse {
  code: string;
  codein: string;
  name: string;
  high: string;
  low: string;
  varBid: string;
  pctChange: string;
  bid: string;
  ask: string;
  timestamp: string;
  create_date: string;
}

@Injectable({ providedIn: 'root' })
export class CurrencyFormatterService {
  private langService = inject(LanguageService);
  private http = inject(HttpClient);
  
  private readonly STORAGE_KEY = 'currency_exchange_rates';
  private readonly CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 horas em milissegundos

  // Taxas de câmbio fixas (fallback)
  private readonly FALLBACK_RATES = {
    'en-US': {
      from: 'BRL',
      to: 'USD',
      rate: 0.18, // 1 BRL = 0.18 USD (aproximadamente 1 USD = 5.5 BRL)
      symbol: '$',
      code: 'USD'
    },
    'es-ES': {
      from: 'BRL',
      to: 'ARS',
      rate: 166.67, // 1 BRL = ~166.67 ARS (pesos argentinos)
      symbol: '$',
      code: 'ARS'
    },
    'pt-BR': {
      from: 'BRL',
      to: 'BRL',
      rate: 1,
      symbol: 'R$',
      code: 'BRL'
    }
  };

  private exchangeRates: typeof this.FALLBACK_RATES = { ...this.FALLBACK_RATES };
  private ratesLoaded = false;

  constructor() {
    this.loadExchangeRates();
  }

  /**
   * Carrega as taxas de câmbio da API ou do cache
   */
  private async loadExchangeRates(): Promise<void> {
    // Verifica se já carregou nesta sessão
    if (this.ratesLoaded) return;

    // Tenta carregar do localStorage primeiro
    const cached = this.getCachedRates();
    if (cached) {
      this.exchangeRates = cached;
      this.ratesLoaded = true;
      return;
    }

    // Busca as taxas da API
    try {
      await this.fetchExchangeRates();
    } catch (error) {
      console.warn('Erro ao carregar taxas de câmbio, usando valores fixos:', error);
      // Usa valores fixos como fallback
      this.exchangeRates = { ...this.FALLBACK_RATES };
    }
    
    this.ratesLoaded = true;
  }

  /**
   * Busca as taxas de câmbio da API da AwesomeAPI
   */
  private async fetchExchangeRates(): Promise<void> {
    try {
      // Busca USD-BRL e ARS-BRL simultaneamente
      // A API retorna um objeto com chave USDBRL ou ARSBRL
      const [usdResponse, arsResponse] = await Promise.all([
        firstValueFrom(this.http.get<any>('https://economia.awesomeapi.com.br/json/last/USD-BRL')),
        firstValueFrom(this.http.get<any>('https://economia.awesomeapi.com.br/json/last/ARS-BRL'))
      ]);

      // Processa USD-BRL
      let usdRate = this.FALLBACK_RATES['en-US'].rate;
      if (usdResponse && typeof usdResponse === 'object') {
        const usdData = usdResponse.USDBRL || usdResponse['USD-BRL'];
        if (usdData?.bid) {
          // A API retorna: 1 USD = X BRL, então 1 BRL = 1/X USD
          const usdToBrl = parseFloat(usdData.bid);
          if (!isNaN(usdToBrl) && usdToBrl > 0) {
            usdRate = 1 / usdToBrl;
          }
        }
      }

      // Processa ARS-BRL
      let arsRate = this.FALLBACK_RATES['es-ES'].rate;
      if (arsResponse && typeof arsResponse === 'object') {
        const arsData = arsResponse.ARSBRL || arsResponse['ARS-BRL'];
        if (arsData?.bid) {
          // A API retorna: 1 ARS = X BRL, então 1 BRL = 1/X ARS
          const arsToBrl = parseFloat(arsData.bid);
          if (!isNaN(arsToBrl) && arsToBrl > 0) {
            arsRate = 1 / arsToBrl;
          }
        }
      }

      // Atualiza as taxas
      this.exchangeRates = {
        'en-US': {
          from: 'BRL',
          to: 'USD',
          rate: usdRate,
          symbol: '$',
          code: 'USD'
        },
        'es-ES': {
          from: 'BRL',
          to: 'ARS',
          rate: arsRate,
          symbol: '$',
          code: 'ARS'
        },
        'pt-BR': {
          from: 'BRL',
          to: 'BRL',
          rate: 1,
          symbol: 'R$',
          code: 'BRL'
        }
      };

      // Salva no localStorage
      this.saveCachedRates(this.exchangeRates);
    } catch (error) {
      console.error('Erro ao buscar taxas de câmbio:', error);
      throw error;
    }
  }

  /**
   * Obtém as taxas do cache (localStorage)
   */
  private getCachedRates(): typeof this.FALLBACK_RATES | null {
    try {
      const cached = localStorage.getItem(this.STORAGE_KEY);
      if (!cached) return null;

      const data = JSON.parse(cached);
      const now = Date.now();

      // Verifica se o cache ainda é válido (24 horas)
      if (now - data.timestamp > this.CACHE_DURATION) {
        localStorage.removeItem(this.STORAGE_KEY);
        return null;
      }

      return data.rates;
    } catch (error) {
      console.warn('Erro ao ler cache de taxas:', error);
      return null;
    }
  }

  /**
   * Salva as taxas no cache (localStorage)
   */
  private saveCachedRates(rates: typeof this.FALLBACK_RATES): void {
    try {
      const data = {
        rates,
        timestamp: Date.now()
      };
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
      console.warn('Erro ao salvar cache de taxas:', error);
    }
  }

  /**
   * Retorna o locale baseado no idioma atual
   */
  private getLocale(): string {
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
   * Converte um valor de BRL para a moeda do idioma atual
   * @param value Valor em BRL (Reais)
   */
  convert(value: number): number {
    if (!value || isNaN(value)) return 0;
    
    const locale = this.getLocale();
    const exchange = this.exchangeRates[locale as keyof typeof this.exchangeRates];
    
    return value * exchange.rate;
  }

  /**
   * Retorna o símbolo da moeda baseado no idioma atual
   */
  getSymbol(): string {
    const locale = this.getLocale();
    const exchange = this.exchangeRates[locale as keyof typeof this.exchangeRates];
    return exchange.symbol;
  }

  /**
   * Retorna o código da moeda baseado no idioma atual
   */
  getCurrencyCode(): string {
    const locale = this.getLocale();
    const exchange = this.exchangeRates[locale as keyof typeof this.exchangeRates];
    return exchange.code;
  }

  /**
   * Formata um valor monetário baseado no idioma atual
   * @param value Valor em BRL (será convertido automaticamente)
   * @param options Opções de formatação (opcional)
   */
  formatCurrency(value: number | string | null | undefined, options?: Intl.NumberFormatOptions): string {
    if (value === null || value === undefined || value === '') return '';
    
    const numValue = typeof value === 'string' ? parseFloat(value) : value;
    if (isNaN(numValue)) return '';

    const locale = this.getLocale();
    const convertedValue = this.convert(numValue);
    const symbol = this.getSymbol();
    
    // Define opções padrão de formatação
    const defaultOptions: Intl.NumberFormatOptions = {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
      ...options
    };

    // Formata o número baseado no locale
    const formatted = new Intl.NumberFormat(locale, defaultOptions).format(convertedValue);
    
    // Adiciona o símbolo da moeda
    // Para USD e ARS, o símbolo vem antes; para BRL já está incluído no formato
    if (locale === 'pt-BR') {
      return `${symbol} ${formatted}`;
    } else {
      return `${symbol}${formatted}`;
    }
  }

  /**
   * Formata um valor monetário sem conversão (apenas formatação)
   * Útil quando o valor já está na moeda correta
   */
  formatCurrencyWithoutConversion(value: number | string | null | undefined, options?: Intl.NumberFormatOptions): string {
    if (value === null || value === undefined || value === '') return '';
    
    const numValue = typeof value === 'string' ? parseFloat(value) : value;
    if (isNaN(numValue)) return '';

    const locale = this.getLocale();
    const symbol = this.getSymbol();
    
    const defaultOptions: Intl.NumberFormatOptions = {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
      ...options
    };

    const formatted = new Intl.NumberFormat(locale, defaultOptions).format(numValue);
    
    if (locale === 'pt-BR') {
      return `${symbol} ${formatted}`;
    } else {
      return `${symbol}${formatted}`;
    }
  }
}

