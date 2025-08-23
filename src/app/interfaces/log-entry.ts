export interface LogEntry {
  id?: number;
  timestamp?: string | Date;
  operationType?: string;
  username?: string;
  details?: string;
}

export interface UserLogEntry extends LogEntry {
  targetUserId?: string;
}

export interface ClienteLogEntry extends LogEntry {
  clienteId?: string;
}

export interface FornecedorLogEntry extends LogEntry {
  fornecedorId?: string;
}

export interface MotorLogEntry extends LogEntry {
  motorId?: string;
}

export interface PecasLogEntry extends LogEntry {
  pecaId?: string;
}

export interface OrdemServicoLogEntry extends LogEntry {
  ordemId?: number;
}

export enum LogType {
  USER = 'USER',
  CLIENTE = 'CLIENTE',
  FORNECEDOR = 'FORNECEDOR',
  MOTOR = 'MOTOR',
  PECAS = 'PECAS',
  ORDEM_SERVICO = 'ORDEM_SERVICO'
}
