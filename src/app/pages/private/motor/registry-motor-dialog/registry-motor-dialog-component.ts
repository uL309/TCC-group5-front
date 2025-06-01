import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MotorService } from 'src/app/core/services/motor.service';
import { Motor } from 'src/app/interfaces/motor';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatDialogModule } from '@angular/material/dialog';
import { TranslateModule } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
// Update the path below to the correct one for DefaultManagerLayoutComponent
// Example: If the file is named default-manager-layout.component.tsx or is in a different folder, adjust accordingly
import { DefaultManagerLayoutComponent } from 'src/app/components/default-manager-layout/default-manager-layout.component';
import { trigger, transition, query, style, stagger, animate } from '@angular/animations';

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
  isEditMode = false;
  today = new Date();
  minDate: Date = (() => {
  const date = new Date();
  date.setFullYear(date.getFullYear() - 10);
  return date;
})();
  readonly data = inject<{ motor?: Motor }>(MAT_DIALOG_DATA);
  private dialogRef = inject(MatDialogRef<RegistryMotorDialogComponent>);
  private motorService = inject(MotorService);
  private toastr = inject(ToastrService);

  ngOnInit(): void {
    this.isEditMode = !!this.data.motor;
    this.registryForm = new FormBuilder().group({
      marca: [this.data.motor?.marca || '', Validators.required],
      serie_motor: [this.data.motor?.serie_motor || '', Validators.required],
      data_cadastro: [this.data.motor?.data_cadastro || '', Validators.required],
      status: [
        typeof this.data.motor?.status === 'boolean'
          ? this.data.motor.status
          : true,
        Validators.required,
      ],
    });
  }

  submit() {
    if (this.registryForm.invalid) {
      this.registryForm.markAllAsTouched();
      return;
    }

    const motor: Motor = this.registryForm.value;

    if (this.isEditMode && this.data.motor?.id) {
      motor.id = this.data.motor.id;
      this.motorService.atualizar(motor).subscribe({
        next: () => {
          this.toastr.success('Motor atualizado com sucesso!');
          this.dialogRef.close(true);
        },
        error: () => {
          this.toastr.error('Erro ao atualizar motor!');
        },
      });
    } else {
      this.motorService.cadastrar(motor).subscribe({
        next: () => {
          this.toastr.success('Motor cadastrado com sucesso!');
          this.dialogRef.close(true);
        },
        error: () => {
          this.toastr.error('Erro ao cadastrar motor!');
        },
      });
    }
  }
}