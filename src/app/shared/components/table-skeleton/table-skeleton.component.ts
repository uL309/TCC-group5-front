import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SkeletonComponent } from '../skeleton/skeleton.component';

@Component({
  selector: 'app-table-skeleton',
  standalone: true,
  imports: [CommonModule, SkeletonComponent],
  template: `
    <div class="table-skeleton-container" [style.--cols]="columns.length">
      <!-- Header skeleton -->
      <div class="table-header-skeleton">
        @for (col of columns; track $index) {
          <div class="header-cell-skeleton">
            <app-skeleton type="text" [width]="col.headerWidth || '100px'" height="16px"></app-skeleton>
          </div>
        }
      </div>
      
      <!-- Rows skeleton -->
      @for (row of rowsArray; track $index) {
        <div class="table-row-skeleton" [style.animation-delay]="($index * 0.05) + 's'">
          @for (col of columns; track colIndex; let colIndex = $index) {
            <div class="table-cell-skeleton">
              <app-skeleton 
                [type]="col.type || 'text'" 
                [width]="col.width || '100px'" 
                [height]="col.height || '14px'">
              </app-skeleton>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    @use "sass:map";
    @use "../../../../styles/_theme-colors.scss" as theme-colors;

    $neutral: theme-colors.$neutral-palette;

    .table-skeleton-container {
      display: flex;
      flex-direction: column;
      border: 1px solid map.get($neutral, 90);
      border-radius: 8px;
      overflow: hidden;
      background: map.get($neutral, 100);
    }

    .table-header-skeleton {
      display: grid;
      grid-template-columns: repeat(var(--cols, 1), 1fr);
      gap: 16px;
      padding: 16px;
      background: map.get($neutral, 95);
      border-bottom: 2px solid map.get($neutral, 90);
    }

    .header-cell-skeleton {
      display: flex;
      align-items: center;
    }

    .table-row-skeleton {
      display: grid;
      grid-template-columns: repeat(var(--cols, 1), 1fr);
      gap: 16px;
      padding: 16px;
      border-bottom: 1px solid map.get($neutral, 90);
      animation: fadeIn 0.3s ease-out;
      animation-fill-mode: both;
    }

    .table-cell-skeleton {
      display: flex;
      align-items: center;
    }

    @keyframes fadeIn {
      from {
        opacity: 0;
        transform: translateY(4px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    // Dark mode - garantir cores escuras
    :host-context(body.dark) .table-skeleton-container {
      background: map.get($neutral, 12) !important;
      border-color: map.get($neutral, 20) !important;
    }

    :host-context(body.dark) .table-header-skeleton {
      background: map.get($neutral, 17) !important;
      border-bottom-color: map.get($neutral, 20) !important;
    }

    :host-context(body.dark) .table-row-skeleton {
      background: map.get($neutral, 12) !important;
      border-bottom-color: map.get($neutral, 20) !important;
    }
    
    :host-context(body.dark) .header-cell-skeleton,
    :host-context(body.dark) .table-cell-skeleton {
      background: transparent !important;
    }
  `]
})
export class TableSkeletonComponent {
  @Input() rows: number = 5;
  @Input() columns: Array<{
    headerWidth?: string;
    width?: string;
    height?: string;
    type?: 'text' | 'rectangle' | 'circle';
  }> = [];

  get rowsArray(): number[] {
    return Array.from({ length: this.rows }, (_, i) => i);
  }
}

