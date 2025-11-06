import { Component, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { FilterPanelComponent, FilterModel } from '../filter-panel/filter-panel.component';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

export interface FilterDialogData {
  columns: string[];
  columnLabels: { [key: string]: string };
  selectedColumns: string[];
  statusFilter: 'all' | 'active' | 'inactive';
  dateFrom: string | null;
  dateTo: string | null;
  searchValue: string;
}

@Component({
  selector: 'app-filter-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    FilterPanelComponent,
    TranslateModule
  ],
  template: `
    <div class="p-4">
      <h2 mat-dialog-title class="text-lg font-semibold mb-4">
        {{ 'common_action.filter' | translate }}
      </h2>
      <mat-dialog-content>
        <app-filter-panel
          [columns]="data.columns"
          [columnLabels]="data.columnLabels"
          [selectedColumns]="data.selectedColumns"
          [statusFilter]="data.statusFilter"
          [dateFrom]="data.dateFrom"
          [dateTo]="data.dateTo"
          [searchValue]="data.searchValue"
          (apply)="onApply($event)"
          (close)="onClose()">
        </app-filter-panel>
      </mat-dialog-content>
    </div>
  `,
})
export class FilterDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<FilterDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: FilterDialogData
  ) {}

  onApply(model: FilterModel) {
    this.dialogRef.close(model);
  }

  onClose() {
    this.dialogRef.close(null);
  }
}

