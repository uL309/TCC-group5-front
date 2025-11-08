import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { RouterModule } from '@angular/router';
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
export class HomeEngenheiroComponent implements OnInit {
  username: string = sessionStorage.getItem('username') || 'Usuário';
  private report = inject(ReportService);
  private ordemService = inject(CabecalhoOrdemService);
  private notificationService = inject(NotificationService);
  private dateFormatter = inject(DateFormatterService);

  // Signals para dados
  myTasks = signal<CabecalhoOrdem[]>([]);
  notifications = signal<Notification[]>([]);
  unreadCount = signal<number>(0);
  stats = signal<EngenheiroStats | null>(null);
  loading = signal<boolean>(true);

  ngOnInit() {
    this.loadData();
    this.loadNotifications();
  }

  loadData() {
    this.loading.set(true);
    
    // Carregar OS do engenheiro e estatísticas em paralelo
    this.ordemService.listarPorEngenheiro().subscribe({
      next: (ordens: CabecalhoOrdem[]) => {
        // Filtrar apenas OS em andamento para "Minhas Tarefas"
        const emAndamento = ordens.filter(os => os.status_descricao === 'Andamento');
        this.myTasks.set(emAndamento.slice(0, 5));
        this.loading.set(false);
      },
      error: (err: unknown) => {
        console.error('Erro ao carregar OS:', err);
        this.loading.set(false);
      }
    });

    this.ordemService.getEstatisticasEngenheiro().subscribe({
      next: (stats: EngenheiroStats) => {
        this.stats.set(stats);
      },
      error: (err: unknown) => {
        console.error('Erro ao carregar estatísticas:', err);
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
    if (!hours) return '0h';
    const h = Math.floor(hours);
    const m = Math.round((hours - h) * 60);
    if (m === 0) return `${h}h`;
    return `${h}h ${m}m`;
  }

  formatDate(date: Date | string | null | undefined): string {
    return this.dateFormatter.formatDate(date);
  }
}

