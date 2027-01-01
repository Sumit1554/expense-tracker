import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { environment } from '../../../environments/environment';

// Purpose: runs for every request the app sends
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  // add the token only to calls to our expense API
  const token = auth.getToken();
  //const isExpenseApi = req.url.startsWith('https://localhost:7079/api/');
  const isExpenseApi = req.url.startsWith(`${environment.apiUrl}/api/`);

  if (token && isExpenseApi) {
    req = req.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
  }

  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      // no token or expired token: go back to login
      if (err.status === 401 && isExpenseApi) {
        auth.logout();
        router.navigateByUrl('/login');
      }
      return throwError(() => err);
    })
  );
};