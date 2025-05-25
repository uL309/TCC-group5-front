// registry-os-dialog.component.ts
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormArray, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { TranslateModule } from '@ngx-translate/core';

export interface ServiceOrder {
  id?: number;
  engine: string;
  requester: string;
  date: Date;
  status: 'Pendente' | 'Andamento' | 'Concluída';
  description: string;
  pieces: string[];
  hours: number;
}

@Component({
  selector: 'app-registry-os-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatButtonModule,
    MatDividerModule,
    MatIconModule,
    TranslateModule
  ],
  templateUrl: './registry-os-dialog.component.html',
  styleUrls: ['./registry-os-dialog.component.scss']
})
export class RegistryOsDialogComponent implements OnInit {
  private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<RegistryOsDialogComponent>);
  protected data = inject(MAT_DIALOG_DATA) as { os?: ServiceOrder };

  form!: FormGroup;
  engines = ['Motor A', 'Motor B', 'Motor C'];
  statuses: ServiceOrder['status'][] = ['Pendente', 'Andamento', 'Concluída'];

  ngOnInit() {
    this.form = this.fb.group({
      engine: [this.data.os?.engine || '', Validators.required],
      requester: [this.data.os?.requester || '', Validators.required],
      date: [this.data.os?.date || new Date(), Validators.required],
      status: [this.data.os?.status || 'Pendente', Validators.required],
      description: [this.data.os?.description || ''],
      pieces: this.fb.array((this.data.os?.pieces || ['']).map(p => this.fb.control(p))),
      hours: [this.data.os?.hours || 0, Validators.min(0)]
    });
  }

  get pieces() {
    return this.form.get('pieces') as FormArray;
  }

  addPiece() {
    this.pieces.push(this.fb.control(''));
  }

  removePiece(i: number) {
    this.pieces.removeAt(i);
  }

  submit() {
    if (this.form.valid) {
      this.dialogRef.close({ ...this.data.os, ...this.form.value });
    }
  }
}
