import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal, ChangeDetectorRef } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatPaginator, MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { ViewChild, AfterViewInit } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { Router, ActivatedRoute } from '@angular/router';
import { SummaryCardComponent } from 'src/app/shared/summary-card/summary-card.component';
import { FilterModel } from 'src/app/shared/filter-panel/filter-panel.component';
import { FilterDialogComponent, FilterDialogData } from 'src/app/shared/filter-dialog/filter-dialog.component';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ToastService } from '../../../core/services/toast.service';
import { UserRole } from '../../../core/models/user-role.enum';
import { PecaService } from '../../../core/services/peca.service';
import { Peca } from '../../../interfaces/peca';
import { RegistryPecaDialogComponent } from './registry-peca-dialog/registry-peca-dialog.component';
import { DataSectionComponent } from 'src/app/shared/data-section/data-section.component';
import { PageTemplateComponent } from 'src/app/shared/page-template/page-template.component';
import { DateFormatterService } from '../../../core/services/date-formatter.service';
import { CurrencyFormatterService } from '../../../core/services/currency-formatter.service';
import { TableSkeletonComponent } from 'src/app/shared/components/table-skeleton/table-skeleton.component';
import { SummaryCardSkeletonComponent } from 'src/app/shared/components/summary-card-skeleton/summary-card-skeleton.component';
import { MatPaginatorIntl } from '@angular/material/paginator';
import { CustomMatPaginatorIntl } from '../../../core/providers/custom-paginator-intl.provider';
// import { PecaService } from 'src/app/core/services/peca.service';
// import { RegistryPecaDialogComponent } from 'src/app/pages/private/peca/registry-peca-dialog/registry-peca-dialog.component';

