export interface Motor {
  id?: number;
  marca: string;
  modelo: string;
  data_cadastro: Date | string;
  status: Boolean;
  serie_motor: string;
  horas_operacao: number;
  tbo: number;
  cliente_nome: string;
  cliente_cpf: string;
}