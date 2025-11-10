import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDividerModule } from '@angular/material/divider';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatTabsModule } from '@angular/material/tabs';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { SkeletonComponent } from 'src/app/shared/components/skeleton/skeleton.component';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ToastService } from '../../../core/services/toast.service';
import { UserRole } from '../../../core/models/user-role.enum';
import { AuthService } from '../../../core/services/auth.service';
import { DateFormatterService } from '../../../core/services/date-formatter.service';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { Observable, from } from 'rxjs';
import { map } from 'rxjs/operators';

// Interfaces locais
interface DocumentoResponseDTO {
  id: number;
  tipo: string;
  tipoDescricao: string;
  nomeOriginal: string;
  tamanhoArquivo: number;
  tamanhoFormatado: string;
  tipoConteudo: string;
  versao: number;
  ativo: boolean;
  observacoes?: string;
  usuarioUpload: string;
  dataCriacao: string;
  dataAtualizacao: string;
}

enum TipoDocumento {
  MOM = 'MANUAL_ORGANIZACAO_MANUTENCAO',
  MCQ = 'MANUAL_CONTROLE_QUALIDADE'
}

@Component({
  selector: 'app-documents',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    TranslateModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatDividerModule,
    MatTooltipModule,
    MatTabsModule,
    MatExpansionModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    SkeletonComponent,
  ],
  templateUrl: './documents.component.html',
  styleUrls: ['./documents.component.scss'],
})
export class DocumentsComponent implements OnInit {
  
  // Sinais para gerenciar estado
  documentoMOM = signal<DocumentoResponseDTO | null>(null);
  documentoMCQ = signal<DocumentoResponseDTO | null>(null);
  historicoMOM = signal<DocumentoResponseDTO[]>([]);
  historicoMCQ = signal<DocumentoResponseDTO[]>([]);
  selectedTabIndex = signal(0); // Controla qual aba está selecionada
  
  // Formulários
  momForm: FormGroup;
  mcqForm: FormGroup;
  
  // Estados de upload
  uploadingMOM = signal(false);
  uploadingMCQ = signal(false);
  
  // Estados de loading separados para skeleton
  readonly isFirstLoad = signal<boolean>(true);
  readonly documentosLoading = signal<boolean>(false);
  readonly historicoMOMLoading = signal<boolean>(false);
  readonly historicoMCQLoading = signal<boolean>(false);
  
  // Permissões
  role = signal<UserRole | null>(null);
  UserRole = UserRole;

  constructor(
    private authService: AuthService,
    private toast: ToastService,
    private translate: TranslateService,
    private fb: FormBuilder,
    private http: HttpClient,
    private dateFormatter: DateFormatterService
  ) {
    // Inicializar formulários
    this.momForm = this.fb.group({
      arquivo: [null, Validators.required],
      observacoes: ['', Validators.maxLength(500)]
    });
    
    this.mcqForm = this.fb.group({
      arquivo: [null, Validators.required],
      observacoes: ['', Validators.maxLength(500)]
    });
  }

  ngOnInit(): void {
    this.role.set(this.authService.role());
    this.carregarDocumentos();
  }

  /**
   * Obtém headers com autenticação
   */
  private getHeaders(): HttpHeaders {
    const token = sessionStorage.getItem('auth-token');
    console.log('Token para requisição:', token ? 'Token encontrado' : 'Token não encontrado');
    console.log('Headers criados:', { 'Authorization': `Bearer ${token}` });
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
  }

  /**
   * API URL base para documentos
   */
  private get apiUrl(): string {
    return `${environment.apiUrl}/api/documentos`;
  }

