import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { PopupService } from '../../../core/services/popup.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  imports: [FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: '../auth.css'
})
export class Login {
  private popup = inject(PopupService);
  private auth = inject(AuthService);
  private router = inject(Router);

  email = signal('');
  password = signal('');
  showPassword = signal(false);

  login() {
    if (!this.email().includes('@') || !this.password()) {
      this.popup.show('⚠️', 'Missing details', 'Enter your email and password');
      return;
    }
    this.auth.login(this.email(), this.password()).subscribe({
      next: () => this.router.navigateByUrl('/expenses'),
      error: err => this.popup.show('❌', 'Login failed',
        err.status === 401 ? 'Wrong email or password' : 'Could not reach the server')
    });
  }
}