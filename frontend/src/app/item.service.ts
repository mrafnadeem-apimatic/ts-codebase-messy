import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

// Messy service with mixed concerns and no proper error handling
@Injectable({
  providedIn: 'root'
})
export class ItemService {
  // Hardcoded URL - should be in environment config
  private apiUrl = 'http://localhost:3000/api/items';

  constructor(private http: HttpClient) {}

  // No return type, inconsistent naming
  getItems(): Observable<any> {
    // No error handling
    return this.http.get(this.apiUrl);
  }

  // Inconsistent method naming
  getItem(id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/${id}`);
  }

  // Mixed concerns - this should be in a separate service
  buyItem(itemId: number, userId?: number): Observable<any> {
    // No validation, no type safety
    return this.http.post(`${this.apiUrl}/buy`, { itemId: itemId, userId: userId });
  }
}

