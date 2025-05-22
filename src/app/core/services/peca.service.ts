import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { Peca } from '../../interfaces/peca';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class PecaService {
  private readonly API = environment.apiUrl;
  constructor(private httpClient: HttpClient) { }

  cadastrar(peca: Peca): Observable<string> {
    return this.httpClient.post(`${this.API}/pecas`, peca, {
      responseType: 'text',
    });
  }

  listar(): Observable<Peca[]> {
    return this.httpClient.get<Peca[]>(`${this.API}/pecas`);
  }

  atualizar(peca: Peca): Observable<string> {
    return this.httpClient.put(`${this.API}/pecas/${peca.id}`, peca, {
      responseType: 'text',
    });
  }

  remover(id: number): Observable<string> {
    return this.httpClient.delete(`${this.API}/pecas/${id}`, {
      responseType: 'text',
    });
  }

  buscarPorId(id: number): Observable<Peca> {
    return this.httpClient.get<Peca>(`${this.API}/pecas/${id}`);
  }
}
