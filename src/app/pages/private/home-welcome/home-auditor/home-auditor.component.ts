import { CommonModule } from '@angular/common';
import { Component, OnInit, AfterViewInit, inject, signal, ElementRef } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { Router, RouterModule } from '@angular/router';
import { ReportService } from 'src/app/core/services/report.service';
import { CabecalhoOrdemService } from 'src/app/core/services/cabecalho-ordem.service';
import { CabecalhoOrdem } from 'src/app/interfaces/cabecalho-ordem';
import { MetricCardComponent } from 'src/app/shared/components/metric-card/metric-card.component';
import { TaskListComponent } from 'src/app/shared/components/task-list/task-list.component';
import { ActionButtonComponent } from 'src/app/shared/components/action-button/action-button.component';

interface AuditorStats {
  total_os: number;
  os_concluidas: number;
  os_em_andamento: number;
  os_pendentes: number;
  os_concluidas_este_mes: number;
  os_concluidas_esta_semana: number;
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

  // Signals para dados
  osConcluidasRecentes = signal<CabecalhoOrdem[]>([]);
  stats = signal<AuditorStats | null>(null);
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
    
    const checkComplete = () => {
      if (osLoaded && statsLoaded && showLoading) {
        this.loading.set(false);
      }
    };
    
    // Carregar OS concluídas recentes e estatísticas em paralelo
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
  }

  downloadPdf() {
    this.report.downloadPdf();
  }

  openOs(os: CabecalhoOrdem) {
    this.router.navigate(['/private/service-order'], {
      queryParams: { osId: os.id }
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
    setTimeout(() => {
      this.refreshing.set(false);
    }, 800);
  }
}

