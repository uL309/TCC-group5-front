import { CommonModule } from '@angular/common';
import { Component, OnInit, AfterViewInit, inject, signal, ElementRef } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { Router, RouterModule } from '@angular/router';
import { ReportService } from 'src/app/core/services/report.service';
import { CabecalhoOrdemService } from 'src/app/core/services/cabecalho-ordem.service';
import { DateFormatterService } from 'src/app/core/services/date-formatter.service';
import { CabecalhoOrdem } from 'src/app/interfaces/cabecalho-ordem';
import { MotorAlerta } from 'src/app/interfaces/motor-alerta';
import { MetricCardComponent } from 'src/app/shared/components/metric-card/metric-card.component';
import { MetricCardSkeletonComponent } from 'src/app/shared/components/metric-card-skeleton/metric-card-skeleton.component';
import { TaskListComponent } from 'src/app/shared/components/task-list/task-list.component';
import { TaskListSkeletonComponent } from 'src/app/shared/components/task-list-skeleton/task-list-skeleton.component';
import { ActionButtonComponent } from 'src/app/shared/components/action-button/action-button.component';
import { SkeletonComponent } from 'src/app/shared/components/skeleton/skeleton.component';
import { formatCurrentMonth } from 'src/app/shared/utils/period-formatter.util';
import { ToastService } from 'src/app/core/services/toast.service';
import { forkJoin } from 'rxjs';

interface SupervisorStats {
  total_motores: number;
  motores_tbo_proximo: number;
  motores_tbo_expirado: number;
  os_pendentes: number;
  os_em_andamento: number;
  os_concluidas_mes: number;
  total_fornecedores: number;
}

@Component({
  selector: 'app-home-supervisor',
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
  templateUrl: './home-supervisor.component.html',
  styleUrl: './home-supervisor.component.scss',
})
export class HomeSupervisorComponent implements OnInit, AfterViewInit {
  private report = inject(ReportService);
  private ordemService = inject(CabecalhoOrdemService);
  private router = inject(Router);
  private elementRef = inject(ElementRef);
  private dateFormatter = inject(DateFormatterService);
  private toast = inject(ToastService);

  // Períodos formatados
  currentMonth = formatCurrentMonth(this.dateFormatter);

  // Signals para dados
  motoresAlerta = signal<MotorAlerta[]>([]);
  osPendentes = signal<CabecalhoOrdem[]>([]);
  stats = signal<SupervisorStats | null>(null);
  refreshing = signal<boolean>(false);
  readonly isFirstLoad = signal<boolean>(true);
  readonly statsLoading = signal<boolean>(false);
  readonly motoresLoading = signal<boolean>(false);
  readonly osLoading = signal<boolean>(false);

  ngOnInit() {
    this.loadData();
  }

  ngAfterViewInit() {
    this.setupScrollAnimations();
  }

  setupScrollAnimations() {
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
    let motoresLoaded = false;
    let osLoaded = false;

    const checkComplete = () => {
      if (statsLoaded && motoresLoaded && osLoaded) {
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

    this.loadMotores(isFirstLoad, () => {
      motoresLoaded = true;
      checkComplete();
    });

    this.loadOs(isFirstLoad, () => {
      osLoaded = true;
      checkComplete();
    });
  }

  private loadStats(isFirstLoad: boolean, callback: () => void) {
    if (isFirstLoad) {
      this.statsLoading.set(true);
    }

    const startTime = Date.now();
    this.ordemService.getEstatisticasSupervisor().subscribe({
      next: (stats: SupervisorStats) => {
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

  private loadMotores(isFirstLoad: boolean, callback: () => void) {
    if (isFirstLoad) {
      this.motoresLoading.set(true);
    }

    this.ordemService.listarMotoresAlerta(5).subscribe({
      next: (motores: MotorAlerta[]) => {
        this.motoresAlerta.set(motores);
        if (isFirstLoad) {
          this.motoresLoading.set(false);
        }
        callback();
      },
      error: (err: unknown) => {
        console.error('Erro ao carregar motores em alerta:', err);
        if (isFirstLoad) {
          this.motoresLoading.set(false);
        }
        callback();
      }
    });
  }

  private loadOs(isFirstLoad: boolean, callback: () => void) {
    if (isFirstLoad) {
      this.osLoading.set(true);
    }

    this.ordemService.listarOsPendentes(5).subscribe({
      next: (ordens: CabecalhoOrdem[]) => {
        this.osPendentes.set(ordens);
        if (isFirstLoad) {
          this.osLoading.set(false);
        }
        callback();
      },
      error: (err: unknown) => {
        console.error('Erro ao carregar OS pendentes:', err);
        if (isFirstLoad) {
          this.osLoading.set(false);
        }
        callback();
      }
    });
  }

  downloadPdf() {
    this.report.downloadPdf();
  }

  openOs(os: CabecalhoOrdem) {
    this.router.navigate(['/private/service-order'], {
      queryParams: { osId: os.id }
    });
  }

  openMotor(motor: MotorAlerta) {
    this.router.navigate(['/private/motor'], {
      queryParams: { motorId: motor.id }
    });
  }

  openCreateOs() {
    this.router.navigate(['/private/service-order'], {
      queryParams: { openModal: 'create' }
    });
  }

  refreshData(): void {
    if (this.refreshing()) {
      return;
    }

    this.refreshing.set(true);
    
    // Combinar todas as requisições
    forkJoin({
      stats: this.ordemService.getEstatisticasSupervisor(),
      motores: this.ordemService.listarMotoresAlerta(5),
      os: this.ordemService.listarOsPendentes(5)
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
          this.motoresAlerta.set(results.motores);
          this.osPendentes.set(results.os);
          this.refreshing.set(false);
        },
        error: (err: unknown) => {
          console.error('Erro ao atualizar dados:', err);
          this.refreshing.set(false);
        }
      });
  }

  getStatusAlertaClass(status: string): string {
    if (status === 'EXPIRADO') return 'status-expirado';
    if (status === 'PROXIMO') return 'status-proximo';
    return 'status-ok';
  }

  getTotalMotoresAlerta(): number {
    const stats = this.stats();
    if (!stats) return 0;
    return stats.motores_tbo_proximo + stats.motores_tbo_expirado;
  }
}

