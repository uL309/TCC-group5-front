import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { Usuario } from '../../interfaces/usuario';
import { UserRole } from '../models/user-role.enum';
import { CabecalhoOrdem } from 'src/app/interfaces/cabecalho-ordem';
import { MotorAlerta } from 'src/app/interfaces/motor-alerta';
import { AlertaConformidade } from 'src/app/interfaces/alerta-conformidade';
import { Riscos } from 'src/app/interfaces/riscos';
import { AdminStats } from 'src/app/interfaces/admin-stats';
import { FileUploadResponse, AnexoOrdemServico } from 'src/app/interfaces/file-upload';
import { FileUploadService } from './file-upload.service';

@Injectable({
  providedIn: 'root',
})
export class CabecalhoOrdemService {
  private readonly API = environment.apiUrl;
  private readonly PATH = '/ordem';

  constructor(
    private httpClient: HttpClient,
    private fileUploadService: FileUploadService
  ) {}

  listar(): Observable<CabecalhoOrdem[]> {
    return this.httpClient.get<CabecalhoOrdem[]>(
      `${this.API}${this.PATH}/list`
    );
  }

  buscarPorId(id: Number): Observable<CabecalhoOrdem> {
    const url = `${this.API}${this.PATH}/get?id=${id}`;
    return this.httpClient.get<CabecalhoOrdem>(url);
  }

  cadastrar(os: CabecalhoOrdem): Observable<string> {
    return this.httpClient.post(`${this.API}${this.PATH}/create`, os, {
      responseType: 'text',
    });
  }

  atualizar(os: CabecalhoOrdem): Observable<string> {
    return this.httpClient.put(`${this.API}${this.PATH}/update`, os, {
      responseType: 'text',
    });
  }

  atualizarStatus(osId: number, statusId: Number): Observable<string> {
    return this.httpClient.put(
      `${this.API}${this.PATH}/atualizar-status?cabecalhoId=${osId}&status=${statusId}`,
      null,
      {
        responseType: 'text',
      }
    );
  }
  
  /**
   * Faz upload de um anexo para uma ordem de serviço específica
   * @param cabecalhoId ID da ordem de serviço
   * @param file Arquivo a ser anexado
   * @returns Observable com progresso e resposta do servidor
   */
  uploadAnexo(cabecalhoId: number, file: File): {
    progress$: Observable<number>,
    response$: Observable<FileUploadResponse>
  } {
    console.log(`[ORDEM-ANEXO] Iniciando upload de anexo para ordem #${cabecalhoId}`);
    console.log(`[ORDEM-ANEXO] Arquivo: ${file.name} (${file.size} bytes)`);
    
    const url = `${this.API}${this.PATH}/${cabecalhoId}/anexos`;
    console.log(`[ORDEM-ANEXO] URL de destino: ${url}`);
    
    return this.fileUploadService.uploadFile(file, url);
  }
  
  /**
   * Lista todos os anexos de uma ordem de serviço
   * @param cabecalhoId ID da ordem de serviço
   * @returns Observable com a lista de anexos
   */
  listarAnexos(cabecalhoId: number): Observable<AnexoOrdemServico[]> {
    console.log(`[ORDEM-ANEXO] Listando anexos para ordem #${cabecalhoId}`);
    
    return this.httpClient.get<any>(
      `${this.API}${this.PATH}/${cabecalhoId}/anexos`
    ).pipe(
      map(response => {
        console.log(`[ORDEM-ANEXO] Resposta recebida:`, response);
        
        // Verificar se o response é um array
        if (Array.isArray(response)) {
          // Transformar a resposta em um array de AnexoOrdemServico
          return response.map(item => {
            // Caso seja já um objeto com nome e url
            if (item && typeof item === 'object' && 'nome' in item && 'url' in item) {
              return item as AnexoOrdemServico;
            }
            
            // Caso seja apenas uma string (nome do arquivo)
            if (typeof item === 'string') {
              return {
                nome: item,
                url: '' // URL será obtida posteriormente quando necessário
              } as AnexoOrdemServico;
            }
            
            // Para outros formatos, tentar extrair nome e url
            if (item && typeof item === 'object') {
              const nome = item.nome || item.fileName || item.name || 'arquivo_sem_nome';
              const url = item.url || item.fileUrl || item.downloadUrl || '';
              
              return { nome, url } as AnexoOrdemServico;
            }
            
            // Caso não seja possível determinar as informações do arquivo
            console.warn(`[ORDEM-ANEXO] Item não reconhecido como anexo:`, item);
            return {
              nome: String(item || 'arquivo_sem_nome'),
              url: ''
            } as AnexoOrdemServico;
          });
        } else {
          console.warn(`[ORDEM-ANEXO] Resposta não é um array:`, response);
          return [];
        }
      })
    );
  }
  
