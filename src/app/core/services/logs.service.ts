import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { 
  LogEntry, 
  LogType, 
  UserLogEntry, 
  ClienteLogEntry, 
  FornecedorLogEntry, 
  MotorLogEntry, 
  PecasLogEntry, 
  OrdemServicoLogEntry 
} from '../../interfaces/log-entry';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class LogsService {
  private API = `${environment.apiUrl}/api/logs`;

  constructor(private httpClient: HttpClient) { }

  /**
   * Get logs with pagination and filtering
   * @param page Page number (0-based)
   * @param size Page size
   * @param logType Type of log to filter
   * @param username Filter by username
   * @param entityId Filter by entity ID
   * @param operationType Filter by operation type
   * @param startDate Filter by start date
   * @param endDate Filter by end date
   * @param sortBy Field to sort by
   * @param sortDir Sort direction (ASC or DESC)
   * @returns Observable with log entries and pagination info
   */
  getLogs(
    page: number = 0, 
    size: number = 50, 
    logType: LogType,
    username?: string,
    entityId?: string,
    operationType?: string,
    startDate?: Date,
    endDate?: Date,
    sortBy: string = 'timestamp',
    sortDir: string = 'DESC'
  ): Observable<any> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString())
      .set('sortBy', sortBy)
      .set('sortDir', sortDir);
      
    if (username) {
      params = params.set('username', username);
    }
    
    if (entityId) {
      // Set the appropriate ID parameter based on logType
      const idParamName = this.getEntityIdParamName(logType);
      params = params.set(idParamName, entityId);
    }
    
    if (operationType) {
      params = params.set('operationType', operationType);
    }
    
    if (startDate) {
      params = params.set('startDate', startDate.toISOString());
    }
    
    if (endDate) {
      params = params.set('endDate', endDate.toISOString());
    }

    // Choose the endpoint based on log type
    const endpoint = this.getEndpointForLogType(logType);
    const fullUrl = `${this.API}/${endpoint}`;
    console.log('Making API call to:', fullUrl);
    console.log('With params:', params.toString());
    return this.httpClient.get<any>(fullUrl, { params });
  }
  
  /**
   * Get list of available log types
   * @returns Observable with log types
   */
  getLogTypes(): Observable<string[]> {
    // Using the actual log types from the backend
    const logTypes = Object.values(LogType);
    return new Observable(observer => {
      observer.next(logTypes);
      observer.complete();
    });
  }
  
  /**
   * Export logs to CSV
   * @param logType Type of log to export
   * @param username Filter by username
   * @param entityId Filter by entity ID
   * @param operationType Filter by operation type
   * @param startDate Filter by start date
   * @param endDate Filter by end date
   */
  exportLogs(
    logType: LogType,
    username?: string,
    entityId?: string,
    operationType?: string,
    startDate?: Date,
    endDate?: Date
  ): Observable<Blob> {
    // Since there's no export endpoint in the controller, we'll fetch the data
    // and convert it to CSV on the client side
    return new Observable<Blob>(observer => {
      this.getLogs(
        0, 1000, logType, username, entityId, 
        operationType, startDate, endDate
      ).subscribe({
        next: (response) => {
          try {
            const csvData = this.convertToCSV(response.content);
            const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8' });
            observer.next(blob);
            observer.complete();
          } catch (error) {
            observer.error(error);
          }
        },
        error: (error) => observer.error(error)
      });
    });
  }
  
  /**
   * Get endpoint for a specific log type
   */
  private getEndpointForLogType(logType: LogType): string {
    switch (logType) {
      case LogType.USER:
        return 'users';
      case LogType.CLIENTE:
        return 'clientes';
      case LogType.FORNECEDOR:
        return 'fornecedores';
      case LogType.MOTOR:
        return 'motores';
      case LogType.PECAS:
        return 'pecas';
      case LogType.ORDEM_SERVICO:
        return 'ordens-servico';
      default:
        throw new Error(`Unknown log type: ${logType}`);
    }
  }
  
  /**
   * Get the appropriate entity ID parameter name based on log type
   */
  private getEntityIdParamName(logType: LogType): string {
    switch (logType) {
      case LogType.USER:
        return 'targetUserId';
      case LogType.CLIENTE:
        return 'clienteId';
      case LogType.FORNECEDOR:
        return 'fornecedorId';
      case LogType.MOTOR:
        return 'motorId';
      case LogType.PECAS:
        return 'pecaId';
      case LogType.ORDEM_SERVICO:
        return 'ordemId';
      default:
        throw new Error(`Unknown log type: ${logType}`);
    }
  }
  
  /**
   * Convert log entries to CSV format
   */
  private convertToCSV(data: any[]): string {
    if (!data || data.length === 0) {
      return 'No data to export';
    }
    
    // Get headers from the first object
    const headers = Object.keys(data[0]);
    const csvRows = [];
    
    // Add the headers
    csvRows.push(headers.join(','));
    
    // Add the data rows
    for (const row of data) {
      const values = headers.map(header => {
        const val = row[header];
        // Handle values that need to be quoted (strings with commas, etc.)
        if (val === null || val === undefined) {
          return '';
        } else if (typeof val === 'string') {
          return `"${val.replace(/"/g, '""')}"`;
        } else {
          return val;
        }
      });
      csvRows.push(values.join(','));
    }
    
    return csvRows.join('\n');
  }

  /**
   * Busca logs recentes de todos os módulos
   */
  getLogsRecentes(limit: number = 10): Observable<any[]> {
    return this.httpClient.get<any[]>(
      `${this.API}/recentes?limit=${limit}`
    );
  }
}
