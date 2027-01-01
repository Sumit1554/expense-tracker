import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs';
import { environment } from '../../../environments/environment';

interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

// Purpose: register, login, logout and keep the token
@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  //private url = 'https://localhost:7079';
  private url = environment.apiUrl;

  // logged-in email ('' = not logged in)
  email = signal(localStorage.getItem('email') ?? '');
  // name shown in the header: the part before @
  userName = computed(() => this.email().split('@')[0]);

  register(email: string, password: string) {
    return this.http.post(`${this.url}/register`, { email, password });
  }

  login(email: string, password: string) {
    return this.http
      .post<LoginResponse>(`${this.url}/login`, { email, password })
      .pipe(tap(res => {
        localStorage.setItem('token', res.accessToken);   // save the token
        localStorage.setItem('email', email);
        this.email.set(email);
      }));
  }

  getToken() {
    return localStorage.getItem('token');
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('email');
    this.email.set('');
  }
}