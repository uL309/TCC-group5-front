import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { FileUploadService } from '../../core/services/file-upload.service';
import { FileUploadResponse } from '../../interfaces/file-upload';
import { Observable, Subscription } from 'rxjs';

@Component({
  selector: 'app-file-uploader',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule,
    MatTooltipModule
  ],
  templateUrl: './file-uploader.component.html',
  styleUrls: ['./file-uploader.component.scss']
})
export class FileUploaderComponent {
  @Input() apiUrl: string = '/api/files/upload';
  @Input() params: { [key: string]: string } = {};
  @Input() acceptedFileTypes: string = '*';
  @Input() buttonLabel: string = 'Selecionar arquivo';
  @Input() maxFileSize: number = 10; // Max file size in MB
  
  @Output() uploadStart = new EventEmitter<void>();
  @Output() uploadProgress = new EventEmitter<number>();
  @Output() uploadComplete = new EventEmitter<FileUploadResponse>();
  @Output() uploadError = new EventEmitter<string>();
  
  isUploading = false;
  progress = 0;
  
  private uploadSubscription?: Subscription;
  
  constructor(private fileUploadService: FileUploadService) {}
  
  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    
    if (!input.files || !input.files.length) {
      return;
    }
    
    const file = input.files[0];
    
    // Check file size
    if (file.size > this.maxFileSize * 1024 * 1024) {
      this.uploadError.emit(`O arquivo excede o tamanho máximo de ${this.maxFileSize}MB`);
      return;
    }
    
    this.uploadFile(file);
    
    // Clear input value to allow uploading the same file again
    input.value = '';
  }
  
  uploadFile(file: File): void {
    this.isUploading = true;
    this.progress = 0;
    this.uploadStart.emit();
    
    // Cancel previous upload if any
    if (this.uploadSubscription) {
      this.uploadSubscription.unsubscribe();
    }
    
    const upload = this.fileUploadService.uploadFile(file, this.apiUrl, this.params);
    
    // Subscribe to progress updates
    const progressSubscription = upload.progress$.subscribe(progress => {
      this.progress = progress;
      this.uploadProgress.emit(progress);
    });
    
    // Subscribe to upload completion
    this.uploadSubscription = upload.response$.subscribe({
      next: (response) => {
        this.uploadComplete.emit(response);
        this.isUploading = false;
        progressSubscription.unsubscribe();
      },
      error: (error) => {
        this.uploadError.emit(error.message || 'Erro ao fazer upload do arquivo');
        this.isUploading = false;
        progressSubscription.unsubscribe();
      }
    });
  }
  
  cancelUpload(): void {
    if (this.uploadSubscription) {
      this.uploadSubscription.unsubscribe();
      this.isUploading = false;
      this.progress = 0;
      this.uploadError.emit('Upload cancelado');
    }
  }
}
