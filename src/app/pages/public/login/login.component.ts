import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  model,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { DefaultLoginLayoutComponent } from '../../../components/default-login-layout/default-login-layout.component';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { LoginService } from '../../../core/services/login.service';
import { ToastService } from '../../../core/services/toast.service';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
// animations handled via CSS in the layout component; removed Angular animation imports

import { MatDialog } from '@angular/material/dialog';
import { ForgotPasswordDialogComponent } from './forgot-password-dialog/forgot-password-dialog.component';
import { EmailValidator } from '../../../validators/email.validator';

interface LoginForm {
  user: FormControl;
  password: FormControl;
}

@Component({
  selector: 'app-login',
  imports: [
    DefaultLoginLayoutComponent,
  // needed for ngClass in template
  CommonModule,
    TranslateModule,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    ReactiveFormsModule,
    MatIconModule,
    MatButtonModule,
  ],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  // animations handled via CSS in layout component
})
export class LoginComponent {
  ngOnInit() {
    // Prefetch common translation keys used on this page to reduce perceived text loading delay
    this.translate.get([
      'login.title',
      'login.button',
      'registry.email.label',
      'registry.email.placeholder',
      'login.password.label',
      'login.password.placeholder',
      'forgotPassword.title',
    ]).subscribe(() => {});
  }
  private dialog = inject(MatDialog);
  private loginService = inject(LoginService);
  private translate = inject(TranslateService);
  private toast = inject(ToastService);
  private router = inject(Router);

  readonly loading = signal(false);
  readonly hide = signal(true);
  readonly user = signal('');

  readonly loginForm = new FormGroup<LoginForm>({
    user: new FormControl('', [Validators.required, Validators.minLength(6), EmailValidator]),
    password: new FormControl('', [Validators.required]),
  });

  get userControl() {
    return this.loginForm.get('user')!;
  }

  get passwordControl() {
    return this.loginForm.get('password')!;
  }

  private hasMinLength(): boolean {
    return (
      this.userControl.value.trim().length >= 6 &&
      this.passwordControl.value.trim().length >= 6
    );
  }

  private markInvalid(): void {
    this.userControl.setErrors({ invalidCredentials: true });
    this.passwordControl.setErrors({ invalidCredentials: true });

    this.userControl.markAsTouched();
    this.passwordControl.markAsTouched();
  }

  submit() {
    this.loginForm.markAllAsTouched();

    if (this.loginForm.invalid) {
      return;
    }

    if (!this.hasMinLength()) {
      this.markInvalid();
      return;
    }

    this.attemptLogin();
  }

  private attemptLogin() {
    const { user, password } = this.loginForm.value;

    this.loading.set(true);
    this.loginService.login(user!?.trim(), password!.trim()).subscribe({
      next: () => {
        this.toast.success('login.success');
        this.loading.set(false);
        this.router.navigate(["private/home"]);
      },
      error: () => {
        this.markInvalid();
        this.loading.set(false);
      },
    });
  }

  openDialog(): void {
    const dialogRef = this.dialog.open(ForgotPasswordDialogComponent, {
      width: '100%',
      maxWidth: '470px',
      autoFocus: false,
      data: { user: this.user() },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result !== undefined) {
        this.user.set(result);
      }
    });
  }

  togglePasswordVisibility(event: MouseEvent) {
    this.hide.set(!this.hide());
    event.stopPropagation();
  }

  resetErrors() {
    this.loginForm.markAsUntouched();
    this.userControl.markAsTouched();
    this.passwordControl.markAsTouched();
    this.userControl.setErrors(null);
    this.passwordControl.setErrors(null);
  }

  // used by template to adjust spacing for the 'forgot password' link
  hasFormErrors(): boolean {
    const userErr = this.userControl.invalid && (this.userControl.touched || this.userControl.dirty);
    const passErr = this.passwordControl.invalid && (this.passwordControl.touched || this.passwordControl.dirty);
    return !!(userErr || passErr);
  }
}
