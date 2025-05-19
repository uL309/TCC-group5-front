import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatButtonModule } from '@angular/material/button';
import { MatNativeDateModule } from '@angular/material/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { TranslateService } from '@ngx-translate/core';
import { Router } from '@angular/router';
import { MatTableDataSource } from '@angular/material/table';
import { ToastrService } from 'ngx-toastr';
import { Peca } from '../../../interfaces/peca'; 
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatTableModule } from '@angular/material/table';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { RegistryPecaDialogComponent } from './registry-peca-dialog/registry-peca-dialog.component';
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
    TranslateModule
  ]
})
export class PecaComponent implements OnInit {
  private dialog = inject(MatDialog);
  private translate = inject(TranslateService);
  // private pecaService = inject(PecaService);
  private router = inject(Router);
  private toast = inject(ToastrService);

  displayedColumns = [
    'nome',
    'num_serie',
    'data_aquisicao',
    'status',
    'categoria',
    'id_engenheiro',
    'acoes',
  ];

  dataSource = new MatTableDataSource<Peca>([]);
  searchValue = '';

  pecaForm!: FormGroup;

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.pecaForm = this.fb.group({
      nome: ['', Validators.required],
      num_serie: ['', Validators.required],
      data_aquisicao: ['', Validators.required],
      status: ['', Validators.required],
      categoria: ['', Validators.required],
      id_engenheiro: [null, [Validators.required, Validators.min(1)]],
    });

    // this.listar();

    this.dataSource.filterPredicate = (data: Peca, filter: string) => {
      const ft = filter.trim().toLowerCase();

      const ativoText = this.translate.instant('peca.status.active').toLowerCase();
      const inativoText = this.translate.instant('peca.status.inactive').toLowerCase();

      if (ft === ativoText) return data.status === 'ativo';
      if (ft === inativoText) return data.status === 'inativo';

      return this.displayedColumns.some((col) => {
        if (col === 'acoes') return false;
        const cell = (data as any)[col];
        return cell != null && cell.toString().toLowerCase().includes(ft);
      });
    };
  }

  // listar() {
  //   this.pecaService.listar().subscribe({
  //     next: (pecas) => (this.dataSource.data = pecas),
  //     error: (err) => console.error(err),
  //   });
  // }

  applyFilter() {
    this.dataSource.filter = this.searchValue.trim().toLowerCase();
  }

   openEditPecaDialog(peca?: Peca): void {
     const dialogRef = this.dialog.open(RegistryPecaDialogComponent, {
       width: '100%',
       maxWidth: '600px',
       autoFocus: false,
       data: { peca },
     });

     dialogRef.afterClosed().subscribe((result) => {
       if (result !== undefined) {
         //this.listar();
       }
     });
   }

  // atualizarStatus(peca: Peca) {
  //   const updatedPeca: Peca = {
  //     ...peca,
  //     status: peca.status === 'ativo' ? 'inativo' : 'ativo',
  //   };

  //   this.pecaService.atualizar(updatedPeca).subscribe({
  //     next: () => {
  //       peca.status = updatedPeca.status;
  //       this.toast.success(this.translate.instant('peca.statusUpdated'));
  //     },
  //     error: (err) => console.error('Erro ao atualizar status', err),
  //   });
  // }

  onSubmit(): void {
    if (this.pecaForm.valid) {
      // Aqui você pode enviar os dados para o backend
      console.log('Dados da peça:', this.pecaForm.value);
      // Exemplo: this.pecaService.registrarPeca(this.pecaForm.value).subscribe(...)
    }
  }
}

// If you still need a module for some reason, import the standalone component instead of declaring it
@NgModule({
  imports: [
    PecaComponent
  ]
})
export class PecaModule { }