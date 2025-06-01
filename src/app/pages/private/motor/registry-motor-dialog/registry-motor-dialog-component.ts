import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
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

  translate = inject(TranslateService);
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

  // Exibe o toast de carregamento e guarda a referência
  const loadingToast = this.toastr.info(this.translate.instant('loading'), '', { disableTimeOut: true });

  const serviceMethod = this.isEditMode
    ? this.motorService.atualizar
    : this.motorService.cadastrar;

  serviceMethod.call(this.motorService, this.registryForm.value).subscribe({
    next: (res) => {
      this.toastr.clear(loadingToast.toastId); // Remove o toast de carregamento
      this.toastr.success(this.translate.instant('success.generic'));
      this.dialogRef.close();
    },
    error: (err) => {
      this.toastr.clear(loadingToast.toastId); // Remove o toast de carregamento
      const message = err?.error || this.translate.instant('login.error');
      this.toastr.error(message);
    },
  });
}
}