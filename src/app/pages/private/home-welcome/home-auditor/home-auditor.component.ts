import { CommonModule } from '@angular/common';
import { Component, OnInit, AfterViewInit, inject, signal, ElementRef } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { Router, RouterModule } from '@angular/router';
import { ReportService } from 'src/app/core/services/report.service';
import { CabecalhoOrdemService } from 'src/app/core/services/cabecalho-ordem.service';
import { DateFormatterService } from 'src/app/core/services/date-formatter.service';
import { CabecalhoOrdem } from 'src/app/interfaces/cabecalho-ordem';
import { AlertaConformidade } from 'src/app/interfaces/alerta-conformidade';
import { Riscos } from 'src/app/interfaces/riscos';
import { MetricCardComponent } from 'src/app/shared/components/metric-card/metric-card.component';
import { MetricCardSkeletonComponent } from 'src/app/shared/components/metric-card-skeleton/metric-card-skeleton.component';
import { TaskListComponent } from 'src/app/shared/components/task-list/task-list.component';
import { TaskListSkeletonComponent } from 'src/app/shared/components/task-list-skeleton/task-list-skeleton.component';
import { ActionButtonComponent } from 'src/app/shared/components/action-button/action-button.component';
import { SkeletonComponent } from 'src/app/shared/components/skeleton/skeleton.component';
import { formatCurrentMonth, formatCurrentWeek, formatLast30Days } from 'src/app/shared/utils/period-formatter.util';
import { ToastService } from 'src/app/core/services/toast.service';
import { forkJoin } from 'rxjs';

interface AuditorStats {
  total_os: number;
  os_concluidas: number;
  os_em_andamento: number;
  os_pendentes: number;
  os_concluidas_este_mes: number;
  os_concluidas_esta_semana: number;
  taxa_conclusao: number;
  motores_tbo_expirado: number;
  os_pendentes_criticas: number;
  tempo_medio_conclusao: number;
}

@Component({
  selector: 'app-home-auditor',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    RouterModule,
    MetricCardComponent,
    MetricCardSkeletonComponent,
    TaskListComponent,
    TaskListSkeletonComponent,
    ActionButtonComponent,
    SkeletonComponent
  ],
  templateUrl: './home-auditor.component.html',
  styleUrl: './home-auditor.component.scss',
})
export class HomeAuditorComponent implements OnInit, AfterViewInit {
  private report = inject(ReportService);
  private ordemService = inject(CabecalhoOrdemService);
  private router = inject(Router);
  private elementRef = inject(ElementRef);
  private dateFormatter = inject(DateFormatterService);
  private toast = inject(ToastService);

  // Signals para dados
  osConcluidasRecentes = signal<CabecalhoOrdem[]>([]);
  stats = signal<AuditorStats | null>(null);
  alertasConformidade = signal<AlertaConformidade[]>([]);
  riscos = signal<Riscos | null>(null);
  refreshing = signal<boolean>(false);
  readonly isFirstLoad = signal<boolean>(true);
  readonly statsLoading = signal<boolean>(false);
  readonly osLoading = signal<boolean>(false);
  readonly alertasLoading = signal<boolean>(false);
  readonly riscosLoading = signal<boolean>(false);

  // Períodos formatados
  currentMonth = formatCurrentMonth(this.dateFormatter);
  currentWeek = formatCurrentWeek(this.dateFormatter);
  last30Days = formatLast30Days(this.dateFormatter);

  ngOnInit() {
    this.loadData();
  }

  ngAfterViewInit() {
    this.setupScrollAnimations();
  }

