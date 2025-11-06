import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { MotorService } from 'src/app/core/services/motor.service';
import { Motor } from 'src/app/interfaces/motor';
// Update the path below to the correct one for DefaultManagerLayoutComponent
// Example: If the file is named default-manager-layout.component.tsx or is in a different folder, adjust accordingly
import { animate, query, stagger, style, transition, trigger } from '@angular/animations';
import { DefaultManagerLayoutComponent } from 'src/app/components/default-manager-layout/default-manager-layout.component';
import { ClienteService } from 'src/app/core/services/cliente.service';
import { TipomotorService } from 'src/app/core/services/tipomotor.service';
import { Cliente } from 'src/app/interfaces/cliente';
import { tipoMotor } from 'src/app/interfaces/tipo-motor';
export interface DialogData {
  user: Motor;
}
@Component({
  selector: 'app-registry-motor-dialog',
  templateUrl: './registry-motor-dialog-component.html',
  styleUrls: ['./registry-motor-dialog-component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatDatepickerModule,
    MatDialogModule,
    TranslateModule,
    DefaultManagerLayoutComponent // Use o componente, não o módulo
  ],
  animations: [
    trigger('staggerInputs', [
      transition(':enter', [
        query(
          '.stagger-input',
          [
            style({ opacity: 0, transform: 'translateY(12px)' }),
            stagger(
              150,
              animate(
                '400ms ease-out',
                style({ opacity: 1, transform: 'none' })
              )
            ),
          ],
          { optional: true }
        ),
      ]),
    ]),
  ]
})
export class RegistryMotorDialogComponent implements OnInit {
  registryForm!: FormGroup;
  today = new Date();
  minDate: Date = (() => {
  const date = new Date();
  date.setFullYear(date.getFullYear() - 10);
  return date;
})();
  readonly data = inject<DialogData>(MAT_DIALOG_DATA);
  private dialogRef = inject(MatDialogRef<RegistryMotorDialogComponent>);
  private motorService = inject(MotorService);
  private tipomotorService = inject(TipomotorService);
  private clienteService = inject(ClienteService);
  private toastr = inject(ToastrService);
  marcaMotor: tipoMotor[] = [];
  modeloMotor: tipoMotor[] = [];
  clientes : Cliente[] = [];
  user: Motor = this.data.user;
  isEditMode = !!this.user;
  translate = inject(TranslateService);

  ngOnInit(): void {
  this.registryForm = new FormGroup({
    id : new FormControl(''),
    marca: new FormControl('', [Validators.required]),
    modelo: new FormControl('', [Validators.required]),
    serie_motor: new FormControl('', [Validators.required]),
    data_cadastro: new FormControl('', [Validators.required]),
    status: new FormControl(true),
    cliente_cpf: new FormControl('', [Validators.required]),
    horas_operacao: new FormControl('', [Validators.required, Validators.min(1)]),
  });

  // Carrega tipos de motor
  this.tipomotorService.listarTipoMotores().subscribe({
    next: (lista) => {
      const marcasUnicas = Array.from(new Set(lista.map(m => m.marca)))
        .map(marca => lista.find(m => m.marca === marca))
        .filter((m): m is tipoMotor => !!m);
      this.marcaMotor = marcasUnicas;
    },
    error: () => {
      this.toastr.error('Erro ao carregar tipos de motor');
      this.marcaMotor = [];
    }
  });

  // Carrega clientes ao entrar na tela
  this.buscarClientes();

  if (this.isEditMode) {
    this.buscarModeloporMarca(this.user?.marca, () => {
      this.registryForm.patchValue(this.user);
    });
  }

  this.registryForm.get('marca')?.valueChanges.subscribe((marca) => {
    this.registryForm.get('fornecedor')?.setValue('');
    if (marca) {
      this.buscarModeloporMarca(marca);
    } else {
      this.modeloMotor = [];
    }
  });
}
 buscarModeloporMarca(marca: string, afterLoad?: () => void) {
    this.tipomotorService.buscarPorMarca(marca).subscribe({
      next: (motores) => {
        this.modeloMotor = motores;
        if (afterLoad) afterLoad();
      },
      error: (err) => {
        this.modeloMotor = [];
        this.toastr.error(this.translate.instant('error.loadingSuppliers'));
      },
    });
  }

  buscarClientes(){
    return this.clienteService.listar().subscribe({
      next: (clientes) => {
        this.clientes = clientes;
      },
      error: (err) => {
        this.toastr.error(this.translate.instant('error.loadingClients'));
      },
    });
  }

submit() {
  if (this.registryForm.invalid) {
    this.registryForm.markAllAsTouched();
    return;
  }
  
  const serviceMethod = this.isEditMode
    ? this.motorService.atualizar
    : this.motorService.cadastrar;

  serviceMethod.call(this.motorService, this.registryForm.value).subscribe({
    next: (res) => {
      this.toastr.success(this.translate.instant('success.generic'));
      this.dialogRef.close(true);
    },
    error: (err) => {
      const message = err?.error || this.translate.instant('error.unexpected');
      this.toastr.error(message);
    },
  });
}
}