import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Usuario } from '../../interfaces/usuario';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private readonly API = "http://localhost:8080/usuario"
  constructor(private httpClient: HttpClient) { }

  listar() : Observable<Usuario[]>{
    return this.httpClient.
    get<Usuario[]>(this.API);
  }

  atualizar(usuario: Usuario) : Observable<Usuario>{
    const url = `${this.API}/${usuario.ID_Engenheiro}`
    return this.httpClient.put<Usuario>(url, usuario)
  }
}
