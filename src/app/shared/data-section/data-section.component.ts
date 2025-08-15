import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-data-section',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './data-section.component.html',
  styleUrl: './data-section.component.scss',
})
export class DataSectionComponent {
  @Input() title?: string;
}
