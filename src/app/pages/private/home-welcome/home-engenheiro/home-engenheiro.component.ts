import { CommonModule } from '@angular/common';
import { Component, OnInit, AfterViewInit, inject, signal, ElementRef } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { Router, RouterModule } from '@angular/router';
import { ReportService } from 'src/app/core/services/report.service';
import { CabecalhoOrdemService } from 'src/app/core/services/cabecalho-ordem.service';
import { DateFormatterService } from 'src/app/core/services/date-formatter.service';
import { CabecalhoOrdem } from 'src/app/interfaces/cabecalho-ordem';
import { MetricCardComponent } from 'src/app/shared/components/metric-card/metric-card.component';
import { MetricCardSkeletonComponent } from 'src/app/shared/components/metric-card-skeleton/metric-card-skeleton.component';
import { TaskListComponent } from 'src/app/shared/components/task-list/task-list.component';
import { TaskListSkeletonComponent } from 'src/app/shared/components/task-list-skeleton/task-list-skeleton.component';
import { ActionButtonComponent } from 'src/app/shared/components/action-button/action-button.component';
import { formatTime } from 'src/app/shared/utils/time-formatter.util';
import { formatCurrentMonth, formatCurrentWeek } from 'src/app/shared/utils/period-formatter.util';
import { ToastService } from 'src/app/core/services/toast.service';
import { forkJoin } from 'rxjs';

interface EngenheiroStats {
  total_os: number;
  os_em_andamento: number;
  os_pendentes: number;
  os_concluidas: number;
  tempo_total_trabalhado: number;
  tempo_total_esta_semana: number;
  os_completadas_este_mes: number;
}

@Component({
  selector: 'app-home-engenheiro',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    RouterModule,
    MetricCardComponent,
    MetricCardSkeletonComponent,
    TaskListComponent,
    TaskListSkeletonComponent,
    ActionButtonComponent
  ],
  templateUrl: './home-engenheiro.component.html',
  styleUrl: './home-engenheiro.component.scss',
})
export class HomeEngenheiroComponent implements OnInit, AfterViewInit {
  private report = inject(ReportService);
  private ordemService = inject(CabecalhoOrdemService);
  private router = inject(Router);
  private elementRef = inject(ElementRef);
  private dateFormatter = inject(DateFormatterService);
  private toast = inject(ToastService);

  // Períodos formatados
  currentMonth = formatCurrentMonth(this.dateFormatter);
  currentWeek = formatCurrentWeek(this.dateFormatter);

  // Signals para dados
  myTasks = signal<CabecalhoOrdem[]>([]);
  stats = signal<EngenheiroStats | null>(null);
  refreshing = signal<boolean>(false);
  readonly isFirstLoad = signal<boolean>(true);
  readonly statsLoading = signal<boolean>(false);
  readonly tasksLoading = signal<boolean>(false);

  ngOnInit() {
    this.loadData();
  }

  ngAfterViewInit() {
    this.setupScrollAnimations();
  }

  setupScrollAnimations() {
    // Usar Intersection Observer para animações ao scrollar
    // Observa elementos com classe scroll-reveal (incluindo componentes filhos)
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

      // Observar elementos scroll-reveal após um pequeno delay para garantir que os componentes filhos foram renderizados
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
    let tasksLoaded = false;
    let statsLoaded = false;

    const checkComplete = () => {
      if (tasksLoaded && statsLoaded) {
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

    // Carregar stats
    this.loadStats(isFirstLoad, () => {
      statsLoaded = true;
      checkComplete();
    });

    // Carregar tasks em paralelo
    this.loadTasks(isFirstLoad, () => {
      tasksLoaded = true;
      checkComplete();
    });
  }

  private loadStats(isFirstLoad: boolean, callback: () => void) {
    if (isFirstLoad) {
      this.statsLoading.set(true);
    }

    const startTime = Date.now();
    this.ordemService.getEstatisticasEngenheiro().subscribe({
      next: (stats: EngenheiroStats) => {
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

  private loadTasks(isFirstLoad: boolean, callback: () => void) {
    if (isFirstLoad) {
      this.tasksLoading.set(true);
    }

    this.ordemService.listarPorEngenheiro().subscribe({
      next: (ordens: CabecalhoOrdem[]) => {
        // Filtrar apenas OS em andamento para "Minhas Tarefas"
        const emAndamento = ordens.filter(os => os.status_descricao === 'Andamento');
        this.myTasks.set(emAndamento.slice(0, 3));
        if (isFirstLoad) {
          this.tasksLoading.set(false);
        }
        callback();
      },
      error: (err: unknown) => {
        console.error('Erro ao carregar OS:', err);
        if (isFirstLoad) {
          this.tasksLoading.set(false);
        }
        callback();
      }
    });
  }

  downloadPdf() {
    this.report.downloadPdf();
  }

  formatTime = formatTime; // Expor a função utilitária para o template

  openOs(os: CabecalhoOrdem) {
    this.router.navigate(['/private/service-order'], {
      queryParams: { osId: os.id }
    });
  }

  openCreatePeca() {
    this.router.navigate(['/private/peca'], {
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
      stats: this.ordemService.getEstatisticasEngenheiro(),
      tasks: this.ordemService.listarPorEngenheiro()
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
          // Filtrar apenas OS em andamento para "Minhas Tarefas"
          const emAndamento = results.tasks.filter((os: CabecalhoOrdem) => os.status_descricao === 'Andamento');
          this.myTasks.set(emAndamento.slice(0, 3));
          this.refreshing.set(false);
        },
        error: (err: unknown) => {
          console.error('Erro ao atualizar dados:', err);
          this.refreshing.set(false);
        }
      });
  }
}

