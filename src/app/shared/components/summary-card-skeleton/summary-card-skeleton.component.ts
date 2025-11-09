import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SkeletonComponent } from '../skeleton/skeleton.component';

@Component({
  selector: 'app-summary-card-skeleton',
  standalone: true,
  imports: [CommonModule, SkeletonComponent],
  template: `
    <div class="summary-card-skeleton">
      <div class="summary-card-header">
        <app-skeleton type="text" width="60px" height="16px"></app-skeleton>
      </div>
      <div class="summary-card-value">
        <app-skeleton type="text" width="40px" height="32px"></app-skeleton>
      </div>
    </div>
  `,
  styles: [`
    @use "sass:map";
    @use "../../../../styles/_theme-colors.scss" as theme-colors;

    $neutral: theme-colors.$neutral-palette;

    .summary-card-skeleton {
      background: map.get($neutral, 100);
      border-radius: 12px;
      padding: 20px;
      border: 1px solid map.get($neutral, 90);
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .summary-card-header {
      display: flex;
      align-items: center;
    }

    .summary-card-value {
      display: flex;
      align-items: center;
    }

    // Dark mode
    :host-context(body.dark) .summary-card-skeleton {
      background: map.get($neutral, 12);
      border-color: map.get($neutral, 20);
    }
  `]
})
export class SummaryCardSkeletonComponent {}

