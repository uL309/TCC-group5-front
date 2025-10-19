import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { TranslateModule } from '@ngx-translate/core';

export interface FilterModel {
  selectedColumns: string[];
  statusFilter: 'all' | 'active' | 'inactive';
  dateFrom?: string | null;
  dateTo?: string | null;
  searchValue?: string;
}

@Component({
  selector: 'app-filter-panel',
  standalone: true,
  imports: [CommonModule, FormsModule, MatButtonModule, MatCheckboxModule, MatIconModule, MatDatepickerModule, MatNativeDateModule, MatFormFieldModule, MatInputModule, TranslateModule],
  templateUrl: './filter-panel.component.html',
  styleUrls: ['./filter-panel.component.scss'],
})
export class FilterPanelComponent implements OnInit {
  @Input() columns: string[] = [];
  @Input() selectedColumns: string[] = [];
  @Input() columnLabels?: { [key: string]: string } | null = null;
  @Input() statusFilter: 'all' | 'active' | 'inactive' = 'all';
  @Input() dateFrom?: string | null = null;
  @Input() dateTo?: string | null = null;
  @Input() searchValue: string = '';

  @Output() apply = new EventEmitter<FilterModel>();
  @Output() close = new EventEmitter<void>();

  // local editable copies
  localSelected = new Set<string>();
  localStatus: 'all'|'active'|'inactive' = 'all';
  localFrom?: string | null = null;
  localTo?: string | null = null;
  localSearch = '';

  ngOnInit(): void {
    this.localSelected = new Set(this.selectedColumns || []);
    this.localStatus = this.statusFilter || 'all';
    this.localFrom = this.dateFrom ?? null;
    this.localTo = this.dateTo ?? null;
    this.localSearch = this.searchValue || '';
  }

  toggleColumn(col: string) {
    if (this.localSelected.has(col)) this.localSelected.delete(col);
    else this.localSelected.add(col);
  }

  doApply() {
    const fmt = (d: any) => {
      if (!d) return null;
      const dt = (d instanceof Date) ? d : new Date(d);
      if (isNaN(dt.getTime())) return null;
      const yyyy = dt.getFullYear();
      const mm = String(dt.getMonth() + 1).padStart(2, '0');
      const dd = String(dt.getDate()).padStart(2, '0');
      return `${yyyy}-${mm}-${dd}`;
    };

    this.apply.emit({
      selectedColumns: Array.from(this.localSelected),
      statusFilter: this.localStatus,
      dateFrom: fmt(this.localFrom),
      dateTo: fmt(this.localTo),
      searchValue: this.localSearch || '',
    });
  }

  doReset() {
    this.localSelected = new Set(this.columns || []);
    this.localStatus = 'all';
    this.localFrom = null;
    this.localTo = null;
    this.localSearch = '';
  // notify parent immediately that filters were cleared
  this.doApply();
  }

  doClose() {
    this.close.emit();
  }
}