  /**
   * Obtém a URL para download de um anexo específico
   * @param cabecalhoId ID da ordem de serviço
   * @param nomeArquivo Nome do arquivo
   * @returns Observable com a URL do arquivo para download
   */
  getAnexoUrl(cabecalhoId: number, nomeArquivo: string): Observable<FileUploadResponse> {
    console.log(`[ORDEM-ANEXO] Obtendo URL para download do arquivo ${nomeArquivo} da OS #${cabecalhoId}`);
    
    return this.httpClient.get<any>(
      `${this.API}${this.PATH}/${cabecalhoId}/anexos/${nomeArquivo}`
    ).pipe(
      map(response => {
        console.log(`[ORDEM-ANEXO] Resposta de URL recebida:`, response);
        
        // Padronizar a resposta para o formato FileUploadResponse
        const result: FileUploadResponse = {};
        
        // Se a resposta já estiver no formato esperado
        if (response && typeof response === 'object') {
          if ('fileUrl' in response) result.fileUrl = response.fileUrl;
          if ('downloadUrl' in response) result.downloadUrl = response.downloadUrl;
          if ('url' in response) result.fileUrl = response.url;
          if ('message' in response) result.message = response.message;
          if ('error' in response) result.error = response.error;
        }
        // Se a resposta for uma string (URL direta)
        else if (typeof response === 'string') {
          result.fileUrl = response;
        }
        
        // Verificar se temos pelo menos uma URL
        if (!result.fileUrl && !result.downloadUrl) {
          console.warn('[ORDEM-ANEXO] Nenhuma URL encontrada na resposta:', response);
        }
        
        return result;
      })
    );
  }
  
  /**
   * Exclui um anexo específico de uma ordem de serviço
   * @param cabecalhoId ID da ordem de serviço
   * @param nomeArquivo Nome do arquivo a ser excluído
   * @returns Observable com a resposta do servidor
   */
  excluirAnexo(cabecalhoId: number, nomeArquivo: string): Observable<any> {
    return this.httpClient.delete<any>(
      `${this.API}${this.PATH}/${cabecalhoId}/anexos/${nomeArquivo}`
    );
  }
  
  /**
   * Faz upload de um arquivo genérico para o Azure Blob Storage
   * @param file Arquivo a ser enviado
   * @param prefix Prefixo opcional para o nome do arquivo (ex: 'ordem-123/')
   * @returns Observable com progresso e resposta do servidor
   */
  uploadFile(file: File, prefix?: string): {
    progress$: Observable<number>,
    response$: Observable<FileUploadResponse>
  } {
    console.log(`[AZURE-UPLOAD] Iniciando upload para Azure Blob Storage`);
    console.log(`[AZURE-UPLOAD] Arquivo: ${file.name} (${file.size} bytes)`);
    
    if (prefix) {
      console.log(`[AZURE-UPLOAD] Usando prefixo: ${prefix}`);
    }
    
    const url = `${this.API}/api/files/upload`;
    console.log(`[AZURE-UPLOAD] URL de destino: ${url}`);
    
    const params = prefix ? { prefix } : undefined;
    
    return this.fileUploadService.uploadFile(file, url, params);
  }
  
  /**
   * Lista todos os arquivos disponíveis no Azure Blob Storage
   * @returns Observable com a lista de nomes de arquivos
   */
  listarArquivos(): Observable<string[]> {
    return this.httpClient.get<string[]>(`${this.API}/api/files/list`);
  }
  
