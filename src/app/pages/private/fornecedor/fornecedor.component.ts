import { animate, query, stagger, style, transition, trigger } from '@angular/animations';
import { Component, inject, OnInit, AfterViewInit, ViewChild, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { NgxMaskPipe } from 'ngx-mask';
import { ToastService } from '../../../core/services/toast.service';
import { RoleConfig } from '../../../core/models/user-role.config';
import { UserRole } from '../../../core/models/user-role.enum';
import { FornecedorService } from '../../../core/services/fornecedor.service';
import { Fornecedor } from '../../../interfaces/fornecedor';
import { RegistryFornecedorDialogComponent } from './registry-fornecedor-dialog/registry-fornecedor-dialog.component';
import { DataSectionComponent } from 'src/app/shared/data-section/data-section.component';
import { SummaryCardComponent } from 'src/app/shared/summary-card/summary-card.component';
import { FilterModel } from 'src/app/shared/filter-panel/filter-panel.component';
import { FilterDialogComponent, FilterDialogData } from 'src/app/shared/filter-dialog/filter-dialog.component';
import { PageTemplateComponent } from 'src/app/shared/page-template/page-template.component';
import { MatPaginator, MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { TableSkeletonComponent } from 'src/app/shared/components/table-skeleton/table-skeleton.component';
import { SummaryCardSkeletonComponent } from 'src/app/shared/components/summary-card-skeleton/summary-card-skeleton.component';
import { MatPaginatorIntl } from '@angular/material/paginator';
import { CustomMatPaginatorIntl } from '../../../core/providers/custom-paginator-intl.provider';

@Component({
  selector: 'app-fornecedor',
  templateUrl: './fornecedor.component.html',
  styleUrls: ['./fornecedor.component.scss'],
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
    NgxMaskPipe,
    DataSectionComponent,
    SummaryCardComponent,
    MatPaginatorModule,
    PageTemplateComponent,
    MatTooltipModule,
    MatCardModule,
    MatChipsModule,
    TableSkeletonComponent,
    SummaryCardSkeletonComponent,
  ],
  animations: [
    trigger('staggerInputs', [
      transition(':enter', [
        query(
          '.stagger-input',
          [
            style({ opacity: 0, transform: 'translateY(12px)' }),
            stagger(150, animate('400ms ease-out', style({ opacity: 1, transform: 'none' }))),
          ],
          { optional: true }
        ),
      ]),
    ]),
  ],
})
export class FornecedorComponent implements OnInit, AfterViewInit {
  private dialog = inject(MatDialog);
  private translate = inject(TranslateService);
  private userService = inject(FornecedorService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private toast = inject(ToastService);

  roleType!: UserRole;
  config!: RoleConfig | undefined;
  routePath!: string;

  displayedColumns = ['name', 'email', 'contato', 'categoria', 'status', 'acoes'];
  displayedColumnsMaster = [...this.displayedColumns];
  selectedColumns = new Set(this.displayedColumns);

  dataSource = new MatTableDataSource<Fornecedor>([]);
  allData: Fornecedor[] = [];
  searchValue = '';

  // summaries
  totalCount = 0;
  activeCount = 0;
  inactiveCount = 0;
  pageSizeOptions = [5, 10, 20, 50];
  pageSize = 5;
  pageIndex = 0;

  // Loading states
  readonly isFirstLoad = signal<boolean>(true);
  readonly loading = signal<boolean>(false);

  // filter UI state
  statusFilter: 'all' | 'active' | 'inactive' = 'all';
  columnLabels: { [key: string]: string } = {};

  @ViewChild(MatPaginator) paginator: MatPaginator | null = null;

  ngOnInit(): void {
    this.listar();

    // translation keys for labels
    this.columnLabels = {
      name: 'supplier.name.label',
      email: 'supplier.email.label',
      contato: 'supplier.contact.label',
      categoria: 'supplier.category.label',
      status: 'user.status.title',
      acoes: 'user.action',
    };

    this.dataSource.filterPredicate = (data: Fornecedor, filter: string) => {
      const ft = filter.trim().toLowerCase();
      const ativoText = this.translate.instant('user.status.active').toLowerCase();
      const inativoText = this.translate.instant('user.status.inactive').toLowerCase();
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
    setTimeout(() => this.applyStagger(), 100);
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

    this.userService.listar().subscribe({
      next: (items) => {
        this.allData = items;
        this.dataSource.data = items;
        this.totalCount = items.length;
        this.activeCount = items.filter(i => !!i.status).length;
        this.inactiveCount = this.totalCount - this.activeCount;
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

  get selectedColumnsArray() { return Array.from(this.selectedColumns); }

  toggleFilter() {
    const dialogData: FilterDialogData = {
      columns: this.displayedColumnsMaster,
      columnLabels: this.columnLabels,
      selectedColumns: this.selectedColumnsArray,
      statusFilter: this.statusFilter,
      dateFrom: null,
      dateTo: null,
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
    this.searchValue = model.searchValue || '';
    this.applyAdvancedFilter();
  }

  applyAdvancedFilter() {
    let filtered = [...(this.allData || [])];
    if (this.statusFilter === 'active') filtered = filtered.filter(d => d.status === true);
    if (this.statusFilter === 'inactive') filtered = filtered.filter(d => d.status === false);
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

  exportCsv() {
    const data = (this.dataSource.data && this.dataSource.data.length) ? this.dataSource.data : this.allData || [];
    if (!data.length) return;
    const headers = ['name','email','contato','categoria','status'];
    const rows = data.map(d => headers.map(h => {
      const v = (d as any)[h];
      return v instanceof Date ? v.toISOString() : (v ?? '');
    }));
    const csv = [headers.join(','), ...rows.map(r => r.map(c=>`"${String(c).replace(/"/g,'""')}"`).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `fornecedores-export-${new Date().toISOString().slice(0,10)}.csv`; a.click(); URL.revokeObjectURL(url);
  }

  applyFilter() { this.dataSource.filter = this.searchValue.trim().toLowerCase(); }

  atualizarStatus(usuario: Fornecedor): void {
    const updated = { ...usuario, status: !usuario.status } as Fornecedor;
    this.userService.atualizar(updated)
      .pipe(
        this.toast.observe({
          loading: 'common.updating',
          success: 'user.statusUpdated',
          error: 'common.updateError'
        })
      )
      .subscribe({
        next: () => {
          usuario.status = updated.status;
          const idx = this.allData.findIndex(a => (a as any).id === (usuario as any).id);
          if (idx > -1) this.allData[idx].status = updated.status;
          this.applyAdvancedFilter();
        },
        error: (err) => {
          console.error('Erro ao atualizar status', err);
        }
      });
  }

  getRowActionCount(_row: Fornecedor) { return 2; }

  refresh(): void {
    if (this.loading()) {
      return;
    }
    this.userService.listar()
      .pipe(
        this.toast.observe({
          loading: 'common.refreshing',
          success: 'common.refreshSuccess',
          error: 'common.refreshError'
        })
      )
      .subscribe({
        next: (items) => {
          this.allData = items;
          this.dataSource.data = items;
          this.totalCount = items.length;
          this.activeCount = items.filter(i => !!i.status).length;
          this.inactiveCount = this.totalCount - this.activeCount;
        },
        error: (err) => {
          console.error('Erro ao atualizar:', err);
        }
      });
  }

  openEditUserDialog(user?: Fornecedor): void {
    const dialogRef = this.dialog.open(RegistryFornecedorDialogComponent, {
      width: '100%',
      maxWidth: '600px',
      autoFocus: false,
      data: { user, roletype: this.roleType },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) this.listar();
    });
  }
}
