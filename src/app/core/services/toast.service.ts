import { Injectable, inject } from '@angular/core';
import { HotToastService, ToastPosition, CreateHotToastRef, ObservableMessages } from '@ngxpert/hot-toast';
import { TranslateService } from '@ngx-translate/core';
import { Observable } from 'rxjs';

export type ToastType = 'success' | 'error' | 'warning' | 'info' | 'loading';

/**
 * Opções para personalizar o toast
 * Usa os tipos nativos do hot-toast para garantir compatibilidade
 */
export interface ToastOptions {
  duration?: number;
  dismissible?: boolean;
  position?: ToastPosition;
  icon?: string;
  id?: string;
  autoClose?: boolean;
}

/**
 * Serviço centralizado para exibição de toasts.
 * Abstrai a biblioteca de toast utilizada, facilitando trocas futuras.
 * IMPORTANTE: Todas as mensagens devem ser chaves de tradução do front-end.
 * Não aceita mensagens do backend - sempre use chaves de tradução.
 */
@Injectable({
  providedIn: 'root',
})
export class ToastService {
  private readonly hotToast = inject(HotToastService);
  private readonly translate = inject(TranslateService);

  /**
   * Traduz a chave de tradução para o idioma atual
   * @param translationKey Chave de tradução (ex: 'documents.uploadSuccess')
   */
  private translateMessage(translationKey: string): string {
    if (!translationKey) {
      return '';
    }
    return this.translate.instant(translationKey);
  }

  /**
   * Exibe um toast de sucesso
   * @param translationKey Chave de tradução (ex: 'documents.uploadSuccess')
   * @param options Opções adicionais do toast
   */
  success(translationKey: string, options?: ToastOptions): void {
    const message = this.translateMessage(translationKey);
    this.hotToast.success(message, {
      duration: options?.duration ?? 4000,
      dismissible: options?.dismissible ?? true,
      position: options?.position ?? 'top-right',
      icon: options?.icon,
      id: options?.id,
    });
  }

  /**
   * Exibe um toast de erro
   * @param translationKey Chave de tradução (ex: 'documents.uploadError')
   * @param options Opções adicionais do toast
   */
  error(translationKey: string, options?: ToastOptions): void {
    const message = this.translateMessage(translationKey);
    this.hotToast.error(message, {
      duration: options?.duration ?? 5000,
      dismissible: options?.dismissible ?? true,
      position: options?.position ?? 'top-right',
      icon: options?.icon,
      id: options?.id,
    });
  }

  /**
   * Exibe um toast de aviso
   * @param translationKey Chave de tradução (ex: 'documents.warning')
   * @param options Opções adicionais do toast
   */
  warning(translationKey: string, options?: ToastOptions): void {
    const message = this.translateMessage(translationKey);
    this.hotToast.warning(message, {
      duration: options?.duration ?? 4000,
      dismissible: options?.dismissible ?? true,
      position: options?.position ?? 'top-right',
      icon: options?.icon,
      id: options?.id,
    });
  }

  /**
   * Exibe um toast informativo
   * @param translationKey Chave de tradução (ex: 'documents.info')
   * @param options Opções adicionais do toast
   */
  info(translationKey: string, options?: ToastOptions): void {
    const message = this.translateMessage(translationKey);
    this.hotToast.info(message, {
      duration: options?.duration ?? 4000,
      dismissible: options?.dismissible ?? true,
      position: options?.position ?? 'top-right',
      icon: options?.icon,
      id: options?.id,
    });
  }

  /**
   * Exibe um toast de carregamento
   * @param translationKey Chave de tradução (ex: 'common.loading')
   * @param options Opções adicionais do toast
   * @returns Referência do toast para poder fechá-lo depois
   */
  loading(translationKey: string, options?: ToastOptions): CreateHotToastRef<unknown> {
    const message = this.translateMessage(translationKey);
    return this.hotToast.loading(message, {
      duration: options?.duration ?? Infinity,
      dismissible: options?.dismissible ?? false,
      position: options?.position ?? 'top-right',
      icon: options?.icon,
      id: options?.id,
    });
  }

