import { CommonModule } from '@angular/common';
import { Component, inject, computed } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { TranslateModule } from '@ngx-translate/core';
import { ReportService } from 'src/app/core/services/report.service';
import { AuthService } from '../../../core/services/auth.service';
import { UserRole } from '../../../core/models/user-role.enum';
import { HomeEngenheiroComponent } from './home-engenheiro/home-engenheiro.component';
import { HomeAuditorComponent } from './home-auditor/home-auditor.component';
import { HomeSupervisorComponent } from './home-supervisor/home-supervisor.component';
import { HomeAdminComponent } from './home-admin/home-admin.component';

@Component({
  selector: 'app-home-welcome',
  imports: [
    CommonModule, 
    TranslateModule, 
    MatButtonModule,
    HomeEngenheiroComponent,
    HomeAuditorComponent,
    HomeSupervisorComponent,
    HomeAdminComponent
  ],
  templateUrl: './home-welcome.component.html',
  styleUrl: './home-welcome.component.scss',
})
export class HomeWelcomeComponent {
  username: string = sessionStorage.getItem('username') || 'Usuário';
  private auth = inject(AuthService);
  role = this.auth.role;
  UserRole = UserRole;
  
  // Computed para verificar roles
  isEngenheiro = computed(() => this.role() === UserRole.ENGENHEIRO);
  isAuditor = computed(() => this.role() === UserRole.AUDITOR);
  isSupervisor = computed(() => this.role() === UserRole.SUPERVISOR);
  isAdmin = computed(() => this.role() === UserRole.ADMIN);
  
  constructor(private report: ReportService){}

  downloadPdf() { 
    this.report.downloadPdf();
  }
}