  /**
   * Carrega os documentos ativos
   */
  carregarDocumentos(): void {
    const isFirstLoad = this.isFirstLoad();
    
    if (isFirstLoad) {
      this.documentosLoading.set(true);
    }
    
    console.log('Carregando documentos...');
    console.log('API URL:', this.apiUrl);
    
    // Carregar documentos, histórico MOM e histórico MCQ em paralelo
    let documentosLoaded = false;
    let historicoMOMLoaded = false;
    let historicoMCQLoaded = false;
    
    const checkComplete = () => {
      if (documentosLoaded && historicoMOMLoaded && historicoMCQLoaded) {
        if (isFirstLoad) {
          this.isFirstLoad.set(false);
        }
      }
    };
    
    // Carregar documentos principais
    this.http.get<DocumentoResponseDTO[] | {documentos: DocumentoResponseDTO[], total: number}>(this.apiUrl, {
      headers: this.getHeaders()
    }).subscribe({
      next: (response) => {
        console.log('Resposta completa do servidor:', response);
        console.log('Tipo da resposta:', Array.isArray(response) ? 'Array' : 'Object');
        
        // Lidar com resposta que pode ser array direto ou objeto com documentos
        let documentos: DocumentoResponseDTO[];
        
        if (Array.isArray(response)) {
          console.log('Resposta é um array direto');
          documentos = response;
        } else if (response && Array.isArray(response.documentos)) {
          console.log('Resposta é um objeto com propriedade documentos');
          documentos = response.documentos;
        } else {
          console.log('Resposta em formato inesperado:', response);
          documentos = [];
        }
        
        console.log('Total de documentos recebidos:', documentos.length);
        console.log('Documentos:', documentos);
        
        // Filtrar apenas documentos ativos e pegar o mais recente de cada tipo
        const mom = documentos
          .filter(doc => doc.tipo === 'MANUAL_ORGANIZACAO_MANUTENCAO' && doc.ativo)
          .sort((a, b) => b.versao - a.versao)[0];
        
        const mcq = documentos
          .filter(doc => doc.tipo === 'MANUAL_CONTROLE_QUALIDADE' && doc.ativo)
          .sort((a, b) => b.versao - a.versao)[0];
        
        if (mom) {
          console.log('MOM ativo encontrado:', mom);
          this.documentoMOM.set(mom);
        } else {
          console.log('MOM ativo não encontrado');
          this.documentoMOM.set(null);
        }
        
        if (mcq) {
          console.log('MCQ ativo encontrado:', mcq);
          this.documentoMCQ.set(mcq);
        } else {
          console.log('MCQ ativo não encontrado');
          this.documentoMCQ.set(null);
        }
        
        if (isFirstLoad) {
          this.documentosLoading.set(false);
        }
        documentosLoaded = true;
        checkComplete();
      },
      error: (error: unknown) => {
        console.error('Erro ao carregar documentos:', error);
        const errorObj = error as {status?: number, message?: string, error?: unknown};
        console.error('Status:', errorObj.status);
        console.error('Mensagem:', errorObj.message);
        console.error('Resposta de erro:', errorObj.error);
        // Garantir que os signals sejam arrays mesmo em caso de erro
        this.historicoMOM.set([]);
        this.historicoMCQ.set([]);
        if (isFirstLoad) {
          this.documentosLoading.set(false);
        }
        documentosLoaded = true;
        checkComplete();
        this.toast.error('documents.errorLoadingMOM');
      }
    });
    
    // Carregar históricos em paralelo
    this.carregarHistoricoMOM(isFirstLoad, () => {
      historicoMOMLoaded = true;
      checkComplete();
    });
    
    this.carregarHistoricoMCQ(isFirstLoad, () => {
      historicoMCQLoaded = true;
      checkComplete();
    });
  }

