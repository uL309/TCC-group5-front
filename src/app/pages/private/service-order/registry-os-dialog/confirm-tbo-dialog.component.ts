import { CommonModule } from '@angular/common';
import { Component, Inject } from '@angular/core';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';

@Component({
  selector: 'app-confirm-tbo-dialog',
standalone: true,
    imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    ],
  template: `
    <div style="padding: 24px; max-width: 400px;">
      <h2 mat-dialog-title class="text-lg font-bold mb-2 flex items-center" [style.color]="data.highlight ? '#facc15' : ''">
        <mat-icon [style.color]="data.highlight ? '#facc15' : ''" class="mr-2 pt-1">warning</mat-icon>
        Atenção
      </h2>
      <div class="mb-4 text-sm">
        {{ data.message }}
      </div>
      <div class="flex justify-end gap-2 mt-6">
        <button mat-button (click)="onCancel()">Cancelar</button>
        <button mat-flat-button color="primary" (click)="onConfirm()">Prosseguir</button>
      </div>
    </div>
  `,
})
export class ConfirmTboDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<ConfirmTboDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { message: string; highlight?: boolean; disableProceed?: boolean }
  ) {}  

  onConfirm() {
    this.dialogRef.close(true);
  }

  onCancel() {
    this.dialogRef.close(false);
  }
}
