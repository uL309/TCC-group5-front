import {
  animate,
  query,
  stagger,
  style,
  transition,
  trigger,
} from '@angular/animations';
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import {
  MAT_DIALOG_DATA,
  MatDialogContent,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { NgxMaskDirective, provideNgxMask } from 'ngx-mask';
import { ToastrService } from 'ngx-toastr';
import { dddValidator } from 'src/app/validators/DDD.validator';
import { EmailValidator } from 'src/app/validators/email.validator';
import { DefaultManagerLayoutComponent } from '../../../../components/default-manager-layout/default-manager-layout.component';
import { ClienteService } from '../../../../core/services/cliente.service';
import { Cliente } from '../../../../interfaces/cliente';
import { cpfValidator } from '../../../../validators/CPF.validator';
export interface DialogData {
  user: Cliente;
}
@Component({
  selector: 'app-registry-cliente',
  imports: [
    DefaultManagerLayoutComponent,
    TranslateModule,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    ReactiveFormsModule,
    MatIconModule,
    MatButtonModule,
    MatSelectModule,
    MatDialogContent,
    NgxMaskDirective,
  ],
  templateUrl: './registry-cliente-dialog.component.html',
  styleUrl: './registry-cliente-dialog.component.scss',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideNgxMask()],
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
export class RegistryClienteDialogComponent {
  readonly data = inject<DialogData>(MAT_DIALOG_DATA);

  private route = inject(ActivatedRoute);
  translate = inject(TranslateService);
  private toast = inject(ToastrService);
  registryForm!: FormGroup;
  hide = signal(true);
  readonly dialogRef = inject(MatDialogRef<RegistryClienteDialogComponent>);
  maskCNPJ = signal('00.000.000/0000-00');
  user: Cliente = this.data.user;
  isEditMode = !!this.user;

  constructor(
    private router: Router,
    private clienteService: ClienteService,
    private toastService: ToastrService
  ) {}

  ngOnInit(): void {
    this.registryForm = new FormGroup({
      cpf: new FormControl('', [
        Validators.required,
        Validators.minLength(11),
        cpfValidator,
      ]),
      name: new FormControl('', [Validators.required]),
      email: new FormControl('', [
        Validators.required,
        EmailValidator,
        Validators.minLength(6),
      ]),
      contato: new FormControl('', [Validators.required, Validators.minLength(10), dddValidator]),
      status: new FormControl(true),
    });

    if (this.isEditMode) {
      this.registryForm.patchValue(this.user);
      this.registryForm.get('cpf')?.disable();
    }
  }

  submit() {
    if (this.registryForm.invalid) {
      this.registryForm.markAllAsTouched();
      return;
    }

    var cliente = this.registryForm.value;
    cliente.cpf = this.registryForm.get('cpf')?.value;

    const serviceMethod = this.isEditMode
      ? this.clienteService.atualizar
      : this.clienteService.cadastrar;

    serviceMethod.call(this.clienteService, cliente).subscribe({
      next: (res) => {
        this.toast.success(this.translate.instant('success.generic'));
        this.dialogRef.close(true);
      },
      error: (err) => {
        if (
          err.status === 400 &&
          err.error &&
          typeof err.error === 'string' &&
          err.error.includes('already exists')
        ) {
          this.toast.error(
            this.translate.instant('client.cpfAlreadyExists')
          );
        } else {
          const message =
            err?.error || this.translate.instant('error.unexpected');
          this.toast.error(message);
        }
      },
    });
  }
}