  /**
   * Carrega histórico de versões do MOM
   */
  carregarHistoricoMOM(isFirstLoad: boolean = false, callback?: () => void, showToast: boolean = false): void {
    if (isFirstLoad) {
      this.historicoMOMLoading.set(true);
    }
    
    const url = `${this.apiUrl}/mom/historico`;
    console.log('Carregando histórico MOM de:', url);
    
    this.http.get<{tipo: string, historico: DocumentoResponseDTO[], total: number}>(url, {
      headers: this.getHeaders()
    }).subscribe({
      next: (response) => {
        console.log('Resposta histórico MOM:', response);
        // Extrair array de histórico do objeto de resposta
        const historico = response?.historico || [];
        console.log('Histórico MOM extraído:', historico);
        this.historicoMOM.set(Array.isArray(historico) ? historico : []);
        console.log('Histórico MOM atualizado:', this.historicoMOM());
        if (isFirstLoad) {
          this.historicoMOMLoading.set(false);
        }
        if (callback) callback();
        if (showToast) {
          this.toast.success('documents.historyRefreshed');
        }
      },
      error: (error: unknown) => {
        console.error('Erro ao carregar histórico MOM:', error);
        const errorObj = error as {status?: number, statusText?: string, error?: unknown};
        console.error('Detalhes do erro:', errorObj.status, errorObj.statusText, errorObj.error);
        this.historicoMOM.set([]); // Garantir array vazio em caso de erro
        if (isFirstLoad) {
          this.historicoMOMLoading.set(false);
        }
        if (callback) callback();
        // Não mostrar erro se for 404 (sem histórico) ou em carregamento inicial
        if (errorObj.status !== 404 && !isFirstLoad) {
          this.toast.error('documents.errorLoadingHistory');
        }
      }
    });
  }

  /**
   * Carrega histórico de versões do MCQ
   */
  carregarHistoricoMCQ(isFirstLoad: boolean = false, callback?: () => void, showToast: boolean = false): void {
    if (isFirstLoad) {
      this.historicoMCQLoading.set(true);
    }
    
    const url = `${this.apiUrl}/mcq/historico`;
    console.log('Carregando histórico MCQ de:', url);
    
    this.http.get<{tipo: string, historico: DocumentoResponseDTO[], total: number}>(url, {
      headers: this.getHeaders()
    }).subscribe({
      next: (response) => {
        console.log('Resposta histórico MCQ:', response);
        // Extrair array de histórico do objeto de resposta
        const historico = response?.historico || [];
        console.log('Histórico MCQ extraído:', historico);
        this.historicoMCQ.set(Array.isArray(historico) ? historico : []);
        console.log('Histórico MCQ atualizado:', this.historicoMCQ());
        if (isFirstLoad) {
          this.historicoMCQLoading.set(false);
        }
        if (callback) callback();
        if (showToast) {
          this.toast.success('documents.historyRefreshed');
        }
      },
      error: (error: unknown) => {
        console.error('Erro ao carregar histórico MCQ:', error);
        const errorObj = error as {status?: number, statusText?: string, error?: unknown};
        console.error('Detalhes do erro:', errorObj.status, errorObj.statusText, errorObj.error);
        this.historicoMCQ.set([]); // Garantir array vazio em caso de erro
        if (isFirstLoad) {
          this.historicoMCQLoading.set(false);
        }
        if (callback) callback();
        // Não mostrar erro se for 404 (sem histórico) ou em carregamento inicial
        if (errorObj.status !== 404 && !isFirstLoad) {
          this.toast.error('documents.errorLoadingHistory');
        }
      }
    });
  }

  /**
   * Manipula seleção de arquivo para MOM
   */
  onMOMFileSelect(event: Event): void {
    const target = event.target as HTMLInputElement;
    const file = target.files?.[0];
    if (file) {
      this.momForm.patchValue({ arquivo: file });
      this.momForm.get('arquivo')?.updateValueAndValidity();
    }
  }

  /**
   * Manipula seleção de arquivo para MCQ
   */
  onMCQFileSelect(event: Event): void {
    const target = event.target as HTMLInputElement;
    const file = target.files?.[0];
    if (file) {
      this.mcqForm.patchValue({ arquivo: file });
      this.mcqForm.get('arquivo')?.updateValueAndValidity();
    }
  }

