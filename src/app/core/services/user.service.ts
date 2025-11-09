import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Usuario } from '../../interfaces/usuario';
import { UserRole } from '../models/user-role.enum';
import { UserStats } from '../../interfaces/user-stats';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private readonly API = environment.apiUrl;

  constructor(private httpClient: HttpClient) {}

  cadastrar(usuario: Usuario): Observable<string> {
    return this.httpClient.post(`${this.API}/cre`, usuario, {
      responseType: 'text',
    });
  }

  listar(role: UserRole): Observable<Usuario[]> {
    return this.httpClient.get<Usuario[]>(`${this.API}/gel?role=${role}`);
  }


  atualizar(usuario: Usuario) : Observable<string>{
    return this.httpClient.put(`${this.API}/upe`, usuario, {
      responseType: 'text',
    });
  }


  buscarPorId(id: string | null, role: UserRole) : Observable<Usuario>{
    const url = `${this.API}/ge?param=${id}&role=${role}`
    return this.httpClient.get<Usuario>(url)
  }

  /**
   * Busca estatísticas de usuários para administrador
   */
  getUserStats(): Observable<UserStats> {
    return this.httpClient.get<UserStats>(`${this.API}/admin/users/stats`);
  }
}
