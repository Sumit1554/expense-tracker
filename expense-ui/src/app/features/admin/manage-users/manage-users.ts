import { Component, computed, inject, signal } from '@angular/core';
import { AdminService } from '../../../core/services/admin.service';
import { AuthService } from '../../../core/services/auth.service';
import { PopupService } from '../../../core/services/popup.service';
import { User } from '../../../core/models/user';

@Component({
  selector: 'app-manage-users',
  templateUrl: './manage-users.html',
  styleUrl: './manage-users.css'
})
export class ManageUsers {
  private admin = inject(AdminService);
  private popup = inject(PopupService);
  auth = inject(AuthService);

  users = signal<User[]>([]);
  showActive = signal(true);     // which tab is open
  fEmail = signal('');
  fRole = signal('');

  activeCount = computed(() => this.users().filter(u => u.isActive).length);
  inactiveCount = computed(() => this.users().length - this.activeCount());

  rows = computed(() =>
    this.users().filter(u =>
      u.isActive === this.showActive() &&
      u.email.toLowerCase().includes(this.fEmail().toLowerCase()) &&
      (!this.fRole() || u.role === this.fRole())
    )
  );

  constructor() {
    this.load();
  }

  load() {
    this.admin.getUsers().subscribe({
      next: data => this.users.set(data),
      error: () => this.popup.show('⚠️', 'Error', 'Could not load users.')
    });
  }

  clearFilters() {
    this.fEmail.set('');
    this.fRole.set('');
  }

  isMe(user: User) {
    return user.email.toLowerCase() === this.auth.email().toLowerCase();
  }

  toggle(user: User) {
    const activate = !user.isActive;
    const word = activate ? 'Activate' : 'Deactivate';

    this.popup.show('❓', `${word} user?`, user.email, () => {
      this.admin.setActive(user.id, activate).subscribe({
        next: () => {
          this.popup.show('✅', 'Done', `User ${activate ? 'activated' : 'deactivated'}.`);
          this.load();
        },
        error: () => this.popup.show('⚠️', 'Error', 'Could not update the user.')
      });
    }, word);
  }
}