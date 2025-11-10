import { registerLocaleData } from '@angular/common';
import {
  HttpClient,
  provideHttpClient,
  withFetch,
  withInterceptors,
} from '@angular/common/http';
import ptBr from '@angular/common/locales/pt';
import enUS from '@angular/common/locales/en';
import esES from '@angular/common/locales/es';
import {
  ApplicationConfig,
  importProvidersFrom,
  LOCALE_ID,
  provideZoneChangeDetection,
} from '@angular/core';
import { BrowserAnimationsModule, provideAnimations } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import { provideNgxMask } from 'ngx-mask';
import { provideHotToastConfig } from '@ngxpert/hot-toast';
import { routes } from './app.routes';
import { authInterceptor } from './core/interceptors/auth.interceptor';
import {
  MAT_DATE_LOCALE,
  DateAdapter,
  MAT_DATE_FORMATS,
  NativeDateAdapter,
} from '@angular/material/core';
import { CustomDateAdapter } from './core/services/custom-date-adapter.service';
import { loadingInterceptor } from './core/interceptors/loading.interceptor';

// Formatos de data para o Material Datepicker (formato nativo)
// O CustomDateAdapter sobrescreve o método format() para usar o formato correto conforme o idioma
// Usamos 'input' para que o adapter use o método format() customizado
export const MY_DATE_FORMATS = {
  parse: {
    dateInput: 'input',
  },
  display: {
    dateInput: 'input', // O CustomDateAdapter.format() será chamado com este valor
    monthYearLabel: 'MMM YYYY',
    dateA11yLabel: 'full',
    monthYearA11yLabel: 'MMMM YYYY',
  },
};

const httpLoaderFactory: (http: HttpClient) => TranslateHttpLoader = (
  http: HttpClient
) => new TranslateHttpLoader(http, './i18n/', '.json');

// Registrar todos os locales necessários
registerLocaleData(ptBr, 'pt-BR');
registerLocaleData(enUS, 'en-US');
registerLocaleData(esES, 'es-ES');

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideAnimations(),
    provideHotToastConfig({
      position: 'top-right',
      duration: 4000,
      dismissible: true,
      autoClose: true,
      theme: 'toast',
    }),
    provideNgxMask(),
    { provide: DateAdapter, useClass: CustomDateAdapter },
    { provide: MAT_DATE_FORMATS, useValue: MY_DATE_FORMATS },
    { provide: LOCALE_ID, useValue: 'pt-BR' },
    { provide: MAT_DATE_LOCALE, useValue: 'pt-BR' },
    provideHttpClient(
      withFetch(),
      withInterceptors([authInterceptor, loadingInterceptor])
    ),
    importProvidersFrom([
      TranslateModule.forRoot({
        loader: {
          provide: TranslateLoader,
          useFactory: httpLoaderFactory,
          deps: [HttpClient],
        },
      }),
    ], BrowserAnimationsModule),
  ],
};
