export interface MotorAlerta {
  id: number;
  serie_motor: string;
  marca: string;
  modelo: string;
  horas_operacao: number;
  tbo: number;
  percentual_tbo: number;
  status_alerta: 'EXPIRADO' | 'PROXIMO' | 'OK';
  cliente_nome?: string;
}

