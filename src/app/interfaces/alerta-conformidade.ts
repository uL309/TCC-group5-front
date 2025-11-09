export interface AlertaConformidade {
  tipo: 'TBO_EXPIRADO' | 'OS_PENDENTE_CRITICA' | 'OS_TEMPO_EXCEDIDO';
  severidade: 'CRITICO' | 'ALTO' | 'MEDIO';
  titulo: string;
  descricao: string;
  motor_id?: number;
  motor_serie?: string;
  os_id?: number;
  data: string;
}

