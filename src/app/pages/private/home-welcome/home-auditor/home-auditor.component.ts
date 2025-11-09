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
import { TaskListComponent } from 'src/app/shared/components/task-list/task-list.component';
import { ActionButtonComponent } from 'src/app/shared/components/action-button/action-button.component';
import { formatCurrentMonth, formatCurrentWeek, formatLast30Days } from 'src/app/shared/utils/period-formatter.util';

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
    TaskListComponent,
    ActionButtonComponent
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

  // Signals para dados
  osConcluidasRecentes = signal<CabecalhoOrdem[]>([]);
  stats = signal<AuditorStats | null>(null);
  alertasConformidade = signal<AlertaConformidade[]>([]);
  riscos = signal<Riscos | null>(null);
  loading = signal<boolean>(true);
  refreshing = signal<boolean>(false);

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
    if (showLoading) {
      this.loading.set(true);
    }
    
    let osLoaded = false;
    let statsLoaded = false;
    let alertasLoaded = false;
    let riscosLoaded = false;
    
    const checkComplete = () => {
      if (osLoaded && statsLoaded && alertasLoaded && riscosLoaded && showLoading) {
        this.loading.set(false);
      }
    };
    
    // Carregar dados em paralelo
    this.ordemService.listarOsConcluidasRecentes(5).subscribe({
      next: (ordens: CabecalhoOrdem[]) => {
        this.osConcluidasRecentes.set(ordens);
        osLoaded = true;
        checkComplete();
      },
      error: (err: unknown) => {
        console.error('Erro ao carregar OS concluídas:', err);
        osLoaded = true;
        if (showLoading) {
          this.loading.set(false);
        }
      }
    });

    this.ordemService.getEstatisticasAuditor().subscribe({
      next: (stats: AuditorStats) => {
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

    this.ordemService.listarAlertasConformidade(10).subscribe({
      next: (alertas: AlertaConformidade[]) => {
        this.alertasConformidade.set(alertas);
        alertasLoaded = true;
        checkComplete();
      },
      error: (err: unknown) => {
        console.error('Erro ao carregar alertas:', err);
        alertasLoaded = true;
        checkComplete();
      }
    });

    this.ordemService.getRiscos().subscribe({
      next: (riscos: Riscos) => {
        this.riscos.set(riscos);
        riscosLoaded = true;
        checkComplete();
      },
      error: (err: unknown) => {
        console.error('Erro ao carregar riscos:', err);
        riscosLoaded = true;
        checkComplete();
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

  refreshData() {
    if (this.refreshing()) {
      return; // Evitar múltiplos cliques
    }

    this.refreshing.set(true);
    
    // Recarregar dados sem mostrar o loading geral
    this.loadData(false);
    
    // Resetar o estado de refreshing após um delay
    setTimeout(() => {
      this.refreshing.set(false);
    }, 800);
  }
}