  /**
   * Fecha um toast específico pelo ID ou todos os toasts se nenhum ID for fornecido
   * @param id ID do toast a ser fechado (opcional - se não fornecido, fecha todos)
   */
  close(id?: string): void {
    this.hotToast.close(id);
  }

  /**
   * Fecha todos os toasts
   */
  closeAll(): void {
    this.hotToast.close();
  }

  /**
   * Método genérico para exibir toasts
   * @param type Tipo do toast
   * @param translationKey Chave de tradução
   * @param options Opções do toast
   * @returns Referência do toast (apenas para loading) ou void
   */
  show(type: ToastType, translationKey: string, options?: ToastOptions): CreateHotToastRef<unknown> | void {
    switch (type) {
      case 'success':
        this.success(translationKey, options);
        return;
      case 'error':
        this.error(translationKey, options);
        return;
      case 'warning':
        this.warning(translationKey, options);
        return;
      case 'info':
        this.info(translationKey, options);
        return;
      case 'loading':
        return this.loading(translationKey, options);
      default:
        this.info(translationKey, options);
        return;
    }
  }

  /**
   * Observa um Observable e mostra toasts automáticos baseados no estado
   * Útil para operações assíncronas como download, upload, atualização
   * @param messages Mensagens para cada estado (loading, success, error) - chaves de tradução
   * @param options Opções do toast (duração, posição, etc.)
   * @returns Operador RxJS que pode ser usado no pipe
   * @example
   * this.http.get(url).pipe(
   *   this.toast.observe({
   *     loading: 'common.downloading',
   *     success: 'common.downloadSuccess',
   *     error: 'common.downloadError'
   *   })
   * ).subscribe();
   */
  observe<T = unknown>(
    messages: {
      loading?: string;
      success?: string | ((data: T) => string);
      error?: string | ((error: unknown) => string);
    },
    options?: ToastOptions
  ): (source: Observable<T>) => Observable<T> {
    const observeMessages: ObservableMessages<T, unknown> = {};
    
    // Loading message
    if (messages.loading) {
      const translatedLoading = this.translateMessage(messages.loading);
      if (options) {
        observeMessages.loading = {
          content: translatedLoading,
          ...options,
        };
      } else {
        observeMessages.loading = translatedLoading;
      }
    }
    
    // Success message
    if (messages.success !== undefined) {
      const successValue = messages.success;
      const isSuccessFunction = typeof successValue === 'function';
      
      if (isSuccessFunction) {
        // Função que retorna chave de tradução
        const successFn = successValue as (data: T) => string;
        if (options) {
          observeMessages.success = {
            content: (data: T) => {
              const translationKey = successFn(data);
              return this.translateMessage(translationKey);
            },
            ...options,
          };
        } else {
          observeMessages.success = (data: T) => {
            const translationKey = successFn(data);
            return this.translateMessage(translationKey);
          };
        }
      } else {
        // String (chave de tradução)
        const translatedSuccess = this.translateMessage(successValue);
        if (options) {
          observeMessages.success = {
            content: translatedSuccess,
            ...options,
          };
        } else {
          observeMessages.success = translatedSuccess;
        }
      }
    }
    
    // Error message
    if (messages.error !== undefined) {
      const errorValue = messages.error;
      const isErrorFunction = typeof errorValue === 'function';
      
      if (isErrorFunction) {
        // Função que retorna chave de tradução
        const errorFn = errorValue as (error: unknown) => string;
        if (options) {
          observeMessages.error = {
            content: (error: unknown) => {
              const translationKey = errorFn(error);
              return this.translateMessage(translationKey);
            },
            ...options,
          };
        } else {
          observeMessages.error = (error: unknown) => {
            const translationKey = errorFn(error);
            return this.translateMessage(translationKey);
          };
        }
      } else {
        // String (chave de tradução)
        const translatedError = this.translateMessage(errorValue);
        if (options) {
          observeMessages.error = {
            content: translatedError,
            ...options,
          };
        } else {
          observeMessages.error = translatedError;
        }
      }
    }

    return this.hotToast.observe<T, unknown>(observeMessages);
  }
}
