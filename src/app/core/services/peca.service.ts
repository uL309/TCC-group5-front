import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Peca } from '../../interfaces/peca';

@Injectable({
  providedIn: 'root'
})
export class PecaService {
  private readonly API = environment.apiUrl;
  constructor(private httpClient: HttpClient) { }

  cadastrar(peca: Peca): Observable<string> {
      return this.httpClient.post(`${this.API}/cpeca`, peca, {
        responseType: 'text',
      });
    }
  listar(): Observable<Peca[]> {
    return this.httpClient.get<Peca[]>(`${this.API}/gpecas`);
  }
    
    
      atualizar(peca: Peca) : Observable<string>{
        return this.httpClient.put(`${this.API}/upeca`, peca, {
          responseType: 'text',
        });
      }
    
    
      buscarPorId(id: string | null) : Observable<Peca>{
        const url = `${this.API}/gpeca?param=${id}`
        return this.httpClient.get<Peca>(url)
      }
}
