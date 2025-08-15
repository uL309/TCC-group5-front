import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { UserRole } from '../../../core/models/user-role.enum';
import { PecaService } from '../../../core/services/peca.service';
import { Peca } from '../../../interfaces/peca';
import { RegistryPecaDialogComponent } from './registry-peca-dialog/registry-peca-dialog.component';
import { DataSectionComponent } from 'src/app/shared/data-section/data-section.component';
// import { PecaService } from 'src/app/core/services/peca.service';
// import { RegistryPecaDialogComponent } from 'src/app/pages/private/peca/registry-peca-dialog/registry-peca-dialog.component';

@Component({
  selector: 'app-peca',
  templateUrl: './peca.component.html',
  styleUrls: ['./peca.component.scss'],
  standalone: true,
  imports: [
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
    DataSectionComponent
  ],
})
export class PecaComponent implements OnInit {
  private dialog = inject(MatDialog);
  private translate = inject(TranslateService);
  private pecaService = inject(PecaService);
  private router = inject(Router);
  private toast = inject(ToastrService);

  displayedColumns = [
    'nome',
    'num_serie',
    'categoria',
    'fornecedor',
    'data_aquisicao',
    'valor',
    'status',
    'acoes',
  ];

  dataSource = new MatTableDataSource<Peca>([]);
  searchValue = '';
  roleType!: UserRole;
  pecaForm!: FormGroup;

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.listar();

    this.dataSource.filterPredicate = (data: Peca, filter: string) => {
      const ft = filter.trim().toLowerCase();

      const ativoText = this.translate
        .instant('user.status.active')
        .toLowerCase();
      const inativoText = this.translate
        .instant('user.status.inactive')
        .toLowerCase();

      if (ft === ativoText) return data.status === true;
      if (ft === inativoText) return data.status === false;

      return this.displayedColumns.some((col) => {
        if (col === 'status') return false;
        const cell = (data as any)[col];
        return cell != null && cell.toString().toLowerCase().includes(ft);
      });
    };
  }
  listar() {
    this.pecaService.listar().subscribe({
      next: (users) => {
        // Ordena pelo mais recente (data_aquisicao decrescente)
        this.dataSource.data = users.sort((a, b) => {
          const dateA = new Date(a.data_aquisicao).getTime();
          const dateB = new Date(b.data_aquisicao).getTime();
          return dateB - dateA;
        });
      },
      error: (err) => console.error(err),
    });
  }

  applyFilter() {
    this.dataSource.filter = this.searchValue.trim().toLowerCase();
  }
  atualizarStatus(peca: Peca) {
    const updatedPecas: Peca = {
      ...peca,
      status: !peca.status,
    };

    this.pecaService.atualizar(updatedPecas).subscribe({
      next: () => {
        peca.status = updatedPecas.status;
        this.toast.success(this.translate.instant('user.statusUpdated'));
      },
      error: (err) => console.error('Erro ao atualizar status', err),
    });
  }
  openEditPecaDialog(user?: Peca): void {
    const dialogRef = this.dialog.open(RegistryPecaDialogComponent, {
      width: '100%',
      maxWidth: '600px',
      autoFocus: false,
      data: { user, roletype: this.roleType },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.listar();
      }
    });
  }
}
