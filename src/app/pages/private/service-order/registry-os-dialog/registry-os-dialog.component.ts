import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  ChangeDetectorRef,
} from '@angular/core';
import {
  animate,
  query,
  stagger,
  style,
  transition,
  trigger,
} from '@angular/animations';
import {
  FormBuilder,
  FormArray,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import {
  MatDialogRef,
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialog,
} from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule, MAT_DATE_LOCALE } from '@angular/material/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { TranslateModule } from '@ngx-translate/core';
import { AuthService } from '../../../../core/services/auth.service';
import { UserRole } from '../../../../core/models/user-role.enum';
import {
  AddPieceDialogComponent,
  PieceData,
} from './add-piece-dialog.component';

export interface ServiceOrder {
  id?: number;
  engine: string;
  requester: string;
  date: Date;
  engineer?: string;
  status: 'Pendente' | 'Andamento' | 'Concluída';
  description: string;
  pieces: Array<{ piece: string; detail: string }>;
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
    MatAutocompleteModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatButtonModule,
    MatDividerModule,
    MatIconModule,
    TranslateModule,
  ],
  templateUrl: './registry-os-dialog.component.html',
  styleUrls: ['./registry-os-dialog.component.scss'],
  providers: [{ provide: MAT_DATE_LOCALE, useValue: 'pt-BR' }],
  changeDetection: ChangeDetectionStrategy.OnPush,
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
  ],
})
export class RegistryOsDialogComponent implements OnInit {
  private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<RegistryOsDialogComponent>);
  protected data = inject(MAT_DIALOG_DATA) as { os?: ServiceOrder };
  private auth = inject(AuthService);
  private dialog = inject(MatDialog);
  public UserRole = UserRole;
  readonly role: UserRole = this.auth.role();
  public cdr = inject(ChangeDetectorRef);

  form!: FormGroup;
  engines = ['Motor A', 'Motor B', 'Motor C'];
  statuses: ServiceOrder['status'][] = ['Pendente', 'Andamento', 'Concluída'];

  ngOnInit() {
    const requesterCpf = this.auth.userCpf();
    this.form = this.fb.group({
      engine: [
        {
          value: this.data.os?.engine || '',
          disabled: this.role === UserRole.ENGENHEIRO,
        },
        Validators.required,
      ],
      requester: [
        {
          value: this.data.os?.requester || requesterCpf,
          disabled:
            (this.role === UserRole.SUPERVISOR && !this.data.os) ||
            this.role === UserRole.ENGENHEIRO,
        },
        Validators.required,
      ],
      date: [
        {
          value: this.data.os?.date || new Date(),
          disabled: this.role === UserRole.ENGENHEIRO,
        },
        Validators.required,
      ],
      status: [this.data.os?.status || 'Pendente', Validators.required],
      description: [this.data.os?.description || ''],
      pieces: this.fb.array(
        (this.data.os?.pieces || []).map((p) =>
          this.fb.group({
            piece: [p.piece, Validators.required],
            detail: [p.detail],
          })
        )
      ),
      hours: [this.data.os?.hours || 0, Validators.min(0)],
    });

    if (this.role === UserRole.AUDITOR) {
      this.form.disable();
    }
  }

  get pieces(): FormArray {
    return this.form.get('pieces') as FormArray;
  }

  openAddPieceDialog(index?: number) {
    const initial: PieceData =
      index !== undefined ? this.pieces.at(index).value : {};
    const ref = this.dialog.open(AddPieceDialogComponent, {
      width: '400px',
      maxHeight: '80vh',
      data: initial,
    });
    ref.afterClosed().subscribe((res: PieceData | undefined) => {
      if (res) {
        if (index !== undefined) {
          this.pieces.at(index).patchValue(res);
        } else {
          this.pieces.push(
            this.fb.group({
              piece: [res.piece, Validators.required],
              detail: [res.detail],
            })
          );
        }
        this.cdr.detectChanges();
      }
    });
  }

  removePiece(index: number) {
    this.pieces.removeAt(index);
  }

  submit() {
    if (this.form.valid) {
      const value = this.form.getRawValue();
      this.dialogRef.close({ ...this.data.os, ...value });
    }
  }
}
