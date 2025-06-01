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
  AbstractControl,
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { DefaultLoginLayoutComponent } from '../../../components/default-login-layout/default-login-layout.component';
import { AuthService } from '../../../core/services/auth.service';
import { LoginService } from '../../../core/services/login.service';

@Component({
  selector: 'app-new-password',
  standalone: true,
  imports: [
    DefaultLoginLayoutComponent,
    TranslateModule,
    ReactiveFormsModule,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatButtonModule,
  ],
  templateUrl: './new-password.component.html',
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
export class NewPasswordComponent {
  private auth = inject(AuthService);
  private toast = inject(ToastrService);
  private translate = inject(TranslateService);
  private loginService = inject(LoginService);
  private router = inject(Router);

  /** controla visibilidade de cada campo */
  readonly hidePassword = signal(true);
  readonly hideConfirm = signal(true);

  /** validator de mismatch */
  private matchPasswords: ValidatorFn = (
    group: AbstractControl
  ): ValidationErrors | null => {
    const pass = group.get('password')?.value;
    const rep = group.get('confirmPassword')?.value;
    const confirmControl = group.get('confirmPassword');
    if (pass && rep && pass !== rep) {
      confirmControl?.setErrors({
        ...confirmControl.errors,
        passwordMismatch: true,
      });
      return { passwordMismatch: true };
    } else {
      if (confirmControl?.hasError('passwordMismatch')) {
        const errors = { ...confirmControl.errors };
        delete errors['passwordMismatch'];
        if (Object.keys(errors).length === 0) {
          confirmControl.setErrors(null);
        } else {
          confirmControl.setErrors(errors);
        }
      }
      return null;
    }
  };

  readonly form = new FormGroup(
    {
      email: new FormControl({ value: this.auth.userEmail(), disabled: true }, [
        Validators.required,
      ]),
      password: new FormControl('', [
        Validators.required,
        Validators.minLength(6),
      ]),
      confirmPassword: new FormControl('', [Validators.required]),
    },
    { validators: this.matchPasswords }
  );

  get passwordControl() {
    return this.form.get('password')!;
  }
  get confirmControl() {
    return this.form.get('confirmPassword')!;
  }

  togglePasswordVisibility() {
    this.hidePassword.update((v) => !v);
  }
  toggleConfirmVisibility() {
    this.hideConfirm.update((v) => !v);
  }

  submit() {
    if (this.form.valid) {
      const { password } = this.form.getRawValue();
      const cpf = this.auth?.userCpf() ?? '';
      const loadingToast = this.toast.info('Carregando...', '', { disableTimeOut: true });

      this.loginService.firstAccess(cpf, password!.trim()).subscribe({
        next: () => {
          this.toast.clear(loadingToast.toastId);
          this.toast.success(this.translate.instant('success.generic'));
          this.auth.clear();
          this.router.navigate(['/login']);
        },
        error: () => {},
      });
    } else {
      this.form.markAllAsTouched();
    }
  }
}