  /**
   * Faz upload do MOM
   */
  uploadMOM(): void {
    if (this.momForm.invalid) {
      this.toast.error('documents.invalidForm');
      return;
    }

    const arquivo = this.momForm.get('arquivo')?.value;
    const observacoes = this.momForm.get('observacoes')?.value;
    
    this.uploadingMOM.set(true);
    
    const formData = new FormData();
    formData.append('arquivo', arquivo);
    if (observacoes) {
      formData.append('observacoes', observacoes);
    }
    
    this.http.post<{documento: DocumentoResponseDTO, mensagem: string}>(`${this.apiUrl}/mom`, formData, {
      headers: this.getHeaders()
    }).pipe(
      this.toast.observe({
        loading: 'documents.uploading',
        success: 'documents.momUploadSuccess',
        error: 'documents.uploadError'
      })
    ).subscribe({
      next: (response) => {
        console.log('Resposta upload MOM:', response);
        // Extrair documento da resposta
        const documento = response?.documento;
        if (documento) {
          this.documentoMOM.set(documento);
        }
        this.momForm.reset();
        // Recarregar documentos e histórico
        this.carregarDocumentos();
        this.carregarHistoricoMOM();
      },
      error: (error: unknown) => {
        console.error('Erro no upload MOM:', error);
      },
      complete: () => {
        this.uploadingMOM.set(false);
      }
    });
  }

  /**
   * Faz upload do MCQ
   */
  uploadMCQ(): void {
    if (this.mcqForm.invalid) {
      this.toast.error('documents.invalidForm');
      return;
    }

    const arquivo = this.mcqForm.get('arquivo')?.value;
    const observacoes = this.mcqForm.get('observacoes')?.value;
    
    this.uploadingMCQ.set(true);
    
    const formData = new FormData();
    formData.append('arquivo', arquivo);
    if (observacoes) {
      formData.append('observacoes', observacoes);
    }
    
    this.http.post<{documento: DocumentoResponseDTO, mensagem: string}>(`${this.apiUrl}/mcq`, formData, {
      headers: this.getHeaders()
    }).pipe(
      this.toast.observe({
        loading: 'documents.uploading',
        success: 'documents.mcqUploadSuccess',
        error: 'documents.uploadError'
      })
    ).subscribe({
      next: (response) => {
        console.log('Resposta upload MCQ:', response);
        // Extrair documento da resposta
        const documento = response?.documento;
        if (documento) {
          this.documentoMCQ.set(documento);
        }
        this.mcqForm.reset();
        // Recarregar documentos e histórico
        this.carregarDocumentos();
        this.carregarHistoricoMCQ();
      },
      error: (error: unknown) => {
        console.error('Erro no upload MCQ:', error);
      },
      complete: () => {
        this.uploadingMCQ.set(false);
      }
    });
  }

  /**
   * Faz download do MOM
   */
  downloadMOM(): void {
    if (this.documentoMOM()) {
      this.downloadArquivo(`${this.apiUrl}/mom/download`, 'MOM')
        .pipe(
          this.toast.observe({
            loading: 'documents.downloading',
            success: 'documents.downloadSuccess',
            error: 'documents.downloadError'
          })
        )
        .subscribe();
    }
  }

  /**
   * Faz download do MCQ
   */
  downloadMCQ(): void {
    if (this.documentoMCQ()) {
      this.downloadArquivo(`${this.apiUrl}/mcq/download`, 'MCQ')
        .pipe(
          this.toast.observe({
            loading: 'documents.downloading',
            success: 'documents.downloadSuccess',
            error: 'documents.downloadError'
          })
        )
        .subscribe();
    }
  }

