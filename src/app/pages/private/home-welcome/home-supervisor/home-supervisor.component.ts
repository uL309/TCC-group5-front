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
import { TaskListComponent } from 'src/app/shared/components/task-list/task-list.component';
import { ActionButtonComponent } from 'src/app/shared/components/action-button/action-button.component';
import { formatCurrentMonth } from 'src/app/shared/utils/period-formatter.util';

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
    TaskListComponent,
    ActionButtonComponent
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

  // Períodos formatados
  currentMonth = formatCurrentMonth(this.dateFormatter);

  // Signals para dados
  motoresAlerta = signal<MotorAlerta[]>([]);
  osPendentes = signal<CabecalhoOrdem[]>([]);
  stats = signal<SupervisorStats | null>(null);
  loading = signal<boolean>(true);
  refreshing = signal<boolean>(false);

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
    if (showLoading) {
      this.loading.set(true);
    }
    
    let motoresLoaded = false;
    let osLoaded = false;
    let statsLoaded = false;
    
    const checkComplete = () => {
      if (motoresLoaded && osLoaded && statsLoaded && showLoading) {
        this.loading.set(false);
      }
    };
    
    // Carregar dados em paralelo
    this.ordemService.listarMotoresAlerta(5).subscribe({
      next: (motores: MotorAlerta[]) => {
        this.motoresAlerta.set(motores);
        motoresLoaded = true;
        checkComplete();
      },
      error: (err: unknown) => {
        console.error('Erro ao carregar motores em alerta:', err);
        motoresLoaded = true;
        if (showLoading) {
          this.loading.set(false);
        }
      }
    });

    this.ordemService.listarOsPendentes(5).subscribe({
      next: (ordens: CabecalhoOrdem[]) => {
        this.osPendentes.set(ordens);
        osLoaded = true;
        checkComplete();
      },
      error: (err: unknown) => {
        console.error('Erro ao carregar OS pendentes:', err);
        osLoaded = true;
        checkComplete();
      }
    });

    this.ordemService.getEstatisticasSupervisor().subscribe({
      next: (stats: SupervisorStats) => {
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

