export interface LogEntry {
  id?: number;
  timestamp?: string | Date;
  username?: string;
  controllerMethod?: string;
  requestData?: string;
  responseData?: string;
}

export interface UserLogEntry extends LogEntry {
  targetUserId?: string;
  operationType?: string;
}

export interface ClienteLogEntry extends LogEntry {
  clienteId?: string;
  operationType?: string;
}

export interface FornecedorLogEntry extends LogEntry {
  fornecedorId?: string;
  operationType?: string;
}

export interface MotorLogEntry extends LogEntry {
  motorId?: string;
  operationType?: string;
}

export interface PecasLogEntry extends LogEntry {
  pecaId?: string;
  operationType?: string;
}

export interface OrdemServicoLogEntry extends LogEntry {
  ordemId?: number;
  operationType?: string;
}

export enum LogType {
  USER = 'USER',
  CLIENTE = 'CLIENTE',
  FORNECEDOR = 'FORNECEDOR',
  MOTOR = 'MOTOR',
  PECAS = 'PECAS',
  ORDEM_SERVICO = 'ORDEM_SERVICO'
}
