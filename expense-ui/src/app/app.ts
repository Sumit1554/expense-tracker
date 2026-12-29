import { Component, inject, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Observable } from 'rxjs';
import { Expense } from './core/models/expense';
import { ExpenseService } from './core/services/expense.service';

@Component({
  selector: 'app-root',
  imports: [FormsModule],            // needed for [(ngModel)]
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  private expenseService = inject(ExpenseService);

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

  // form values
  id = 0;                            // 0 = new record, otherwise editing
  title = '';
  amount = 0;
  category = '';
  date = '';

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

  // CREATE or UPDATE: runs when Save is clicked
    save() {
    if (!this.title || this.amount <= 0 || !this.category || !this.date) {
      this.showPopup('⚠️', 'Missing details', 'Enter title, amount, category and date');
      return;
    }

    const expense = {
      id: this.id, title: this.title, amount: this.amount,
      category: this.category, date: this.date
    };
    const isNew = this.id === 0;
    const request: Observable<unknown> = isNew
      ? this.expenseService.add(expense)
      : this.expenseService.update(expense);

    request.subscribe({
      next: () => {
        this.showPopup(isNew ? '✅' : '🔄',
          isNew ? 'Expense Added' : 'Expense Updated',
          `${expense.title} - ₹${expense.amount}`);
        this.selectedMonth.set(expense.date.slice(0, 7));
        this.clearFilters();
        this.clear();
        this.load();
      },
      error: () => this.showPopup('❌', 'Save failed', 'Please try again')
    });
  }

  edit(e: Expense) {
    this.id = e.id;
    this.title = e.title;
    this.amount = e.amount;
    this.category = e.category;
    this.date = e.date.slice(0, 10);
    this.showPopup('✏️', 'Edit mode', `Change "${e.title}" and click Update`);
    document.querySelector('.form')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  remove(id: number) {
    this.showPopup('🗑️', 'Delete expense?', 'This cannot be undone', () => {
      this.expenseService.delete(id).subscribe({
        next: () => {
          if (this.id === id) this.clear();
          this.load();
          this.showPopup('✅', 'Deleted', 'Expense removed');
        },
        error: () => this.showPopup('❌', 'Delete failed', 'Please try again')
      });
    });
  }

  // empty the form
  clear() {
    this.id = 0;
    this.title = '';
    this.amount = 0;
    this.category = '';
    this.date = '';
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


    popup = signal<{ icon: string; title: string; text: string; confirm?: () => void } | null>(null);
  private timer?: ReturnType<typeof setTimeout>;

  showPopup(icon: string, title: string, text: string, confirm?: () => void) {
    clearTimeout(this.timer);
    this.popup.set({ icon, title, text, confirm });
    if (!confirm) this.timer = setTimeout(() => this.closePopup(), 3000);
  }

  closePopup() {
    this.popup.set(null);
  }

}