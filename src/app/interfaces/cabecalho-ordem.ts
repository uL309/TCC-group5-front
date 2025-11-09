import { LinhaOrdem } from "./linha-ordem";

export interface CabecalhoOrdem {
  id?: number;
  cliente: string;
  cliente_nome?: string;
  motor: string;
  motor_nome?: string;
  data_abertura: Date | string;
  data_fechamento?: Date | string | null;
  descricao:string;
  tempo_usado?: Number;
  tempo_estimado: Number;
  tipo: string;
  status: Number;
  supervisor: string;
  valor_hora: number;
  supervisor_nome?: string;
  status_descricao?: string;
  linhas?: LinhaOrdem[];
  engenheiro_atuante?: string;
  engenheiro_atuante_nome?: string;
  horas_operacao_motor?: number;
}