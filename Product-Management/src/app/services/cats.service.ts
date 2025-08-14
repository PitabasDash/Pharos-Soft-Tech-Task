import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CatsService {
  private apiUrl = 'http://localhost:5000/api/cats';

  constructor(private http: HttpClient) {}

  // Create a new category
  createCat(category: any): Observable<any> {
    return this.http.post<any>(this.apiUrl, category);
  }

  // Get all categories
  getCats(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl);
  }

  // Get a category by ID
  getCatById(id: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${id}`);
  }

  // Search categories by keyword
  searchCats(keyword: string): Observable<any[]> {
    return this.http.post<any[]>(`${this.apiUrl}/search`, { keyword });
  }

  // Update category by ID
  updateCat(id: string, category: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${id}`, category);
  }

  // Delete category by ID
  deleteCat(id: string): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/${id}`);
  }
}
