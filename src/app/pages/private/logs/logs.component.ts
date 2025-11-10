import { Component, OnInit, ViewChild, AfterViewInit, inject, ChangeDetectorRef, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { TableSkeletonComponent } from 'src/app/shared/components/table-skeleton/table-skeleton.component';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { FormControl, FormGroup } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { LogsService } from '../../../core/services/logs.service';
import { DateFormatterService } from '../../../core/services/date-formatter.service';
import { 
  LogEntry, 
  LogType, 
  UserLogEntry, 
  ClienteLogEntry, 
  FornecedorLogEntry, 
  MotorLogEntry, 
  PecasLogEntry, 
  OrdemServicoLogEntry 
} from '../../../interfaces/log-entry';
import { debounceTime } from 'rxjs/operators';
import { saveAs } from 'file-saver';
import { ToastService } from '../../../core/services/toast.service';
import { MatPaginatorIntl } from '@angular/material/paginator';
import { CustomMatPaginatorIntl } from '../../../core/providers/custom-paginator-intl.provider';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-logs',
  standalone: true,
  providers: [
    {
      provide: MatPaginatorIntl,
      useFactory: (translateService: TranslateService) => {
        const intl = new CustomMatPaginatorIntl();
        intl.setTranslateService(translateService);
        return intl;
      },
      deps: [TranslateService]
    }
  ],
  imports: [
    CommonModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    MatDatepickerModule,
    TableSkeletonComponent,
    MatNativeDateModule,
    FormsModule,
    ReactiveFormsModule,
    TranslateModule
  ],
  templateUrl: './logs.component.html',
  styleUrls: ['./logs.component.scss']
})
export class LogsComponent implements OnInit, AfterViewInit {
  private logsService = inject(LogsService);
  private toast = inject(ToastService);
  private cdr = inject(ChangeDetectorRef);
  private dateFormatter = inject(DateFormatterService);
  
  // Default to showing targetUserId column for USER logs
  displayedColumns: string[] = ['timestamp', 'operationType', 'controllerMethod', 'username', 'targetUserId'];
  dataSource = new MatTableDataSource<LogEntry | UserLogEntry | ClienteLogEntry | FornecedorLogEntry | MotorLogEntry | PecasLogEntry | OrdemServicoLogEntry>([]);
  readonly isLoading = signal<boolean>(false);
  readonly isFirstLoad = signal<boolean>(true);
  totalElements = 0;
  pageSize = 50;
  pageIndex = 0;
  pageSizeOptions = [10, 25, 50, 100, 250, 500];
  
  logTypes = Object.values(LogType);
  selectedLogType: LogType = LogType.USER; // Default to USER logs
  
  filterForm = new FormGroup({
    logType: new FormControl<LogType>(LogType.USER, { nonNullable: true }),
    username: new FormControl<string>(''),
    entityId: new FormControl<string>(''),
    operationType: new FormControl<string>(''),
    startDate: new FormControl<Date | null>(null),
    endDate: new FormControl<Date | null>(null),
    sortBy: new FormControl<string>('timestamp'),
    sortDir: new FormControl<string>('DESC')
  });
  
  operationTypes: string[] = ['CREATE', 'UPDATE', 'DELETE', 'READ'];
  
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;
  
  ngOnInit(): void {
    this.loadLogs();
    
    // Apply filtering when form values change
    this.filterForm.valueChanges
      .pipe(debounceTime(500))
      .subscribe(() => {
        this.pageIndex = 0;
        this.loadLogs();
      });
  }
  
  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
    
    // Reload data when paginator events occur
    this.paginator.page.subscribe(() => {
      this.pageIndex = this.paginator.pageIndex;
      this.pageSize = this.paginator.pageSize;
      this.loadLogs();
    });
    
