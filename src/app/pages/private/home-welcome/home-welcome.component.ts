import { CommonModule } from '@angular/common';
import { Component, inject, computed } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { TranslateModule } from '@ngx-translate/core';
import { ReportService } from 'src/app/core/services/report.service';
import { AuthService } from '../../../core/services/auth.service';
import { UserRole } from '../../../core/models/user-role.enum';
import { HomeEngenheiroComponent } from './home-engenheiro/home-engenheiro.component';

@Component({
  selector: 'app-home-welcome',
  imports: [
    CommonModule, 
    TranslateModule, 
    MatButtonModule,
    HomeEngenheiroComponent
  ],
  templateUrl: './home-welcome.component.html',
  styleUrl: './home-welcome.component.scss',
})
export class HomeWelcomeComponent {
  username: string = sessionStorage.getItem('username') || 'Usuário';
  private auth = inject(AuthService);
  role = this.auth.role;
  UserRole = UserRole;
  
  // Computed para verificar se é engenheiro
  isEngenheiro = computed(() => this.role() === UserRole.ENGENHEIRO);
  
  constructor(private report: ReportService){}

  downloadPdf() { 
    this.report.downloadPdf();
  }
}
