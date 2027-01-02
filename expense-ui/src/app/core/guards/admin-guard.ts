import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { AdminService } from '../services/admin.service';
import { PopupService } from '../services/popup.service';

export const adminGuard: CanActivateFn = () => {
  const admin = inject(AdminService);
  const router = inject(Router);
  const popup = inject(PopupService);

  return admin.me().pipe(
    map(res => {
      if (res.isAdmin) return true;
      popup.show('🔒', 'Access denied', 'Admin access is required.');
      return router.parseUrl('/expenses');
    }),
    catchError(() => {
      popup.show('⚠️', 'Error', 'Could not check your access. Try again.');
      return of(router.parseUrl('/expenses'));
    })
  );
};