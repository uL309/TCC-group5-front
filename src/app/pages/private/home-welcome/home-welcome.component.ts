import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { TranslateModule } from '@ngx-translate/core';
import { ReportService } from 'src/app/core/services/report.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-home-welcome',
  imports: [CommonModule, TranslateModule, MatButtonModule],
  templateUrl: './home-welcome.component.html',
  styleUrl: './home-welcome.component.scss',
})
export class HomeWelcomeComponent {
  username: string = sessionStorage.getItem('username') || 'Usuário';
  private auth = inject(AuthService);
  role = this.auth.role;
  constructor(private report: ReportService){}

  downloadPdf() { 
    this.report.downloadPdf();
}
}
