import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { finalize, tap } from 'rxjs';
import { BusyService } from '../services/busy.service';

export const loadingInterceptor: HttpInterceptorFn = (req, next) => {
  const busyService = inject(BusyService);
  
  // 1. Não exibe loading se skipLoadingInterceptor estiver presente
  if (req.headers.has('skipLoadingInterceptor')) {
    return next(req);
  }

  // 2. Don't show loading for i18n JSON fetches (translations)
  const url = req.url.toLowerCase();
  if (url.endsWith('.json') && url.includes('/i18n/')) {
    return next(req);
  }

  // 3. Skip spinner for quick UI-only requests (like theme/lang toggle)
  if (req.headers.has('x-skip-ui-loading')) {
    return next(req);
  }

  // 4. Para GET requests (leituras), não bloquear imediatamente
  // Aguardar um pouco para ver se a requisição é rápida
  const isGetRequest = req.method === 'GET';
  const isReadOperation = isGetRequest;
  
  // 5. Para operações de escrita (POST, PUT, DELETE), sempre mostrar spinner
  // pois são críticas e o usuário precisa de feedback
  const isWriteOperation = ['POST', 'PUT', 'DELETE', 'PATCH'].includes(req.method);
  
  // 6. Endpoints de estatísticas/stats geralmente são rápidos e têm skeleton
  // Não bloquear interface para eles
  const isStatsEndpoint = url.includes('/stats') || url.includes('/engenheiro/stats') || 
                          url.includes('/auditor/stats') || url.includes('/supervisor/stats') ||
                          url.includes('/admin/stats') || url.includes('/users/stats');
  
  // 7. Endpoints de listagem que podem ter skeleton
  // Nota: incluir variações de singular/plural e diferentes prefixos
  const isListEndpoint = url.includes('/listar') || url.includes('/gel') || 
                         url.includes('/gclis') || url.includes('/gcli') ||
                         url.includes('/gforns') || url.includes('/gforn') ||
                         url.includes('/gmotores') || url.includes('/gmotors') || url.includes('/gmotor') ||
                         url.includes('/gpecas') || url.includes('/gpeca') ||
                         url.includes('/ordem') || url.includes('/ordens') ||
                         url.includes('/user') || url.includes('/users') ||
                         url.includes('/cliente') || url.includes('/clientes') ||
                         url.includes('/fornecedor') || url.includes('/fornecedores') ||
                         url.includes('/motor') || url.includes('/motores') ||
                         url.includes('/peca') || url.includes('/pecas') ||
                         url.includes('/logs') || url.includes('/log');

  // Decisão inteligente sobre quando mostrar spinner
  // Para stats e list endpoints GET, não mostrar spinner global (têm skeleton)
  // Apenas para GET requests (leituras)
  if (isGetRequest && (isStatsEndpoint || isListEndpoint)) {
    return next(req); // Retornar sem spinner para leituras com skeleton
  }

  // Para operações de escrita, sempre mostrar spinner (críticas)
  if (isWriteOperation) {
    busyService.busy();
    return next(req).pipe(
      finalize(() => busyService.idle())
    );
  }

  // Para GETs normais, mostrar spinner apenas se demorar > 500ms
  // Isso evita flicker em requisições rápidas
  const startTime = Date.now();
  let spinnerTimeout: ReturnType<typeof setTimeout> | null = null;
  let spinnerShown = false;

  spinnerTimeout = setTimeout(() => {
    spinnerShown = true;
    busyService.busy();
  }, 500);

  return next(req).pipe(
    finalize(() => {
      // Limpar timeout se ainda estiver pendente
      if (spinnerTimeout) {
        clearTimeout(spinnerTimeout);
        spinnerTimeout = null;
      }
      
      // Ocultar spinner apenas se foi mostrado
      if (spinnerShown) {
        busyService.idle();
      }
    })
  );
};
