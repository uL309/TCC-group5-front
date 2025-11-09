import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SkeletonComponent } from '../skeleton/skeleton.component';

@Component({
  selector: 'app-task-list-skeleton',
  standalone: true,
  imports: [CommonModule, SkeletonComponent],
  template: `
    <div class="task-list-skeleton fade-in-up" [style.animation-delay]="animationDelay">
      <div class="task-list-header-skeleton">
        <app-skeleton type="text" width="150px" height="20px"></app-skeleton>
      </div>
      <div class="task-list-body-skeleton">
        @for (item of [1,2,3,4,5]; track item) {
          <div class="task-item-skeleton">
            <app-skeleton type="circle" width="40px" height="40px"></app-skeleton>
            <div class="task-content-skeleton">
              <app-skeleton type="text" width="70%" height="16px" style="margin-bottom: 8px;"></app-skeleton>
              <app-skeleton type="text" width="50%" height="14px"></app-skeleton>
            </div>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    @use "sass:map";
    @use "../../../../styles/_theme-colors.scss" as theme-colors;

    $neutral: theme-colors.$neutral-palette;
    $light-bg: map.get($neutral, 100);

    .task-list-skeleton {
      background: $light-bg;
      border-radius: 16px;
      padding: 20px;
      border: 2px solid map.get($neutral, 90);
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
    }

    .task-list-header-skeleton {
      margin-bottom: 16px;
      padding-bottom: 12px;
      border-bottom: 1px solid map.get($neutral, 90);
    }

    .task-list-body-skeleton {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .task-item-skeleton {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px;
      border-radius: 8px;
    }

    .task-content-skeleton {
      display: flex;
      flex-direction: column;
      flex: 1;
    }

    // Dark mode
    :host-context(body.dark) .task-list-skeleton {
      background: map.get($neutral, 12);
      border-color: map.get($neutral, 20);
    }

    :host-context(body.dark) .task-list-header-skeleton {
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
export class TaskListSkeletonComponent {
  @Input() animationDelay: string = '0s';
  @Input() itemCount: number = 5;
}

