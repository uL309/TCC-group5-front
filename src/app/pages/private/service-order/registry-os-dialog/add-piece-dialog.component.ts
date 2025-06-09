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
import { PecaService } from 'src/app/core/services/peca.service';
import { Peca } from 'src/app/interfaces/peca';
import { MatNativeDateModule } from '@angular/material/core';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatDividerModule } from '@angular/material/divider';
import { MatSelectModule } from '@angular/material/select';

export interface PieceData {
  piece?: string;
  name?: string;
  quantity?: number;
  hours?: number;
  engineer?: string;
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
    MatSelectModule,
    MatAutocompleteModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatDividerModule,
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
          <mat-select formControlName="piece" required>
            <mat-option *ngFor="let piece of pieces" [value]="piece.id">{{
              piece.nome
            }}</mat-option>
          </mat-select>
        </mat-form-field>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <mat-form-field appearance="outline" class="w-full">
            <mat-label>{{ 'orderList.quantity' | translate }}</mat-label>
            <input matInput type="number" formControlName="quantity" />
          </mat-form-field>
          <mat-form-field appearance="outline" class="w-full stagger-input">
            <mat-label>{{ 'orderList.hours' | translate }}</mat-label>
            <input matInput type="number" formControlName="hours" />
          </mat-form-field>
        </div>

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
  private pecaService = inject(PecaService);
  private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<AddPieceDialogComponent>);
  protected data = inject(MAT_DIALOG_DATA) as PieceData;
  form!: FormGroup;
  pieces: Peca[] = [];

  listar() {
    this.pecaService.listar().subscribe({
      next: (pieces) => (this.pieces = pieces),
      error: (err) => console.error(err),
    });
  }

  ngOnInit() {
    console.log('Initializing AddPieceDialogComponent with data:', this.data);
    this.form = this.fb.group({
      piece: [this.data.piece || '', Validators.required],
      name: [this.data.name],
      quantity: [
        this.data.quantity || 0,
        [Validators.min(1), Validators.required],
      ],
      hours: [this.data.hours || 0, Validators.min(0)],
      engineer: [this.data.engineer || ''],
    });

    this.listar();
  }

  save() {
    if (this.form.valid) {
      this.form.value.name =
        this.pieces.find((p) => p.id === this.form.value.piece)?.nome || '';
      this.dialogRef.close(this.form.value);
    }
  }
}
