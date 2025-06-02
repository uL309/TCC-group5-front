import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Usuario } from '../../interfaces/usuario';
import { UserRole } from '../models/user-role.enum';
import { CabecalhoOrdem } from 'src/app/interfaces/cabecalho-ordem';

@Injectable({
  providedIn: 'root',
})
export class CabecalhoOrdemService {
  private readonly API = environment.apiUrl;
  private readonly PATH = '/ordem';

  constructor(private httpClient: HttpClient) {}

  listar(): Observable<CabecalhoOrdem[]> {
    return this.httpClient.get<CabecalhoOrdem[]>(
      `${this.API}${this.PATH}/list`
    );
  }

  buscarPorId(id: Number): Observable<CabecalhoOrdem> {
    const url = `${this.API}${this.PATH}/get?id=${id}`;
    return this.httpClient.get<CabecalhoOrdem>(url);
  }

  cadastrar(os: CabecalhoOrdem): Observable<string> {
    return this.httpClient.post(`${this.API}${this.PATH}/create`, os, {
      responseType: 'text',
    });
  }

  atualizar(os: CabecalhoOrdem): Observable<string> {
    return this.httpClient.put(`${this.API}${this.PATH}/update`, os, {
      responseType: 'text',
    });
  }

  atualizarStatus(osId: number, statusId: Number): Observable<string> {
    return this.httpClient.put(
      `${this.API}${this.PATH}/atualizar-status?cabecalhoId=${osId}&status=${statusId}`,
      null,
      {
        responseType: 'text',
      }
    );
  }
}
