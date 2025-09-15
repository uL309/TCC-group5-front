import { Component, Input, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDividerModule } from '@angular/material/divider';
import { MatSnackBar } from '@angular/material/snack-bar';
import { FileUploadComponent } from '../../shared/file-upload/file-upload.component';
import { CabecalhoOrdemService } from '../../core/services/cabecalho-ordem.service';
import { FileUploadResponse, AnexoOrdemServico } from '../../interfaces/file-upload';
import { Observable, Subscription, finalize, of } from 'rxjs';

@Component({
  selector: 'app-ordem-anexos',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule,
    MatTooltipModule,
    MatDividerModule,
    FileUploadComponent
  ],
  templateUrl: './ordem-anexos.component.html',
  styleUrls: ['./ordem-anexos.component.scss']
})
export class OrdemAnexosComponent implements OnInit {
  @Input() cabecalhoId!: number;
  
  private cabecalhoOrdemService = inject(CabecalhoOrdemService);
  private snackBar = inject(MatSnackBar);
  
  anexos: AnexoOrdemServico[] = [];
  isLoading = false;
  isUploading = false;
  uploadProgress = 0;
  uploadSubscription?: Subscription;
  
  ngOnInit(): void {
    this.carregarAnexos();
  }
  
  carregarAnexos(): void {
    if (!this.cabecalhoId) {
      console.warn('[ORDEM-ANEXOS] Tentativa de carregar anexos sem ID da ordem');
      this.snackBar.open('ID da ordem de serviço não informado', 'Fechar', { duration: 3000 });
      return;
    }
    
    console.log(`[ORDEM-ANEXOS] Carregando anexos para ordem #${this.cabecalhoId}`);
    
    this.isLoading = true;
    this.cabecalhoOrdemService.listarAnexos(this.cabecalhoId)
      .subscribe({
        next: (anexos) => {
          console.log(`[ORDEM-ANEXOS] ${anexos.length} anexos carregados para ordem #${this.cabecalhoId}`);
          if (anexos.length > 0) {
            console.log('[ORDEM-ANEXOS] Lista de anexos:', anexos);
          }
          
          this.anexos = anexos;
          this.isLoading = false;
        },
        error: (error) => {
          console.error(`[ORDEM-ANEXOS] Erro ao carregar anexos para ordem #${this.cabecalhoId}:`, error);
          this.snackBar.open('Erro ao carregar anexos', 'Fechar', { duration: 3000 });
          this.isLoading = false;
        }
      });
  }
  
  onFileSelected(files: File[]): void {
    if (!files.length) return;
    
    // Upload do primeiro arquivo selecionado
    this.uploadArquivo(files[0]);
  }
  
  uploadArquivo(file: File): void {
    if (!this.cabecalhoId) {
      this.snackBar.open('ID da ordem de serviço não informado', 'Fechar', { duration: 3000 });
      console.error('[ORDEM-ANEXOS] Tentativa de upload sem ID da ordem');
      return;
    }
    
    console.log(`[ORDEM-ANEXOS] Iniciando upload de anexo para ordem #${this.cabecalhoId}`);
    console.log(`[ORDEM-ANEXOS] Arquivo: ${file.name}, tamanho: ${file.size} bytes, tipo: ${file.type}`);
    
    this.isUploading = true;
    this.uploadProgress = 0;
    
    // Cancela upload anterior, se existir
    if (this.uploadSubscription) {
      console.log('[ORDEM-ANEXOS] Cancelando upload anterior');
      this.uploadSubscription.unsubscribe();
    }
    
    const upload = this.cabecalhoOrdemService.uploadAnexo(this.cabecalhoId, file);
    console.log('[ORDEM-ANEXOS] Upload iniciado e observables configurados');
    
    // Assina o progresso do upload
    const progressSubscription = upload.progress$.subscribe(progress => {
      console.log(`[ORDEM-ANEXOS] Progresso: ${progress}%`);
      this.uploadProgress = progress;
    });
    
    // Assina a resposta do upload
    this.uploadSubscription = upload.response$
      .pipe(
        finalize(() => {
          console.log('[ORDEM-ANEXOS] Upload finalizado (success ou error)');
          this.isUploading = false;
          progressSubscription.unsubscribe();
        })
      )
      .subscribe({
        next: (response) => {
          if (response.fileUrl) {
            console.log(`[ORDEM-ANEXOS] Upload bem-sucedido! URL: ${response.fileUrl}`);
            this.snackBar.open('Arquivo enviado com sucesso', 'Fechar', { duration: 3000 });
            this.carregarAnexos(); // Recarrega a lista de anexos
          } else if (response.error) {
            console.warn(`[ORDEM-ANEXOS] Erro reportado pelo servidor: ${response.error}`);
            this.snackBar.open(`Erro ao enviar arquivo: ${response.error}`, 'Fechar', { duration: 5000 });
          } else {
            console.warn('[ORDEM-ANEXOS] Resposta sem URL ou erro');
          }
        },
        error: (error) => {
          console.error('[ORDEM-ANEXOS] Erro crítico no upload:', error);
          this.snackBar.open('Erro ao enviar arquivo', 'Fechar', { duration: 3000 });
        }
      });
  }
  
