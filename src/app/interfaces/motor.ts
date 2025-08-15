export interface Motor {
  id?: number;
  marca: string;
  data_cadastro: Date | string;
  status: Boolean;
  serie_motor: string;
  horas_operacao: number;
}