import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
import { MatDatepickerModule } from '@angular/material/datepicker';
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
  imports: [CommonModule, FormsModule, MatButtonModule, MatCheckboxModule, MatIconModule, MatDatepickerModule, MatFormFieldModule, MatInputModule, TranslateModule],
  templateUrl: './filter-panel.component.html',
  styleUrls: ['./filter-panel.component.scss'],
})
export class FilterPanelComponent implements OnInit {
  @Input() columns: string[] = [];
  @Input() selectedColumns: string[] = [];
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
    this.apply.emit({
      selectedColumns: Array.from(this.localSelected),
      statusFilter: this.localStatus,
      dateFrom: this.localFrom ?? null,
      dateTo: this.localTo ?? null,
      searchValue: this.localSearch || '',
    });
  }

  doReset() {
    this.localSelected = new Set(this.columns || []);
    this.localStatus = 'all';
    this.localFrom = null;
    this.localTo = null;
    this.localSearch = '';
  }

  doClose() {
    this.close.emit();
  }
}
