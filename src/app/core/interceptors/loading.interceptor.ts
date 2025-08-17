import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { delay, finalize } from 'rxjs';
import { BusyService } from '../services/busy.service';

export const loadingInterceptor: HttpInterceptorFn = (req, next) => {
  const busyService = inject(BusyService);
  // Não exibe loading se skipLoadingInterceptor estiver presente
  if (req.headers.has('skipLoadingInterceptor')) {
    return next(req);
  }
  busyService.busy();
  return next(req).pipe(
    delay(2000),
    finalize(() => busyService.idle())
  );
};
