import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Fornecedor } from '../../interfaces/fornecedor';

@Injectable({
  providedIn: 'root'
})
export class FornecedorService {
private readonly API = environment.apiUrl;

  constructor(private httpClient: HttpClient) {}

  cadastrar(fornecedor: Fornecedor): Observable<string> {
    return this.httpClient.post(`${this.API}/cforn`, fornecedor, {
      responseType: 'text',
    });
  }

  listar(): Observable<Fornecedor[]> {
    return this.httpClient.get<Fornecedor[]>(`${this.API}/gforns`);
  }


  atualizar(fornecedor: Fornecedor) : Observable<string>{
    return this.httpClient.put(`${this.API}/uforn`, fornecedor, {
      responseType: 'text',
    });
  }
  buscarPorCategoria(categoria: string | null) : Observable<Fornecedor[]>{
    const url = `${this.API}/gfornc?category=${categoria}`
    return this.httpClient.get<Fornecedor[]>(url)
  }

  buscarPorId(id: string | null) : Observable<Fornecedor>{
    const url = `${this.API}/gforn?param=${id}`
    return this.httpClient.get<Fornecedor>(url)
  }
}
