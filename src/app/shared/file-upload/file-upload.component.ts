import { CommonModule } from '@angular/common';
import {
  Component,
  Input,
  Output,
  EventEmitter,
  forwardRef,
} from '@angular/core';
import { NG_VALUE_ACCESSOR, ControlValueAccessor, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';
import { TranslateModule } from '@ngx-translate/core';
import { UserRole } from 'src/app/core/models/user-role.enum';

@Component({
  selector: 'app-file-upload',
  standalone: true,
  templateUrl: './file-upload.component.html',
  styleUrls: ['./file-upload.component.scss'],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatDividerModule,
    MatTooltipModule,
    TranslateModule
  ],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => FileUploadComponent),
      multi: true,
    },
  ],
})
export class FileUploadComponent implements ControlValueAccessor {
  @Input() disabled = false;
  @Input() multiple = true;
  @Input() orderId?: number; // ID da ordem para download dos anexos
  @Output() filesChange = new EventEmitter<File[]>();
  @Output() downloadRequest = new EventEmitter<{file: File, fileName: string, index: number}>();
  files: File[] = [];
  isDragOver = false;
  onChange = (_: any) => {};
  onTouched = () => {};
  allowedTypes = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  ];

  writeValue(value: File[] | null): void {
    this.files = value || [];
  }
  registerOnChange(fn: any): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }
  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  onFileDrop(event: DragEvent) {
    event.preventDefault();
    this.isDragOver = false;
    if (this.disabled) return;
    const droppedFiles = Array.from(event.dataTransfer?.files || []);
    this.addFiles(droppedFiles);
  }

  onFileSelect(event: Event) {
    const input = event.target as HTMLInputElement;
    if (!input.files || this.disabled) return;
    this.addFiles(Array.from(input.files));
    input.value = '';
  }

  addFiles(newFiles: File[]) {
    const validFiles = newFiles.filter((f) =>
      this.allowedTypes.includes(f.type)
    );
    this.files = [...this.files, ...validFiles];
    this.onChange(this.files);
    this.filesChange.emit(this.files);
  }

  removeFile(index: number) {
    if (this.disabled) return;
    this.files.splice(index, 1);
    this.onChange(this.files);
    this.filesChange.emit(this.files);
  }
  
  /**
   * Solicita o download de um arquivo
   * @param index Índice do arquivo na lista
   */
  downloadFile(index: number) {
    const file = this.files[index];
    if (!file || !this.orderId) return;
    
    console.log(`[FILE-UPLOAD] Solicitando download do arquivo: ${file.name} da OS #${this.orderId}`);
    this.downloadRequest.emit({
      file,
      fileName: file.name,
      index
    });
  }
  
  /**
   * Verifica se o arquivo é apenas para visualização (anexo existente no servidor)
   * @param file Arquivo para verificar
   * @returns true se o arquivo for um anexo existente
   */
  isViewOnly(file: File): boolean {
    // Os arquivos criados para representar anexos existentes têm tamanho zero
    // ou têm a propriedade personalizada anexoName
    return file && (file.size === 0 || !!(file as any).anexoName);
  }
}
