import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AddonService {
  private apiUrl = 'http://localhost:5000/api/variants'; 

  constructor(private http: HttpClient) { }

  // Create a new variant
  createVariant(variantData: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}`, variantData);
  }

  // Get all variants
  getVariants(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}`);
  }

  // Get a single variant by ID
  getVariantById(id: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${id}`);
  }

 

updateVariant(id: string, variantData: any): Observable<any> {
  return this.http.put<any>(`${this.apiUrl}/${id}`, variantData).pipe(
    catchError((error) => {
      console.error('Error updating variant:', error);
      return throwError(() => new Error('Failed to update the variant.'));
    })
  );
}

  // Delete a variant
  deleteVariant(id: string): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/${id}`);
  }
  // Define the uploadFile method
  uploadFile(formData: FormData): Observable<{ url: string }> {
    return this.http.post<{ url: string }>('/upload', formData);
  }

  // Search for variants
  searchVariants(criteria: any): Observable<any[]> {
    return this.http.post<any[]>(`${this.apiUrl}/search`, criteria); // Send search criteria to backend
  }
}


