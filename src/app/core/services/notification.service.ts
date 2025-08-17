import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly API = `${environment.apiUrl}/notifications`;
  constructor(private http: HttpClient) {}

  getUnreadCount(): Observable<{ count: number }> {
    return this.http.get<{ count: number }>(`${this.API}/unread/count`);
  }

  getNotifications(page = 0, size = 10): Observable<any> {
    return this.http.get<any>(
      `${this.API}?status=ACTIVE,READ&page=${page}&size=${size}`
    );
  }

  markAsRead(id: number): Observable<any> {
    return this.http.post(`${this.API}/${id}/read`, {});
  }
}
