import { Routes } from '@angular/router';
import { Login } from './features/auth/login/login';
import { Register } from './features/auth/register/register';
import { ExpensesPage } from './features/expenses/expense-page/expense-page';

// which page to show for which address
export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: Login },
  { path: 'register', component: Register },
  { path: 'expenses', component: ExpensesPage },
  { path: '**', redirectTo: 'login' }          // unknown address
];