export interface Peca {
  id?: number;
  peca?: number;
  nome: string;
  num_serie: string;
  data_aquisicao: Date | string;
  status: boolean;
  categoria: string;
  id_engenheiro: number;
  fornecedor: string;
  fornecedor_nome?: string;
  valor?: number;
}