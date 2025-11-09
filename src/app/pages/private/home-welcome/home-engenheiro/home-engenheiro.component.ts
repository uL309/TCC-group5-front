import { CommonModule } from '@angular/common';
import { Component, OnInit, AfterViewInit, inject, signal, ElementRef } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { Router, RouterModule } from '@angular/router';
import { ReportService } from 'src/app/core/services/report.service';
import { CabecalhoOrdemService } from 'src/app/core/services/cabecalho-ordem.service';
import { DateFormatterService } from 'src/app/core/services/date-formatter.service';
import { CabecalhoOrdem } from 'src/app/interfaces/cabecalho-ordem';
import { MetricCardComponent } from 'src/app/shared/components/metric-card/metric-card.component';
import { TaskListComponent } from 'src/app/shared/components/task-list/task-list.component';
import { ActionButtonComponent } from 'src/app/shared/components/action-button/action-button.component';
import { formatTime } from 'src/app/shared/utils/time-formatter.util';
import { formatCurrentMonth, formatCurrentWeek } from 'src/app/shared/utils/period-formatter.util';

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
    TaskListComponent,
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

  // Períodos formatados
  currentMonth = formatCurrentMonth(this.dateFormatter);
  currentWeek = formatCurrentWeek(this.dateFormatter);

  // Signals para dados
  myTasks = signal<CabecalhoOrdem[]>([]);
  stats = signal<EngenheiroStats | null>(null);
  loading = signal<boolean>(true);
  refreshing = signal<boolean>(false);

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
    if (showLoading) {
      this.loading.set(true);
    }
    
    let tasksLoaded = false;
    let statsLoaded = false;
    
    const checkComplete = () => {
      if (tasksLoaded && statsLoaded && showLoading) {
        this.loading.set(false);
      }
    };
    
    // Carregar OS do engenheiro e estatísticas em paralelo
    this.ordemService.listarPorEngenheiro().subscribe({
      next: (ordens: CabecalhoOrdem[]) => {
        // Filtrar apenas OS em andamento para "Minhas Tarefas"
        const emAndamento = ordens.filter(os => os.status_descricao === 'Andamento');
        this.myTasks.set(emAndamento.slice(0, 3));
        tasksLoaded = true;
        checkComplete();
      },
      error: (err: unknown) => {
        console.error('Erro ao carregar OS:', err);
        tasksLoaded = true;
        if (showLoading) {
          this.loading.set(false);
        }
      }
    });

    this.ordemService.getEstatisticasEngenheiro().subscribe({
      next: (stats: EngenheiroStats) => {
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

  refreshData() {
    if (this.refreshing()) {
      return; // Evitar múltiplos cliques
    }

    this.refreshing.set(true);
    
    // Recarregar dados sem mostrar o loading geral
    this.loadData(false);
    
    // Resetar o estado de refreshing após um delay
    // para garantir que a animação seja visível e os dados sejam carregados
    setTimeout(() => {
      this.refreshing.set(false);
    }, 800);
  }
}

