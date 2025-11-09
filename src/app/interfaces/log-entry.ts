// Interface base para todas as entradas de log
export interface LogEntry {
  id?: number;
  timestamp: string;
  username: string;
  controllerMethod: string;
  requestData?: string;
  responseData?: string;
}

// Enum para tipos de log
export enum LogType {
  USER = 'USER',
  CLIENTE = 'CLIENTE',
  FORNECEDOR = 'FORNECEDOR',
  MOTOR = 'MOTOR',
  PECAS = 'PECAS',
  ORDEM_SERVICO = 'ORDEM_SERVICO'
}

// Interface para logs de usuário
export interface UserLogEntry extends LogEntry {
  targetUserId?: string;
  operationType?: string;
}

// Interface para logs de cliente
export interface ClienteLogEntry extends LogEntry {
  clienteId?: string;
  operationType?: string;
}

// Interface para logs de fornecedor
export interface FornecedorLogEntry extends LogEntry {
  fornecedorId?: string;
  operationType?: string;
}

// Interface para logs de motor
export interface MotorLogEntry extends LogEntry {
  motorId?: string;
  operationType?: string;
}

// Interface para logs de peças
export interface PecasLogEntry extends LogEntry {
  pecaId?: string;
  operationType?: string;
}

// Interface para logs de ordem de serviço
export interface OrdemServicoLogEntry extends LogEntry {
  ordemId?: number;
  operationType?: string;
}

// Interface para logs recentes (usado no admin)
export interface RecentLogEntry {
  timestamp: string;
  username: string;
  controller_method: string;
  module: string;
}
