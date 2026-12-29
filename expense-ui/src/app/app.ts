import { Component, inject, signal, computed, viewChild } from '@angular/core';
import { Expense } from './core/models/expense';
import { ExpenseService } from './core/services/expense.service';
import { PopupService } from './core/services/popup.service';
import { Popup } from './shared/popup/popup';
import { Form } from './features/expenses/form/form';
import { Table } from './features/expenses/table/table';
import { Summary } from './features/expenses/summary/summary';
import { Footer } from './shared/footer/footer';


@Component({
  selector: 'app-root',
  imports: [Popup, Summary, Form, Table, Footer],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  private expenseService = inject(ExpenseService);
  private popup = inject(PopupService);

  expenses = signal<Expense[]>([]);
  // selected month as yyyy-mm, starting with the current month
  selectedMonth = signal(
    `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`
  );

  // only the records of the selected month
  filtered = computed(() =>
    this.expenses().filter(e => e.date.startsWith(this.selectedMonth()))
  );

  // lets App call methods of the table component
  private table = viewChild(Table);

  changeMonth(value: string) {
    this.table()?.clearFilters();
    if (value) this.selectedMonth.set(value);
  }

  message = signal('Loading...');

  // purpose: remember and switch the theme
  dark = signal(localStorage.getItem('theme') !== 'light');

  // the record being edited (null = adding a new one)
  editing = signal<Expense | null>(null);

  constructor() {
    document.body.classList.toggle('light', !this.dark());
    this.load();
  }

  // READ: get all records
  load() {
    this.expenseService.getAll().subscribe({
      next: data => {
        this.expenses.set(data);
        this.message.set('');
      },
      error: err => this.showError(err)
    });
  }

  // runs after the form saves a record
  onSaved(expense: Expense) {
    this.editing.set(null);
    this.selectedMonth.set(expense.date.slice(0, 7));
    this.table()?.clearFilters();
    this.load();
  }

  edit(e: Expense) {
    this.editing.set(e);
    this.popup.show('✏️', 'Edit mode', `Change "${e.title}" and click Update`);
    document.querySelector('.form')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  remove(id: number) {
    this.popup.show('🗑️', 'Delete expense?', 'This cannot be undone', () => {
      this.expenseService.delete(id).subscribe({
        next: () => {
          if (this.editing()?.id === id) this.editing.set(null);
          this.load();
          this.popup.show('✅', 'Deleted', 'Expense removed');
        },
        error: () => this.popup.show('❌', 'Delete failed', 'Please try again')
      });
    });
  }

  private showError(err: any) {
    this.message.set('Error: ' + err.message);
  }

  toggleTheme() {
    this.dark.update(value => !value);
    document.body.classList.toggle('light', !this.dark());
    localStorage.setItem('theme', this.dark() ? 'dark' : 'light');
  }
}