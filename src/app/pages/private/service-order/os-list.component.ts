import { Component, OnInit, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatTableModule } from '@angular/material/table';
import { TranslateModule } from '@ngx-translate/core';

interface Os {
  id: number;
  description: string;
  engine: string;
  workPerformed: string;
  attachedFiles: string[];
  status: 'Pendente' | 'Andamento' | 'Concluída';
  hours: number;
}

@Component({
  selector: 'app-os-list',
  standalone: true,
  imports: [
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    RouterModule,
    CommonModule,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatButtonModule,
    MatNativeDateModule,
    ReactiveFormsModule,
    MatIconModule,
    MatMenuModule,
    MatTableModule,
    FormsModule,
    TranslateModule,
  ],
  templateUrl: './os-list.component.html',
  styleUrls: ['./os-list.component.scss'],
})
export class OsListComponent implements OnInit {
  private router = inject(Router);
  readonly osList = signal<Os[]>([]);

  ngOnInit() {
    // Dados mockados
    this.osList.set([
      {
        id: 1,
        description: 'Troca de óleo do motor',
        engine: 'Motor A',
        workPerformed: '',
        attachedFiles: [],
        status: 'Pendente',
        hours: 0,
      },
      {
        id: 2,
        description: 'Manutenção preventiva',
        engine: 'Motor B',
        workPerformed: '',
        attachedFiles: [],
        status: 'Andamento',
        hours: 3,
      },
      {
        id: 3,
        description: 'Reparo de peça',
        engine: 'Motor C',
        workPerformed: '',
        attachedFiles: [],
        status: 'Concluída',
        hours: 5,
      },
    ]);
  }

  createOs() {
    this.router.navigate(['/private/os/create']);
  }

  viewOs(id: number) {
    this.router.navigate([`/private/os/${id}`]);
  }
}