  setupScrollAnimations() {
    // Usar Intersection Observer para animações ao scrollar
    if (typeof window !== 'undefined' && 'IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
          }
        });
      }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
      });

      setTimeout(() => {
        const elements = this.elementRef.nativeElement.querySelectorAll('.scroll-reveal');
        elements.forEach((el: Element) => observer.observe(el));
      }, 100);
    }
  }

  scrollToPowerBI() {
    const powerbiSection = this.elementRef.nativeElement.querySelector('#powerbi-section');
    if (powerbiSection) {
      powerbiSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  loadData(showLoading: boolean = true) {
    const isFirstLoad = this.isFirstLoad();
    const isRefresh = !isFirstLoad && !showLoading;

    if (isRefresh) {
      this.refreshing.set(true);
    }

    // Carregar tudo em paralelo desde o início (não há dependências)
    let statsLoaded = false;
    let osLoaded = false;
    let alertasLoaded = false;
    let riscosLoaded = false;

    const checkComplete = () => {
      if (statsLoaded && osLoaded && alertasLoaded && riscosLoaded) {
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

    this.loadOs(isFirstLoad, () => {
      osLoaded = true;
      checkComplete();
    });

    this.loadAlertas(isFirstLoad, () => {
      alertasLoaded = true;
      checkComplete();
    });

    this.loadRiscos(isFirstLoad, () => {
      riscosLoaded = true;
      checkComplete();
    });
  }

  private loadStats(isFirstLoad: boolean, callback: () => void) {
    if (isFirstLoad) {
      this.statsLoading.set(true);
    }

    const startTime = Date.now();
    this.ordemService.getEstatisticasAuditor().subscribe({
      next: (stats: AuditorStats) => {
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

  private loadOs(isFirstLoad: boolean, callback: () => void) {
    if (isFirstLoad) {
      this.osLoading.set(true);
    }

    this.ordemService.listarOsConcluidasRecentes(5).subscribe({
      next: (ordens: CabecalhoOrdem[]) => {
        this.osConcluidasRecentes.set(ordens);
        if (isFirstLoad) {
          this.osLoading.set(false);
        }
        callback();
      },
      error: (err: unknown) => {
        console.error('Erro ao carregar OS concluídas:', err);
        if (isFirstLoad) {
          this.osLoading.set(false);
        }
        callback();
      }
    });
  }

  private loadAlertas(isFirstLoad: boolean, callback: () => void) {
    if (isFirstLoad) {
      this.alertasLoading.set(true);
    }

    this.ordemService.listarAlertasConformidade(10).subscribe({
      next: (alertas: AlertaConformidade[]) => {
        this.alertasConformidade.set(alertas);
        if (isFirstLoad) {
          this.alertasLoading.set(false);
        }
        callback();
      },
      error: (err: unknown) => {
        console.error('Erro ao carregar alertas:', err);
        if (isFirstLoad) {
          this.alertasLoading.set(false);
        }
        callback();
      }
    });
  }

  private loadRiscos(isFirstLoad: boolean, callback: () => void) {
    if (isFirstLoad) {
      this.riscosLoading.set(true);
    }

    this.ordemService.getRiscos().subscribe({
      next: (riscos: Riscos) => {
        this.riscos.set(riscos);
        if (isFirstLoad) {
          this.riscosLoading.set(false);
        }
        callback();
      },
      error: (err: unknown) => {
        console.error('Erro ao carregar riscos:', err);
        if (isFirstLoad) {
          this.riscosLoading.set(false);
        }
        callback();
      }
    });
  }

  getSeveridadeClass(severidade: string): string {
    if (severidade === 'CRITICO') return 'severidade-critico';
    if (severidade === 'ALTO') return 'severidade-alto';
    return 'severidade-medio';
  }

  getTipoIcon(tipo: string): string {
    if (tipo === 'TBO_EXPIRADO') return 'warning';
    if (tipo === 'OS_PENDENTE_CRITICA') return 'schedule';
    return 'info';
  }

  formatTaxaConclusao(): string {
    const stats = this.stats();
    if (!stats || !stats.taxa_conclusao) return '0%';
    return `${stats.taxa_conclusao.toFixed(1)}%`;
  }

  formatTempoMedio(): string {
    const stats = this.stats();
    if (!stats || !stats.tempo_medio_conclusao) return '0';
    return `${stats.tempo_medio_conclusao.toFixed(1)}`;
  }

  downloadPdf() {
    this.report.downloadPdf();
  }

  openOs(os: CabecalhoOrdem) {
    this.router.navigate(['/private/service-order'], {
      queryParams: { osId: os.id }
    });
  }

  openOsById(osId: number) {
    this.router.navigate(['/private/service-order'], {
      queryParams: { osId: osId }
    });
  }

  formatDate(date: Date | string | null | undefined): string {
    return this.dateFormatter.formatDate(date);
  }

  refreshData(): void {
    if (this.refreshing()) {
      return;
    }

    this.refreshing.set(true);
    
    // Combinar todas as requisições
    forkJoin({
      stats: this.ordemService.getEstatisticasAuditor(),
      os: this.ordemService.listarOsConcluidasRecentes(5),
      alertas: this.ordemService.listarAlertasConformidade(10),
      riscos: this.ordemService.getRiscos()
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
          this.osConcluidasRecentes.set(results.os);
          this.alertasConformidade.set(results.alertas);
          this.riscos.set(results.riscos);
          this.refreshing.set(false);
        },
        error: (err: unknown) => {
          console.error('Erro ao atualizar dados:', err);
          this.refreshing.set(false);
        }
      });
  }
}

