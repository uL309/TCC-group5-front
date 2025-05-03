import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Usuario } from '../../interfaces/usuario';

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

  listar(): Observable<Usuario[]> {
    return this.httpClient.get<Usuario[]>(`${this.API}/gel`);
  }

 
  atualizar(usuario: Usuario) : Observable<Usuario>{
    const url = `${this.API}/upe`
    console.log("Enviando para:", url, "Payload:", usuario);
    return this.httpClient.put<Usuario>(url, usuario)
  }

  
  buscarPorEmail(email: string | null) : Observable<Usuario>{
    const url = `${this.API}/ge?param=${email}`
    return this.httpClient.get<Usuario>(url)
  }
}
