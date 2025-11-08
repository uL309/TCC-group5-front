import { CommonModule } from '@angular/common';
import { Component, OnInit, AfterViewInit, inject, signal, ElementRef } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { Router, RouterModule } from '@angular/router';
import { ReportService } from 'src/app/core/services/report.service';
import { CabecalhoOrdemService } from 'src/app/core/services/cabecalho-ordem.service';
import { NotificationService } from 'src/app/core/services/notification.service';
import { CabecalhoOrdem } from 'src/app/interfaces/cabecalho-ordem';
import { DateFormatterService } from 'src/app/core/services/date-formatter.service';

interface EngenheiroStats {
  total_os: number;
  os_em_andamento: number;
  os_pendentes: number;
  os_concluidas: number;
  tempo_total_trabalhado: number;
  tempo_total_esta_semana: number;
  os_completadas_este_mes: number;
}

interface Notification {
  id: number;
  type: string;
  message: string;
  [key: string]: any;
}

interface NotificationResponse {
  content?: Notification[];
  [key: string]: any;
}

@Component({
  selector: 'app-home-engenheiro',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    RouterModule
  ],
  templateUrl: './home-engenheiro.component.html',
  styleUrl: './home-engenheiro.component.scss',
})
export class HomeEngenheiroComponent implements OnInit, AfterViewInit {
  username: string = sessionStorage.getItem('username') || 'Usuário';
  private report = inject(ReportService);
  private ordemService = inject(CabecalhoOrdemService);
  private notificationService = inject(NotificationService);
  private dateFormatter = inject(DateFormatterService);
  private router = inject(Router);
  private elementRef = inject(ElementRef);

  // Signals para dados
  myTasks = signal<CabecalhoOrdem[]>([]);
  notifications = signal<Notification[]>([]);
  unreadCount = signal<number>(0);
  stats = signal<EngenheiroStats | null>(null);
  loading = signal<boolean>(true);
  refreshing = signal<boolean>(false);

  ngOnInit() {
    this.loadData();
    this.loadNotifications();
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

      const elements = this.elementRef.nativeElement.querySelectorAll('.scroll-reveal');
      elements.forEach((el: Element) => observer.observe(el));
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

  loadNotifications() {
    this.notificationService.getUnreadCount().subscribe({
      next: (count: number) => {
        this.unreadCount.set(count);
      },
      error: (err: unknown) => {
        console.error('Erro ao carregar contagem de notificações:', err);
      }
    });

    this.notificationService.getNotifications(0, 5).subscribe({
      next: (data: NotificationResponse) => {
        if (data.content && Array.isArray(data.content)) {
          this.notifications.set(data.content);
        }
      },
      error: (err: unknown) => {
        console.error('Erro ao carregar notificações:', err);
      }
    });
  }

  downloadPdf() {
    this.report.downloadPdf();
  }

  markNotificationAsRead(id: number) {
    this.notificationService.markAsRead(id).subscribe({
      next: () => {
        this.loadNotifications();
      },
      error: (err: unknown) => {
        console.error('Erro ao marcar notificação como lida:', err);
      }
    });
  }

  getNotificationIcon(type: string): string {
    const iconMap: { [key: string]: string } = {
      'OS_PENDING': 'assignment',
      'MOTOR_TBO_EXPIRED': 'warning',
      'DOCUMENT_UPLOADED': 'upload_file',
      'OS_STATUS_CHANGED': 'update'
    };
    return iconMap[type] || 'notifications';
  }

  formatTime(hours: number): string {
    if (!hours || hours === 0) return '0h';
    const h = Math.floor(hours);
    const m = Math.round((hours - h) * 60);
    if (m === 0) return `${h}h`;
    return `${h}h ${m}m`;
  }

  formatDate(date: Date | string | null | undefined): string {
    return this.dateFormatter.formatDate(date);
  }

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
    this.loadNotifications();
    
    // Resetar o estado de refreshing após um delay
    // para garantir que a animação seja visível e os dados sejam carregados
    setTimeout(() => {
      this.refreshing.set(false);
    }, 800);
  }
}

