import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SkeletonComponent } from '../skeleton/skeleton.component';

@Component({
  selector: 'app-card-skeleton',
  standalone: true,
  imports: [CommonModule, SkeletonComponent],
  template: `
    <div class="card-skeleton fade-in-up" [style.animation-delay]="animationDelay">
      <div class="card-header-skeleton">
        <app-skeleton type="text" width="150px" height="20px"></app-skeleton>
      </div>
      <div class="card-body-skeleton">
        <ng-content></ng-content>
        @if (!hasCustomContent) {
          @for (item of [1,2,3]; track item) {
            <div class="skeleton-row">
              <app-skeleton type="text" width="60%" height="16px"></app-skeleton>
              <app-skeleton type="text" width="30%" height="16px"></app-skeleton>
            </div>
          }
        }
      </div>
    </div>
  `,
  styles: [`
    @use "sass:map";
    @use "../../../../styles/_theme-colors.scss" as theme-colors;

    $neutral: theme-colors.$neutral-palette;
    $light-bg: map.get($neutral, 100);

    .card-skeleton {
      background: $light-bg;
      border-radius: 16px;
      padding: 20px;
      border: 2px solid map.get($neutral, 90);
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .card-header-skeleton {
      padding-bottom: 12px;
      border-bottom: 1px solid map.get($neutral, 90);
    }

    .card-body-skeleton {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .skeleton-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
    }

    // Dark mode
    :host-context(body.dark) .card-skeleton {
      background: map.get($neutral, 12);
      border-color: map.get($neutral, 20);
    }

    :host-context(body.dark) .card-header-skeleton {
      border-bottom-color: map.get($neutral, 20);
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
export class CardSkeletonComponent {
  @Input() animationDelay: string = '0s';
  @Input() hasCustomContent: boolean = false;
}

