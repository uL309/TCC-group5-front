import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, ViewChild, ElementRef, HostListener, AfterViewInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatTooltipModule } from '@angular/material/tooltip';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { MotorService } from 'src/app/core/services/motor.service';
import { Motor } from 'src/app/interfaces/motor';
import { DataSectionComponent } from 'src/app/shared/data-section/data-section.component';
import { RegistryMotorDialogComponent } from './registry-motor-dialog/registry-motor-dialog-component';
import { SummaryCardComponent } from 'src/app/shared/summary-card/summary-card.component';
import { FilterPanelComponent, FilterModel } from 'src/app/shared/filter-panel/filter-panel.component';
import { PageTemplateComponent } from 'src/app/shared/page-template/page-template.component';
import { DateFormatterService } from '../../../core/services/date-formatter.service';

@Component({
  selector: 'app-motor',
  templateUrl: './motor.component.html',
  styleUrls: ['./motor.component.scss'],
  standalone: true,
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
  FilterPanelComponent,
  PageTemplateComponent,
  MatTooltipModule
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

  @ViewChild(MatPaginator) paginator: MatPaginator | null = null;
  @ViewChild('filterPanel') filterPanelRef: ElementRef | null = null;
  @ViewChild('toolbarRight') toolbarRightRef: ElementRef | null = null;
  onToolbarReady(el: HTMLElement) { this.toolbarRightRef = { nativeElement: el } as ElementRef; }

  pageSizeOptions = [5, 10, 20, 50];
  filterVisible = false;
  panelReady = false;
  displayedColumnsMaster = [...this.displayedColumns];
  selectedColumns = new Set(this.displayedColumns);
  dateFrom?: Date | null = null;
  dateTo?: Date | null = null;
  statusFilter: 'all' | 'active' | 'inactive' = 'all';

  private dialog = inject(MatDialog);
  private translate = inject(TranslateService);
  private motorService = inject(MotorService);
  private toast = inject(ToastrService);
  private dateFormatter = inject(DateFormatterService);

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
  }

  get selectedColumnsArray() {
    return Array.from(this.selectedColumns);
  }
  // for parity with peca: how many inline actions to show
  getRowActionCount(_row: Motor) { return 2; }
  ngAfterViewInit(): void {
    if (this.paginator) this.dataSource.paginator = this.paginator;
    setTimeout(() => this.positionFilterPanel(), 0);
    setTimeout(() => this.applyStagger(), 120);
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

    this.motorService.atualizar(updatedMotor).subscribe({
      next: () => {
  // update the in-memory row and authoritative allData so UI reflects change immediately
  motor.status = updatedMotor.status;
  const idx = this.allData.findIndex(a => (a as any).id === (motor as any).id);
  if (idx > -1) this.allData[idx].status = updatedMotor.status;
  // re-apply filters so the table and summary cards refresh
  this.applyAdvancedFilter();
  this.toast.success(this.translate.instant('motor.statusUpdated'));
      },
      error: (err) => {
        this.toast.error(this.translate.instant('motor.statusUpdateError'));
        console.error('Erro ao atualizar status', err);
      },
    });
  }

  listar() {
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
        // apply stagger after data loads
        setTimeout(() => this.applyStagger(), 80);
      },
      error: (err) => console.error(err),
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

  refresh() { this.listar(); }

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
  this.filterVisible = !this.filterVisible;
  console.log('[Motor] toggleFilter ->', this.filterVisible);
  // show immediately so CSS doesn't keep it hidden; position will correct shortly
  this.panelReady = true;
  setTimeout(() => this.positionFilterPanel(), 0);
  setTimeout(() => this.positionFilterPanel(), 60);
  }

  onFilterApply(model: FilterModel) {
    this.selectedColumns = new Set(model.selectedColumns || this.displayedColumnsMaster);
    this.displayedColumns = this.displayedColumnsMaster.filter(c => this.selectedColumns.has(c));
    this.statusFilter = model.statusFilter || 'all';
    this.dateFrom = model.dateFrom ? new Date(model.dateFrom) : null;
    this.dateTo = model.dateTo ? new Date(model.dateTo) : null;
    this.searchValue = model.searchValue || '';
    this.applyAdvancedFilter();
    this.filterVisible = false;
  }

  applyAdvancedFilter() {
    // always start from the authoritative full dataset to avoid cumulative filtering
    let filtered = [...(this.allData || [])];
    if (this.statusFilter === 'active') filtered = filtered.filter(d => d.status === true);
    if (this.statusFilter === 'inactive') filtered = filtered.filter(d => d.status === false);
    if (this.dateFrom) filtered = filtered.filter(d => new Date(d.data_cadastro) >= this.dateFrom!);
    if (this.dateTo) filtered = filtered.filter(d => new Date(d.data_cadastro) <= this.dateTo!);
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

  positionFilterPanel() {
    try {
      if (!this.filterVisible) return;
      const panelEl = this.filterPanelRef?.nativeElement as HTMLElement | undefined;
      const anchorEl = this.toolbarRightRef?.nativeElement as HTMLElement | undefined;
      // if either not ready, retry a few times
      if (!panelEl || !anchorEl) {
        let attempts = 0;
        const tryAgain = () => {
          attempts += 1;
          const p = this.filterPanelRef?.nativeElement as HTMLElement | undefined;
          const a = this.toolbarRightRef?.nativeElement as HTMLElement | undefined;
          if (p && a) { this.positionFilterPanel(); return; }
          if (attempts < 5) setTimeout(tryAgain, 120);
        };
        setTimeout(tryAgain, 80);
        return;
      }
      const anchorRect = anchorEl.getBoundingClientRect();
      const panelRect = panelEl.getBoundingClientRect();
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      let left = anchorRect.left;
      if (left + panelRect.width > vw - 8) {
        left = Math.max(8, anchorRect.right - panelRect.width);
      }
      if (left + panelRect.width > vw - 8) left = vw - panelRect.width - 8;
      if (left < 8) left = 8;

      let top = anchorRect.bottom + 8;
      if (top + panelRect.height > vh - 8) top = anchorRect.top - panelRect.height - 8;
      if (top < 8) top = 8;

      panelEl.style.position = 'fixed';
      panelEl.style.left = `${left}px`;
      panelEl.style.top = `${top}px`;
      panelEl.style.backgroundColor = '#ffffff';
      panelEl.style.zIndex = '900';
      this.panelReady = true;
    } catch (e) {
      // ignore
    }
  }

  @HostListener('document:click', ['$event'])
  handleDocumentClick(event: Event) {
    if (!this.filterVisible) return;
    const panel = this.filterPanelRef?.nativeElement;
    const toolbar = this.toolbarRightRef?.nativeElement;
    const target = event.target as HTMLElement | null;
    if (target) {
      const isInOverlay = !!target.closest('.cdk-overlay-container, .cdk-overlay-pane, .mat-datepicker-content, .mat-calendar, .mat-menu-panel');
      if (isInOverlay) return;
    }
    if (panel && toolbar && !panel.contains(target) && !toolbar.contains(target)) {
      this.filterVisible = false;
    }
  }

  formatDate(date: Date | string | null | undefined): string {
    return this.dateFormatter.formatDate(date);
  }
}
