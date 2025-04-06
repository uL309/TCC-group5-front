import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  model,
  signal,
} from '@angular/core';
import { DefaultLoginLayoutComponent } from '../../components/default-login-layout/default-login-layout.component';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { LoginService } from '../../core/services/login.service';
import { ToastrService } from 'ngx-toastr';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import {
  trigger,
  transition,
  style,
  animate,
  query,
  stagger,
} from '@angular/animations';

import { MatDialog } from '@angular/material/dialog';
import { ForgotPasswordDialogComponent } from './forgot-password-dialog/forgot-password-dialog.component';

interface LoginForm {
  user: FormControl;
  password: FormControl;
}

@Component({
  selector: 'app-login',
  imports: [
    DefaultLoginLayoutComponent,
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
export class LoginComponent {
  private dialog = inject(MatDialog);
  private loginService = inject(LoginService);
  private translate = inject(TranslateService);
  private toast = inject(ToastrService);
  private router = inject(Router);

  readonly hide = signal(true);
  readonly user = signal('');
  readonly submitted = signal(false);

  readonly loginForm = new FormGroup<LoginForm>({
    user: new FormControl('', [Validators.required, Validators.minLength(5)]),
    password: new FormControl('', [
      Validators.required,
      Validators.minLength(6),
    ]),
  });
  readonly userControl = this.loginForm.get('user')!;
  readonly passwordControl = this.loginForm.get('password')!;

  formSubmitted = computed(() => this.submitted());

  showInvalidCredentialsError = computed(() => {
    const userMin = this.userControl.hasError('minlength');
    const passMin = this.passwordControl.hasError('minlength');
    const userRequired = this.userControl.hasError('required');
    const passRequired = this.passwordControl.hasError('required');
    return (
      this.submitted() &&
      (userMin || passMin) &&
      !(userRequired || passRequired)
    );
  });

  submit() {
    this.submitted.set(true);
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    const { user, password } = this.loginForm.value;

    this.loginService.login(user!, password!).subscribe({
      next: () => this.toast.success(this.translate.instant('login.success')),
      error: () =>
        this.toast.error(this.translate.instant('login.invalid.credentials')),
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
}
