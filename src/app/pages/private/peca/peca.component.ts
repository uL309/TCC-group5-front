import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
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
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { ViewChild, AfterViewInit, ElementRef, HostListener } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { Router } from '@angular/router';
import { SummaryCardComponent } from 'src/app/shared/summary-card/summary-card.component';
import { FilterPanelComponent } from 'src/app/shared/filter-panel/filter-panel.component';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { UserRole } from '../../../core/models/user-role.enum';
import { PecaService } from '../../../core/services/peca.service';
import { Peca } from '../../../interfaces/peca';
import { RegistryPecaDialogComponent } from './registry-peca-dialog/registry-peca-dialog.component';
import { DataSectionComponent } from 'src/app/shared/data-section/data-section.component';
import { PageTemplateComponent } from 'src/app/shared/page-template/page-template.component';
// import { PecaService } from 'src/app/core/services/peca.service';
// import { RegistryPecaDialogComponent } from 'src/app/pages/private/peca/registry-peca-dialog/registry-peca-dialog.component';

@Component({
  selector: 'app-peca',
  templateUrl: './peca.component.html',
  styleUrls: ['./peca.component.scss'],
  standalone: true,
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
  FilterPanelComponent
  ,
  PageTemplateComponent
  ],
})
export class PecaComponent implements OnInit, AfterViewInit {
  private dialog = inject(MatDialog);
  private translate = inject(TranslateService);
  private pecaService = inject(PecaService);
  private router = inject(Router);
  private toast = inject(ToastrService);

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
  @ViewChild('filterPanel') filterPanelRef: ElementRef | null = null;
  @ViewChild('toolbarRow') toolbarRowRef: ElementRef | null = null;
  @ViewChild('toolbarRight') toolbarRightRef: ElementRef | null = null;
  onToolbarReady(el: HTMLElement) { this.toolbarRightRef = { nativeElement: el } as ElementRef; }

  // summaries
  totalCount = 0;
  activeCount = 0;
  inactiveCount = 0;
  totalValue = 0;
  pageSizeOptions = [5, 10, 20, 50];
  filterVisible = false;
  panelReady = false;
  // advanced filter state
  allData: Peca[] = [];
  displayedColumnsMaster = [...this.displayedColumns];
  selectedColumns = new Set(this.displayedColumns);
  dateFrom?: Date | null = null;
  dateTo?: Date | null = null;
  statusFilter: 'all'|'active'|'inactive' = 'all';
  columnLabels: { [key: string]: string } = {};

