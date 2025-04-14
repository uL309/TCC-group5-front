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
import { Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { UserService } from '../../../core/services/user.service';
import { Roles } from '../../../interfaces/role';
import { DefaultManagerLayoutComponent } from '../../../components/default-manager-layout/default-manager-layout.component';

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
  translate = inject(TranslateService);
  registryForm!: FormGroup;
  hide = signal(true);

  constructor(
    private router: Router,
    private userService: UserService,
    private toastService: ToastrService
  ) {}

  ngOnInit(): void {
    this.registryForm = new FormGroup({
      ID_Engenheiro: new FormControl(null),
      Nome_Engenheiro: new FormControl('', [Validators.required]),
      Email_Engenheiro: new FormControl('', [Validators.required]),
      Senha_Engenheiro: new FormControl('', [Validators.required]),
      Role_Engenheiro: new FormControl(0, [Validators.required]),
      Status_Engenheiro: new FormControl(true),
    });
  }

  roles: Roles[] = [
    { Role_ID: 1, Role_Name: 'Engenheiro' },
    { Role_ID: 2, Role_Name: 'Auditor' },
    { Role_ID: 3, Role_Name: 'Supervisor' },
  ];
  submit() {
    if (this.registryForm.invalid) {
      this.registryForm.markAllAsTouched();
      return;
    }
    this.userService
      .cadastrar(this.registryForm.value)
      .subscribe(() => this.router.navigate(['/private/engenheiros']));
  }

  clickEvent(event: MouseEvent) {
    this.hide.set(!this.hide());
    event.stopPropagation();
  }
}
