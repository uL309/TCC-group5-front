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
import { MetricCardSkeletonComponent } from 'src/app/shared/components/metric-card-skeleton/metric-card-skeleton.component';
import { ActionButtonComponent } from 'src/app/shared/components/action-button/action-button.component';
import { SkeletonComponent } from 'src/app/shared/components/skeleton/skeleton.component';
import { AuthService } from 'src/app/core/services/auth.service';
import { UserRole } from 'src/app/core/models/user-role.enum';
import { ToastService } from 'src/app/core/services/toast.service';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-home-admin',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    RouterModule,
    MetricCardComponent,
    MetricCardSkeletonComponent,
    ActionButtonComponent,
    SkeletonComponent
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
  private toast = inject(ToastService);

  // Signals para dados
  stats = signal<AdminStats | null>(null);
  userStats = signal<UserStats | null>(null);
  logsRecentes = signal<RecentLogEntry[]>([]);
  refreshing = signal<boolean>(false);
  readonly isFirstLoad = signal<boolean>(true); // Para controlar quando mostrar skeleton
  readonly statsLoading = signal<boolean>(false); // Loading separado para stats
  readonly userStatsLoading = signal<boolean>(false); // Loading separado para user stats
  readonly logsLoading = signal<boolean>(false); // Loading separado para logs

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
    const isFirstLoad = this.isFirstLoad();
    const isRefresh = !isFirstLoad && !showLoading;

    // Para refresh, mostrar indicador sutil
    if (isRefresh) {
      this.refreshing.set(true);
    }

    // Carregar tudo em paralelo desde o início (não há dependências entre eles)
    let statsLoaded = false;
    let userStatsLoaded = false;
    let logsLoaded = false;

    const checkComplete = () => {
      if (statsLoaded && userStatsLoaded && logsLoaded) {
        if (isFirstLoad) {
          this.isFirstLoad.set(false);
        }
        if (isRefresh) {
          setTimeout(() => {
            this.refreshing.set(false);
          }, 200);
        }
      }
    };

    // Carregar tudo em paralelo
    this.loadStats(isFirstLoad, () => {
      statsLoaded = true;
      checkComplete();
    });

    this.loadUserStats(isFirstLoad, () => {
      userStatsLoaded = true;
      checkComplete();
    });

    this.loadLogs(isFirstLoad, () => {
      logsLoaded = true;
      checkComplete();
    });
  }

  private loadStats(isFirstLoad: boolean, callback: () => void) {
    if (isFirstLoad) {
      this.statsLoading.set(true);
    }

    const startTime = Date.now();
    this.ordemService.getEstatisticasAdmin().subscribe({
      next: (stats: AdminStats) => {
        const loadTime = Date.now() - startTime;
        if (isFirstLoad) {
          if (loadTime < 300) {
            setTimeout(() => {
              this.stats.set(stats);
              this.statsLoading.set(false);
              callback();
            }, Math.max(0, 300 - loadTime));
          } else {
            this.stats.set(stats);
            this.statsLoading.set(false);
            callback();
          }
        } else {
          this.stats.set(stats);
          callback();
        }
      },
      error: (err: unknown) => {
        console.error('Erro ao carregar estatísticas:', err);
        if (isFirstLoad) {
          this.statsLoading.set(false);
        }
        callback();
      }
    });
  }

  private loadUserStats(isFirstLoad: boolean, callback: () => void) {
    if (isFirstLoad) {
      this.userStatsLoading.set(true);
    }

    const startTime = Date.now();
    this.userService.getUserStats().subscribe({
      next: (userStats: UserStats) => {
        const loadTime = Date.now() - startTime;
        if (isFirstLoad) {
          if (loadTime < 300) {
            setTimeout(() => {
              this.userStats.set(userStats);
              this.userStatsLoading.set(false);
              callback();
            }, Math.max(0, 300 - loadTime));
          } else {
            this.userStats.set(userStats);
            this.userStatsLoading.set(false);
            callback();
          }
        } else {
          this.userStats.set(userStats);
          callback();
        }
      },
      error: (err: unknown) => {
        console.error('Erro ao carregar estatísticas de usuários:', err);
        if (isFirstLoad) {
          this.userStatsLoading.set(false);
        }
        callback();
      }
    });
  }

  private loadLogs(isFirstLoad: boolean, callback: () => void) {
    if (isFirstLoad) {
      this.logsLoading.set(true);
    }

    this.logsService.getLogsRecentes(5).subscribe({
      next: (logs: RecentLogEntry[]) => {
        this.logsRecentes.set(logs);
        if (isFirstLoad) {
          this.logsLoading.set(false);
        }
        callback();
      },
      error: (err: unknown) => {
        console.error('Erro ao carregar logs:', err);
        if (isFirstLoad) {
          this.logsLoading.set(false);
        }
        callback();
      }
    });
  }

  refreshData(): void {
    if (this.refreshing()) {
      return;
    }

    this.refreshing.set(true);
    
    // Combinar todas as requisições
    forkJoin({
      stats: this.ordemService.getEstatisticasAdmin(),
      userStats: this.userService.getUserStats(),
      logs: this.logsService.getLogsRecentes(5)
    })
      .pipe(
        this.toast.observe({
          loading: 'common.refreshing',
          success: 'common.refreshSuccess',
          error: 'common.refreshError'
        })
      )
      .subscribe({
        next: (results) => {
          this.stats.set(results.stats);
          this.userStats.set(results.userStats);
          this.logsRecentes.set(results.logs);
          this.refreshing.set(false);
        },
        error: (err: unknown) => {
          console.error('Erro ao atualizar dados:', err);
          this.refreshing.set(false);
        }
      });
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

