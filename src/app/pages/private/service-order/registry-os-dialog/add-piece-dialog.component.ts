import { Component, OnInit, inject } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import {
  MatDialogRef,
  MAT_DIALOG_DATA,
  MatDialogModule,
} from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { TranslateModule } from '@ngx-translate/core';

export interface PieceData {
  piece?: string;
  detail?: string;
}

@Component({
  selector: 'app-add-piece-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    TranslateModule,
  ],
  template: `
    <div class="p-4">
      <h3 class="text-lg font-medium mb-2">
        {{
          data && data.piece
            ? ('orderList.editPieceTitle' | translate)
            : ('orderList.addPieceTitle' | translate)
        }}
      </h3>
      <form [formGroup]="form" class="space-y-4">
        <mat-form-field appearance="outline" class="w-full">
          <mat-label>{{ 'orderList.piece' | translate }}</mat-label>
          <input matInput formControlName="piece" />
        </mat-form-field>
        <mat-form-field appearance="outline" class="w-full">
          <mat-label>{{ 'orderList.detail' | translate }}</mat-label>
          <input matInput formControlName="detail" />
        </mat-form-field>
        <div class="flex justify-end space-x-2">
          <button mat-button mat-dialog-close>
            {{ 'orderList.cancel' | translate }}
          </button>
          <button
            mat-flat-button
            color="primary"
            [disabled]="form.invalid"
            (click)="save()"
          >
            {{
              data && data.piece
                ? ('orderList.update' | translate)
                : ('orderList.add' | translate)
            }}
          </button>
        </div>
      </form>
    </div>
  `,
})
export class AddPieceDialogComponent implements OnInit {
  private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<AddPieceDialogComponent>);
  protected data = inject(MAT_DIALOG_DATA) as PieceData;
  form!: FormGroup;

  ngOnInit() {
    this.form = this.fb.group({
      piece: [this.data.piece || '', Validators.required],
      detail: [this.data.detail || ''],
    });
  }

  save() {
    if (this.form.valid) {
      this.dialogRef.close(this.form.value);
    }
  }
}
