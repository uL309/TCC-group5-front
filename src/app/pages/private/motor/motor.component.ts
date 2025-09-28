import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { MotorService } from 'src/app/core/services/motor.service';
import { Motor } from 'src/app/interfaces/motor';
import { DataSectionComponent } from 'src/app/shared/data-section/data-section.component';
import { RegistryMotorDialogComponent } from './registry-motor-dialog/registry-motor-dialog-component';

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
    DataSectionComponent
  ],
})
export class MotorComponent implements OnInit {
  searchValue = '';
  displayedColumns: string[] = [
    'marca',
    'modelo',
    'serie_motor',
    'cliente',
    'data_cadastro',
    'horas_operacao',
    'status',
    'acoes',
  ];
  dataSource = new MatTableDataSource<Motor>([]);

  private dialog = inject(MatDialog);
  private translate = inject(TranslateService);
  private motorService = inject(MotorService);
  private toast = inject(ToastrService);

  ngOnInit(): void {
    this.listar();
    this.dataSource.filterPredicate = (data: Motor, filter: string) => {
      const ft = filter.trim().toLowerCase();
      const ativoText = this.translate
        .instant('motor.status.active')
        .toLowerCase();
      const inativoText = this.translate
        .instant('motor.status.inactive')
        .toLowerCase();
      if (ft === ativoText) return data.status === true;
      if (ft === inativoText) return data.status === false;
      return this.displayedColumns.some((col) => {
        if (col === 'status') return false;
        const cell = (data as any)[col];
        return cell != null && cell.toString().toLowerCase().includes(ft);
      });
    };
  }

  applyFilter() {
    this.dataSource.filter = this.searchValue.trim().toLowerCase();
  }

  openEditMotorDialog(motor?: Motor): void {
    const dialogRef = this.dialog.open(RegistryMotorDialogComponent, {
      width: '100%',
      maxWidth: '600px',
      autoFocus: false,
      data: { user: motor },
    });
    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.listar();
      }
    });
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
      next: (motores) => {
        this.dataSource.data = motores.sort((a, b) => {
          const dateA = new Date(a.data_cadastro).getTime();
          const dateB = new Date(b.data_cadastro).getTime();
          return dateB - dateA;
        });
      },
      error: (err) => console.error(err),
    });
  }
}