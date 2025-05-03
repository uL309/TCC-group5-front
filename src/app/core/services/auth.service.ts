// src/app/core/auth.service.ts
import { Injectable, signal, computed } from '@angular/core';
import { jwtDecode } from 'jwt-decode';
import { UserRole } from '../models/user-role.enum';

interface DecodedToken {
  sub: string;
  role: string;
  exp: number;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private tokenSignal = signal<string | null>(
    sessionStorage.getItem('auth-token')
  );
  token = this.tokenSignal.asReadonly();

  private get decoded(): DecodedToken | null {
    const t = this.token();
    try {
      const decoded = t ? jwtDecode<DecodedToken>(t) : null;
      console.log('Decoded token:', decoded);
      return decoded;
    } catch {
      return null;
    }
  }

  role = computed<UserRole>(() => {
    const raw = this.decoded?.role as UserRole | undefined;
    return raw && Object.values(UserRole).includes(raw) ? raw : null!;
  });

  isAdmin = computed(() => this.role() === UserRole.ADMIN);
  isEngenheiro = computed(() => this.role() === UserRole.ENGENHEIRO);

  setToken(newToken: string) {
    sessionStorage.setItem('auth-token', newToken);
    this.tokenSignal.set(newToken);
  }

  clear() {
    sessionStorage.clear();
    this.tokenSignal.set(null);
  }
}