  downloadAnexo(anexo: AnexoOrdemServico): void {
    const nomeArquivo = anexo.nome;
    console.log(`[ORDEM-ANEXOS] Iniciando download do anexo: ${nomeArquivo}`);
    
    // Vamos sempre obter uma nova URL pelo backend para garantir que seja uma URL assinada válida
    // e evitar problemas de acesso público ao storage
    this.cabecalhoOrdemService.getAnexoUrl(this.cabecalhoId, nomeArquivo)
      .subscribe({
        next: (response) => {
          if (response.fileUrl || response.downloadUrl) {
            const url = response.fileUrl || response.downloadUrl;
            console.log(`[ORDEM-ANEXOS] URL de download obtido: ${url}`);
            this.cabecalhoOrdemService.downloadFile(url as string, nomeArquivo);
            console.log(`[ORDEM-ANEXOS] Download iniciado para: ${nomeArquivo}`);
          } else {
            console.warn(`[ORDEM-ANEXOS] Não foi possível obter o URL de download para: ${nomeArquivo}`);
            this.snackBar.open('Não foi possível obter o URL do arquivo', 'Fechar', { duration: 3000 });
          }
        },
        error: (error) => {
          console.error(`[ORDEM-ANEXOS] Erro ao obter URL do anexo ${nomeArquivo}:`, error);
          this.snackBar.open('Erro ao baixar arquivo', 'Fechar', { duration: 3000 });
        }
      });
  }
  
  excluirAnexo(anexo: AnexoOrdemServico): void {
    const nomeArquivo = anexo.nome;
    if (!confirm(`Deseja realmente excluir o anexo ${nomeArquivo}?`)) {
      console.log(`[ORDEM-ANEXOS] Exclusão de anexo cancelada pelo usuário: ${nomeArquivo}`);
      return;
    }
    
    console.log(`[ORDEM-ANEXOS] Iniciando exclusão do anexo: ${nomeArquivo}`);
    
    this.cabecalhoOrdemService.excluirAnexo(this.cabecalhoId, nomeArquivo)
      .subscribe({
        next: () => {
          console.log(`[ORDEM-ANEXOS] Anexo excluído com sucesso: ${nomeArquivo}`);
          this.snackBar.open('Anexo excluído com sucesso', 'Fechar', { duration: 3000 });
          this.carregarAnexos(); // Recarrega a lista de anexos
        },
        error: (error) => {
          console.error(`[ORDEM-ANEXOS] Erro ao excluir anexo ${nomeArquivo}:`, error);
          this.snackBar.open('Erro ao excluir anexo', 'Fechar', { duration: 3000 });
        }
      });
  }
  
  getFileIcon(anexo: AnexoOrdemServico): string {
    const extension = anexo.nome.split('.').pop()?.toLowerCase() || '';
    
    switch (extension) {
      case 'pdf':
        return 'picture_as_pdf';
      case 'doc':
      case 'docx':
        return 'description';
      case 'xls':
      case 'xlsx':
        return 'table_chart';
      case 'jpg':
      case 'jpeg':
      case 'png':
        return 'image';
      default:
        return 'insert_drive_file';
    }
  }
  
  cancelarUpload(): void {
    if (this.uploadSubscription) {
      this.uploadSubscription.unsubscribe();
      this.isUploading = false;
      this.uploadProgress = 0;
      this.snackBar.open('Upload cancelado', 'Fechar', { duration: 3000 });
    }
  }
}
