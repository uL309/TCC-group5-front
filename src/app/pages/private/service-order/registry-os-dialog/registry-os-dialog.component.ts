import {
  animate,
  query,
  stagger,
  style,
  transition,
  trigger,
} from '@angular/animations';
import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnInit,
  inject,
} from '@angular/core';
import {
  FormArray,
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { NgxMaskDirective } from 'ngx-mask';
import { ToastrService } from 'ngx-toastr';
import { forkJoin } from 'rxjs';
import { CabecalhoOrdemService } from 'src/app/core/services/cabecalho-ordem.service';
import { ClienteService } from 'src/app/core/services/cliente.service';
import { MotorService } from 'src/app/core/services/motor.service';
import { CabecalhoOrdem } from 'src/app/interfaces/cabecalho-ordem';
import { Cliente } from 'src/app/interfaces/cliente';
import { Motor } from 'src/app/interfaces/motor';
import { FileUploadComponent } from 'src/app/shared/file-upload/file-upload.component';
import { UserRole } from '../../../../core/models/user-role.enum';
import { AuthService } from '../../../../core/services/auth.service';
import {
  AddPieceDialogComponent,
  PieceData,
} from './add-piece-dialog.component';

@Component({
  selector: 'app-registry-os-dialog',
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
    MatCardModule,
    MatDividerModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatDialogModule,
    MatAutocompleteModule,
    TranslateModule,
    NgxMaskDirective,
    FileUploadComponent,
  ],
  templateUrl: './registry-os-dialog.component.html',
  styleUrls: ['./registry-os-dialog.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [
    trigger('staggerInputs', [
      transition(':enter', [
        query('.stagger-input', [
          style({ opacity: 0, transform: 'translateY(10px)' }),
          stagger(40, [
            animate(
              '0.2s cubic-bezier(0.4,0,0.2,1)',
              style({ opacity: 1, transform: 'none' })
            ),
          ]),
        ]),
      ]),
    ]),
  ],
})
export class RegistryOsDialogComponent implements OnInit {
  attachedFiles: File[] = [];
  translate = inject(TranslateService);
  private toast = inject(ToastrService);
  private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<RegistryOsDialogComponent>);
  private cabecalhoOrdemService = inject(CabecalhoOrdemService);
  private motorService = inject(MotorService);
  private clienteService = inject(ClienteService);
  protected data = inject(MAT_DIALOG_DATA) as { os?: CabecalhoOrdem };
  protected id = this.data.os?.id || null;
  private auth = inject(AuthService);
  private dialog = inject(MatDialog);
  public UserRole = UserRole;
  readonly role: UserRole = this.auth.role();
  public cdr = inject(ChangeDetectorRef);
  originalData: CabecalhoOrdem | undefined;
  shouldHidePieceActions: boolean = false;

  form!: FormGroup;
  engines: Motor[] = [];
  customers: Cliente[] = [];
  statuses = [
    { id: 0, status_nome: 'Pendente' },
    { id: 1, status_nome: 'Andamento' },
    { id: 2, status_nome: 'Concluída' },
  ];

  ngOnInit() {
    this.form = this.fb.group({
      engine: [
        {
          value: '',
          disabled: this.role === UserRole.ENGENHEIRO,
        },
        Validators.required,
      ],
      requester: [
        {
          value: '',
          disabled: this.role === UserRole.ENGENHEIRO,
        },
        Validators.required,
      ],
      date: [
        {
          value: new Date(),
          disabled: this.role === UserRole.ENGENHEIRO,
        },
        Validators.required,
      ],
      status: [0, Validators.required],
      description: [''],
      pieces: this.fb.array([]), // inicia com array vazio
      hours: [0, Validators.min(0)],
      hours_estimate: [0, Validators.min(0)],
      type: ['', Validators.required],
      valor_hora: [0, Validators.compose([Validators.min(0), Validators.pattern(/^\d+(\.\d{1,2})?$/)])],
    });
    if (this.role === UserRole.AUDITOR) {
      this.form.disable();
    }

    const requests: {
      engines: ReturnType<MotorService['listar']>;
      customers: ReturnType<ClienteService['listar']>;
      os?: ReturnType<CabecalhoOrdemService['buscarPorId']>;
    } = {
      engines: this.motorService.listar(),
      customers: this.clienteService.listar(),
    };

    if (this.id) {
      requests.os = this.cabecalhoOrdemService.buscarPorId(this.id);
    }

    forkJoin(requests).subscribe({
      next: (results) => {
        this.engines = results.engines;
        this.customers = results.customers;

        const resultsWithOs = results as typeof results & {
          os?: CabecalhoOrdem;
        };
        if (resultsWithOs.os) {
          if (resultsWithOs.os?.status === 2) {
            this.form.disable();
            this.shouldHidePieceActions = true;
            if (this.role == UserRole.SUPERVISOR || this.role == UserRole.ADMIN) {
              this.form.get('status')?.enable();
            }
          }
          this.originalData = resultsWithOs.os;
          const piecesArray = this.fb.array(
            (resultsWithOs.os?.linhas || []).map((p) =>
              this.fb.group({
                piece: [p.peca, Validators.required],
                name: [p.peca_nome],
                quantity: [p?.quantidade[0], Validators.min(0)],
                hours: [p.tempo_gasto || 0, Validators.min(0)],
                engineer: [p.engenheiro || ''],
              })
            )
          );

          this.form.patchValue({
            engine: parseInt(resultsWithOs.os.motor),
            requester: resultsWithOs.os.cliente,
            date: new Date(resultsWithOs.os.data_abertura),
            status: resultsWithOs.os.status,
            description: resultsWithOs.os.descricao,
            hours: resultsWithOs.os.tempo_usado || 0,
            valor_hora: resultsWithOs.os.valor_hora || 0,
          });

          this.form.setControl('pieces', piecesArray);
        }
      },
      error: (err) => {
        console.error('Erro ao carregar dados:', err);
      },
    });
  }

  get pieces(): FormArray {
    return this.form.get('pieces') as FormArray;
  }

  get exibeStatus(): boolean {
    return this.role === UserRole.ADMIN || (this.id !== null && this.role !== UserRole.ENGENHEIRO);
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
              name: [res.name, Validators.required],
              quantity: [res.quantity],
              hours: [res.hours || 0],
              engineer: [res.engineer || ''],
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
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const serviceMethod = this.id
      ? this.cabecalhoOrdemService.atualizar
      : this.cabecalhoOrdemService.cadastrar;

      console.log(`this.form.controls['status'].value`, this.form.controls['status'].value)
    const os: CabecalhoOrdem = {
      id: this.id ?? undefined,
      status: this.form.controls['status'].value,
      data_abertura: new Date(this.form.controls['date'].value),
      data_fechamento:
        this.originalData &&
        !this.originalData.data_fechamento &&
        this.form.controls['status'].value === 2
          ? new Date()
          : this.originalData?.data_fechamento ?? new Date(),
      motor: this.form.controls['engine'].value?.toString(),
      cliente: this.form.controls['requester'].value,
      descricao: this.form.controls['description'].value,
      supervisor: !this.id
        ? this.auth.userId()?.toString() ?? ''
        : this.originalData?.supervisor ?? '',
      valor_hora: this.form.controls['valor_hora'].value || 0,
      linhas: this.form.controls['pieces'].value?.map((p: any) => ({
        peca: p.piece,
        peca_nome: p.name,
        quantidade: [p.quantity],
        tempo_gasto: p.hours || 0,
        engenheiro: !p.engineer
          ? this.auth.isEngenheiro()
            ? this.auth.userId()?.toString() || undefined
            : undefined
          : p.engineer,
        status: 0,
      })),
      tempo_usado: this.form.controls['hours'].value || 0,
      tempo_estimado: this.form.controls['hours_estimate'].value || 0,
      tipo: this.form.controls['type'].value,
    };

    serviceMethod.call(this.cabecalhoOrdemService, os).subscribe({
      next: () => {
        this.toast.success(this.translate.instant('success.generic'));
        this.dialogRef.close(true);
      },
      error: (err: { error: any }) => {
        const message = err?.error || this.translate.instant('error.unexpected');
        this.toast.error(message);
      },
    });
  }

  get totalPieceHours(): number {
    return this.pieces?.controls?.reduce(
      (acc: number, grp: any) => acc + (grp.get('hours')?.value || 0),
      0
    );
  }

  get isToDisable() {
    return !(this.role !== UserRole.AUDITOR); 
  }
}
