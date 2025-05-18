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
  model,
  OnInit,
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
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { UserService } from '../../../../core/services/user.service';
import { Roles } from '../../../../interfaces/role';
import { DefaultManagerLayoutComponent } from '../../../../components/default-manager-layout/default-manager-layout.component';
import { UserRole } from '../../../../core/models/user-role.enum';
import {
  RoleConfig,
  RoleConfigs,
} from '../../../../core/models/user-role.config';
import { EmailValidator } from '../../../../validators/email.validator';
import {
  MAT_DIALOG_DATA,
  MatDialogContent,
  MatDialogRef,
} from '@angular/material/dialog';
import { Usuario } from '../../../../interfaces/usuario';

export interface DialogData {
  user: Usuario;
  roletype: UserRole;
}

@Component({
  selector: 'app-registry-user-dialog',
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
  ],
  templateUrl: './registry-user-dialog.component.html',
  styleUrl: './registry-user-dialog.component.scss',
  standalone: true,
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
export class RegistryUserDialogComponent implements OnInit {
  readonly data = inject<DialogData>(MAT_DIALOG_DATA);

  private route = inject(ActivatedRoute);
  translate = inject(TranslateService);
  private toast = inject(ToastrService);
  registryForm!: FormGroup;
  hide = signal(true);
  readonly dialogRef = inject(MatDialogRef<RegistryUserDialogComponent>);

  roles: Roles[] = [];
  config!: RoleConfig | undefined;
  user: Usuario = this.data.user;
  isEditMode = !!this.user;
  roleType: UserRole = this.data.roletype;

  constructor(
    private router: Router,
    private userService: UserService,
    private toastService: ToastrService
  ) {}

  ngOnInit(): void {
    this.config = RoleConfigs[this.roleType as UserRole];
    if (this.config) {
      this.roles = [{ Role_ID: this.config.id, Role_Name: this.config.role }];
    }

    this.registryForm = new FormGroup({
      ID_Engenheiro: new FormControl(null),
      Nome_Engenheiro: new FormControl('', [Validators.required]),
      Email_Engenheiro: new FormControl('', [
        Validators.required,
        EmailValidator,
        Validators.minLength(6),
      ]),
      Senha_Engenheiro: new FormControl(''),
      Role_Engenheiro: new FormControl(this.config?.id ?? 0, [
        Validators.required,
      ]),
      Status_Engenheiro: new FormControl(true),
      Cpf_Engenheiro: new FormControl('', [Validators.required]), // <-- Adicionado CPF
      Primeiro_Acesso: new FormControl(null, [Validators.required]), // <-- Adicionado Primeiro Acesso
    });
    this.registryForm
      .get('Senha_Engenheiro')
      ?.addValidators(Validators.minLength(6));
    if (this.isEditMode) {
      this.registryForm.patchValue(this.user);
    } else {
      this.registryForm
        .get('Senha_Engenheiro')
        ?.addValidators(Validators.required);
    }
  }

  submit() {
    if (this.registryForm.invalid) {
      this.registryForm.markAllAsTouched();
      return;
    }

    const serviceMethod = this.isEditMode
      ? this.userService.atualizar
      : this.userService.cadastrar;

    serviceMethod.call(this.userService, this.registryForm.value).subscribe({
      next: (res) => {
        this.toast.success(this.translate.instant('success.generic'));
        this.dialogRef.close();
      },
      error: (err) => {
        const message = err?.error || this.translate.instant('login.error');
        this.toast.error(message);
      },
    });
  }

  clickEvent(event: MouseEvent) {
    this.hide.set(!this.hide());
    event.stopPropagation();
  }
}
