import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-metric-card',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './metric-card.component.html',
  styleUrl: './metric-card.component.scss',
})
export class MetricCardComponent {
  @Input() icon: string = '';
  @Input() iconColor: string = '#0069ff';
  @Input() iconBackground: string = 'rgba(0, 105, 255, 0.1)';
  @Input() value: string | number = 0;
  @Input() label: string = '';
  @Input() labelKey: string = ''; // Para tradução
  @Input() period: string = ''; // Período ex: "(Jan/2025)" ou "(13-19 Jan)"
  @Input() animationDelay: string = '0s';
}

