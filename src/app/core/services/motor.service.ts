import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Motor } from '../../interfaces/motor';

@Injectable({
  providedIn: 'root'
})
export class MotorService {
  private readonly API = environment.apiUrl;

  constructor(private httpClient: HttpClient) {}

  cadastrar(motor: Motor): Observable<string> {
    return this.httpClient.post(`${this.API}/cmotor`, motor, {
      responseType: 'text',
    });
  }

  listar(): Observable<Motor[]> {
    return this.httpClient.get<Motor[]>(`${this.API}/gmotores`);
  }

  atualizar(motor: Motor): Observable<string> {
    return this.httpClient.put(`${this.API}/umotor`, motor, {
      responseType: 'text',
    });
  }

  buscarPorId(id: string | null): Observable<Motor> {
    const url = `${this.API}/gmotor?param=${id}`;
    return this.httpClient.get<Motor>(url);
  }

}