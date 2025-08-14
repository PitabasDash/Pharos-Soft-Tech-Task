import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class DropdownService {
  private apiUrl = 'http://localhost:5000/api/dropdowndb';

  constructor(private http: HttpClient) {}

  // Get all dropdown options
  getDropdownOptions(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl);
  }

  // Add a new dropdown option
  addDropdownOption(option: { name: string, description?: string, price?: number }): Observable<any> {
    return this.http.post(this.apiUrl, option);
  }

  // Delete a dropdown option
  deleteDropdownOption(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  // Update dropdown option
  updateDropdownOption(id: string, updatedOption: { name: string, description?: string, price?: number }): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, updatedOption);
  }

  searchDropdownOptions(name: string): Observable<any[]> {
    return this.http.post<any[]>(`${this.apiUrl}/search`, { name });
  }

  getDropdownOptionById(id: string) {
    return this.http.get<any>(`${this.apiUrl}/${id}`);
  }
  
  
}