    // Reload data when sort changes
    this.sort.sortChange.subscribe(() => {
      this.pageIndex = 0;
      this.filterForm.patchValue({
        sortBy: this.sort.active,
        sortDir: this.sort.direction.toUpperCase()
      });
      this.loadLogs();
    });
  }
  
  loadLogs(): void {
    const isFirstLoad = this.isFirstLoad();
    if (isFirstLoad) {
      this.isLoading.set(true);
    }
    
    const { 
      logType, username, entityId, operationType, 
      startDate, endDate, sortBy, sortDir 
    } = this.filterForm.value;
    
    if (!logType) {
      this.toast.error('logs.logTypeRequired');
      if (isFirstLoad) {
        this.isLoading.set(false);
      }
      return;
    }
    
    this.logsService.getLogs(
      this.pageIndex,
      this.pageSize,
      logType,
      username || undefined,
      entityId || undefined,
      operationType || undefined,
      startDate || undefined,
      endDate || undefined,
      sortBy || 'timestamp',
      sortDir || 'DESC'
    ).subscribe({
      next: (response) => {
        console.log('Logs received from API:', response);
        console.log('Sample log entry:', response.content[0]);
        this.dataSource.data = response.content;
        this.totalElements = response.totalElements;
        if (isFirstLoad) {
          this.isFirstLoad.set(false);
          this.isLoading.set(false);
        }
        
        // Update column titles based on log type
        this.updateEntityIdColumn(logType);
      },
      error: (error) => {
        this.toast.error('logs.errorLoading');
        console.error('Error loading logs:', error);
        if (isFirstLoad) {
          this.isFirstLoad.set(false);
          this.isLoading.set(false);
        }
      }
    });
  }
  
  updateEntityIdColumn(logType: LogType): void {
    // Update the entity ID column title based on log type
    switch (logType) {
      case LogType.USER:
        this.displayedColumns = ['timestamp', 'operationType', 'controllerMethod', 'username', 'targetUserId'];
        break;
      case LogType.CLIENTE:
        this.displayedColumns = ['timestamp', 'operationType', 'controllerMethod', 'username', 'clienteId'];
        break;
      case LogType.FORNECEDOR:
        this.displayedColumns = ['timestamp', 'operationType', 'controllerMethod', 'username', 'fornecedorId'];
        break;
      case LogType.MOTOR:
        this.displayedColumns = ['timestamp', 'operationType', 'controllerMethod', 'username', 'motorId'];
        break;
      case LogType.PECAS:
        this.displayedColumns = ['timestamp', 'operationType', 'controllerMethod', 'username', 'pecaId'];
        break;
      case LogType.ORDEM_SERVICO:
        this.displayedColumns = ['timestamp', 'operationType', 'controllerMethod', 'username', 'ordemId'];
        break;
    }
    
    // Force change detection to update the table columns
    this.cdr.detectChanges();
  }
  
  resetFilters(): void {
    const currentLogType = this.filterForm.get('logType')?.value;
    this.filterForm.reset({
      logType: currentLogType || LogType.USER,
      sortBy: 'timestamp',
      sortDir: 'DESC'
    });
    
    this.pageIndex = 0;
    if (this.paginator) {
      this.paginator.pageIndex = 0;
    }
    this.loadLogs();
  }
  
  exportToCsv(): void {
    // Não mostrar loading para exportação, apenas toast
    const { 
      logType, username, entityId, operationType, 
      startDate, endDate
    } = this.filterForm.value;
    
    if (!logType) {
      this.toast.error('logs.logTypeRequired');
      return;
    }
    
    this.logsService.exportLogs(
      logType,
      username || undefined,
      entityId || undefined,
      operationType || undefined,
      startDate || undefined,
      endDate || undefined
    ).subscribe({
      next: (blob) => {
        const date = new Date().toISOString().split('T')[0];
        const filename = `airtrack_logs_${logType}_${date}.csv`;
        saveAs(blob, filename);
        this.toast.success('logs.exportSuccess');
      },
      error: (error) => {
        this.toast.error('logs.exportError');
        console.error('Error exporting logs:', error);
      }
    });
  }
  
  formatTimestamp(timestamp: string | Date | undefined): string {
    return this.dateFormatter.formatDateTime(timestamp);
  }
  
  getEntityIdLabel(): string {
    const logType = this.filterForm.get('logType')?.value;
    switch (logType) {
      case LogType.USER:
        return 'ID do Usuário';
      case LogType.CLIENTE:
        return 'ID do Cliente';
      case LogType.FORNECEDOR:
        return 'ID do Fornecedor';
      case LogType.MOTOR:
        return 'ID do Motor';
      case LogType.PECAS:
        return 'ID da Peça';
      case LogType.ORDEM_SERVICO:
        return 'ID da Ordem';
      default:
        return 'ID da Entidade';
    }
  }
  
  onLogTypeChange(): void {
    // Clear entity ID when log type changes
    this.filterForm.get('entityId')?.setValue('');
    
    // Update displayed columns based on the new log type
    const logType = this.filterForm.get('logType')?.value as LogType;
    if (logType) {
      console.log('Changing log type to:', logType);
      this.updateEntityIdColumn(logType);
      console.log('Updated columns to:', this.displayedColumns);
    }
    
    this.loadLogs();
  }
}
