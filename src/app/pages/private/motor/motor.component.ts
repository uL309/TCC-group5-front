import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, ViewChild, AfterViewInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatTooltipModule } from '@angular/material/tooltip';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ToastService } from '../../../core/services/toast.service';
import { MotorService } from 'src/app/core/services/motor.service';
import { Motor } from 'src/app/interfaces/motor';
import { DataSectionComponent } from 'src/app/shared/data-section/data-section.component';
import { RegistryMotorDialogComponent } from './registry-motor-dialog/registry-motor-dialog-component';
import { SummaryCardComponent } from 'src/app/shared/summary-card/summary-card.component';
import { FilterModel } from 'src/app/shared/filter-panel/filter-panel.component';
import { PageTemplateComponent } from 'src/app/shared/page-template/page-template.component';
import { DateFormatterService } from '../../../core/services/date-formatter.service';
import { FilterDialogComponent, FilterDialogData } from 'src/app/shared/filter-dialog/filter-dialog.component';
import { TableSkeletonComponent } from 'src/app/shared/components/table-skeleton/table-skeleton.component';
import { SummaryCardSkeletonComponent } from 'src/app/shared/components/summary-card-skeleton/summary-card-skeleton.component';
import { MatPaginatorIntl } from '@angular/material/paginator';
import { CustomMatPaginatorIntl } from '../../../core/providers/custom-paginator-intl.provider';

@Component({
  selector: 'app-motor',
  templateUrl: './motor.component.html',
  styleUrls: ['./motor.component.scss'],
  standalone: true,
  providers: [
    {
      provide: MatPaginatorIntl,
      useFactory: (translateService: TranslateService) => {
        const intl = new CustomMatPaginatorIntl();
        intl.setTranslateService(translateService);
        return intl;
      },
      deps: [TranslateService]
    }
  ],
  imports: [
    CommonModule,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatTableModule,
    TranslateModule,
    DataSectionComponent,
    SummaryCardComponent,
    MatPaginatorModule,
    PageTemplateComponent,
    MatTooltipModule,
    TableSkeletonComponent,
    SummaryCardSkeletonComponent
  ],
})
export class MotorComponent implements OnInit, AfterViewInit {
  searchValue = '';
  displayedColumns: string[] = [
    'marca',
    'modelo',
    'serie_motor',
    'cliente',
    'data_cadastro',
    'horas_operacao',
    'status',
    'acoes',
  ];
  dataSource = new MatTableDataSource<Motor>([]);
  allData: Motor[] = [];
  // summary properties used by template (avoid arrow functions in templates)
  totalCount = 0;
  activeCount = 0;
  inactiveCount = 0;
  totalHours = 0;
  columnLabels: { [key: string]: string } = {};

  // Loading states
  readonly isFirstLoad = signal<boolean>(true);
  readonly loading = signal<boolean>(false);

  @ViewChild(MatPaginator) paginator: MatPaginator | null = null;

  pageSizeOptions = [5, 10, 20, 50];
  pageSize = 5;
  pageIndex = 0;
  displayedColumnsMaster = [...this.displayedColumns];
  selectedColumns = new Set(this.displayedColumns);
  dateFrom?: Date | null = null;
  dateTo?: Date | null = null;
  statusFilter: 'all' | 'active' | 'inactive' = 'all';

