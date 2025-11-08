import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface DocumentoResponseDTO {
  id: number;
  nomeArquivo: string;
  tipoConteudo?: string;
  tamanho: number;
  dataUpload: string;
  usuario: string;
  observacoes?: string;
  versao: number;
  ativo: boolean;
  tipo: TipoDocumento;
}

export enum TipoDocumento {
  MOM = 'MOM',
  MCQ = 'MCQ'
}

@Injectable({
  providedIn: 'root'
})
export class DocumentoService {
  
  private apiUrl = `${environment.apiUrl}/api/documentos`;
  
  constructor(private http: HttpClient) {}
  
  /**
   * Obtém headers com autenticação
   */
  private getHeaders(): HttpHeaders {
    const token = sessionStorage.getItem('auth-token');
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
  }

  /**
   * Upload de documento MOM
   */
  uploadMOM(arquivo: File, observacoes?: string): Observable<DocumentoResponseDTO> {
    const formData = new FormData();
    formData.append('arquivo', arquivo);
    if (observacoes) {
      formData.append('observacoes', observacoes);
    }
    
    return this.http.post<DocumentoResponseDTO>(`${this.apiUrl}/mom`, formData, {
      headers: this.getHeaders()
    });
  }

  /**
   * Upload de documento MCQ
   */
  uploadMCQ(arquivo: File, observacoes?: string): Observable<DocumentoResponseDTO> {
    const formData = new FormData();
    formData.append('arquivo', arquivo);
    if (observacoes) {
      formData.append('observacoes', observacoes);
    }
    
    return this.http.post<DocumentoResponseDTO>(`${this.apiUrl}/mcq`, formData, {
      headers: this.getHeaders()
    });
  }

  /**
   * Busca documento MOM ativo
   */
  buscarMOM(): Observable<DocumentoResponseDTO> {
    return this.http.get<DocumentoResponseDTO>(`${this.apiUrl}/mom`, {
      headers: this.getHeaders()
    });
  }

  /**
   * Busca documento MCQ ativo
   */
  buscarMCQ(): Observable<DocumentoResponseDTO> {
    return this.http.get<DocumentoResponseDTO>(`${this.apiUrl}/mcq`, {
      headers: this.getHeaders()
    });
  }

  /**
   * Lista histórico de versões MOM
   */
  listarHistoricoMOM(): Observable<DocumentoResponseDTO[]> {
    return this.http.get<DocumentoResponseDTO[]>(`${this.apiUrl}/mom/historico`, {
      headers: this.getHeaders()
    });
  }

  /**
   * Lista histórico de versões MCQ
   */
  listarHistoricoMCQ(): Observable<DocumentoResponseDTO[]> {
    return this.http.get<DocumentoResponseDTO[]>(`${this.apiUrl}/mcq/historico`, {
      headers: this.getHeaders()
    });
  }

  /**
   * Download de documento MOM
   */
  downloadMOM(): void {
    this.downloadArquivo(`${this.apiUrl}/mom/download`, 'MOM');
  }

  /**
   * Download de documento MCQ
   */
  downloadMCQ(): void {
    this.downloadArquivo(`${this.apiUrl}/mcq/download`, 'MCQ');
  }

  /**
   * Download genérico de arquivo
   */
  private downloadArquivo(url: string, tipo: string): void {
    const token = sessionStorage.getItem('auth-token');
    
    if (!token) {
      console.error('Token não encontrado');
      return;
    }

    const xhr = new XMLHttpRequest();
    xhr.open('GET', url, true);
    xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    xhr.responseType = 'blob';

    xhr.onload = () => {
      if (xhr.status === 200) {
        const blob = xhr.response;
        
        // Tentar extrair filename do Content-Disposition, mas não falhar se não estiver disponível
        let fileName = `${tipo}_documento.pdf`;
        try {
          const contentDisposition = xhr.getResponseHeader('Content-Disposition');
          if (contentDisposition) {
            const fileNameMatch = contentDisposition.match(/filename="([^"]+)"/);
            if (fileNameMatch) {
              fileName = fileNameMatch[1];
            }
          }
        } catch (error) {
          console.warn('Content-Disposition header não acessível, usando nome padrão');
        }

        // Criar link de download
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
        
        console.log(`${tipo} baixado com sucesso:`, fileName);
      } else {
        console.error(`Erro ao baixar ${tipo}:`, xhr.status, xhr.statusText);
      }
    };

    xhr.onerror = () => {
      console.error(`Erro de rede ao baixar ${tipo}`);
    };

    xhr.send();
  }
}