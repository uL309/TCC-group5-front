// src/app/core/auth.service.ts
import { Injectable, signal, computed } from '@angular/core';
import { jwtDecode } from 'jwt-decode';
import { UserRole } from '../models/user-role.enum';
import { Usuario } from '../../interfaces/usuario';

interface DecodedToken {
  sub: string;
  role: UserRole;
  originalRole?: UserRole; // Role original do usuário (sempre presente, mesmo quando há override)
  firstAccess: boolean;
  cpf: string
  exp: number;
  id: number
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private tokenSignal = signal<string | null>(
    sessionStorage.getItem('auth-token')
  );
  token = this.tokenSignal.asReadonly();

  // Role override signal - apenas para ADMIN visualizar como outra role
  private roleOverrideSignal = signal<UserRole | null>(
    sessionStorage.getItem('role-override') as UserRole | null
  );
  roleOverride = this.roleOverrideSignal.asReadonly();

  private get decoded(): DecodedToken | null {
    const t = this.token();
    try {
      const decoded: DecodedToken | null = t ? jwtDecode<DecodedToken>(t) : null;
      return decoded;
    } catch {
      return null;
    }
  }

  // Role atual do token (pode ser override)
  private realRole = computed<UserRole>(() => {
    const raw = this.decoded?.role as UserRole | undefined;
    return raw && Object.values(UserRole).includes(raw) ? raw : null!;
  });

  // Role original do usuário (vem do token, não pode ser alterado)
  private originalRole = computed<UserRole>(() => {
    // Se originalRole existe no token, usa ele. Senão, usa role (backward compatibility)
    const originalRaw = this.decoded?.originalRole as UserRole | undefined;
    const roleRaw = this.decoded?.role as UserRole | undefined;
    const raw = originalRaw || roleRaw;
    return raw && Object.values(UserRole).includes(raw) ? raw : null!;
  });

  // Role efetivo - retorna role atual do token (que já está com override se aplicável)
  role = computed<UserRole>(() => {
    return this.realRole();
  });

  // Verifica se é realmente ADMIN baseado na role original do token (seguro)
  isAdmin = computed(() => {
    return this.originalRole() === UserRole.ADMIN;
  });
  isEngenheiro = computed(() => this.role() === UserRole.ENGENHEIRO);
  isFirstAccess = computed(() => !!this.decoded?.firstAccess);
  userEmail = computed(() => this.decoded?.sub);
  userCpf = computed(() => this.decoded?.cpf);
  userId = computed(() => this.decoded?.id);

  setToken(newToken: string) {
    sessionStorage.setItem('auth-token', newToken);
    this.tokenSignal.set(newToken);
    
    // Limpa o override quando o token muda (será recalculado se necessário)
    // O token já contém a role atual, então não precisamos manter override separado
    const decoded = this.decoded;
    if (decoded) {
      // Se o token tem role diferente de originalRole, significa que estamos em override
      const currentRole = decoded.role;
      const original = decoded.originalRole || decoded.role;
      
      if (original === UserRole.ADMIN && currentRole !== UserRole.ADMIN) {
        // Estamos em modo override - salva o override baseado no token
        this.roleOverrideSignal.set(currentRole);
        sessionStorage.setItem('role-override', currentRole);
      } else {
        // Não está em override ou voltou para ADMIN
        this.roleOverrideSignal.set(null);
        sessionStorage.removeItem('role-override');
      }
    }
  }

  clear() {
    sessionStorage.clear();
    this.tokenSignal.set(null);
    this.roleOverrideSignal.set(null);
  }

  /**
   * Define um role override local (apenas para sincronização)
   * O token real deve ser atualizado via LoginService.switchRole().
   * @param role Role para visualizar como, ou null para voltar ao role real
   */
  setRoleOverride(role: UserRole | null): void {
    // Só permite override se o usuário original for ADMIN (verificado no token)
    if (!this.isAdmin()) {
      console.warn('Role override só é permitido para ADMIN');
      return;
    }

    if (role) {
      sessionStorage.setItem('role-override', role);
      this.roleOverrideSignal.set(role);
    } else {
      sessionStorage.removeItem('role-override');
      this.roleOverrideSignal.set(null);
    }
  }

  /**
   * Retorna se está usando role override (baseado na diferença entre role e originalRole no token)
   */
  isUsingRoleOverride = computed(() => {
    const original = this.originalRole();
    const current = this.realRole();
    return original === UserRole.ADMIN && current !== UserRole.ADMIN;
  });
}
