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
import { NgxMaskDirective } from 'ngx-mask';

@Component({
  selector: 'app-registry-user',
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
    NgxMaskDirective
  ],
  templateUrl: './registry-user.component.html',
  styleUrl: './registry-user.component.scss',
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
export class RegistryUserComponent implements OnInit {
  private route = inject(ActivatedRoute);
  translate = inject(TranslateService);
  private toast = inject(ToastrService);
  registryForm!: FormGroup;
  hide = signal(true);
  roleType!: string;
  roles: Roles[] = [];
  config!: RoleConfig | undefined;

  constructor(
    private router: Router,
    private userService: UserService,
    private toastService: ToastrService
  ) {}

  ngOnInit(): void {
    this.roleType = this.route.snapshot.data['roleType'];
    this.config = RoleConfigs[this.roleType as UserRole];
    if (this.config) {
      this.roles = [{ Role_ID: this.config.id, Role_Name: this.config.role }];
    }

    this.registryForm = new FormGroup({
      ID_Engenheiro: new FormControl(null),
      Nome_Engenheiro: new FormControl('', [Validators.required]),
      Email_Engenheiro: new FormControl('', [Validators.required, EmailValidator, Validators.minLength(6)]),
      Senha_Engenheiro: new FormControl('', [Validators.required, Validators.minLength(6)]),
      Role_Engenheiro: new FormControl(this.config?.id ?? 0, [
        Validators.required,
      ]),
      Status_Engenheiro: new FormControl(true),
      Salario_Engenheiro: new FormControl('', [Validators.required]),
    });
  }

  submit() {
    if (this.registryForm.invalid) {
      this.registryForm.markAllAsTouched();
      return;
    }

    this.userService.cadastrar(this.registryForm.value).subscribe({
      next: (res) => {
        this.toast.success(this.translate.instant('success.generic'));
        this.router.navigate(['/private/' + this.config?.path]);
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
