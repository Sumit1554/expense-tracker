import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Expense } from '../models/expense';
import { environment } from '../../../environments/environment';

// Purpose: the only place that talks to the Expenses API
@Injectable({ providedIn: 'root' })
export class ExpenseService {
  private http = inject(HttpClient);
  //private url = 'https://localhost:7079/api/Expenses';
  private url = `${environment.apiUrl}/api/Expenses`;

  getAll() {
    return this.http.get<Expense[]>(this.url);
  }

  add(expense: Expense) {
    return this.http.post<Expense>(this.url, expense);
  }

  update(expense: Expense) {
    return this.http.put<void>(`${this.url}/${expense.id}`, expense);
  }

  delete(id: number) {
    return this.http.delete(`${this.url}/${id}`);
  }
}