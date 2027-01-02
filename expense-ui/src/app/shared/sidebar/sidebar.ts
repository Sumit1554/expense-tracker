import { Component, inject, model } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { PopupService } from '../../core/services/popup.service';

// Purpose: the side menu that slides in from the right
@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css',
  host: { '(document:keydown.escape)': 'close()' }
})
export class Sidebar {
  auth = inject(AuthService);
  private router = inject(Router);
  private popup = inject(PopupService);

  open = model(false);   // shared with app.html

  close() {
    this.open.set(false);
  }

  manageUsers() {
    this.close();
    this.popup.show('🚧', 'Coming soon', 'Manage Users is the next step.');
  }

  logout() {
    this.close();
    this.auth.logout();
    this.router.navigateByUrl('/login');
  }
}