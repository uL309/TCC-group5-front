import { HttpClient, HttpEvent, HttpEventType, HttpParams, HttpRequest } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { catchError, last, map, tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { FileUploadResponse } from '../../interfaces/file-upload';

@Injectable({
  providedIn: 'root'
})
export class FileUploadService {
  private readonly API = environment.apiUrl;
  
  private uploadProgressMap = new Map<string, BehaviorSubject<number>>();
  
  constructor(private httpClient: HttpClient) { }

  /**
   * Faz upload de um arquivo com acompanhamento de progresso
   * @param file Arquivo para upload
   * @param url URL para upload do arquivo
   * @param params Parâmetros adicionais para a requisição
   * @returns Observable com a resposta do servidor após o upload
   */
  uploadFile(file: File, url: string, params?: { [key: string]: string }): {
    progress$: Observable<number>,
    response$: Observable<FileUploadResponse>
  } {
    // Cria um ID único para rastrear o progresso deste upload
    const uploadId = `${new Date().getTime()}-${file.name}`;
    
    console.log(`[UPLOAD] Iniciando upload do arquivo: ${file.name} (${this.formatFileSize(file.size)})`);
    console.log(`[UPLOAD] Tipo do arquivo: ${file.type}`);
    console.log(`[UPLOAD] URL de destino: ${url}`);
    
    // Cria um BehaviorSubject para rastrear o progresso
    const progressSubject = new BehaviorSubject<number>(0);
    this.uploadProgressMap.set(uploadId, progressSubject);
    
    // Cria o FormData
    const formData = new FormData();
    formData.append('file', file, file.name);
    
    // Adiciona parâmetros, se fornecidos
    let httpParams = new HttpParams();
    if (params) {
      console.log(`[UPLOAD] Parâmetros adicionados:`, params);
      Object.keys(params).forEach(key => {
        httpParams = httpParams.append(key, params[key]);
      });
    }
    
    // Cria a requisição com report de progresso
    const req = new HttpRequest('POST', url, formData, {
      reportProgress: true,
      params: httpParams
    });
    
    console.log(`[UPLOAD] Requisição configurada e pronta para envio`);
    
    // Executa a requisição e monitora o progresso
    const response$ = this.httpClient.request(req).pipe(
      map(event => this.getEventMessage(event, file, progressSubject)),
      last(), // Retorna apenas o último evento (resposta completa)
      tap((response) => {
        this.uploadProgressMap.delete(uploadId);
        if (response.fileUrl) {
          console.log(`[UPLOAD] Upload concluído com sucesso: ${file.name}`);
          console.log(`[UPLOAD] URL do arquivo: ${response.fileUrl}`);
        } else {
          console.warn(`[UPLOAD] Upload concluído sem URL de arquivo: ${file.name}`);
        }
      }),
      catchError(error => {
        console.error(`[UPLOAD] Erro no upload do arquivo: ${file.name}`, error);
        progressSubject.error(error);
        this.uploadProgressMap.delete(uploadId);
        return of({ fileUrl: '', error: error.message });
      })
    );
    
    return {
      progress$: progressSubject.asObservable(),
      response$
    };
  }
  
  /**
   * Formata o tamanho do arquivo para exibição
   */
  private formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }
  
  /**
   * Processa eventos de upload HTTP para extrair progresso e resposta
   */
  private getEventMessage(event: HttpEvent<any>, file: File, progressSubject: BehaviorSubject<number>): FileUploadResponse {
    switch (event.type) {
      case HttpEventType.Sent:
        console.log(`[UPLOAD] Requisição enviada para o servidor: ${file.name}`);
        progressSubject.next(1); // Iniciado com 1%
        return { fileUrl: '' };
        
      case HttpEventType.UploadProgress:
        if (event.total) {
          const progress = Math.round(100 * event.loaded / event.total);
          const uploaded = this.formatFileSize(event.loaded);
          const total = this.formatFileSize(event.total);
          
          // Não logar cada progresso para não sobrecarregar o console
          // Apenas momentos chave: 25%, 50%, 75% e 100%
          if (progress === 25 || progress === 50 || progress === 75 || progress === 100) {
            console.log(`[UPLOAD] Progresso: ${progress}% | ${uploaded} de ${total} | ${file.name}`);
          }
          
          progressSubject.next(progress);
        }
        return { fileUrl: '' };
        
      case HttpEventType.Response:
        console.log(`[UPLOAD] Resposta recebida do servidor para: ${file.name}`);
        console.log(`[UPLOAD] Status da resposta: ${event.status} ${event.statusText}`);
        
        // Log do corpo da resposta de forma segura
        if (event.body) {
          console.log(`[UPLOAD] Corpo da resposta:`, JSON.stringify(event.body, null, 2));
        }
        
        progressSubject.next(100); // Completo
        progressSubject.complete(); // Finaliza o observable
        return event.body;
        
      case HttpEventType.DownloadProgress:
        console.log(`[UPLOAD] Download progress (inesperado para upload)`);
        return { fileUrl: '' };
        
      case HttpEventType.ResponseHeader:
        console.log(`[UPLOAD] Cabeçalhos de resposta recebidos`);
        return { fileUrl: '' };
        
      default:
        console.warn(`[UPLOAD] Evento desconhecido: ${event.type}`);
        return { fileUrl: '' };
    }
  }
}