  constructor(private fb: FormBuilder) {}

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
  if (this.paginator) this.dataSource.paginator = this.paginator;
  // position filter panel if visible after view init
  setTimeout(() => this.positionFilterPanel(), 0);
  // apply stagger after view init
  setTimeout(() => this.applyStagger(), 60);
  }
  listar() {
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
        // attach paginator after data
        setTimeout(() => { if (this.paginator) this.dataSource.paginator = this.paginator; }, 0);
      },
      error: (err) => console.error(err),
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

  onFilterApply(model: { selectedColumns: string[]; statusFilter: 'all'|'active'|'inactive'; dateFrom?: string|null; dateTo?: string|null; searchValue?: string }) {
    // apply changes from filter panel and close it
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
    let filtered = [...this.allData];
    // status filter
    if (this.statusFilter === 'active') filtered = filtered.filter(d => d.status === true);
    if (this.statusFilter === 'inactive') filtered = filtered.filter(d => d.status === false);
    // date range
    if (this.dateFrom) filtered = filtered.filter(d => new Date(d.data_aquisicao) >= this.dateFrom!);
    if (this.dateTo) filtered = filtered.filter(d => new Date(d.data_aquisicao) <= this.dateTo!);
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

  refresh() { this.listar(); }

  toggleFilter() {
  this.filterVisible = !this.filterVisible;
  console.log('[Peca] toggleFilter ->', this.filterVisible);
  // show the panel immediately (so CSS doesn't keep it invisible) and then
  // run the positioning logic which will update its position and keep it ready.
  this.panelReady = true;
  setTimeout(() => this.positionFilterPanel(), 0);
  setTimeout(() => this.positionFilterPanel(), 80);
  }

  @HostListener('window:resize')
  onWindowResize() {
    this.positionFilterPanel();
  }

  positionFilterPanel() {
    try {
      if (!this.filterVisible) return;
      const panelEl = this.filterPanelRef?.nativeElement as HTMLElement | undefined;
      const anchorEl = this.toolbarRightRef?.nativeElement as HTMLElement | undefined;
      // if either not ready, retry a few times
      if (!panelEl || !anchorEl) {
        // try again up to 5 times
        let attempts = 0;
        const tryAgain = () => {
          attempts += 1;
          const p = this.filterPanelRef?.nativeElement as HTMLElement | undefined;
          const a = this.toolbarRightRef?.nativeElement as HTMLElement | undefined;
          if (p && a) {
            this.positionFilterPanel();
            return;
          }
          if (attempts < 5) setTimeout(tryAgain, 120);
        };
        setTimeout(tryAgain, 80);
        return;
      }

      const anchorRect = anchorEl.getBoundingClientRect();
      const panelRect = panelEl.getBoundingClientRect();

      // preferred: place below the anchor, aligned to its left edge when possible
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      let left = anchorRect.left;
      // if the anchor is narrow or would push the panel off-screen on the right,
      // try aligning the right edge to the anchor's right instead
      if (left + panelRect.width > vw - 8) {
        left = Math.max(8, anchorRect.right - panelRect.width);
      }
      // fallback clamp
      if (left + panelRect.width > vw - 8) left = vw - panelRect.width - 8;
      if (left < 8) left = 8;

      let top = anchorRect.bottom + 8;
      if (top + panelRect.height > vh - 8) top = anchorRect.top - panelRect.height - 8;
      if (top < 8) top = 8;

      panelEl.style.position = 'fixed';
      panelEl.style.left = `${left}px`;
      panelEl.style.top = `${top}px`;
      // force a solid background to avoid appearing transparent under dark themes or CSS variables
  panelEl.style.backgroundColor = '#ffffff';
  // keep panel below Angular CDK overlays (default ~1000) so datepicker/menu popups are visible
  panelEl.style.zIndex = '920';
  console.log('[Peca] positioned filter panel at', left, top, 'panelSize=', panelRect.width, panelRect.height);
      // mark ready so CSS can show it
      this.panelReady = true;
    } catch (e) {
      // ignore positioning errors
    }
  }

  @HostListener('document:click', ['$event'])
  handleDocumentClick(event: Event) {
    if (!this.filterVisible) return;
    const panel = this.filterPanelRef?.nativeElement;
    const toolbar = this.toolbarRightRef?.nativeElement;
    const target = event.target as HTMLElement | null;

    // If the click happened inside any overlay (datepicker, menu, tooltip, etc.),
    // ignore it so user interactions with those widgets don't close the panel.
    if (target) {
      // cover common CDK/Material overlay container/pane classes and datepicker content
      const isInOverlay = !!target.closest('.cdk-overlay-container, .cdk-overlay-pane, .mat-datepicker-content, .mat-calendar, .mat-menu-panel');
      if (isInOverlay) return;
    }

    if (panel && toolbar && !panel.contains(target) && !toolbar.contains(target)) {
      this.filterVisible = false;
    }
  }

  exportCsv() {
  const data = (this.dataSource.data && this.dataSource.data.length) ? this.dataSource.data : this.allData || [];
  if (!data.length) return;
    const headers = ['nome','num_serie','categoria','fornecedor_nome','data_aquisicao','valor','status'];
    const rows = data.map(d => headers.map(h => {
      const v = (d as any)[h];
      return v instanceof Date ? v.toISOString() : (v ?? '');
    }));
    const csv = [headers.join(','), ...rows.map(r => r.map(c=>`"${String(c).replace(/"/g,'""')}"`).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `pecas-export-${new Date().toISOString().slice(0,10)}.csv`; a.click(); URL.revokeObjectURL(url);
  }

  applyFilter() {
    this.dataSource.filter = this.searchValue.trim().toLowerCase();
  }
  atualizarStatus(peca: Peca) {
    const updatedPecas: Peca = {
      ...peca,
      status: !peca.status,
    };

    this.pecaService.atualizar(updatedPecas).subscribe({
      next: () => {
  // update the in-memory row
  peca.status = updatedPecas.status;
  // also update the authoritative allData array if present
  const idx = this.allData.findIndex(a => a.id === peca.id);
  if (idx > -1) this.allData[idx].status = updatedPecas.status;
  // re-apply filters so the table and summary cards refresh
  this.applyAdvancedFilter();
  this.toast.success(this.translate.instant('user.statusUpdated'));
      },
      error: (err) => console.error('Erro ao atualizar status', err),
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
}