  /**
   * Obtém a URL de um arquivo específico no Azure Blob Storage
   * @param fileName Nome do arquivo
   * @returns Observable com a URL do arquivo
   */
  getFileUrl(fileName: string): Observable<FileUploadResponse> {
    return this.httpClient.get<FileUploadResponse>(`${this.API}/api/files/${fileName}`);
  }
  
  /**
   * Exclui um arquivo específico do Azure Blob Storage
   * @param fileName Nome do arquivo a ser excluído
   * @returns Observable com a resposta do servidor
   */
  deleteFile(fileName: string): Observable<void> {
    return this.httpClient.delete<void>(`${this.API}/api/files/${fileName}`);
  }
  
  /**
   * Faz download de um arquivo a partir da URL
   * @param url URL do arquivo para download
   * @param fileName Nome do arquivo para salvar
   */
  downloadFile(url: string, fileName: string): void {
    console.log(`[DOWNLOAD] Iniciando download do arquivo: ${fileName}`);
    console.log(`[DOWNLOAD] URL de origem: ${url}`);
    
    try {
      // Verifica se a URL é completa (começa com http)
      if (url.startsWith('http')) {
        // Verificar se é uma URL do Azure Blob Storage (que causa problema de CORS)
        const isAzureStorage = url.includes('blob.core.windows.net');
        
        if (isAzureStorage) {
          console.log(`[DOWNLOAD] Detectada URL de Azure Storage, tentando método seguro`);
          
          // Extrair a parte do cabecalhoId e nome do arquivo da URL
          const match = url.match(/ordem_(\d+)_([^\/]+)/);
          if (match && match.length >= 3) {
            const cabecalhoId = parseInt(match[1], 10);
            const anexoName = decodeURIComponent(match[2] || '');
            
            console.log(`[DOWNLOAD] Informações extraídas: cabecalhoId=${cabecalhoId}, anexo=${anexoName}`);
            
            // Usar o backend como proxy para evitar CORS
            this.getAnexoUrl(cabecalhoId, anexoName).subscribe({
              next: (response) => {
                if (response && (response.fileUrl || response.downloadUrl)) {
                  const fileUrl = response.fileUrl || response.downloadUrl || '';
                  if (fileUrl) {
                    console.log(`[DOWNLOAD] URL segura obtida: ${fileUrl}`);
                    
                    // Tentar download direto com XHR
                    this.downloadWithXHR(fileUrl, fileName);
                  } else {
                    console.error('[DOWNLOAD] URL vazia na resposta:', response);
                    this.notificarErroDownload(fileName);
                  }
                } else {
                  console.error('[DOWNLOAD] Resposta sem URL válida:', response);
                  this.notificarErroDownload(fileName);
                }
              },
              error: (error) => {
                console.error('[DOWNLOAD] Erro ao obter URL:', error);
                this.notificarErroDownload(fileName);
              }
            });
          } else {
            console.log(`[DOWNLOAD] Não foi possível extrair info da URL, tentando proxy`);
            this.downloadWithProxy(url, fileName);
          }
        } else {
          console.log(`[DOWNLOAD] URL não é do Azure Storage, tentando XHR direto`);
          this.downloadWithXHR(url, fileName);
        }
      } else {
        // URL relativa ou caminho local - abrir em nova aba
        console.log(`[DOWNLOAD] URL não é HTTP completa, abrindo em nova aba: ${fileName}`);
        window.open(url, '_blank');
      }
    } catch (error) {
      console.error(`[DOWNLOAD] Erro ao processar download: ${error}`);
      this.notificarErroDownload(fileName);
    }
  }
  
