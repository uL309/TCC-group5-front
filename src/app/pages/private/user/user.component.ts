// src/app/pages/private/admin/user.component.ts
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { TranslateModule, TranslateService } from '@ngx-translate/core';

import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';

import { MatDialog } from '@angular/material/dialog';
import { ToastrService } from 'ngx-toastr';
import { RoleConfig, RoleConfigs } from '../../../core/models/user-role.config';
import { UserRole } from '../../../core/models/user-role.enum';
import { UserService } from '../../../core/services/user.service';
import { Usuario } from '../../../interfaces/usuario';
import { RegistryUserDialogComponent } from './registry-user-dialog/registry-user-dialog.component';

@Component({
  selector: 'app-user',
  standalone: true,
  imports: [
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatTableModule,
    TranslateModule,
  ],
  templateUrl: './user.component.html',
  styleUrls: ['./user.component.scss'],
})
export class UserComponent implements OnInit {
  private dialog = inject(MatDialog);
  private translate = inject(TranslateService);
  private userService = inject(UserService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private toast = inject(ToastrService);
  roleType!: UserRole;
  config!: RoleConfig | undefined;
  routePath!: string;

  displayedColumns = [
    'Nome_Engenheiro',
    'Email_Engenheiro',
    'Role_Engenheiro',
    'Status_Engenheiro',
    'Cpf_Engenheiro',
    'Primeiro_Acesso',
    'Acoes',
  ];

  dataSource = new MatTableDataSource<Usuario>([]);
  searchValue = '';

  ngOnInit(): void {
    this.roleType = this.route.snapshot.data['roleType'];
    this.config = RoleConfigs[this.roleType as UserRole];
    this.routePath = this.config?.path;
    this.listar();

    this.dataSource.filterPredicate = (data: Usuario, filter: string) => {
      const ft = filter.trim().toLowerCase();

      const ativoText = this.translate
        .instant('user.status.active')
        .toLowerCase();
      const inativoText = this.translate
        .instant('user.status.inactive')
        .toLowerCase();

      if (ft === ativoText) return data.Status_Engenheiro === true;
      if (ft === inativoText) return data.Status_Engenheiro === false;

      return this.displayedColumns.some((col) => {
        if (col === 'Status_Engenheiro') return false;
        const cell = (data as any)[col];
        return cell != null && cell.toString().toLowerCase().includes(ft);
      });
    };
  }

  listar() {
    this.userService.listar(this.roleType).subscribe({
      next: (users) => (this.dataSource.data = users),
      error: (err) => console.error(err),
    });
  }

  applyFilter() {
    this.dataSource.filter = this.searchValue.trim().toLowerCase();
  }

  cadastrar() {
    this.router.navigate([`/private/${this.routePath}/create`]);
  }

  MudarTela(id: string) {
    this.router.navigate([`/private/${this.routePath}/update/${id}`]);
  }

  atualizarStatus(usuario: Usuario) {
    const updatedUser: Usuario = {
      ...usuario,
      Status_Engenheiro: !usuario.Status_Engenheiro,
    };
      const loadingToast = this.toast.info(this.translate.instant('loading'), '', { disableTimeOut: true });
    this.userService.atualizar(updatedUser).subscribe({
      next: () => {
        this.toast.clear(loadingToast.toastId);
        usuario.Status_Engenheiro = updatedUser.Status_Engenheiro;
        this.toast.success(this.translate.instant('user.statusUpdated'));
      },
      error: (err) => console.error('Erro ao atualizar status', err),
    });
  }

  openEditUserDialog(user?: Usuario): void {
      const dialogRef = this.dialog.open(RegistryUserDialogComponent, {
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
