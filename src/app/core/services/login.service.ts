import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { tap } from 'rxjs';
import { LoginResponse } from '../../types/login-response.type';
import { environment } from '../../../environments/environment';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class LoginService {
  private readonly API = environment.apiUrl;

  constructor(private httpClient: HttpClient, private auth: AuthService) {}

  login(username: string, password: string) {
    return this.httpClient
      .post<LoginResponse>(`${this.API}/login`, { username, password })
      .pipe(
        tap((res) => {
          sessionStorage.setItem('username', res.name);
          this.auth.setToken(res.token);
        })
      );
  }

  forgotPassword(email: string) {
    const encodedEmail = encodeURIComponent(email);
    return this.httpClient.post(
      `${this.API}/reset-password?username=${encodedEmail}`,
      null
    );
  }

  firstAccess(cpf: string, newPassword: string) {
    return this.httpClient.put(
      `${this.API}/first-access`,
      { cpf, newPassword },
      {
        responseType: 'text',
      }
    );
  }

  switchRole(targetRole: string | null) {
    const params = targetRole ? { targetRole } : undefined;
    return this.httpClient
      .post<LoginResponse>(`${this.API}/switch-role`, null, params ? { params } : {})
      .pipe(
        tap((res: any) => {
          this.auth.setToken(res.token);
        })
      );
  }
}
