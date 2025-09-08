import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ReportService {
  private readonly API = environment.apiUrl;
  constructor(private httpclient : HttpClient) { }


  downloadPdf() {
    this.httpclient.get('http://localhost:8080/api/report/export', { responseType: 'blob' })
  .subscribe(blob => {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'relatorio-powerbi.pdf';
    a.click();
    window.URL.revokeObjectURL(url);
  });
  }
}
