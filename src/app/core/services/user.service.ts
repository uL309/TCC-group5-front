import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Usuario } from '../../interfaces/usuario';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly API = environment.apiUrl;

  constructor(private httpClient: HttpClient) {}

  cadastrar(usuario: Usuario): Observable<string> {
    return this.httpClient.post(`${this.API}/cre`, usuario, {
      responseType: 'text',
    });
  }

  listar(): Observable<Usuario[]> {
    return this.httpClient.get<Usuario[]>(`${this.API}/gel`);
  }

  atualizar(usuario: Usuario): Observable<Usuario> {
    return this.httpClient.post<Usuario>(
      `${this.API}/upe/${usuario.ID_Engenheiro}`,
      usuario
    );
  }

  buscarPorEmail(email: string | null): Observable<Usuario> {
    return this.httpClient.get<Usuario>(`${this.API}/ge/${email}`);
  }
}
