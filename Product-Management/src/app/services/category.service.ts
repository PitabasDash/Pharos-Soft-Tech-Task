import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CategoryService {
  private apiUrl = 'http://localhost:5000/api/categories';
  

  constructor(private http: HttpClient) {}

  // Save a new category
  saveCategory(data: any): Observable<any> {
    return this.http.post(this.apiUrl, data);
  }

  // Fetch all categories
  getAllCategories(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl);
  }

  // Delete a category by ID
  deleteCategory(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  // Update a category by ID
  updateCategory(id: string, data: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, data);
  }

  // Fetch a single category (useful for edit form pre-fill)
  getCategoryById(id: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/${id}`);
  }
  
  // ✅ Search categories by categoryName
  searchCategory(payload: { categoryName: string }): Observable<any[]> {
    return this.http.post<any[]>(`${this.apiUrl}/search`, payload);
  }
}
