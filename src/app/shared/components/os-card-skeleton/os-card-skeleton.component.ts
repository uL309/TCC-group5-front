import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SkeletonComponent } from '../skeleton/skeleton.component';

@Component({
  selector: 'app-os-card-skeleton',
  standalone: true,
  imports: [CommonModule, SkeletonComponent],
  template: `
    <div class="os-card-skeleton scroll-reveal">
      <div class="os-card-header-skeleton">
        <div class="os-id-skeleton">
          <app-skeleton type="text" width="80px" height="20px" style="margin-bottom: 8px;"></app-skeleton>
          <app-skeleton type="text" width="120px" height="14px"></app-skeleton>
        </div>
        <app-skeleton type="rectangle" width="80px" height="24px"></app-skeleton>
      </div>
      <div class="os-card-body-skeleton">
        <div class="os-info-row-skeleton">
          <app-skeleton type="text" width="60px" height="14px"></app-skeleton>
          <app-skeleton type="text" width="100px" height="14px"></app-skeleton>
        </div>
        <div class="os-info-row-skeleton">
          <app-skeleton type="text" width="70px" height="14px"></app-skeleton>
          <app-skeleton type="text" width="120px" height="14px"></app-skeleton>
        </div>
        <div class="os-info-row-skeleton">
          <app-skeleton type="text" width="80px" height="14px"></app-skeleton>
          <app-skeleton type="text" width="90px" height="14px"></app-skeleton>
        </div>
        <app-skeleton type="text" width="100%" height="40px" style="margin-top: 12px;"></app-skeleton>
      </div>
      <div class="os-card-footer-skeleton">
        <app-skeleton type="rectangle" width="60px" height="32px"></app-skeleton>
      </div>
    </div>
  `,
  styles: [`
    @use "sass:map";
    @use "../../../../styles/_theme-colors.scss" as theme-colors;

    $neutral: theme-colors.$neutral-palette;
    $light-bg: map.get($neutral, 100);

    .os-card-skeleton {
      background: $light-bg;
      border-radius: 16px;
      padding: 20px;
      border: 2px solid map.get($neutral, 90);
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
      display: flex;
      flex-direction: column;
      gap: 16px;
      transition: all 0.3s;
    }

    .os-card-header-skeleton {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
    }

    .os-card-body-skeleton {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .os-info-row-skeleton {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .os-card-footer-skeleton {
      display: flex;
      justify-content: flex-end;
      padding-top: 12px;
      border-top: 1px solid map.get($neutral, 90);
    }

    // Dark mode
    :host-context(body.dark) .os-card-skeleton {
      background: map.get($neutral, 12);
      border-color: map.get($neutral, 20);
    }

    :host-context(body.dark) .os-card-footer-skeleton {
      border-top-color: map.get($neutral, 20);
    }
  `]
})
export class OsCardSkeletonComponent {}

