import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-skeleton',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div 
      class="skeleton" 
      [class.skeleton-text]="type === 'text'"
      [class.skeleton-card]="type === 'card'"
      [class.skeleton-circle]="type === 'circle'"
      [class.skeleton-rectangle]="type === 'rectangle'"
      [style.width]="width"
      [style.height]="height"
      [style.border-radius]="borderRadius">
    </div>
  `,
  styles: [`
    @use "sass:map";
    @use "../../../../styles/_theme-colors.scss" as theme-colors;

    $neutral: theme-colors.$neutral-palette;

    .skeleton {
      background: linear-gradient(
        90deg,
        map.get($neutral, 95) 25%,
        map.get($neutral, 90) 50%,
        map.get($neutral, 95) 75%
      );
      background-size: 200% 100%;
      animation: shimmer 1.5s ease-in-out infinite;
      display: block;
      position: relative;
      overflow: hidden;
    }

    .skeleton-text {
      height: 1em;
      border-radius: 4px;
    }

    .skeleton-card {
      border-radius: 12px;
      padding: 20px;
    }

    .skeleton-circle {
      border-radius: 50%;
    }

    .skeleton-rectangle {
      border-radius: 8px;
    }

    @keyframes shimmer {
      0% {
        background-position: -200% 0;
      }
      100% {
        background-position: 200% 0;
      }
    }

    // Dark mode
    :host-context(body.dark) .skeleton {
      background: linear-gradient(
        90deg,
        rgba(255, 255, 255, 0.05) 25%,
        rgba(255, 255, 255, 0.08) 50%,
        rgba(255, 255, 255, 0.05) 75%
      );
      background-size: 200% 100%;
    }
  `]
})
export class SkeletonComponent {
  @Input() type: 'text' | 'card' | 'circle' | 'rectangle' = 'text';
  @Input() width: string = '100%';
  @Input() height: string = '1em';
  @Input() borderRadius: string = '';
}

