import { Component, OnInit, inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatTableDataSource } from '@angular/material/table';
import { TranslateService } from '@ngx-translate/core';
import { Motor } from 'src/app/interfaces/motor';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatTableModule } from '@angular/material/table';
import { TranslateModule } from '@ngx-translate/core';
import { MotorService } from 'src/app/core/services/motor.service';
import { ToastrService } from 'ngx-toastr';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-motor',
  templateUrl: './motor.component.html',
  styleUrls: ['./motor.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatTableModule,
    TranslateModule,
    // Adicione outros módulos se necessário
  ]
})
export class MotorComponent implements OnInit {
  searchValue = '';
  displayedColumns: string[] = ['marca', 'serie_motor', 'data_cadastro', 'status', 'acoes'];
  dataSource = new MatTableDataSource<Motor>([]);

  private dialog = inject(MatDialog);
  private translate = inject(TranslateService);
  private motorService = inject(MotorService);
  private toast = inject(ToastrService);

  ngOnInit(): void {
    this.listar();
    this.dataSource.filterPredicate = (data: Motor, filter: string) => {
      const ft = filter.trim().toLowerCase();
      const ativoText = this.translate.instant('motor.status.active').toLowerCase();
      const inativoText = this.translate.instant('motor.status.inactive').toLowerCase();
      if (ft === ativoText) return data.status === true;
      if (ft === inativoText) return data.status === false;
      return this.displayedColumns.some((col) => {
        if (col === 'acoes') return false;
        const cell = (data as any)[col];
        return cell != null && cell.toString().toLowerCase().includes(ft);
      });
    };
  }

  applyFilter() {
    this.dataSource.filter = this.searchValue.trim().toLowerCase();
  }

  openEditMotorDialog(motor?: Motor): void {
    // Implemente a abertura do dialog de edição/cadastro de motor
    // Exemplo:
    // const dialogRef = this.dialog.open(RegistryMotorDialogComponent, {
    //   width: '100%',
    //   maxWidth: '600px',
    //   autoFocus: false,
    //   data: { motor },
    // });
    // dialogRef.afterClosed().subscribe((result) => {
    //   if (result !== undefined) {
    //     this.listar();
    //   }
    // });
  }

  atualizarStatus(motor: Motor): void {
    const updatedMotor: Motor = {
      ...motor,
      status: !motor.status,
    };
    this.motorService.atualizar(updatedMotor).subscribe({
      next: () => {
        motor.status = updatedMotor.status;
        this.toast.success(this.translate.instant('motor.statusUpdated'));
      },
      error: (err) => {
        this.toast.error(this.translate.instant('motor.statusUpdateError'));
        console.error('Erro ao atualizar status', err);
      },
    });
  }

  listar() {
    this.motorService.listar().subscribe({
      next: (motores) => (this.dataSource.data = motores),
      error: (err) => console.error(err),
    });
  }
}