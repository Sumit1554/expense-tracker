import { Component, inject, input, output, signal, OnChanges } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Observable } from 'rxjs';
import { Expense } from '../../../core/models/expense';
import { ExpenseService } from '../../../core/services/expense.service';
import { PopupService } from '../../../core/services/popup.service';

// Purpose: add a new expense or update an existing one
@Component({
  selector: 'app-form',
  imports: [FormsModule],
  templateUrl: './form.html',
  styleUrl: './form.css'
})
export class Form implements OnChanges {
  private expenseService = inject(ExpenseService);
  private popup = inject(PopupService);

  record = input<Expense | null>(null);   // parent -> form: record to edit
  saved = output<Expense>();              // form -> parent: saved successfully
  cancelled = output<void>();             // form -> parent: Clear was clicked

  id = signal(0);                         // 0 = new record
  title = signal('');
  amount = signal(0);
  category = signal('');
  date = signal('');

  // runs when the parent sends a different record
  ngOnChanges() {
    const e = this.record();
    if (!e) {
      this.reset();
      return;
    }
    this.id.set(e.id);
    this.title.set(e.title);
    this.amount.set(e.amount);
    this.category.set(e.category);
    this.date.set(e.date.slice(0, 10));
  }

  save() {
    if (!this.title() || this.amount() <= 0 || !this.category() || !this.date()) {
      this.popup.show('⚠️', 'Missing details', 'Enter title, amount, category and date');
      return;
    }

    const expense: Expense = {
      id: this.id(), title: this.title(), amount: this.amount(),
      category: this.category(), date: this.date()
    };
    const isNew = expense.id === 0;
    const request: Observable<unknown> = isNew
      ? this.expenseService.add(expense)
      : this.expenseService.update(expense);

    request.subscribe({
      next: () => {
        this.popup.show(isNew ? '✅' : '🔄',
          isNew ? 'Expense Added' : 'Expense Updated',
          `${expense.title} - ₹${expense.amount}`);
        this.reset();
        this.saved.emit(expense);
      },
      error: () => this.popup.show('❌', 'Save failed', 'Please try again')
    });
  }

  clear() {
    this.reset();
    this.cancelled.emit();
  }

  private reset() {
    this.id.set(0);
    this.title.set('');
    this.amount.set(0);
    this.category.set('');
    this.date.set('');
  }
}