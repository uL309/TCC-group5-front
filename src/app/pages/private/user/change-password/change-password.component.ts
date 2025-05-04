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
  FormBuilder,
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
import { DefaultLoginLayoutComponent } from '../../../../components/default-login-layout/default-login-layout.component';
import { UserService } from '../../../../core/services/user.service';
import { DefaultManagerLayoutComponent } from '../../../../components/default-manager-layout/default-manager-layout.component';
import { UserRole } from '../../../../core/models/user-role.enum';
import { RoleConfig, RoleConfigs } from '../../../../core/models/user-role.config';

@Component({
  selector: 'app-change-password',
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
  ],
  templateUrl: './change-password.component.html',
  styleUrl: './change-password.component.scss',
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
export class ChangePasswordComponent implements OnInit {
  roleType!: UserRole;
  config!: RoleConfig | undefined;
  routePath!: string;
  translate = inject(TranslateService);
  registryForm!: FormGroup;
  hide = signal(true);

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private userService: UserService,
    private toastService: ToastrService,
    private formbuilder: FormBuilder
  ) {}
  ngOnInit(): void {
    this.roleType = this.route.snapshot.data['roleType'];
    this.config = RoleConfigs[this.roleType as UserRole];
    this.routePath = this.config?.path;
    this.registryForm = this.formbuilder.group({
      ID_Engenheiro: [],
      Email_Engenheiro: [{ value: '', disabled: true }],
      Senha_Engenheiro: new FormControl('', [Validators.required]),
    });
    const id = this.route.snapshot.paramMap.get('id');

    this.userService.buscarPorId(id, this.roleType).subscribe((usuario) => {
      this.registryForm.patchValue({
        ID_Engenheiro: usuario.ID_Engenheiro,
        Email_Engenheiro: usuario.Email_Engenheiro,
      });
    });
  }

  submit() {
    if (this.registryForm.invalid) {
      this.registryForm.markAllAsTouched();
      return;
    }

    this.userService.atualizar(this.registryForm.value).subscribe({
      next: () => {
        this.toastService.success(
          this.translate.instant('ENGENHEIRO.ATUALIZADO')
        );
        this.router.navigate([`/private/${this.routePath}`]);
      },
    });
  }

  clickEvent(event: MouseEvent) {
    this.hide.set(!this.hide());
    event.stopPropagation();
  }
}
