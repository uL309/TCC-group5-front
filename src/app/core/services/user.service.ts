import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Usuario } from '../../interfaces/usuario';
@Injectable({
  providedIn: 'root'
})
export class UserService {
  private API = "http://localhost:8080"
  constructor(private httpClient: HttpClient) { }
  cadastrar(usuario: Usuario): Observable<Usuario> {
    const url = `http://localhost:8080/cre`;
    console.log("Enviando para:", url, "Payload:", usuario);
    return this.httpClient.post<Usuario>(url, usuario);
}

  listar() : Observable<Usuario[]>{
    const url = `${this.API}/gel`
    return this.httpClient.
    get<Usuario[]>(url);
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
