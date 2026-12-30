import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { PopupService } from '../../../core/services/popup.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-register',
  imports: [FormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: '../auth.css'
})
export class Register {
  private popup = inject(PopupService);
  private auth = inject(AuthService);
  private router = inject(Router);

  email = signal('');
  password = signal('');
  confirmPassword = signal('');
  showPassword = signal(false);

  register() {
    if (!this.email().includes('@')) {
      this.popup.show('⚠️', 'Invalid email', 'Enter a valid email address');
      return;
    }
    // same rules as the API: 6+ characters, capital, small, number, symbol
    const strong = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^a-zA-Z0-9]).{6,}$/;
    if (!strong.test(this.password())) {
      this.popup.show('⚠️', 'Weak password',
        'Use 6+ characters with a capital, a small letter, a number and a symbol');
      return;
    }
    if (this.password() !== this.confirmPassword()) {
      this.popup.show('⚠️', 'Not matching', 'Both passwords must be the same');
      return;
    }
    this.auth.register(this.email(), this.password()).subscribe({
      next: () => {
        this.popup.show('✅', 'Account created', 'You can log in now');
        this.router.navigateByUrl('/login');
      },
      error: err => {
        // the API sends its reasons, such as "email is already taken"
        const reasons = Object.values(err.error?.errors ?? {}).flat().join(' ');
        this.popup.show('❌', 'Registration failed', reasons || 'Could not reach the server');
      }
    });
  }
}