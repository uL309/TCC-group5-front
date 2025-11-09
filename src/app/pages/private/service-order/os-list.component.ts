import { CabecalhoOrdem } from './../../../interfaces/cabecalho-ordem';
import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { trigger, transition, style, animate } from '@angular/animations';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDividerModule } from '@angular/material/divider';
import { CommonModule, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { RegistryOsDialogComponent } from './registry-os-dialog/registry-os-dialog.component';
import { MatDialog } from '@angular/material/dialog';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { UserRole } from '../../../core/models/user-role.enum';
import { AuthService } from '../../../core/services/auth.service';
import { CabecalhoOrdemService } from 'src/app/core/services/cabecalho-ordem.service';
import { ToastrService } from 'ngx-toastr';
import { DateFormatterService } from '../../../core/services/date-formatter.service';
import { CurrencyFormatterService } from '../../../core/services/currency-formatter.service';

@Component({
  selector: 'app-os-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    TranslateModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatDividerModule,
    MatButtonToggleModule,
    MatMenuModule,
    MatTooltipModule,
  ],
  templateUrl: './os-list.component.html',
  styleUrls: ['./os-list.component.scss'],
  providers: [DecimalPipe],
  animations: [
    trigger('listAnimation', [
      transition('* <=> *', [
        style({ opacity: 0, transform: 'translateY(-10px)' }),
        animate(
          '400ms ease-out',
          style({ opacity: 1, transform: 'translateY(0)' })
        ),
      ]),
    ]),
  ],
})
export class OsListComponent implements OnInit {
  private cabecalhoOrdemService = inject(CabecalhoOrdemService);
  translate = inject(TranslateService);
  private toast = inject(ToastrService);
  private dialog = inject(MatDialog);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  readonly osList = signal<CabecalhoOrdem[]>([]);
  readonly today = signal<Date>(new Date());
  private auth = inject(AuthService);
  private dateFormatter = inject(DateFormatterService);
  private currencyFormatter = inject(CurrencyFormatterService);
  public UserRole = UserRole;
  readonly role: UserRole = this.auth.role();

  // filtros
  readonly filterText = signal<string>('');
  readonly selectedStatus = signal<'All' | CabecalhoOrdem['status_descricao']>(
    'All'
  );
  readonly statuses: ('All' | CabecalhoOrdem['status_descricao'])[] = [
    'All',
    'Pendente',
    'Andamento',
    'Concluída',
  ];

  // Lista filtrada: busca em id, descrição, motor, solicitante, engenheiro, e peças (nome)
  readonly filteredList = computed(() => {
    const term = this.filterText().toLowerCase();
    return this.osList()
      .filter(
        (os) =>
          this.selectedStatus() === 'All' ||
          os.status_descricao === this.selectedStatus()
      )
      .filter((os) => {
        if (!term) return true;
        const formatDate = (date: any) => {
          return this.dateFormatter.formatDate(date);
        };
        return [
          os?.id?.toString() || '',
          "#" + os?.id?.toString() || '',
          "OS #" + os?.id?.toString() || '',
          os.descricao || '',
          os.motor_nome || '',
          os.supervisor || '',
          os.cliente_nome || '',
          os.engenheiro_atuante_nome || '',
          formatDate(os.data_abertura),
          formatDate(os.data_fechamento),
        ].some((field) => field.toLowerCase().includes(term));
      });
  });

  ngOnInit() {
    this.listar();
    setInterval(() => {
      this.today.set(new Date());
    }, 1000);

    // Verificar query parameters para abrir OS diretamente ou criar nova
    this.route.queryParams.subscribe((params: { [key: string]: string }) => {
      if (params['osId']) {
        const osId = Number(params['osId']);
        // Limpar query params
        this.router.navigate([], {
          relativeTo: this.route,
          queryParams: {},
          replaceUrl: true
        });
        // Buscar OS e abrir modal
        this.cabecalhoOrdemService.buscarPorId(osId).subscribe({
          next: (os: CabecalhoOrdem) => {
            setTimeout(() => {
              this.openRegistryOsDialog(os);
            }, 300); // Pequeno delay para garantir que a página carregou
          },
          error: (err: unknown) => {
            console.error('Erro ao buscar OS:', err);
            this.toast.error('Erro ao carregar OS');
          }
        });
      } else if (params['openModal'] === 'create') {
        // Limpar query params
        this.router.navigate([], {
          relativeTo: this.route,
          queryParams: {},
          replaceUrl: true
        });
        // Abrir modal de criação
        setTimeout(() => {
          this.openRegistryOsDialog();
        }, 300); // Pequeno delay para garantir que a página carregou
      }
    });
  }

  listar() {
    this.cabecalhoOrdemService.listar().subscribe({
      next: (ordens) => this.osList.set(ordens),
      error: (err) => console.error(err),
    });
  }

  onSearch(text: string) {
    this.filterText.set(text);
  }
  onStatusFilter(status: 'All' | CabecalhoOrdem['status_descricao']) {
    this.selectedStatus.set(status);
  }

  createOs() {
    this.openRegistryOsDialog();
  }

  viewOs(os: CabecalhoOrdem) {
    const CabecalhoOrdem: CabecalhoOrdem = {
      ...os,
    };
    this.openRegistryOsDialog(CabecalhoOrdem);
  }

  openRegistryOsDialog(os?: CabecalhoOrdem) {
    const dialogRef = this.dialog.open(RegistryOsDialogComponent, {
      width: '100%',
      maxWidth: '700px',
      data: { os },
    });
    dialogRef.afterClosed().subscribe((result?: CabecalhoOrdem) => {
      if (!result) return;
      setTimeout(() => {
        this.listar();
      }, 100);
    });
  }

  trackByOsId(_: number, os: CabecalhoOrdem) {
    return os.id;
  }

  changeStatus(os: CabecalhoOrdem, status: CabecalhoOrdem['status']) {
    this.cabecalhoOrdemService
      .atualizarStatus(Number(os.id), status)
      .subscribe({
        next: () => {
          setTimeout(() => {
            this.listar();
          }, 100);
          this.toast.success(this.translate.instant('success.generic'));
        },
        error: (err: { error: any }) => {
          const message = err?.error || this.translate.instant('error.unexpected');
          this.toast.error(message);
        },
      });
  }
  
  /**
   * Faz download do PDF da ordem de serviço
   * @param os Ordem de serviço para download do PDF
   */
  downloadPdf(os: any): void {
    if (!os || !os.id) {
      this.toast.error(this.translate.instant('error.generic'));
      return;
    }
    
    try {
      this.cabecalhoOrdemService.downloadOrdemServicoPdf(os.id);
      this.toast.info(this.translate.instant('orderList.pdfDownloadStarted'));
    } catch (error) {
      console.error('Erro ao fazer download do PDF:', error);
      this.toast.error(this.translate.instant('error.download'));
    }
  }

  formatDate(date: Date | string | null | undefined): string {
    return this.dateFormatter.formatDate(date);
  }

  formatLongDate(date: Date | string | null | undefined): string {
    return this.dateFormatter.formatDate(date, {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  }

  formatCurrency(value: number | string | null | undefined): string {
    return this.currencyFormatter.formatCurrency(value);
  }

  getCurrencySymbol(): string {
    return this.currencyFormatter.getSymbol();
  }
}