  /**
   * Tenta baixar arquivo contornando CORS com outras técnicas
   */
  private downloadWithProxy(url: string, fileName: string): void {
    console.log(`[DOWNLOAD] Tentando técnicas alternativas: ${fileName}`);
    
    // Se não podemos extrair ID/nome do anexo, tentar com XHR em modo no-cors
    const xhr = new XMLHttpRequest();
    xhr.open('GET', url, true);
    xhr.responseType = 'blob';
    
    // Adicionar cabeçalhos que podem ajudar em alguns casos
    xhr.setRequestHeader('Accept', 'application/octet-stream');
    
    xhr.onload = () => {
      if (xhr.status === 200) {
        const blob = xhr.response;
        const blobUrl = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = fileName;
        
        document.body.appendChild(link);
        link.click();
        
        setTimeout(() => {
          window.URL.revokeObjectURL(blobUrl);
          document.body.removeChild(link);
        }, 200);
      } else {
        console.error(`[DOWNLOAD] XHR falhou com status: ${xhr.status}`);
        
        // Última tentativa: abrir em nova aba
        console.log(`[DOWNLOAD] Tentando abrir em nova aba: ${fileName}`);
        window.open(url, '_blank');
      }
    };
    
    xhr.onerror = () => {
      console.error(`[DOWNLOAD] Erro de rede no XHR`);
      // Última tentativa: abrir em nova aba
      console.log(`[DOWNLOAD] Tentando abrir em nova aba: ${fileName}`);
      window.open(url, '_blank');
    };
    
    xhr.send();
  }
  
  /**
   * Baixa arquivo usando XMLHttpRequest
   */
  private downloadWithXHR(url: string, fileName: string): void {
    console.log(`[DOWNLOAD] Iniciando XHR para: ${fileName}`);
    
    const xhr = new XMLHttpRequest();
    xhr.open('GET', url, true);
    xhr.responseType = 'blob';
    
    // Se for URL da nossa API, incluir credenciais
    if (url.includes(this.API)) {
      xhr.withCredentials = true;
    }
    
    xhr.onload = () => {
      if (xhr.status === 200) {
        const blob = xhr.response;
        const blobUrl = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = fileName;
        
        // Iniciar download
        document.body.appendChild(link);
        link.click();
        
        // Limpar recursos
        setTimeout(() => {
          window.URL.revokeObjectURL(blobUrl);
          document.body.removeChild(link);
          console.log(`[DOWNLOAD] Download iniciado: ${fileName}`);
        }, 200);
      } else {
        console.error(`[DOWNLOAD] Erro HTTP: ${xhr.status}`);
        this.notificarErroDownload(fileName);
      }
    };
    
    xhr.onerror = () => {
      console.error(`[DOWNLOAD] Erro de rede`);
      this.notificarErroDownload(fileName);
      
      // Tentar abrir em nova aba como último recurso
      window.open(url, '_blank');
    };
    
    xhr.send();
  }
  
  /**
   * Método para notificar erro de download
   */
  private notificarErroDownload(fileName: string): void {
    console.error(`[DOWNLOAD] Falha ao baixar arquivo: ${fileName}`);
    
    // Sugerir possíveis soluções
    console.log('[DOWNLOAD] Possíveis causas:');
    console.log('1. Token de autenticação inválido ou expirado - tente fazer login novamente');
    console.log('2. Permissões insuficientes para acessar este arquivo');
    console.log('3. O arquivo pode ter sido excluído ou movido');
    console.log('4. Problemas de conectividade de rede');
    
    // Aqui você pode integrar com seu sistema de notificação
    // Por exemplo: this.toast.error(`Falha ao baixar o arquivo ${fileName}. Tente fazer login novamente.`);
  }

