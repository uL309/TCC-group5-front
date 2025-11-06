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
  computed,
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
import {
  MatDatepickerIntl,
  MatDatepickerModule,
} from '@angular/material/datepicker';
import {
  MAT_DIALOG_DATA,
  MatDialogContent,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { DefaultManagerLayoutComponent } from '../../../../components/default-manager-layout/default-manager-layout.component';
import { AuthService } from '../../../../core/services/auth.service';
import { FornecedorService } from '../../../../core/services/fornecedor.service';
import { PecaService } from '../../../../core/services/peca.service';
import { Fornecedor } from '../../../../interfaces/fornecedor';
import { Peca } from '../../../../interfaces/peca';
import { LanguageService } from 'src/app/core/services/language.service';
import { NgxMaskDirective } from 'ngx-mask';
import { CurrencyFormatterService } from '../../../../core/services/currency-formatter.service';

export interface DialogData {
  user: Peca;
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
    MatDatepickerModule,
    NgxMaskDirective
  ],
  templateUrl: './registry-peca-dialog.component.html',
  styleUrl: './registry-peca-dialog.component.scss',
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
export class RegistryPecaDialogComponent implements OnInit {
  readonly data = inject<DialogData>(MAT_DIALOG_DATA);
  langService = inject(LanguageService);
  currentLanguage = this.langService.currentLang;
  today = new Date();
  minDate: Date = (() => {
    const date = new Date();
    date.setFullYear(date.getFullYear() - 10);
    return date;
  })();
  translate = inject(TranslateService);
  private toast = inject(ToastrService);
  pecaForm!: FormGroup;
  hide = signal(true);
  readonly dialogRef = inject(MatDialogRef<RegistryPecaDialogComponent>);
  private auth = inject(AuthService);
  private currencyFormatter = inject(CurrencyFormatterService);
  user: Peca = this.data.user;
  isEditMode = !!this.user;
  fornecedores: Fornecedor[] = [];

  constructor(
    private pecaService: PecaService,
    private fornecedorService: FornecedorService
  ) {}

  readonly dateFormatString = computed(() => {
    if (this.currentLanguage() === 'pt') {
      return 'DD/MM/YYYY';
    } else if (this.currentLanguage() === 'en') {
      return 'MM/DD/YYYY';
    }
    return '';
  });
  ngOnInit(): void {
    this.pecaForm = new FormGroup({
      id: new FormControl(''),
      nome: new FormControl('', [Validators.required]),
      num_serie: new FormControl('', [Validators.required]),
      data_aquisicao: new FormControl('', [Validators.required]),
      status: new FormControl(true),
      categoria: new FormControl('', [Validators.required]),
      id_engenheiro: new FormControl(this.auth?.userId()),
      fornecedor: new FormControl('', [Validators.required]),
      valor: new FormControl('', [
        Validators.required,
        Validators.min(0),
        Validators.pattern(/^\d+(\.\d{1,2})?$/)
      ]),
    });
    if (this.isEditMode) {
      // Busca fornecedores e só faz patch do fornecedor após carregar
      this.buscarFornecedoresPorCategoria(this.user?.categoria, () => {
        this.pecaForm.patchValue(this.user);
      });
    }
    this.pecaForm.get('categoria')?.valueChanges.subscribe((categoria) => {
      this.pecaForm.get('fornecedor')?.setValue('');
      if (categoria) {
        this.buscarFornecedoresPorCategoria(categoria);
      } else {
        this.fornecedores = [];
      }
    });
  }

  buscarFornecedoresPorCategoria(categoria: string, afterLoad?: () => void) {
    this.fornecedorService.buscarPorCategoria(categoria).subscribe({
      next: (fornecedores) => {
        this.fornecedores = fornecedores;
        if (afterLoad) afterLoad();
      },
      error: (err) => {
        this.fornecedores = [];
        this.toast.error(this.translate.instant('error.loadingSuppliers'));
      },
    });
  }

  submit() {
    if (this.pecaForm.invalid) {
      this.pecaForm.markAllAsTouched();
      return;
    }

    const serviceMethod = this.isEditMode
      ? this.pecaService.atualizar
      : this.pecaService.cadastrar;

    serviceMethod.call(this.pecaService, this.pecaForm.value).subscribe({
      next: (res) => {
        this.toast.success(this.translate.instant('success.generic'));
        this.dialogRef.close(true);
      },
      error: (err) => {
        const message = err?.error || this.translate.instant('error.unexpected');
        this.toast.error(message);
      },
    });
  }

  clickEvent(event: MouseEvent) {
    this.hide.set(!this.hide());
    event.stopPropagation();
  }

  getCurrencySymbol(): string {
    return this.currencyFormatter.getSymbol();
  }
}
