import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ThemeToggleButtonComponent } from './shared/theme-toggle-button/theme-toggle-button.component';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { LanguageToggleButtonComponent } from './shared/language-toggle-button/language-toggle-button.component';
import { NgxSpinnerModule } from 'ngx-spinner';

@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet,
    ThemeToggleButtonComponent,
    TranslateModule,
    LanguageToggleButtonComponent,
    NgxSpinnerModule
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent {
  title = 'air-track';

  constructor(private translate: TranslateService) {
    this.translate.addLangs(['pt', 'en', 'es']);
    this.translate.setDefaultLang('pt');
    this.translate.use('pt');
  }
}
