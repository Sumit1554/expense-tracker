import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PopupService } from '../../../core/services/popup.service';

@Component({
  selector: 'app-login',
  imports: [FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: '../auth.css'
})
export class Login {
  private popup = inject(PopupService);

  email = signal('');
  password = signal('');
  showPassword = signal(false);

  login() {
    if (!this.email().includes('@') || !this.password()) {
      this.popup.show('⚠️', 'Missing details', 'Enter your email and password');
      return;
    }
    // the API call comes in step 5
    this.popup.show('🔒', 'Almost there', 'Login will be connected in the next step');
  }
}