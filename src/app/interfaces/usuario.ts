export interface Usuario {
  id: number;
  cpf : string;
  primeiro_acesso: boolean;
  senha: string;
  role: number;
  status: boolean;
  email: string;
  nome: string;
}
