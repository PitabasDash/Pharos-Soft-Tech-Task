import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class MenuService {
  private apiUrl = 'http://localhost:5000/api';

  constructor(private http: HttpClient) {}

  getCategories(): Observable<any> {
    return this.http.get(`${this.apiUrl}/categories`);
  }

  getDropdowns(): Observable<any> {
    return this.http.get(`${this.apiUrl}/dropdowndb`);
  }

  getAddons(): Observable<any> {
    return this.http.get(`${this.apiUrl}/addons`);
  }

  getVariants(): Observable<any> {
    return this.http.get(`${this.apiUrl}/variants`);
  }

 // In menu.service.ts
searchMenuItems(payload: { query?: string; category?: string; type?: string }) {
  return this.http.post<any[]>(`${this.apiUrl}/menu/search`, payload);
}


}
