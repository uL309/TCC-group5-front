import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SkeletonComponent } from '../skeleton/skeleton.component';

@Component({
  selector: 'app-metric-card-skeleton',
  standalone: true,
  imports: [CommonModule, SkeletonComponent],
  template: `
    <div class="metric-card-skeleton fade-in-up" [style.animation-delay]="animationDelay">
      <app-skeleton type="circle" width="48px" height="48px"></app-skeleton>
      <div class="metric-content-skeleton">
        <app-skeleton type="text" width="60px" height="24px" style="margin-bottom: 8px;"></app-skeleton>
        <app-skeleton type="text" width="100px" height="16px"></app-skeleton>
      </div>
    </div>
  `,
  styles: [`
    @use "sass:map";
    @use "../../../../styles/_theme-colors.scss" as theme-colors;

    $neutral: theme-colors.$neutral-palette;
    $light-bg: map.get($neutral, 100);

    .metric-card-skeleton {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 20px;
      background: $light-bg;
      border-radius: 16px;
      border: 2px solid map.get($neutral, 90);
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
      transition: all 0.3s;
    }

    .metric-content-skeleton {
      display: flex;
      flex-direction: column;
      flex: 1;
    }

    // Dark mode
    :host-context(body.dark) .metric-card-skeleton {
      background: map.get($neutral, 12);
      border-color: map.get($neutral, 20);
    }

    // Animation
    @keyframes fade-in-up {
      from {
        opacity: 0;
        transform: translateY(10px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .fade-in-up {
      animation: fade-in-up 0.4s ease-out forwards;
    }
  `]
})
export class MetricCardSkeletonComponent {
  @Input() animationDelay: string = '0s';
}

