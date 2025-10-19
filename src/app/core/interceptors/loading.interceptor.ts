import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { finalize } from 'rxjs';
import { BusyService } from '../services/busy.service';

export const loadingInterceptor: HttpInterceptorFn = (req, next) => {
  const busyService = inject(BusyService);
  // Não exibe loading se skipLoadingInterceptor estiver presente
  if (req.headers.has('skipLoadingInterceptor')) {
    return next(req);
  }

  // Don't show loading for i18n JSON fetches (translations) so the
  // initial UI text appears immediately without spinner.
  const url = req.url.toLowerCase();
  if (url.endsWith('.json') && url.includes('/i18n/')) {
    return next(req);
  }

  // Also skip spinner for quick UI-only requests (like theme/lang toggle)
  // which are already animated in the UI. Consumers can still opt-out by
  // adding the 'skipLoadingInterceptor' header.
  if (req.headers.has('x-skip-ui-loading')) {
    return next(req);
  }

  busyService.busy();
  return next(req).pipe(
    // Removed forced delay: keep finalize only so spinner hides when request completes.
    finalize(() => busyService.idle())
  );
};
