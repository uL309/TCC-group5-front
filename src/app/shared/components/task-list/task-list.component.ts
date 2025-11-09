import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { RouterModule } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { TaskItemComponent } from '../task-item/task-item.component';
import { CabecalhoOrdem } from 'src/app/interfaces/cabecalho-ordem';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    TranslateModule,
    TaskItemComponent
  ],
  templateUrl: './task-list.component.html',
  styleUrl: './task-list.component.scss',
})
export class TaskListComponent {
  @Input() tasks: CabecalhoOrdem[] = [];
  @Input() title: string = '';
  @Input() titleKey: string = ''; // Para tradução
  @Input() icon: string = 'assignment';
  @Input() emptyMessage: string = 'Nenhuma tarefa encontrada';
  @Input() emptyMessageKey: string = ''; // Para tradução
  @Input() viewAllLink: string = '';
  @Input() viewAllText: string = 'Ver todas';
  @Input() viewAllTextKey: string = ''; // Para tradução
  @Input() animationDelay: string = '0s';
  @Output() taskClick = new EventEmitter<CabecalhoOrdem>();

  onTaskClick(task: CabecalhoOrdem) {
    this.taskClick.emit(task);
  }
}

