import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { tap } from 'rxjs';
import { LoginResponse } from '../../types/login-response.type';

@Injectable({
  providedIn: 'root',
})
export class LoginService {
  apiUrl: string = "http://localhost:8080";

  constructor(private httpClient: HttpClient) {}

  login(username: string, password: string) {
    return this.httpClient
      .post<LoginResponse>(`${this.apiUrl}/login`, { username, password })
      .pipe(
        tap((value) => {
          sessionStorage.setItem('username', value.name);
          sessionStorage.setItem('auth-token', value.token);
          
        })
      );
  }
}
