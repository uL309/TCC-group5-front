import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { tipoMotor } from 'src/app/interfaces/tipo-motor';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class TipomotorService {
  private readonly API = environment.apiUrl;
  constructor(private httpClient: HttpClient) { }

    listarTipoMotores(): Observable<tipoMotor[]> {
      return this.httpClient.get<tipoMotor[]>(`${this.API}/gtipomotores`);
    }
    buscarPorMarca(marca: string | null) : Observable<tipoMotor[]>{
        const url = `${this.API}/gtipomotorm?marca=${marca}`
        return this.httpClient.get<tipoMotor[]>(url)
      }
}
