import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { User } from '../models/user';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/api/Admin`;

  me() {
    return this.http.get<{ isAdmin: boolean }>(`${this.url}/me`);
  }

  getUsers() {
    return this.http.get<User[]>(`${this.url}/users`);
  }

  setActive(id: string, active: boolean) {
    const action = active ? 'activate' : 'deactivate';
    return this.http.put(`${this.url}/users/${id}/${action}`, {});
  }
}