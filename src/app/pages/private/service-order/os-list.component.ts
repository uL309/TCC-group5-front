import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { trigger, transition, style, animate } from '@angular/animations';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDividerModule } from '@angular/material/divider';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { RouterModule } from '@angular/router';
import {
  RegistryOsDialogComponent,
  ServiceOrder,
} from './registry-os-dialog/registry-os-dialog.component';
import { MatDialog } from '@angular/material/dialog';

interface Os {
  id: number;
  description: string;
  engine: string;
  requester: string;
  date: Date;
  engineer?: string;
  pieces: string[];
  status: 'Pendente' | 'Andamento' | 'Concluída';
  hours: number;
}

@Component({
  selector: 'app-os-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    TranslateModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatDividerModule,
  ],
  templateUrl: './os-list.component.html',
  styleUrls: ['./os-list.component.scss'],
  animations: [
    trigger('listAnimation', [
      transition('* <=> *', [
        style({ opacity: 0, transform: 'translateY(-10px)' }),
        animate(
          '400ms ease-out',
          style({ opacity: 1, transform: 'translateY(0)' })
        ),
      ]),
    ]),
  ],
})
export class OsListComponent implements OnInit {
  private router = inject(Router);
  readonly osList = signal<Os[]>([]);
  readonly today = signal<Date>(new Date());
  private dialog = inject(MatDialog);

  // filtros
  readonly filterText = signal<string>('');
  readonly selectedStatus = signal<'All' | Os['status']>('All');
  readonly statuses: ('All' | Os['status'])[] = [
    'All',
    'Pendente',
    'Andamento',
    'Concluída',
  ];

  // Computed list: filter by status and search term across id, description, engine, pieces
  readonly filteredList = computed(() => {
    const term = this.filterText().toLowerCase();
    return this.osList()
      .filter(
        (os) =>
          this.selectedStatus() === 'All' || os.status === this.selectedStatus()
      )
      .filter((os) => {
        if (!term) return true;
        const inId = os.id.toString().includes(term);
        const inDescription = os.description.toLowerCase().includes(term);
        const inEngine = os.engine.toLowerCase().includes(term);
        const inRequester = os.requester.toLowerCase().includes(term);
        const inEngineer = os.engineer?.toLowerCase().includes(term) || false;
        const inPieces = os.pieces.some((p) => p.toLowerCase().includes(term));
        return (
          inId ||
          inDescription ||
          inEngine ||
          inRequester ||
          inEngineer ||
          inPieces
        );
      });
  });

  ngOnInit() {
    this.osList.set([
      {
        id: 1,
        description: 'Troca de óleo do motor',
        engine: 'Motor A',
        requester: 'Maria Silva',
        date: new Date(2024, 5, 10),
        engineer: '',
        pieces: ['Filtro de óleo', 'Parafuso M8'],
        status: 'Pendente',
        hours: 0,
      },
      {
        id: 2,
        description: 'Manutenção preventiva',
        engine: 'Motor B',
        requester: 'João Pereira',
        date: new Date(2024, 5, 8),
        engineer: 'Eng. Carlos',
        pieces: ['Óleo lubrificante', 'Anel de vedação'],
        status: 'Andamento',
        hours: 3,
      },
      {
        id: 3,
        description: 'Reparo de peça',
        engine: 'Motor C',
        requester: 'Ana Souza',
        date: new Date(2024, 5, 5),
        engineer: '',
        pieces: ['Parafuso M6', 'Arruela'],
        status: 'Concluída',
        hours: 5,
      },
    ]);
  }

  onSearch(text: string) {
    this.filterText.set(text);
  }
  onStatusFilter(status: 'All' | Os['status']) {
    this.selectedStatus.set(status);
  }
  createOs() {
    this.router.navigate(['/private/os/create']);
  }
  viewOs(id: number) {
    this.router.navigate([`/private/os/${id}`]);
  }
  trackByOsId(_: number, os: Os) {
    return os.id;
  }
  openOsDialog(os?: ServiceOrder) {
    const ref = this.dialog.open(RegistryOsDialogComponent, {
      width: '100%',
      maxWidth: '800px',
      data: { os },
    });

    ref.afterClosed().subscribe((result) => {
      if (result) {
        console.log('OS salva/atualizada:', result);
      }
    });
  }
}
