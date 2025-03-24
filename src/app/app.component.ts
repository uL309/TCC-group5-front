import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ThemeToggleButtonComponent } from './shared/theme-toggle-button/theme-toggle-button.component';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { LanguageToggleButtonComponent } from './shared/language-toggle-button/language-toggle-button.component';

@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet,
    ThemeToggleButtonComponent,
    TranslateModule,
    LanguageToggleButtonComponent,
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent {
  title = 'air-track';

  constructor(private translate: TranslateService) {
    this.translate.addLangs(['pt-BR', 'en-US', 'es']);
    this.translate.setDefaultLang('pt-BR');
    this.translate.use('pt-BR');
  }
}
