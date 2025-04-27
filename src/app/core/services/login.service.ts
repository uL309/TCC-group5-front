import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { tap } from 'rxjs';
import { LoginResponse } from '../../types/login-response.type';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class LoginService {
  private readonly API = environment.apiUrl;

  constructor(private httpClient: HttpClient) {}

  login(username: string, password: string) {
    return this.httpClient
      .post<LoginResponse>(`${this.API}/login`, { username, password })
      .pipe(
        tap((response) => {
          sessionStorage.setItem('username', response.name);
          sessionStorage.setItem('auth-token', response.token);
        })
      );
  }
}
