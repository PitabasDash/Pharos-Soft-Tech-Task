import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class TaxService {
  private apiUrl = 'http://localhost:5000/api/taxes'; // Adjusted path

  constructor(private http: HttpClient) {}

  // Get all tax entries
  getTaxes(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl);
  }

  // Create tax entry
  createTax(taxData: any): Observable<any> {
    return this.http.post<any>(this.apiUrl, taxData);
  }

  // Delete tax entry
  deleteTax(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  // Update tax entry
  updateTax(id: string, updatedTax: { name: string, description?: string, taxRate?: number }): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, updatedTax);
  }

  // Search taxes by name (POST method)
  searchTaxes(name: string): Observable<any[]> {
    return this.http.post<any[]>(`${this.apiUrl}/search`, { name });
  }

  // Get tax entry by ID
  getTaxById(id: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${id}`);
  }
}
