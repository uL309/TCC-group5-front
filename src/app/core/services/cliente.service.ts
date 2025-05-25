import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Cliente } from '../../interfaces/cliente';

@Injectable({
  providedIn: 'root'
})
export class ClienteService {
private readonly API = environment.apiUrl;

  constructor(private httpClient: HttpClient) {}

  cadastrar(cliente: Cliente): Observable<string> {
    return this.httpClient.post(`${this.API}/ccli`, cliente, {
      responseType: 'text',
    });
  }

  listar(): Observable<Cliente[]> {
    return this.httpClient.get<Cliente[]>(`${this.API}/gclis`);
  }


  atualizar(cliente: Cliente) : Observable<string>{
    return this.httpClient.put(`${this.API}/ucli`, cliente, {
      responseType: 'text',
    });
  }


  buscarPorId(id: string | null) : Observable<Cliente>{
    const url = `${this.API}/gcli?param=${id}`
    return this.httpClient.get<Cliente>(url)
  }
}
