import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { DateFormatterService } from 'src/app/core/services/date-formatter.service';
import { CabecalhoOrdem } from 'src/app/interfaces/cabecalho-ordem';

@Component({
  selector: 'app-task-item',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './task-item.component.html',
  styleUrl: './task-item.component.scss',
})
export class TaskItemComponent {
  @Input() task!: CabecalhoOrdem;
  @Input() showArrow: boolean = true;
  @Output() taskClick = new EventEmitter<CabecalhoOrdem>();

  private dateFormatter = inject(DateFormatterService);

  formatDate(date: Date | string | null | undefined): string {
    return this.dateFormatter.formatDate(date);
  }

  onTaskClick() {
    this.taskClick.emit(this.task);
  }
}

