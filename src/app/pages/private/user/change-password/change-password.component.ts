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
import { DefaultLoginLayoutComponent } from '../../../../components/default-login-layout/default-login-layout.component';
import { UserService } from '../../../../core/services/user.service';

@Component({
  selector: 'app-change-password',
  imports: [
    DefaultLoginLayoutComponent,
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
  translate = inject(TranslateService);
  registryForm!: FormGroup;
  hide = signal(true);

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private userService: UserService,
    private toastService: ToastrService
  ) {}
  ngOnInit(): void {
    const email = this.route.snapshot.paramMap.get('email');
    /*
    this.userService.buscarPorEmail(email).subscribe((usuario) => {
      this.registryForm = new FormGroup({
        Nome_Engenheiro: new FormControl(usuario.Nome_Engenheiro),
        Email_Engenheiro: new FormControl(usuario.Email_Engenheiro),
      Senha_Engenheiro: new FormControl(usuario.Senha_Engenheiro, [Validators.required]),
      Role_Engenheiro: new FormControl(usuario.Role_Engenheiro),
      Status_Engenheiro: new FormControl(usuario.Status_Engenheiro),
      })
      })*/
    this.registryForm = new FormGroup({
      Nome_Engenheiro: new FormControl(''),
      Email_Engenheiro: new FormControl(''),
      Senha_Engenheiro: new FormControl('', [Validators.required]),
      Role_Engenheiro: new FormControl(''),
      Status_Engenheiro: new FormControl(''),
    });
  }

  submit() {
    if (this.registryForm.invalid) {
      this.registryForm.markAllAsTouched();
      return;
    }
  }

  clickEvent(event: MouseEvent) {
    this.hide.set(!this.hide());
    event.stopPropagation();
  }
}
