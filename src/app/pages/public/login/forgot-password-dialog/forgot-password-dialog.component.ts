import {
  MAT_DIALOG_DATA,
  MatDialogClose,
  MatDialogContent,
  MatDialogRef,
  MatDialogTitle,
} from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Component, inject, model } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { MatIconModule } from '@angular/material/icon';
import { ThemeService } from '../../../../core/services/theme.service';
import { LoginService } from '../../../../core/services/login.service';
import { ToastService } from '../../../../core/services/toast.service';

export interface DialogData {
  user: string;
}

@Component({
  selector: 'app-forgot-password-dialog',
  imports: [
    MatFormFieldModule,
    MatInputModule,
    FormsModule,
    MatButtonModule,
    MatDialogTitle,
    MatDialogContent,
    MatDialogClose,
    MatIconModule,
    TranslateModule,
  ],
  templateUrl: './forgot-password-dialog.component.html',
  styleUrl: './forgot-password-dialog.component.scss',
})
export class ForgotPasswordDialogComponent {
  themeService = inject(ThemeService);
  private loginService = inject(LoginService);
  private toast = inject(ToastService);
  private translate = inject(TranslateService);
  readonly dialogRef = inject(MatDialogRef<ForgotPasswordDialogComponent>);
  readonly data = inject<DialogData>(MAT_DIALOG_DATA);
  readonly user = model(this.data.user);

  onNoClick(): void {
    this.dialogRef.close();
  }

  submit(): void {
    this.loginService.forgotPassword(this.user()).subscribe({
      next: () =>
        this.toast.success('success.generic'),
    });
  }
}
