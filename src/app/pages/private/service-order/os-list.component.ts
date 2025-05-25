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
  // Agora cada peça inclui nome e detalhe
  pieces: Array<{ piece: string; detail: string }>;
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
    MatDividerModule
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
  private dialog = inject(MatDialog);
  readonly osList = signal<Os[]>([]);
  readonly today = signal<Date>(new Date());

  // filtros
  readonly filterText = signal<string>('');
  readonly selectedStatus = signal<'All' | Os['status']>('All');
  readonly statuses: ('All' | Os['status'])[] = [
    'All',
    'Pendente',
    'Andamento',
    'Concluída',
  ];

  // Lista filtrada: busca em id, descrição, motor, solicitante, engenheiro, e peças (nome)
  readonly filteredList = computed(() => {
    const term = this.filterText().toLowerCase();
    return this.osList()
      .filter(
        (os) =>
          this.selectedStatus() === 'All' || os.status === this.selectedStatus()
      )
      .filter((os) => {
        if (!term) return true;
        return [
          os.id.toString(),
          os.description,
          os.engine,
          os.requester,
          os.engineer || '',
        ]
          .concat(os.pieces.map((p) => p.piece))
          .some((field) => field.toLowerCase().includes(term));
      });
  });

  ngOnInit() {
    this.osList.set([
      // Mock: cada peça agora tem detail vazio
      {
        id: 1,
        description: 'Troca de óleo do motor',
        engine: 'Motor A',
        requester: 'Maria Silva',
        date: new Date(2024, 5, 10),
        engineer: '',
        pieces: [
          { piece: 'Filtro de óleo', detail: '' },
          { piece: 'Parafuso M8', detail: '' },
        ],
        status: 'Pendente',
        hours: 0,
      },
      {
        id: 2,
        description: 'Manutenção preventiva',
        engine: 'Motor B',
        requester: 'João Pereira',
        date: new Date(2024, 5, 8),
        engineer: 'Carlos',
        pieces: [
          { piece: 'Óleo lubrificante', detail: '' },
          { piece: 'Anel de vedação', detail: '' },
        ],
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
        pieces: [
          { piece: 'Parafuso M6', detail: '' },
          { piece: 'Arruela', detail: '' },
        ],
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
    this.openRegistryOsDialog();
  }

  viewOs(os: Os) {
    // Usamos diretamente, pois Os tem mesma estrutura de ServiceOrder agora
    const serviceOrder: ServiceOrder = {
      ...os,
    };
    this.openRegistryOsDialog(serviceOrder);
  }

  openRegistryOsDialog(os?: ServiceOrder) {
    const dialogRef = this.dialog.open(RegistryOsDialogComponent, {
      width: '100%',
      maxWidth: '600px',
      data: { os },
    });
    dialogRef.afterClosed().subscribe((result?: ServiceOrder) => {
      if (result) {
        console.log('OS salva/atualizada:', result);
        // TODO: salvar no backend e atualizar this.osList
      }
    });
  }

  trackByOsId(_: number, os: Os) {
    return os.id;
  }
}