  /**
   * Download genérico de arquivo - retorna Observable
   */
  private downloadArquivo(url: string, tipo: string): Observable<void> {
    const token = sessionStorage.getItem('auth-token');
    
    if (!token) {
      console.error('Token não encontrado');
      return new Observable(observer => {
        observer.error(new Error('Token não encontrado'));
      });
    }

    return this.http.get(url, {
      headers: this.getHeaders(),
      responseType: 'blob',
      observe: 'response'
    }).pipe(
      map(response => {
        const blob = response.body;
        if (!blob) {
          throw new Error('Resposta vazia do servidor');
        }

        // Tentar extrair filename do Content-Disposition
        let fileName = `${tipo}_documento.pdf`;
        const contentDisposition = response.headers.get('Content-Disposition');
        if (contentDisposition) {
          const fileNameMatch = contentDisposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
          if (fileNameMatch && fileNameMatch[1]) {
            fileName = fileNameMatch[1].replace(/['"]/g, '');
          }
        }

        // Criar link de download
        const blobUrl = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(blobUrl);
        
        console.log(`${tipo} baixado com sucesso:`, fileName);
      })
    );
  }

  /**
   * TrackBy function for ngFor
   */
  trackByDocumento(index: number, item: DocumentoResponseDTO): number {
    return item.id;
  }

  /**
   * Verifica se usuário pode fazer upload
   */
  get canUpload(): boolean {
    const userRole = this.role();
    return userRole === UserRole.ADMIN || userRole === UserRole.SUPERVISOR;
  }

  /**
   * Verifica se usuário pode ver histórico
   */
  get canViewHistory(): boolean {
    const userRole = this.role();
    return userRole === UserRole.ADMIN || userRole === UserRole.SUPERVISOR || userRole === UserRole.ENGENHEIRO || userRole === UserRole.AUDITOR;
  }

  /**
   * Obtém nome do arquivo selecionado no MOM
   */
  get momFileName(): string {
    const arquivo = this.momForm.get('arquivo')?.value;
    return arquivo ? arquivo.name : '';
  }

  /**
   * Obtém nome do arquivo selecionado no MCQ
   */
  get mcqFileName(): string {
    const arquivo = this.mcqForm.get('arquivo')?.value;
    return arquivo ? arquivo.name : '';
  }

  /**
   * Formata data para exibição
   */
  formatarData(data: string): string {
    if (!data) return '';
    
    try {
      // Se a data contém microsegundos, remover para compatibilidade
      let dataLimpa = data;
      if (data.includes('.') && data.length > 23) {
        // Remove microsegundos mantendo apenas milissegundos
        dataLimpa = data.substring(0, 23);
      }
      
      return this.dateFormatter.formatDateTime(dataLimpa);
    } catch (error) {
      console.error('Erro ao formatar data:', error, 'Data original:', data);
      return '';
    }
  }

  /**
   * Extrai o nome do usuário do email
   */
  formatarUsuario(usuario: string): string {
    if (!usuario) return '';
    
    // Se for um email, extrai a parte antes do @
    if (usuario.includes('@')) {
      const nome = usuario.split('@')[0];
      // Converte underscores e pontos em espaços e capitaliza
      return nome
        .replace(/[._]/g, ' ')
        .split(' ')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
        .join(' ');
    }
    
    return usuario;
  }

  /**
   * Obtém ícone baseado no tipo de conteúdo
   */
  getFileIcon(tipoConteudo?: string): string {
    if (!tipoConteudo) return 'description';
    
    if (tipoConteudo.includes('pdf')) return 'picture_as_pdf';
    if (tipoConteudo.includes('word')) return 'description';
    if (tipoConteudo.includes('excel')) return 'table_chart';
    return 'description';
  }

  /**
   * Obtém cor baseada no tipo de conteúdo
   */
  getFileColor(tipoConteudo?: string): string {
    if (!tipoConteudo) return 'text-gray-500';
    
    if (tipoConteudo.includes('pdf')) return 'text-red-500';
    if (tipoConteudo.includes('word')) return 'text-blue-500';
    if (tipoConteudo.includes('excel')) return 'text-green-500';
    return 'text-gray-500';
  }
}