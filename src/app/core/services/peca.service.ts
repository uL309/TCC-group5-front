import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { Fornecedor } from '../../interfaces/fornecedor';
import { Peca } from '../../interfaces/peca';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class PecaService {
private readonly API = environment.apiUrl;
  constructor(private httpClient: HttpClient) { }

  cadastrar(peca: Peca): Observable<string> {
      return this.httpClient.post(`${this.API}/cforn`, peca, {
        responseType: 'text',
      });
    }
}