  /**
   * Baixa arquivo diretamente usando o endpoint de download do backend
   * @param cabecalhoId ID da ordem de serviço
   * @param nomeArquivo Nome do arquivo a ser baixado
   * @param fileName Nome para salvar o arquivo localmente
   */
  downloadAnexoDireto(cabecalhoId: number, nomeArquivo: string, fileName: string): void {
    console.log(`[DOWNLOAD-DIRETO] Iniciando download direto: ${nomeArquivo} da OS #${cabecalhoId}`);
    
    // URL do endpoint para download direto
    const url = `${this.API}${this.PATH}/${cabecalhoId}/anexos/${nomeArquivo}`;
    console.log(`[DOWNLOAD-DIRETO] URL: ${url}`);
    
    // Verificar estado da autenticação
    const authToken = sessionStorage.getItem('auth-token');
    if (!authToken) {
      console.warn('[DOWNLOAD-DIRETO] Token de autenticação não encontrado. O download pode falhar.');
    }
    // Removido log de token por motivos de segurança
    
    // Usar XMLHttpRequest para controle completo do download binário
    const xhr = new XMLHttpRequest();
    xhr.open('GET', url, true);
    xhr.responseType = 'blob'; // Importante: especificar que a resposta é um blob
    
    // Adicionar o token de autenticação da mesma forma que o interceptor
    const token = sessionStorage.getItem('auth-token');
    if (token) {
      xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    }
    
    // Adicionar cabeçalhos úteis para debug
    xhr.setRequestHeader('Accept', 'application/octet-stream, application/pdf, application/*, */*');
    
    // Habilitar credenciais para cookies, se necessário
    xhr.withCredentials = true;
    
    xhr.onload = () => {
      if (xhr.status === 200) {
        console.log(`[DOWNLOAD-DIRETO] Arquivo recebido com sucesso: ${nomeArquivo}`);
        const blob = new Blob([xhr.response], { type: xhr.getResponseHeader('Content-Type') || 'application/octet-stream' });
        
        // Criar link para download
        const blobUrl = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = fileName;
        
        // Iniciar download
        document.body.appendChild(link);
        link.click();
        
        // Limpar recursos
        setTimeout(() => {
          window.URL.revokeObjectURL(blobUrl);
          document.body.removeChild(link);
          console.log(`[DOWNLOAD-DIRETO] Download finalizado: ${fileName}`);
        }, 200);
      } else {
        console.error(`[DOWNLOAD-DIRETO] Erro HTTP: ${xhr.status} ${xhr.statusText}`);
        // Tentar extrair mais informações do erro
        try {
          const errorText = xhr.responseText;
          if (errorText) {
            console.error(`[DOWNLOAD-DIRETO] Detalhes do erro: ${errorText.substring(0, 200)}...`);
          }
        } catch (e) {
          console.error('[DOWNLOAD-DIRETO] Não foi possível extrair detalhes do erro');
        }
        this.notificarErroDownload(fileName);
      }
    };
    
    xhr.onerror = (event) => {
      console.error(`[DOWNLOAD-DIRETO] Erro de rede no XHR:`, event);
      this.notificarErroDownload(fileName);
      
      // Tentar abrir em nova aba como fallback
      console.log(`[DOWNLOAD-DIRETO] Tentando alternativa de abrir em nova aba: ${fileName}`);
      const directUrl = `${this.API}${this.PATH}/${cabecalhoId}/anexos/${nomeArquivo}`;
      window.open(directUrl, '_blank');
    };
    
    xhr.send();
  }
  
  /**
   * Faz download do PDF da ordem de serviço
   * @param cabecalhoId ID da ordem de serviço
   */
  downloadOrdemServicoPdf(cabecalhoId: number): void {
    console.log(`[DOWNLOAD-PDF] Iniciando download do PDF da OS #${cabecalhoId}`);
    
    // URL do endpoint para download do PDF
    const url = `${this.API}${this.PATH}/${cabecalhoId}/pdf`;
    console.log(`[DOWNLOAD-PDF] URL: ${url}`);
    
    // Usar XMLHttpRequest para controle completo do download binário
    const xhr = new XMLHttpRequest();
    xhr.open('GET', url, true);
    xhr.responseType = 'blob'; // Importante: especificar que a resposta é um blob
    
    // Adicionar o token de autenticação
    const token = sessionStorage.getItem('auth-token');
    if (token) {
      xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    }
    
    // Adicionar cabeçalhos úteis para debug
    xhr.setRequestHeader('Accept', 'application/pdf');
    
    // Habilitar credenciais para cookies, se necessário
    xhr.withCredentials = true;
    
    xhr.onload = () => {
      if (xhr.status === 200) {
        console.log(`[DOWNLOAD-PDF] PDF recebido com sucesso para OS #${cabecalhoId}`);
        const blob = new Blob([xhr.response], { type: 'application/pdf' });
        
        // Criar link para download
        const blobUrl = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = `ordem_servico_${cabecalhoId}.pdf`;
        
        // Iniciar download
        document.body.appendChild(link);
        link.click();
        
        // Limpar recursos
        setTimeout(() => {
          window.URL.revokeObjectURL(blobUrl);
          document.body.removeChild(link);
          console.log(`[DOWNLOAD-PDF] Download finalizado para OS #${cabecalhoId}`);
        }, 200);
      } else {
        console.error(`[DOWNLOAD-PDF] Erro HTTP: ${xhr.status} ${xhr.statusText}`);
        // Tentar extrair mais informações do erro
        try {
          const errorText = xhr.responseText;
          if (errorText) {
            console.error(`[DOWNLOAD-PDF] Detalhes do erro: ${errorText.substring(0, 200)}...`);
          }
        } catch (e) {
          console.error('[DOWNLOAD-PDF] Não foi possível extrair detalhes do erro');
        }
        this.notificarErroDownload(`ordem_servico_${cabecalhoId}.pdf`);
      }
    };
    
    xhr.onerror = (event) => {
      console.error(`[DOWNLOAD-PDF] Erro de rede no XHR:`, event);
      this.notificarErroDownload(`ordem_servico_${cabecalhoId}.pdf`);
    };
    
    xhr.send();
  }

