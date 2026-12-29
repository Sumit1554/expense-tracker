import { Component, computed, input, output, signal } from '@angular/core';
import { Expense } from '../../../core/models/expense';

// Purpose: show the records and filter them
@Component({
  selector: 'app-table',
  templateUrl: './table.html',
  styleUrl: './table.css'
})
export class Table {
  rows = input<Expense[]>([]);          // parent -> table: records to show
  editingId = input(0);                 // parent -> table: row to highlight
  editClicked = output<Expense>();      // table -> parent
  deleteClicked = output<number>();     // table -> parent

  // values typed in the header filters
  fTitle = signal('');
  fCategory = signal('');
  fDate = signal('');
  fAmount = signal('');

  tableRows = computed(() =>
    this.rows().filter(e =>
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
}