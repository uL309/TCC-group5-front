import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ActivatedRoute } from '@angular/router';
import { FileUploaderComponent } from '../../../shared/file-uploader/file-uploader.component';
import { CabecalhoOrdemService } from '../../../core/services/cabecalho-ordem.service';
import { OrdemAnexosComponent } from '../../../components/ordem-anexos/ordem-anexos.component';

@Component({
  selector: 'app-ordem-servico-anexos',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    FileUploaderComponent,
    OrdemAnexosComponent
  ],
  template: `
    <div class="container mx-auto p-4">
      <h2 class="text-xl font-bold mb-4">Gerenciar Anexos - Ordem de Serviço #{{ ordemId }}</h2>
      
      <app-ordem-anexos [cabecalhoId]="ordemId"></app-ordem-anexos>
      
      <mat-card class="mt-6">
        <mat-card-header>
          <mat-card-title>Upload Direto</mat-card-title>
          <mat-card-subtitle>
            Faça upload de arquivos diretamente para o armazenamento
          </mat-card-subtitle>
        </mat-card-header>
        
        <mat-card-content>
          <app-file-uploader
            apiUrl="/api/files/upload"
            [params]="{ 'prefix': 'ordem-' + ordemId + '/' }"
            buttonLabel="Enviar arquivo para Azure Storage"
            acceptedFileTypes=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png"
            (uploadComplete)="onUploadComplete($event)"
            (uploadError)="onUploadError($event)">
          </app-file-uploader>
        </mat-card-content>
      </mat-card>
    </div>
  `
})
export class OrdemServicoAnexosComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private snackBar = inject(MatSnackBar);
  private cabecalhoOrdemService = inject(CabecalhoOrdemService);
  
  ordemId: number = 0;
  
  ngOnInit(): void {
    // Obtem o ID da ordem da rota
    this.route.params.subscribe(params => {
      const id = params['id'];
      if (id && !isNaN(+id)) {
        this.ordemId = +id;
      } else {
        this.snackBar.open('ID de ordem inválido', 'Fechar', { duration: 3000 });
      }
    });
  }
  
  onUploadComplete(response: any): void {
    if (response.fileUrl) {
      this.snackBar.open('Arquivo enviado com sucesso!', 'Fechar', {
        duration: 3000
      });
    }
  }
  
  onUploadError(error: string): void {
    this.snackBar.open(`Erro ao enviar arquivo: ${error}`, 'Fechar', {
      duration: 5000
    });
  }
}
