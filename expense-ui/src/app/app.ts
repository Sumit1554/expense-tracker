import { Component, inject, signal, computed } from '@angular/core';
import { Expense } from './core/models/expense';
import { ExpenseService } from './core/services/expense.service';
import { PopupService } from './core/services/popup.service';
import { Popup } from './shared/popup/popup';
import { Form } from './features/expenses/form/form';

@Component({
  selector: 'app-root',
  imports: [Popup, Form],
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

  // "2026-12" becomes "Dec 2026"
  monthLabel = computed(() => {
    const [year, month] = this.selectedMonth().split('-').map(Number);
    return new Date(year, month - 1)
      .toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });
  });

  // only the records of the selected month
  filtered = computed(() =>
    this.expenses().filter(e => e.date.startsWith(this.selectedMonth()))
  );

  // values typed in the header filters
  fTitle = signal('');
  fCategory = signal('');
  fDate = signal('');
  fAmount = signal('');

  // selected month's records, after applying the filters
  tableRows = computed(() =>
    this.filtered().filter(e =>
      e.title.toLowerCase().includes(this.fTitle().toLowerCase()) &&
      (!this.fCategory() || e.category === this.fCategory()) &&
      (!this.fDate() || e.date.startsWith(this.fDate())) &&
      (!this.fAmount() || e.amount >= Number(this.fAmount()))
    )
  );

  clearFilters() {
    this.fTitle.set('');
    this.fCategory.set('');
    this.fDate.set('');
    this.fAmount.set('');
  }

  changeMonth(value: string) {
    this.clearFilters()
    if (value) this.selectedMonth.set(value);
  }

  message = signal('Loading...');

  // inside the class, below message
  total = computed(() =>
    this.filtered().reduce((sum, e) => sum + e.amount, 0)   // changed
  );

  // purpose: add up the amount for each category
  categoryTotals = computed(() => {
    const totals: Record<string, number> = {};
    for (const e of this.filtered()) {   // must be filtered(), not expenses()
      totals[e.category] = (totals[e.category] ?? 0) + e.amount;
    }
    return Object.entries(totals);
  });

  // the record being edited (null = adding a new one)
  editing = signal<Expense | null>(null);

  constructor() {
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
    this.clearFilters();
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

  // purpose: remember and switch the theme
  dark = signal(localStorage.getItem('theme') !== 'light');

  constructorTheme = document.body.classList.toggle('light', !this.dark());

  toggleTheme() {
    this.dark.update(value => !value);
    document.body.classList.toggle('light', !this.dark());
    localStorage.setItem('theme', this.dark() ? 'dark' : 'light');
  }
}