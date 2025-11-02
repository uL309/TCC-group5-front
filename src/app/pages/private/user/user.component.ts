// src/app/pages/private/admin/user.component.ts
import { Component, inject, OnInit, AfterViewInit, ViewChild, ElementRef, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { TranslateModule, TranslateService } from '@ngx-translate/core';

import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';

import { MatDialog } from '@angular/material/dialog';
import { ToastrService } from 'ngx-toastr';
import { RoleConfig, RoleConfigs } from '../../../core/models/user-role.config';
import { UserRole } from '../../../core/models/user-role.enum';
import { UserService } from '../../../core/services/user.service';
import { Usuario } from '../../../interfaces/usuario';
import { RegistryUserDialogComponent } from './registry-user-dialog/registry-user-dialog.component';
import { NgxMaskPipe } from 'ngx-mask';
import { DataSectionComponent } from 'src/app/shared/data-section/data-section.component';
import { SummaryCardComponent } from 'src/app/shared/summary-card/summary-card.component';
import { FilterPanelComponent, FilterModel } from 'src/app/shared/filter-panel/filter-panel.component';
import { PageTemplateComponent } from 'src/app/shared/page-template/page-template.component';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';

@Component({
  selector: 'app-user',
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
    NgxMaskPipe,
    DataSectionComponent,
    SummaryCardComponent,
    MatPaginatorModule,
    FilterPanelComponent,
    PageTemplateComponent,
    MatTooltipModule,
    MatCardModule,
    MatChipsModule,
  ],
  templateUrl: './user.component.html',
  styleUrls: ['./user.component.scss'],
})
export class UserComponent implements OnInit, AfterViewInit {
  private dialog = inject(MatDialog);
  private translate = inject(TranslateService);
  private userService = inject(UserService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private toast = inject(ToastrService);
  roleType!: UserRole;
  config!: RoleConfig | undefined;
  routePath!: string;

  displayedColumns = ['nome','email','role','cpf','primeiro_acesso','status','acoes'];
  displayedColumnsMaster = [...this.displayedColumns];
  selectedColumns = new Set(this.displayedColumns);

  dataSource = new MatTableDataSource<Usuario>([]);
  allData: Usuario[] = [];
  searchValue = '';

  // summaries
  totalCount = 0;
  activeCount = 0;
  inactiveCount = 0;
  pageSizeOptions = [5, 10, 20, 50];

  // filter UI state
  filterVisible = false;
  panelReady = false;
  statusFilter: 'all' | 'active' | 'inactive' = 'all';
  columnLabels: { [key: string]: string } = {};

  @ViewChild(MatPaginator) paginator: MatPaginator | null = null;
  @ViewChild('filterPanel') filterPanelRef: ElementRef | null = null;
  @ViewChild('toolbarRight') toolbarRightRef: ElementRef | null = null;

  onToolbarReady(el: HTMLElement) { this.toolbarRightRef = { nativeElement: el } as ElementRef; }

  ngOnInit(): void {
    this.roleType = this.route.snapshot.data['roleType'];
    this.config = RoleConfigs[this.roleType as UserRole];
    this.routePath = this.config?.path;
    this.listar();

    this.columnLabels = {
      nome: 'registry.name.label',
      email: 'registry.email.label',
      role: 'user.roles.title',
      cpf: 'registry.CPF.label',
      primeiro_acesso: 'registry.firstAccess.label',
      status: 'user.status.title',
      acoes: 'user.action',
    };

    this.dataSource.filterPredicate = (data: Usuario, filter: string) => {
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
    if (this.paginator) this.dataSource.paginator = this.paginator;
    setTimeout(() => this.positionFilterPanel(), 0);
    setTimeout(() => this.applyStagger(), 120);
  }

  listar() {
    this.userService.listar(this.roleType).subscribe({
      next: (users) => { this.allData = users; this.dataSource.data = users; this.totalCount = users.length; this.activeCount = users.filter(u=> !!u.status).length; this.inactiveCount = this.totalCount - this.activeCount; },
      error: (err) => console.error(err),
    });
  }

  applyStagger() {
    try {
      const prefersReduced = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReduced) return;
      const items = Array.from(document.querySelectorAll('.stagger-item')) as HTMLElement[];
      let delay = 80; const step = 110; items.forEach((el) => { setTimeout(() => el.classList.add('stagger-in'), delay); delay += step; });
    } catch (e) {}
  }

  get selectedColumnsArray() { return Array.from(this.selectedColumns); }

  toggleFilter() { this.filterVisible = !this.filterVisible; this.panelReady = true; setTimeout(()=> this.positionFilterPanel(), 0); setTimeout(()=> this.positionFilterPanel(), 80); }

  positionFilterPanel() {
    try {
      if (!this.filterVisible) return;
      const panelEl = this.filterPanelRef?.nativeElement as HTMLElement | undefined;
      const anchorEl = this.toolbarRightRef?.nativeElement as HTMLElement | undefined;
      if (!panelEl || !anchorEl) {
        let attempts = 0; const tryAgain = () => { attempts += 1; const p = this.filterPanelRef?.nativeElement as HTMLElement | undefined; const a = this.toolbarRightRef?.nativeElement as HTMLElement | undefined; if (p && a) { this.positionFilterPanel(); return; } if (attempts < 5) setTimeout(tryAgain, 120); };
        setTimeout(tryAgain, 80); return;
      }
      const anchorRect = anchorEl.getBoundingClientRect(); const panelRect = panelEl.getBoundingClientRect(); const vw = window.innerWidth; const vh = window.innerHeight;
      let left = anchorRect.left; if (left + panelRect.width > vw - 8) left = Math.max(8, anchorRect.right - panelRect.width); if (left + panelRect.width > vw - 8) left = vw - panelRect.width - 8; if (left < 8) left = 8;
      let top = anchorRect.bottom + 8; if (top + panelRect.height > vh - 8) top = anchorRect.top - panelRect.height - 8; if (top < 8) top = 8;
      panelEl.style.position = 'fixed'; panelEl.style.left = `${left}px`; panelEl.style.top = `${top}px`; panelEl.style.backgroundColor = '#ffffff'; panelEl.style.zIndex = '920'; this.panelReady = true;
    } catch (e) {}
  }

  onFilterApply(model: FilterModel) {
    this.selectedColumns = new Set(model.selectedColumns || this.displayedColumnsMaster);
    this.displayedColumns = this.displayedColumnsMaster.filter(c => this.selectedColumns.has(c));
    this.statusFilter = model.statusFilter || 'all';
    this.searchValue = model.searchValue || '';
    this.applyAdvancedFilter();
    this.filterVisible = false;
  }

  applyAdvancedFilter() {
    let filtered = [...(this.allData || [])];
    if (this.statusFilter === 'active') filtered = filtered.filter(d => d.status === true);
    if (this.statusFilter === 'inactive') filtered = filtered.filter(d => d.status === false);
    if (this.searchValue && this.searchValue.trim()) { const ft = this.searchValue.trim().toLowerCase(); filtered = filtered.filter(item => this.displayedColumns.some(col => { if (col === 'status') return false; const cell = (item as any)[col]; return cell != null && String(cell).toLowerCase().includes(ft); })); }
    this.dataSource.data = filtered; this.totalCount = filtered.length; this.activeCount = filtered.filter(f => f.status === true).length; this.inactiveCount = this.totalCount - this.activeCount; setTimeout(() => { if (this.paginator) this.dataSource.paginator = this.paginator; }, 0);
  }

  exportCsv() { const data = (this.dataSource.data && this.dataSource.data.length) ? this.dataSource.data : this.allData || []; if (!data.length) return; const headers = ['nome','email','role','cpf','primeiro_acesso','status']; const rows = data.map(d => headers.map(h => { const v = (d as any)[h]; return v instanceof Date ? v.toISOString() : (v ?? ''); })); const csv = [headers.join(','), ...rows.map(r => r.map(c=>`"${String(c).replace(/"/g,'""')}"`).join(','))].join('\n'); const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' }); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = `users-export-${new Date().toISOString().slice(0,10)}.csv`; a.click(); URL.revokeObjectURL(url); }

  applyFilter() { this.dataSource.filter = this.searchValue.trim().toLowerCase(); }

  atualizarStatus(usuario: Usuario) { const updated = { ...usuario, status: !usuario.status } as Usuario; this.userService.atualizar(updated).subscribe({ next: () => { usuario.status = updated.status; const idx = this.allData.findIndex(a => (a as any).id === (usuario as any).id); if (idx > -1) this.allData[idx].status = updated.status; this.applyAdvancedFilter(); this.toast.success(this.translate.instant('user.statusUpdated')); }, error: (err) => console.error('Erro ao atualizar status', err) }); }

  getRowActionCount(_row: Usuario) { return 2; }

  @HostListener('document:click', ['$event'])
  handleDocumentClick(event: Event) { if (!this.filterVisible) return; const panel = this.filterPanelRef?.nativeElement; const toolbar = this.toolbarRightRef?.nativeElement; const target = event.target as HTMLElement | null; if (target) { const isInOverlay = !!target.closest('.cdk-overlay-container, .cdk-overlay-pane, .mat-datepicker-content, .mat-calendar, .mat-menu-panel'); if (isInOverlay) return; } if (panel && toolbar && !panel.contains(target) && !toolbar.contains(target)) this.filterVisible = false; }

  openEditUserDialog(user?: Usuario): void { const dialogRef = this.dialog.open(RegistryUserDialogComponent, { width: '100%', maxWidth: '600px', autoFocus: false, data: { user, roletype: this.roleType }, }); dialogRef.afterClosed().subscribe((result) => { if (result) { this.listar(); } }); }
}