@Component({
  selector: 'app-peca',
  templateUrl: './peca.component.html',
  styleUrls: ['./peca.component.scss'],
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
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatButtonModule,
    MatNativeDateModule,
    ReactiveFormsModule,
    MatIconModule,
    MatMenuModule,
    MatTableModule,
    MatCheckboxModule,
    MatTooltipModule,
    MatPaginatorModule,
    MatCardModule,
    MatChipsModule,
    FormsModule,
    TranslateModule,
    DataSectionComponent,
    SummaryCardComponent,
    PageTemplateComponent,
    TableSkeletonComponent,
    SummaryCardSkeletonComponent
  ],
})
export class PecaComponent implements OnInit, AfterViewInit {
  private dialog = inject(MatDialog);
  private translate = inject(TranslateService);
  private pecaService = inject(PecaService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private toast = inject(ToastService);
  private dateFormatter = inject(DateFormatterService);
  private currencyFormatter = inject(CurrencyFormatterService);
  private cdr = inject(ChangeDetectorRef);

  displayedColumns = [
    'nome',
    'num_serie',
    'categoria',
    'fornecedor',
    'data_aquisicao',
    'valor',
    'status',
    'acoes',
  ];

  dataSource = new MatTableDataSource<Peca>([]);
  searchValue = '';
  roleType!: UserRole;
  pecaForm!: FormGroup;
  @ViewChild(MatPaginator) paginator: MatPaginator | null = null;

  // summaries
  totalCount = 0;
  activeCount = 0;
  inactiveCount = 0;
  totalValue = 0;
  pageSizeOptions = [5, 10, 20, 50];
  pageSize = 5;
  pageIndex = 0;
  // advanced filter state
  allData: Peca[] = [];
  displayedColumnsMaster = [...this.displayedColumns];
  selectedColumns = new Set(this.displayedColumns);
  dateFrom?: Date | null = null;
  dateTo?: Date | null = null;
  statusFilter: 'all' | 'active' | 'inactive' = 'all';
  columnLabels: { [key: string]: string } = {};

  // Loading states
  readonly isFirstLoad = signal<boolean>(true);
  readonly loading = signal<boolean>(false);

  constructor(private fb: FormBuilder) { }

  ngOnInit(): void {
    this.listar();

    // provide translation keys for the filter-panel to translate
    this.columnLabels = {
      nome: 'peca.name.label',
      num_serie: 'peca.numSerie.label',
      categoria: 'peca.categoria.label',
      fornecedor: 'peca.supplier.label',
      data_aquisicao: 'peca.dataAquisicao.label',
      valor: 'peca.value.label',
      status: 'peca.status.label',
      acoes: 'user.action'
    };

    // Verificar query parameters para abrir modal de cadastro
    this.route.queryParams.subscribe((params: { [key: string]: string }) => {
      if (params['openModal'] === 'create') {
        // Limpar query params
        this.router.navigate([], {
          relativeTo: this.route,
          queryParams: {},
          replaceUrl: true
        });
        // Abrir modal após pequeno delay para garantir que a página carregou
        setTimeout(() => {
          this.openEditPecaDialog();
        }, 300);
      }
    });

    this.dataSource.filterPredicate = (data: Peca, filter: string) => {
      const ft = filter.trim().toLowerCase();

      const ativoText = this.translate
        .instant('user.status.active')
        .toLowerCase();
      const inativoText = this.translate
        .instant('user.status.inactive')
        .toLowerCase();

      if (ft === ativoText) return data.status === true;
      if (ft === inativoText) return data.status === false;

      return this.displayedColumns.some((col) => {
        if (col === 'status') return false;
        const cell = (data as any)[col];
        return cell != null && cell.toString().toLowerCase().includes(ft);
      });
    };
  }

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

  listar() {
    const isFirstLoad = this.isFirstLoad();
    if (isFirstLoad) {
      this.loading.set(true);
    }

    this.pecaService.listar().subscribe({
      next: (users) => {
        // Ordena pelo mais recente (data_aquisicao decrescente)
        const sorted = users.sort((a, b) => {
          const dateA = new Date(a.data_aquisicao).getTime();
          const dateB = new Date(b.data_aquisicao).getTime();
          return dateB - dateA;
        });
        this.allData = sorted;
        this.applyAdvancedFilter();
        // summaries
        this.totalCount = sorted.length;
        this.activeCount = sorted.filter((s) => s.status === true).length;
        this.inactiveCount = this.totalCount - this.activeCount;
        this.totalValue = sorted.reduce((acc, cur) => acc + Number(cur.valor || 0), 0);
        
        // Atualizar estados de loading após definir os dados
        const wasFirstLoad = isFirstLoad;
        if (isFirstLoad) {
          this.isFirstLoad.set(false);
          this.loading.set(false);
        }
        
        // attach paginator after data e aplicar stagger
        setTimeout(() => { 
          if (this.paginator) {
            this.dataSource.paginator = this.paginator;
          }
          // Forçar detecção de mudanças para garantir que a tabela seja renderizada
          this.cdr.detectChanges();
          if (wasFirstLoad) {
            this.applyStagger();
          }
        }, 0);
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
      let delay = 0;
      const step = 110; // ms between items for gentler sequencing
      const initial = 80; // small initial delay so layout paints first
      delay = initial;
      items.forEach((el) => {
        setTimeout(() => el.classList.add('stagger-in'), delay);
        delay += step;
      });
    } catch (e) {
      // ignore
    }
  }

  toggleColumn(column: string) {
    if (this.selectedColumns.has(column)) this.selectedColumns.delete(column);
    else this.selectedColumns.add(column);
    this.displayedColumns = this.displayedColumnsMaster.filter(c => this.selectedColumns.has(c));
  }

  get selectedColumnsArray() {
    return Array.from(this.selectedColumns);
  }

  onFilterApply(model: FilterModel) {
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

    this.selectedColumns = new Set(model.selectedColumns || this.displayedColumnsMaster);
    this.displayedColumns = this.displayedColumnsMaster.filter(c => this.selectedColumns.has(c));
    this.statusFilter = model.statusFilter || 'all';
    this.dateFrom = parseDateLocal(model.dateFrom);
    this.dateTo = parseDateLocal(model.dateTo);
    this.searchValue = model.searchValue || '';
    this.applyAdvancedFilter();
  }

  applyAdvancedFilter() {
    let filtered = [...this.allData];
    // status filter
    if (this.statusFilter === 'active') filtered = filtered.filter(d => d.status === true);
    if (this.statusFilter === 'inactive') filtered = filtered.filter(d => d.status === false);
    
    // Normaliza datas para comparar apenas a data (sem hora/minuto/segundo)
    const normalizeDate = (date: Date): Date => {
      const d = new Date(date);
      d.setHours(0, 0, 0, 0);
      return d;
    };
    
    // date range
    if (this.dateFrom) {
      const fromDate = normalizeDate(this.dateFrom);
      filtered = filtered.filter(d => {
        const recordDate = normalizeDate(new Date(d.data_aquisicao));
        return recordDate >= fromDate;
      });
    }
    
    if (this.dateTo) {
      const toDate = normalizeDate(this.dateTo);
      filtered = filtered.filter(d => {
        const recordDate = normalizeDate(new Date(d.data_aquisicao));
        return recordDate <= toDate;
      });
    }
    // text search (basic)
    if (this.searchValue && this.searchValue.trim()) {
      const ft = this.searchValue.trim().toLowerCase();
      filtered = filtered.filter(item => this.displayedColumns.some(col => {
        if (col === 'status') return false;
        const cell = (item as any)[col];
        return cell != null && String(cell).toLowerCase().includes(ft);
      }));
    }
    this.dataSource.data = filtered;
    // update summaries for filtered set (optional: show total of filter)
    this.totalCount = filtered.length;
    this.activeCount = filtered.filter(f => f.status === true).length;
    this.inactiveCount = this.totalCount - this.activeCount;
    this.totalValue = filtered.reduce((acc, cur) => acc + Number(cur.valor || 0), 0);
    setTimeout(() => { if (this.paginator) this.dataSource.paginator = this.paginator; }, 0);
  }

  resetFilters() {
    this.selectedColumns = new Set(this.displayedColumnsMaster);
    this.displayedColumns = [...this.displayedColumnsMaster];
    this.dateFrom = this.dateTo = null;
    this.statusFilter = 'all';
    this.searchValue = '';
    this.applyAdvancedFilter();
  }

  // helper: decide how many actions to display inline for a row
  getRowActionCount(_row: Peca) {
    // for now, show two actions inline (edit, toggle)
    return 2;
  }

  refresh(): void {
    if (this.loading()) {
      return;
    }
    this.pecaService.listar()
      .pipe(
        this.toast.observe({
          loading: 'common.refreshing',
          success: 'common.refreshSuccess',
          error: 'common.refreshError'
        })
      )
      .subscribe({
        next: (users) => {
          const sorted = users.sort((a, b) => {
            const dateA = new Date(a.data_aquisicao).getTime();
            const dateB = new Date(b.data_aquisicao).getTime();
            return dateB - dateA;
          });
          this.allData = sorted;
          this.applyAdvancedFilter();
          this.totalCount = sorted.length;
          this.activeCount = sorted.filter((s) => s.status === true).length;
          this.inactiveCount = this.totalCount - this.activeCount;
          this.totalValue = sorted.reduce((acc, cur) => acc + Number(cur.valor || 0), 0);
          setTimeout(() => {
            if (this.paginator) {
              this.dataSource.paginator = this.paginator;
              // Garantir pageSize inicial
              if (!this.paginator.pageSize) {
                this.paginator.pageSize = this.pageSize;
              }
            }
            this.cdr.detectChanges();
          }, 0);
        },
        error: (err) => {
          console.error('Erro ao atualizar:', err);
        }
      });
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

  exportCsv() {
    const data = (this.dataSource.data && this.dataSource.data.length) ? this.dataSource.data : this.allData || [];
    if (!data.length) return;
    const headers = ['nome', 'num_serie', 'categoria', 'fornecedor_nome', 'data_aquisicao', 'valor', 'status'];
    const rows = data.map(d => headers.map(h => {
      const v = (d as any)[h];
      return v instanceof Date ? v.toISOString() : (v ?? '');
    }));
    const csv = [headers.join(','), ...rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `pecas-export-${new Date().toISOString().slice(0, 10)}.csv`; a.click(); URL.revokeObjectURL(url);
  }

  applyFilter() {
    this.dataSource.filter = this.searchValue.trim().toLowerCase();
  }
  atualizarStatus(peca: Peca): void {
    const updatedPecas: Peca = {
      ...peca,
      status: !peca.status,
    };

    this.pecaService.atualizar(updatedPecas)
      .pipe(
        this.toast.observe({
          loading: 'common.updating',
          success: 'user.statusUpdated',
          error: 'common.updateError'
        })
      )
      .subscribe({
        next: () => {
          peca.status = updatedPecas.status;
          const idx = this.allData.findIndex(a => a.id === peca.id);
          if (idx > -1) this.allData[idx].status = updatedPecas.status;
          this.applyAdvancedFilter();
        },
        error: (err) => {
          console.error('Erro ao atualizar status', err);
        }
      });
  }
  openEditPecaDialog(user?: Peca): void {
    const dialogRef = this.dialog.open(RegistryPecaDialogComponent, {
      width: '100%',
      maxWidth: '600px',
      autoFocus: false,
      data: { user, roletype: this.roleType },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.listar();
      }
    });
  }

  formatDate(date: Date | string | null | undefined): string {
    return this.dateFormatter.formatDate(date);
  }

  formatCurrency(value: number | string | null | undefined): string {
    return this.currencyFormatter.formatCurrency(value);
  }

  getCurrencySymbol(): string {
    return this.currencyFormatter.getSymbol();
  }
}
