export interface LinhaOrdem {
  id?: number;
  peca: string;
  peca_nome: string;
  quantidade: number[];
  tempo_gasto: Number;
  status: Number;
  engenheiro: string;
}