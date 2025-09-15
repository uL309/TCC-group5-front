/**
 * Interface para representar a resposta de upload de arquivo
 */
export interface FileUploadResponse {
  fileUrl?: string;
  downloadUrl?: string;
  message?: string;
  error?: string;
}

/**
 * Interface para representar um anexo de Ordem de Serviço
 */
export interface AnexoOrdemServico {
  nome: string;
  url: string;
}
