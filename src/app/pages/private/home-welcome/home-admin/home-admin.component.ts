import { CommonModule } from '@angular/common';
import { Component, OnInit, AfterViewInit, inject, signal, ElementRef } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { Router, RouterModule } from '@angular/router';
import { ReportService } from 'src/app/core/services/report.service';
import { CabecalhoOrdemService } from 'src/app/core/services/cabecalho-ordem.service';
import { UserService } from 'src/app/core/services/user.service';
import { LogsService } from 'src/app/core/services/logs.service';
import { DateFormatterService } from 'src/app/core/services/date-formatter.service';
import { AdminStats } from 'src/app/interfaces/admin-stats';
import { UserStats } from 'src/app/interfaces/user-stats';
import { RecentLogEntry } from 'src/app/interfaces/log-entry';
import { MetricCardComponent } from 'src/app/shared/components/metric-card/metric-card.component';
import { ActionButtonComponent } from 'src/app/shared/components/action-button/action-button.component';
import { AuthService } from 'src/app/core/services/auth.service';
import { UserRole } from 'src/app/core/models/user-role.enum';

@Component({
  selector: 'app-home-admin',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    RouterModule,
    MetricCardComponent,
    ActionButtonComponent
  ],
  templateUrl: './home-admin.component.html',
  styleUrl: './home-admin.component.scss',
})
export class HomeAdminComponent implements OnInit, AfterViewInit {
  private report = inject(ReportService);
  private ordemService = inject(CabecalhoOrdemService);
  private userService = inject(UserService);
  private logsService = inject(LogsService);
  private router = inject(Router);
  private elementRef = inject(ElementRef);
  private dateFormatter = inject(DateFormatterService);
  private auth = inject(AuthService);

  // Signals para dados
  stats = signal<AdminStats | null>(null);
  userStats = signal<UserStats | null>(null);
  logsRecentes = signal<RecentLogEntry[]>([]);
  loading = signal<boolean>(true);
  refreshing = signal<boolean>(false);

  UserRole = UserRole;

  ngOnInit() {
    this.loadData();
  }

  ngAfterViewInit() {
    this.setupScrollAnimations();
  }

  setupScrollAnimations() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    }, { threshold: 0.1 });

    const elements = this.elementRef.nativeElement.querySelectorAll('.scroll-reveal');
    elements.forEach((el: Element) => observer.observe(el));
  }

  loadData(showLoading: boolean = true) {
    if (showLoading) {
      this.loading.set(true);
    }
    
    let statsLoaded = false;
    let userStatsLoaded = false;
    let logsLoaded = false;
    
    const checkComplete = () => {
      if (statsLoaded && userStatsLoaded && logsLoaded && showLoading) {
        this.loading.set(false);
      }
    };
    
    // Carregar estatísticas gerais
    this.ordemService.getEstatisticasAdmin().subscribe({
      next: (stats: AdminStats) => {
        this.stats.set(stats);
        statsLoaded = true;
        checkComplete();
      },
      error: (err: unknown) => {
        console.error('Erro ao carregar estatísticas:', err);
        statsLoaded = true;
        checkComplete();
      }
    });

    // Carregar estatísticas de usuários
    this.userService.getUserStats().subscribe({
      next: (userStats: UserStats) => {
        this.userStats.set(userStats);
        userStatsLoaded = true;
        checkComplete();
      },
      error: (err: unknown) => {
        console.error('Erro ao carregar estatísticas de usuários:', err);
        userStatsLoaded = true;
        checkComplete();
      }
    });

    // Carregar logs recentes
    this.logsService.getLogsRecentes(5).subscribe({
      next: (logs: RecentLogEntry[]) => {
        this.logsRecentes.set(logs);
        logsLoaded = true;
        checkComplete();
      },
      error: (err: unknown) => {
        console.error('Erro ao carregar logs:', err);
        logsLoaded = true;
        checkComplete();
      }
    });
  }

  refreshData() {
    if (this.refreshing()) {
      return;
    }

    this.refreshing.set(true);
    this.loadData(false);
    
    setTimeout(() => {
      this.refreshing.set(false);
    }, 800);
  }

  scrollToPowerBI() {
    const powerbiSection = document.getElementById('powerbi-section');
    if (powerbiSection) {
      powerbiSection.scrollIntoView({ behavior: 'smooth' });
    }
  }

  downloadPdf() {
    this.report.downloadPdf();
  }

  formatTaxaConclusao(): string {
    const stats = this.stats();
    if (!stats || !stats.taxa_conclusao_geral) return '0%';
    return `${stats.taxa_conclusao_geral.toFixed(1)}%`;
  }

  formatDate(date: string | null | undefined): string {
    if (!date) return '';
    return this.dateFormatter.formatDate(date);
  }


  navigateToUsers() {
    // A rota de usuários é dinâmica baseada no RoleConfig
    // O path para ADMIN é 'admin', então a rota será /private/admin
    // Verificar se o usuário tem permissão (deve ser ADMIN original)
    if (this.auth.isAdmin()) {
      this.router.navigate(['/private/admin']).catch((err) => {
        console.error('Erro ao navegar para usuários:', err);
        // Se a navegação falhar, tentar navegar usando window.location
        window.location.href = '/private/admin';
      });
    } else {
      console.warn('Usuário não tem permissão para acessar usuários');
    }
  }

  navigateToLogs() {
    this.router.navigate(['/private/logs']);
  }
}