  /**
   * Busca todas as ordens de serviço do engenheiro logado
   */
  listarPorEngenheiro(): Observable<CabecalhoOrdem[]> {
    return this.httpClient.get<CabecalhoOrdem[]>(
      `${this.API}${this.PATH}/engenheiro/minhas-os`
    );
  }

  /**
   * Busca estatísticas do engenheiro logado
   */
  getEstatisticasEngenheiro(): Observable<any> {
    return this.httpClient.get<any>(
      `${this.API}${this.PATH}/engenheiro/stats`
    );
  }

  /**
   * Busca OS concluídas recentes para auditoria
   */
  listarOsConcluidasRecentes(limit: number = 5): Observable<CabecalhoOrdem[]> {
    return this.httpClient.get<CabecalhoOrdem[]>(
      `${this.API}${this.PATH}/auditor/os-concluidas?limit=${limit}`
    );
  }

  /**
   * Busca estatísticas para auditoria
   */
  getEstatisticasAuditor(): Observable<any> {
    return this.httpClient.get<any>(
      `${this.API}${this.PATH}/auditor/stats`
    );
  }

  /**
   * Busca estatísticas para supervisor
   */
  getEstatisticasSupervisor(): Observable<any> {
    return this.httpClient.get<any>(
      `${this.API}${this.PATH}/supervisor/stats`
    );
  }

  /**
   * Busca motores em alerta (TBO próximo ou expirado)
   */
  listarMotoresAlerta(limit: number = 5): Observable<MotorAlerta[]> {
    return this.httpClient.get<MotorAlerta[]>(
      `${this.API}${this.PATH}/supervisor/motores-alerta?limit=${limit}`
    );
  }

  /**
   * Busca OS pendentes para supervisão
   */
  listarOsPendentes(limit: number = 5): Observable<CabecalhoOrdem[]> {
    return this.httpClient.get<CabecalhoOrdem[]>(
      `${this.API}${this.PATH}/supervisor/os-pendentes?limit=${limit}`
    );
  }

  /**
   * Busca alertas de conformidade para auditoria
   */
  listarAlertasConformidade(limit: number = 10): Observable<AlertaConformidade[]> {
    return this.httpClient.get<AlertaConformidade[]>(
      `${this.API}${this.PATH}/auditor/alertas-conformidade?limit=${limit}`
    );
  }

  /**
   * Busca resumo de riscos para auditoria
   */
  getRiscos(): Observable<Riscos> {
    return this.httpClient.get<Riscos>(
      `${this.API}${this.PATH}/auditor/riscos`
    );
  }

  /**
   * Busca estatísticas gerais para administrador
   */
  getEstatisticasAdmin(): Observable<AdminStats> {
    return this.httpClient.get<AdminStats>(
      `${this.API}${this.PATH}/admin/stats`
    );
  }
}
