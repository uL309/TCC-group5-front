import { animate, query, stagger, style, transition, trigger } from '@angular/animations';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { NgxMaskPipe } from 'ngx-mask';
import { ToastrService } from 'ngx-toastr';
import { RoleConfig } from '../../../core/models/user-role.config';
import { UserRole } from '../../../core/models/user-role.enum';
import { FornecedorService } from '../../../core/services/fornecedor.service';
import { Fornecedor } from '../../../interfaces/fornecedor';
import { RegistryFornecedorDialogComponent } from './registry-fornecedor-dialog/registry-fornecedor-dialog.component';

@Component({
  selector: 'app-fornecedor',
  imports: [FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatTableModule,
    TranslateModule,
    NgxMaskPipe],
  templateUrl: './fornecedor.component.html',
  styleUrl: './fornecedor.component.scss',
  standalone: true,
  animations: [trigger('staggerInputs', [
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
export class FornecedorComponent {
private dialog = inject(MatDialog);
  private translate = inject(TranslateService);
  private userService = inject(FornecedorService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private toast = inject(ToastrService);
  roleType!: UserRole;
  config!: RoleConfig | undefined;
  routePath!: string;

  displayedColumns = [
    'Nome_Fornecedor',
    'Email_Fornecedor',
    'Contato_Fornecedor',
    'Categoria_Fornecedor',
    'Status_Fornecedor',
    'Acoes',
  ];

  dataSource = new MatTableDataSource<Fornecedor>([]);
  searchValue = '';

  ngOnInit(): void {
    this.listar();

    this.dataSource.filterPredicate = (data: Fornecedor, filter: string) => {
      const ft = filter.trim().toLowerCase();

      const ativoText = this.translate
        .instant('user.status.active')
        .toLowerCase();
      const inativoText = this.translate
        .instant('user.status.inactive')
        .toLowerCase();

      if (ft === ativoText) return data.status === true;
      if (ft === inativoText) return data.status === false;

      return this.displayedColumns.some((col) => {
        if (col === 'Status_Engenheiro') return false;
        const cell = (data as any)[col];
        return cell != null && cell.toString().toLowerCase().includes(ft);
      });
    };
  }

  listar() {
    this.userService.listar().subscribe({
      next: (users) => (this.dataSource.data = users),
      error: (err) => console.error(err),
    });
  }

  applyFilter() {
    this.dataSource.filter = this.searchValue.trim().toLowerCase();
  }

  cadastrar() {
    this.router.navigate([`/private/fornecedor/create`]);
  }

  MudarTela(id: string) {
    this.router.navigate([`/private/fornecedor/update/${id}`]);
  }

  atualizarStatus(usuario: Fornecedor) {
    const updatedUser: Fornecedor = {
      ...usuario,
      status: !usuario.status,
    };
  const loadingToast = this.toast.info(this.translate.instant('loading'), '', { disableTimeOut: true });

    this.userService.atualizar(updatedUser).subscribe({
      next: () => {
        this.toast.clear(loadingToast.toastId);
        usuario.status = updatedUser.status;
        this.toast.success(this.translate.instant('user.statusUpdated'));
      },
      error: (err) => console.error('Erro ao atualizar status', err),
    });
  }

  openEditUserDialog(user?: Fornecedor): void {
      const dialogRef = this.dialog.open(RegistryFornecedorDialogComponent, {
        width: '100%',
        maxWidth: '600px',
        autoFocus: false,
        data: { user, roletype: this.roleType },
      });

      dialogRef.afterClosed().subscribe((result) => {
        if (result !== undefined) {
          // this.user.set(result);
        }
      });
    }
}