  private dialog = inject(MatDialog);
  private translate = inject(TranslateService);
  private motorService = inject(MotorService);
  private toast = inject(ToastService);
  private dateFormatter = inject(DateFormatterService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  ngOnInit(): void {
    this.listar();
    this.dataSource.filterPredicate = (data: Motor, filter: string) => {
      const ft = filter.trim().toLowerCase();
      const ativoText = this.translate
        .instant('motor.status.active')
        .toLowerCase();
      const inativoText = this.translate
        .instant('motor.status.inactive')
        .toLowerCase();
      if (ft === ativoText) return data.status === true;
      if (ft === inativoText) return data.status === false;
      return this.displayedColumns.some((col) => {
        if (col === 'status') return false;
        const cell = (data as any)[col];
        return cell != null && cell.toString().toLowerCase().includes(ft);
      });
    };
    // prepare translated column labels
    this.columnLabels = {
      marca: 'motor.marca.label',
      modelo: 'motor.modelo.label',
      serie_motor: 'motor.serie.label',
      data_cadastro: 'motor.dataCadastro.label',
      horas_operacao: 'motor.horasOperacao.label',
      status: 'motor.status.label',
      acoes: 'user.action'
    };

    // Verificar query parameters para abrir motor diretamente
    this.route.queryParams.subscribe((params: { [key: string]: string }) => {
      if (params['motorId']) {
        const motorId = Number(params['motorId']);
        // Limpar query params
        this.router.navigate([], {
          relativeTo: this.route,
          queryParams: {},
          replaceUrl: true
        });
        // Buscar motor e abrir modal
        this.motorService.buscarPorId(motorId.toString()).subscribe({
          next: (motor: Motor) => {
            setTimeout(() => {
              this.openEditMotorDialog(motor);
            }, 300); // Pequeno delay para garantir que a página carregou
          },
          error: (err: unknown) => {
            console.error('Erro ao buscar motor:', err);
            this.toast.error('motor.errorLoading');
          }
        });
      }
    });
  }

  get selectedColumnsArray() {
    return Array.from(this.selectedColumns);
  }
  // for parity with peca: how many inline actions to show
  getRowActionCount(_row: Motor) { return 2; }
  ngAfterViewInit(): void {
    if (this.paginator) {
      this.dataSource.paginator = this.paginator;
      // Configurar pageSize inicial
      this.paginator.pageSize = this.pageSize;
    }
    setTimeout(() => this.applyStagger(), 120);
  }

  onPageChange(event: PageEvent): void {
    this.pageSize = event.pageSize;
    this.pageIndex = event.pageIndex;
  }

  applyFilter() {
    this.dataSource.filter = this.searchValue.trim().toLowerCase();
  }

  openEditMotorDialog(motor?: Motor): void {
    const dialogRef = this.dialog.open(RegistryMotorDialogComponent, {
      width: '100%',
      maxWidth: '600px',
      autoFocus: false,
      data: { user: motor },
    });
    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.listar();
      }
    });
  }

  atualizarStatus(motor: Motor): void {
    const updatedMotor: Motor = {
      ...motor,
      status: !motor.status,
    };

    this.motorService.atualizar(updatedMotor)
      .pipe(
        this.toast.observe({
          loading: 'common.updating',
          success: 'motor.statusUpdated',
          error: 'motor.statusUpdateError'
        })
      )
      .subscribe({
        next: () => {
          motor.status = updatedMotor.status;
          const idx = this.allData.findIndex(a => (a as any).id === (motor as any).id);
          if (idx > -1) this.allData[idx].status = updatedMotor.status;
          this.applyAdvancedFilter();
        },
        error: (err) => {
          console.error('Erro ao atualizar status', err);
        }
      });
  }

  listar() {
    const isFirstLoad = this.isFirstLoad();
    if (isFirstLoad) {
      this.loading.set(true);
    }

    this.motorService.listar().subscribe({
      next: (motores) => {
        this.allData = motores;
        this.dataSource.data = motores.sort((a, b) => {
          const dateA = new Date(a.data_cadastro).getTime();
          const dateB = new Date(b.data_cadastro).getTime();
          return dateB - dateA;
        });
        // compute summary values for template
        const data = this.dataSource.data || [];
        this.totalCount = data.length;
        this.activeCount = data.filter(d => !!d.status).length;
        this.inactiveCount = this.totalCount - this.activeCount;
        this.totalHours = data.reduce((s, e) => s + Number(e.horas_operacao || 0), 0);
        if (isFirstLoad) {
          this.isFirstLoad.set(false);
          this.loading.set(false);
        }
        // Garantir que o paginator está vinculado após carregar dados
        setTimeout(() => {
          if (this.paginator) {
            this.dataSource.paginator = this.paginator;
            // Garantir pageSize inicial
            if (!this.paginator.pageSize) {
              this.paginator.pageSize = this.pageSize;
            }
          }
          this.applyStagger();
        }, 80);
      },
      error: (err) => {
        console.error(err);
        if (isFirstLoad) {
          this.isFirstLoad.set(false);
          this.loading.set(false);
        }
      },
    });
  }

  applyStagger() {
    try {
      const prefersReduced = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReduced) return;
      const items = Array.from(document.querySelectorAll('.stagger-item')) as HTMLElement[];
      let delay = 80;
      const step = 110;
      items.forEach((el) => {
        setTimeout(() => el.classList.add('stagger-in'), delay);
        delay += step;
      });
    } catch (e) {
      // ignore
    }
  }

  refresh(): void {
    if (this.loading()) {
      return;
    }
    this.motorService.listar()
      .pipe(
        this.toast.observe({
          loading: 'common.refreshing',
          success: 'common.refreshSuccess',
          error: 'common.refreshError'
        })
      )
      .subscribe({
        next: (motores) => {
          this.allData = motores;
          this.dataSource.data = motores.sort((a, b) => {
            const dateA = new Date(a.data_cadastro).getTime();
            const dateB = new Date(b.data_cadastro).getTime();
            return dateB - dateA;
          });
          const data = this.dataSource.data || [];
          this.totalCount = data.length;
          this.activeCount = data.filter(d => !!d.status).length;
          this.inactiveCount = this.totalCount - this.activeCount;
          this.totalHours = data.reduce((s, e) => s + Number(e.horas_operacao || 0), 0);
          setTimeout(() => this.applyStagger(), 80);
        },
        error: (err) => {
          console.error('Erro ao atualizar:', err);
        }
      });
  }

  exportCsv() {
    const data = (this.dataSource.data && this.dataSource.data.length) ? this.dataSource.data : this.allData || [];
    if (!data.length) return;
    const headers = ['marca', 'modelo', 'serie_motor', 'data_cadastro', 'horas_operacao', 'status'];
    const rows = data.map(d => headers.map(h => {
      const v = (d as any)[h];
      return v instanceof Date ? v.toISOString() : (v ?? '');
    }));
    const csv = [headers.join(','), ...rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `motores-export-${new Date().toISOString().slice(0, 10)}.csv`; a.click(); URL.revokeObjectURL(url);
  }

  toggleFilter() {
    // Formata datas para yyyy-MM-dd
    const formatDateForDialog = (date: Date | null | undefined): string | null => {
      if (!date) return null;
      const d = new Date(date);
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };

    const dialogData: FilterDialogData = {
      columns: this.displayedColumnsMaster,
      columnLabels: this.columnLabels,
      selectedColumns: this.selectedColumnsArray,
      statusFilter: this.statusFilter,
      dateFrom: formatDateForDialog(this.dateFrom),
      dateTo: formatDateForDialog(this.dateTo),
      searchValue: this.searchValue
    };

    const dialogRef = this.dialog.open(FilterDialogComponent, {
      width: '600px',
      maxWidth: '90vw',
      data: dialogData
    });

    dialogRef.afterClosed().subscribe((result: FilterModel | null) => {
      if (result) {
        this.onFilterApply(result);
      }
    });
  }

  onFilterApply(model: FilterModel) {
    this.selectedColumns = new Set(model.selectedColumns || this.displayedColumnsMaster);
    this.displayedColumns = this.displayedColumnsMaster.filter(c => this.selectedColumns.has(c));
    this.statusFilter = model.statusFilter || 'all';
    
    // Parse datas localmente para evitar problemas de timezone
    const parseDateLocal = (dateStr: string | null | undefined): Date | null => {
      if (!dateStr) return null;
      const parts = dateStr.split('-');
      if (parts.length === 3) {
        const year = parseInt(parts[0], 10);
        const month = parseInt(parts[1], 10) - 1; // month é 0-indexed
        const day = parseInt(parts[2], 10);
        return new Date(year, month, day);
      }
      return new Date(dateStr);
    };
    
    this.dateFrom = parseDateLocal(model.dateFrom);
    this.dateTo = parseDateLocal(model.dateTo);
    this.searchValue = model.searchValue || '';
    this.applyAdvancedFilter();
  }

  applyAdvancedFilter() {
    // always start from the authoritative full dataset to avoid cumulative filtering
    let filtered = [...(this.allData || [])];
    if (this.statusFilter === 'active') filtered = filtered.filter(d => d.status === true);
    if (this.statusFilter === 'inactive') filtered = filtered.filter(d => d.status === false);
    
    // Normaliza datas para comparar apenas a data (sem hora/minuto/segundo)
    const normalizeDate = (date: Date): Date => {
      const d = new Date(date);
      d.setHours(0, 0, 0, 0);
      return d;
    };
    
    if (this.dateFrom) {
      const fromDate = normalizeDate(this.dateFrom);
      filtered = filtered.filter(d => {
        const recordDate = normalizeDate(new Date(d.data_cadastro));
        return recordDate >= fromDate;
      });
    }
    
    if (this.dateTo) {
      const toDate = normalizeDate(this.dateTo);
      filtered = filtered.filter(d => {
        const recordDate = normalizeDate(new Date(d.data_cadastro));
        return recordDate <= toDate;
      });
    }
    if (this.searchValue && this.searchValue.trim()) {
      const ft = this.searchValue.trim().toLowerCase();
      filtered = filtered.filter(item => this.displayedColumns.some(col => {
        if (col === 'status') return false;
        const cell = (item as any)[col];
        return cell != null && String(cell).toLowerCase().includes(ft);
      }));
    }
    this.dataSource.data = filtered;
    this.totalCount = filtered.length;
    this.activeCount = filtered.filter(f => f.status === true).length;
    this.inactiveCount = this.totalCount - this.activeCount;
    setTimeout(() => { if (this.paginator) this.dataSource.paginator = this.paginator; }, 0);
  }


  formatDate(date: Date | string | null | undefined): string {
    return this.dateFormatter.formatDate(date);
  }
}
