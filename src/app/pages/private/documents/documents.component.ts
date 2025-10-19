import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDividerModule } from '@angular/material/divider';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatTabsModule } from '@angular/material/tabs';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatChipsModule } from '@angular/material/chips';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { UserRole } from '../../../core/models/user-role.enum';
import { AuthService } from '../../../core/services/auth.service';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { Observable } from 'rxjs';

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
    MatProgressSpinnerModule,
    MatTooltipModule,
    MatTabsModule,
    MatExpansionModule,
    MatChipsModule,
  ],
  templateUrl: './documents.component.html',
  styleUrls: ['./documents.component.scss'],
})
export class DocumentsComponent implements OnInit {
  
  // Sinais para gerenciar estado
  loading = signal(false);
  documentoMOM = signal<DocumentoResponseDTO | null>(null);
  documentoMCQ = signal<DocumentoResponseDTO | null>(null);
  historicoMOM = signal<DocumentoResponseDTO[]>([]);
  historicoMCQ = signal<DocumentoResponseDTO[]>([]);
  
  // Formulários
  momForm: FormGroup;
  mcqForm: FormGroup;
  
  // Estados de upload
  uploadingMOM = signal(false);
  uploadingMCQ = signal(false);
  
  // Permissões
  role = signal<UserRole | null>(null);
  UserRole = UserRole;

  constructor(
    private authService: AuthService,
    private toast: ToastrService,
    private translate: TranslateService,
    private fb: FormBuilder,
    private http: HttpClient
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
    this.loading.set(true);
    
    console.log('Carregando documentos...');
    console.log('API URL:', this.apiUrl);
    
    // Carregar todos os documentos e filtrar
    this.http.get<{documentos: DocumentoResponseDTO[], total: number}>(this.apiUrl, {
      headers: this.getHeaders()
    }).subscribe({
      next: (response) => {
        console.log('Documentos carregados com sucesso:', response);
        
        // Garantir que response.documentos seja um array
        const documentos = Array.isArray(response?.documentos) ? response.documentos : [];
        
        // Filtrar MOM e MCQ
        const mom = documentos.find(doc => doc.tipo === 'MANUAL_ORGANIZACAO_MANUTENCAO');
        const mcq = documentos.find(doc => doc.tipo === 'MANUAL_CONTROLE_QUALIDADE');
        
        if (mom) {
          console.log('MOM encontrado:', mom);
          this.documentoMOM.set(mom);
        } else {
          console.log('MOM não encontrado na resposta');
        }
        
        if (mcq) {
          console.log('MCQ encontrado:', mcq);
          this.documentoMCQ.set(mcq);
        } else {
          console.log('MCQ não encontrado na resposta');
        }
        
        // Carregar históricos após carregar documentos
        this.carregarHistoricoMOM();
        this.carregarHistoricoMCQ();
      },
      error: (error: any) => {
        console.error('Erro ao carregar documentos:', error);
        // Garantir que os signals sejam arrays mesmo em caso de erro
        this.historicoMOM.set([]);
        this.historicoMCQ.set([]);
        this.toast.error(this.translate.instant('documents.errorLoadingMOM'));
      },
      complete: () => {
        this.loading.set(false);
      }
    });
  }

  /**
   * Carrega histórico de versões do MOM
   */
  carregarHistoricoMOM(): void {
    this.http.get<DocumentoResponseDTO[]>(`${this.apiUrl}/mom/historico`, {
      headers: this.getHeaders()
    }).subscribe({
      next: (historico: DocumentoResponseDTO[]) => {
        // Garantir que sempre seja um array
        this.historicoMOM.set(Array.isArray(historico) ? historico : []);
      },
      error: (error: any) => {
        console.error('Erro ao carregar histórico MOM:', error);
        this.historicoMOM.set([]); // Garantir array vazio em caso de erro
        this.toast.error(this.translate.instant('documents.errorLoadingHistory'));
      }
    });
  }

  /**
   * Carrega histórico de versões do MCQ
   */
  carregarHistoricoMCQ(): void {
    this.http.get<DocumentoResponseDTO[]>(`${this.apiUrl}/mcq/historico`, {
      headers: this.getHeaders()
    }).subscribe({
      next: (historico: DocumentoResponseDTO[]) => {
        // Garantir que sempre seja um array
        this.historicoMCQ.set(Array.isArray(historico) ? historico : []);
      },
      error: (error: any) => {
        console.error('Erro ao carregar histórico MCQ:', error);
        this.historicoMCQ.set([]); // Garantir array vazio em caso de erro
        this.toast.error(this.translate.instant('documents.errorLoadingHistory'));
      }
    });
  }

  /**
   * Manipula seleção de arquivo para MOM
   */
  onMOMFileSelect(event: any): void {
    const file = event.target.files?.[0];
    if (file) {
      this.momForm.patchValue({ arquivo: file });
      this.momForm.get('arquivo')?.updateValueAndValidity();
    }
  }

  /**
   * Manipula seleção de arquivo para MCQ
   */
  onMCQFileSelect(event: any): void {
    const file = event.target.files?.[0];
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
      this.toast.error(this.translate.instant('documents.invalidForm'));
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
    
    this.http.post<DocumentoResponseDTO>(`${this.apiUrl}/mom`, formData, {
      headers: this.getHeaders()
    }).subscribe({
      next: (documento: DocumentoResponseDTO) => {
        this.documentoMOM.set(documento);
        this.momForm.reset();
        this.toast.success(this.translate.instant('documents.momUploadSuccess'));
        this.carregarHistoricoMOM(); // Atualizar histórico
      },
      error: (error: any) => {
        console.error('Erro no upload MOM:', error);
        this.toast.error(error.error?.erro || this.translate.instant('documents.uploadError'));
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
      this.toast.error(this.translate.instant('documents.invalidForm'));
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
    
    this.http.post<DocumentoResponseDTO>(`${this.apiUrl}/mcq`, formData, {
      headers: this.getHeaders()
    }).subscribe({
      next: (documento: DocumentoResponseDTO) => {
        this.documentoMCQ.set(documento);
        this.mcqForm.reset();
        this.toast.success(this.translate.instant('documents.mcqUploadSuccess'));
        this.carregarHistoricoMCQ(); // Atualizar histórico
      },
      error: (error: any) => {
        console.error('Erro no upload MCQ:', error);
        this.toast.error(error.error?.erro || this.translate.instant('documents.uploadError'));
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
      this.downloadArquivo(`${this.apiUrl}/mom/download`, 'MOM');
      this.toast.info(this.translate.instant('documents.downloadStarted'));
    }
  }

  /**
   * Faz download do MCQ
   */
  downloadMCQ(): void {
    if (this.documentoMCQ()) {
      this.downloadArquivo(`${this.apiUrl}/mcq/download`, 'MCQ');
      this.toast.info(this.translate.instant('documents.downloadStarted'));
    }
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
        const contentDisposition = xhr.getResponseHeader('Content-Disposition');
        
        let fileName = `${tipo}_documento.pdf`;
        if (contentDisposition) {
          const fileNameMatch = contentDisposition.match(/filename="([^"]+)"/);
          if (fileNameMatch) {
            fileName = fileNameMatch[1];
          }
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
      
      const date = new Date(dataLimpa);
      if (isNaN(date.getTime())) {
        console.error('Data inválida:', data);
        return '';
      }
      
      return date.toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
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