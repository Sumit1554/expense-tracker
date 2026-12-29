import { Component, computed, input, output } from '@angular/core';
import { Expense } from '../../../core/models/expense';

// Purpose: month picker, total and category totals
@Component({
  selector: 'app-summary',
  templateUrl: './summary.html',
  styleUrl: './summary.css'
})
export class Summary {
  rows = input<Expense[]>([]);        // records of the selected month
  month = input.required<string>();   // selected month as yyyy-mm
  message = input('');                // loading or error text
  monthChanged = output<string>();    // tells App a new month was picked

  // "2026-12" becomes "Dec 2026"
  monthLabel = computed(() => {
    const [year, month] = this.month().split('-').map(Number);
    return new Date(year, month - 1)
      .toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });
  });

  total = computed(() =>
    this.rows().reduce((sum, e) => sum + e.amount, 0)
  );

  categoryTotals = computed(() => {
    const totals: Record<string, number> = {};
    for (const e of this.rows()) {
      totals[e.category] = (totals[e.category] ?? 0) + e.amount;
    }
    return Object.entries(totals);
  });
}