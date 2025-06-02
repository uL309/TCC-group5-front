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
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { AuthService } from '../../../../core/services/auth.service';
import { UserRole } from '../../../../core/models/user-role.enum';
import {
  AddPieceDialogComponent,
  PieceData,
} from './add-piece-dialog.component';
import { CabecalhoOrdemService } from 'src/app/core/services/cabecalho-ordem.service';
import { CabecalhoOrdem } from 'src/app/interfaces/cabecalho-ordem';
import { MotorService } from 'src/app/core/services/motor.service';
import { Motor } from 'src/app/interfaces/motor';
import { ClienteService } from 'src/app/core/services/cliente.service';
import { Cliente } from 'src/app/interfaces/cliente';
import { forkJoin } from 'rxjs';
import { ToastrService } from 'ngx-toastr';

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

  form!: FormGroup;
  engines: Motor[] = [];
  customers: Cliente[] = [];
  statuses = [
    {id: 0, status_nome:'Pendente'},
    {id: 1, status_nome:'Andamento'},
    {id: 2, status_nome:'Concluída'},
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
          disabled:
            (this.role === UserRole.SUPERVISOR && !this.data.os) ||
            this.role === UserRole.ENGENHEIRO,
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
      status: ['Pendente', Validators.required],
      description: [''],
      pieces: this.fb.array([]), // inicia com array vazio
      // hours: [0, Validators.min(0)],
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
          this.originalData = resultsWithOs.os;
          const piecesArray = this.fb.array(
            (resultsWithOs.os?.linhas || []).map((p) =>
              this.fb.group({
                piece: [p.id, Validators.required],
                name: [p.peca_nome],
                quantity: [p?.quantidade[0], Validators.min(0)],
              })
            )
          );

          this.form.patchValue({
            engine: parseInt(resultsWithOs.os.motor),
            requester: resultsWithOs.os.cliente,
            date: new Date(resultsWithOs.os.data_abertura),
            status: resultsWithOs.os.status,
            description: resultsWithOs.os.descricao,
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
            })
          );
        }
        console.log('Piece added/updated:', res);
        console.log('this.form', this.form);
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

    // Exibe o toast de carregamento e guarda a referência
    const loadingToast = this.toast.info(
      this.translate.instant('loading'),
      '',
      { disableTimeOut: true }
    );

    const serviceMethod = this.id
      ? this.cabecalhoOrdemService.atualizar
      : this.cabecalhoOrdemService.cadastrar;

      console.log("this.form.value.pieces", this.form.value.pieces)

    const os: CabecalhoOrdem = {
      id: this.id ?? undefined,
      status: this.form.value.status,
      data_abertura: this.form.value.date,
      data_fechamento: this.originalData &&
        !this.originalData.data_fechamento &&
        this.form.value.status === 2
        ? new Date()
        : this.originalData?.data_fechamento ?? new Date(),
      motor: this.form.value.engine.toString(),
      cliente: this.form.value.requester,
      descricao: this.form.value.description,
      supervisor: !this.id
        ? this.auth.userId.toString()
        : (this.originalData?.supervisor ?? ''),
      linhas: this.form.value.pieces.map((p: any) => ({
        peca: p.piece,
        peca_nome: p.name,
        quantidade: [p.quantity],
        tempo_gasto: 0,
        status: 0,
      })),

    };

    serviceMethod.call(this.cabecalhoOrdemService, os).subscribe({
      next: () => {
        this.toast.clear(loadingToast.toastId); // Remove o toast de carregamento
        this.toast.success(this.translate.instant('success.generic'));
        this.dialogRef.close();
      },
      error: (err: { error: any }) => {
        this.toast.clear(loadingToast.toastId); // Remove o toast de carregamento
        const message = err?.error || this.translate.instant('login.error');
        this.toast.error(message);
      },
    });
  }
}
