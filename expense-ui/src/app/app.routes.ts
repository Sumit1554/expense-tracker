import { Routes } from '@angular/router';
import { Login } from './features/auth/login/login';
import { Register } from './features/auth/register/register';
import { ExpensesPage } from './features/expenses/expense-page/expense-page';
import { authGuard } from './core/guards/auth-guard';
import { adminGuard } from './core/guards/admin-guard';
import { ManageUsers } from './features/admin/manage-users/manage-users';

// which page to show for which address
export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: Login },
  { path: 'register', component: Register },
  { path: 'expenses', component: ExpensesPage, canActivate: [authGuard] },
  { path: 'users', component: ManageUsers, canActivate: [authGuard, adminGuard] },
  { path: '**', redirectTo: 'login' }          // unknown address
];