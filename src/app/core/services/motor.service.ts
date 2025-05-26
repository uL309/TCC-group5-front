import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Motor } from '../../interfaces/motor';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class MotorService {
  private readonly API = environment.apiUrl;

  constructor(private httpClient: HttpClient) {}

  cadastrar(motor: Motor): Observable<string> {
    return this.httpClient.post(`${this.API}/motores`, motor, {
      responseType: 'text',
    });
  }

  listar(): Observable<Motor[]> {
    return this.httpClient.get<Motor[]>(`${this.API}/motores`);
  }

  atualizar(motor: Motor): Observable<string> {
    return this.httpClient.put(`${this.API}/motores/${motor.id}`, motor, {
      responseType: 'text',
    });
  }

  remover(id: number): Observable<string> {
    return this.httpClient.delete(`${this.API}/motores/${id}`, {
      responseType: 'text',
    });
  }

  buscarPorId(id: number): Observable<Motor> {
    return this.httpClient.get<Motor>(`${this.API}/motores/${id}`);
  }
}